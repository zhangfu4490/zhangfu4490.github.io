---
title: 座舱联调 05 · 多摄接入与图像同步
date: 2026-12-24
category: 座舱联调
tags: SA8295P, MIPI CSI, RAW10, V4L2
summary: 用四路 1080p30 预览，复算 RAW10 的线上负载与内存开销。再从三帧时间戳判断哪里在积压。
---

[118 问总目录](sa8295p-00-index.html)　/　第 05 篇　/　[本篇 8 个问题](#part-4)

## 把像素负载和内存布局分开算

同样写着 1080p30，传感器送出的位流、接收端写进内存的图像和应用拿到的预览帧，字节数可能完全不同。定位四路预览掉帧，先在每个边界写明格式。

**观察路径**　传感器 → 串行链路 → 接收与 ISP → 预览队列

开发板公开规格列有四组四通道 MIPI CSI 接口，并提到可拆分配置。要落到项目，仍需核对接收端映射、桥接器、虚拟通道、传感器模式和并发约束。以下只计算一条 1920 × 1080、30 帧/秒的有效图像数据。

| 所在边界 | 假设格式 | 单路有效负载 |
| --- | --- | --- |
| 传输像素 | RAW10，10 bit/像素 | 622.08 Mbit/s |
| 紧凑存储 | 每 4 像素占 5 字节 | 77.76 MB/s |
| 展开存储 | 每像素占 16 bit | 124.416 MB/s |

若四路都按 16 bit 展开并各写一次，合计约 497.664 MB/s。后续 ISP 读写与预览合成要单列。估算物理链路时，还应考虑包开销、嵌入数据和实际传输时间窗口。

> **核对格式**　查看实际协商的像素格式、每行字节和缓冲区大小。仅凭 RAW10 无法确定内存占用。

## 只有第四路预览偶发停顿

台架同时打开四路预览。为了区分采集停顿和消费端积压，给每个出队缓冲记录序号、采集时间和应用取到帧的时间。先确认两种时间使用同一时基。

**第四路采样，单位 ms**

| 序号 | 80 | 81 | 82 |
| --- | --- | --- | --- |
| 采集 | 100 | 133 | 167 |
| 应用取帧 | 105 | 173 | 242 |

1. **先看帧的年龄**　三帧被取走时已分别过去 5、40、75 ms。采集间隔约 33 ms，取帧却间隔约 68 ms。这个窗口首先提示下游消费速度不足。
2. **验证缓冲区是否滞留**　记录取帧到归还的时间和同时持有的缓冲数。保持四路采集，先去掉第四路显示或图像拷贝，观察积压斜率是否下降。
3. **保留其他解释**　若采集侧也出现跳号，检查驱动对序号的定义、流是否重启、接收错误计数和缓冲区断供。序号跳变本身无法定位到线束。

## 动手验证

单路 RAW10 改成 60 帧/秒，紧凑存储一秒写多少？四路呢？

<details><summary>查看参考答案</summary><p>单路 155.52 MB/s，四路 622.08 MB/s。这里按整齐打包、忽略行填充计算。</p></details>

## 工程问答

[047 跨域融合前先核对采样时刻](#q047)　·　[062 选 MIPI 相机时别漏掉行长度](#q062)　·　[083 SA8775P 多摄预览怎样控制帧龄](#q083)　·　[090 把传感器融合、编码和 DRC 分开观察](#q090)　·　[096 11 块屏和 16 路相机怎样核算](#q096)　·　[114 双 8797 怎么分配 11 路相机](#q114)　·　[116 四摄、77 GHz 雷达和 5G 并行怎么测](#q116)　·　[117 五摄与驻车模式如何分配环形缓冲](#q117)

<h3 id="q047" style="scroll-margin-top:105px;margin-top:2em">047　跨域融合前先核对采样时刻</h3>

左右相机的帧编号相同，仍可能在不同时间曝光。跨域传输还会引入排队和不同的时钟基准。

在共同时间轴上，两帧若相差 20 ms，横向速度为 5 m/s 的模拟目标会移动 10 cm。用采集时间做配对，再检查传输造成的到达偏差。

[资料 08](https://docs.kernel.org/driver-api/media/tx-rx.html)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　[资料 21](https://docs.kernel.org/networking/statistics.html)　·　[返回本篇问题](#part-4)

<h3 id="q062" style="scroll-margin-top:105px;margin-top:2em">062　选 MIPI 相机时别漏掉行长度</h3>

分辨率和帧率相同的传感器，可能有不同的像素格式、嵌入行、空白区间与可选链路频率。接收器要支持实际启用的模式。

以 1280 像素宽的紧凑 RAW10 为例，有效行长 1600 字节。若内存跨度为 1664，每行多 64 字节，720 行每帧多占 46,080 字节。

[资料 08](https://docs.kernel.org/driver-api/media/tx-rx.html)　[资料 09](https://docs.kernel.org/userspace-api/media/v4l/pixfmt-srggb10p.html)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　·　[返回本篇问题](#part-4)

<h3 id="q083" style="scroll-margin-top:105px;margin-top:2em">083　SA8775P 多摄预览怎样控制帧龄</h3>

若采集每秒 30 帧、显示每秒刷新 60 次，同一帧重复出现两次可以是正常现象。判断预览是否落后，应追踪源帧时间。

在模拟回放中逐路增加相机。若每多一路都会让某一路缓冲数增加一帧，30 帧/秒时可能多出约 33 ms 排队时间，需用实际时间戳核实。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　·　[返回本篇问题](#part-4)

<h3 id="q090" style="scroll-margin-top:105px;margin-top:2em">090　把传感器融合、编码和 DRC 分开观察</h3>

同一画面亮度突变可能来自输入曝光、图像动态范围处理或播放器显示。先明确这里的 DRC 指图像动态范围控制，与音频压缩分开。

选取同一源帧，依次对照 ISP 输出、编码后解码结果和显示画面。若第一个缓冲已经过亮，先回查传感器与图像处理设置。

[资料 08](https://docs.kernel.org/driver-api/media/tx-rx.html)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　·　[返回本篇问题](#part-4)

<h3 id="q096" style="scroll-margin-top:105px;margin-top:2em">096　11 块屏和 16 路相机怎样核算</h3>

把数量当作需求。假设 16 路都是 1080p30 RAW10，输入净荷约 9.95 Gbit/s。若 11 块屏都为 1080p60、每像素 4 字节，单次完整扫描约 5.47 GB/s。

输入位流与内存读流量不是同一测点。另列相机聚合、接收器、ISP、独立显示管线与外部复制关系，算式本身无法证明并发支持。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 08](https://docs.kernel.org/driver-api/media/tx-rx.html)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　·　[返回本篇问题](#part-4)

<h3 id="q114" style="scroll-margin-top:105px;margin-top:2em">114　双 8797 怎么分配 11 路相机</h3>

把双 SA8797P 当作架构参考，11 路相机作为假设需求。按 6 路与 5 路均分数量，未必均分了每秒像素数和处理工作。

若 A 端六路 1080p30、B 端五路 4K30，B 的像素负载约为 A 的 3.33 倍。再核对哪几路要跨芯、是否传压缩视频、谁负责显示。

[资料 27](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)　[资料 08](https://docs.kernel.org/driver-api/media/tx-rx.html)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　·　[返回本篇问题](#part-4)

<h3 id="q116" style="scroll-margin-top:105px;margin-top:2em">116　四摄、77 GHz 雷达和 5G 并行怎么测</h3>

在 SA8775P 假设系统中，让四路图像带统一采样编号，雷达保留目标生成时刻，通信侧记录每批上传起止。先把本地处理和远端传输分开。

若网络变慢时预览帧龄增长，先在回放中将上传改为本地接收。若现象消失，查看编码队列与发送队列是否共用缓冲池。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 46](https://www.ti.com/product/AWR1443)　[资料 19](https://docs.kernel.org/networking/can.html)　·　[返回本篇问题](#part-4)

<h3 id="q117" style="scroll-margin-top:105px;margin-top:2em">117　五摄与驻车模式如何分配环形缓冲</h3>

行驶预览关注新鲜度，驻车事件录像需要保留触发前一段历史。分开两条消费路径，避免录像分支长时间持有采集缓冲。

假设五路码率各为 4 Mbit/s，保存触发前 15 秒需约 37.5 MB 净数据。再考虑关键帧、码率波动、容器开销和写盘等待。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 03](https://source.android.com/docs/automotive/power/power)　[资料 10](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)　·　[返回本篇问题](#part-4)

## 资料与适用范围

按公开资料独立撰写。板卡信息以所引版本为限，算例与故障描述用于教学，不代表量产车型实测。车型与未核实的料号作为需求场景讨论，不能据此确认物料清单。

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [09　V4L2｜紧凑型 RAW10](https://docs.kernel.org/userspace-api/media/v4l/pixfmt-srggb10p.html)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)
- [19　Linux｜SocketCAN 与 CAN FD](https://docs.kernel.org/networking/can.html)
- [21　Linux｜网络接口统计](https://docs.kernel.org/networking/statistics.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [46　TI｜AWR1443 毫米波雷达](https://www.ti.com/product/AWR1443)

[返回 118 问总目录](sa8295p-00-index.html)
