---
title: 036 · 相机写盘引起音频断续的缓冲耗尽分析
date: 2026-12-24
category: 音频与交互
tags: 数字音频与外围器件, ISP, PCIe, ALSA
summary: ISP 产出图像、PCIe 存储写入和音频播放可能同时争用调度时间与内存。先定位音频缓冲耗尽的时刻，再审视相邻的视频与存储事件。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 06 章　数字音频与外围器件](sa8295p-06-tdm.html#q036)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-036.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-036.svg" alt="ISP输出与播放线程的汇合关系" width="940" height="340"></a><figcaption>图 036　ISP输出与播放线程的汇合关系 · 分析示意</figcaption></figure>

用同一时基对齐写入阻塞和设备消费。用阻塞开始时已排队的音频帧数折算可覆盖时间，再看下一次有效写入之前有没有空档。硬件继续消费期间，应用日志可能一条也没有。

## 公开案例与验证思路

**[ALSA｜PCM 时间戳](https://www.kernel.org/doc/html/latest/sound/designs/timestamping.html)**

ALSA 的可用空间和播放延迟反映不同状态。播放路径要问的是队列还能维持多久，不能将应用此刻可写入的空位数直接当作剩余音频。

按 48 kHz 计算，240 帧 PCM 仅覆盖 5 ms。若可用缓冲只剩这一段，供数间隔达到 8 ms 就可能发生约 3 ms 的缺口。

## 实算 · 播放缓冲耗尽后缺少多少帧

下表是教学算例，数值由以下 Python 3 程序计算。x 为供数间隔（ms），y 为短缺时长（ms），z 为短缺帧数。

~~~python
for x in [3, 5, 8, 11]:
    y = max(0,x-240/48)
    z = round(y*48)
    print(x, round(y, 4), round(z, 4))
~~~

| 供数间隔（ms） | 短缺时长（ms） | 短缺帧数 |
| ---: | ---: | ---: |
| 3 | 0 | 0 |
| 5 | 0 | 0 |
| 8 | 3 | 144 |
| 11 | 6 | 288 |

按 48 kHz，一毫秒消耗 48 帧。间隔 8 ms 时短缺 144 帧。对照关闭落盘但保持编码的回放，若缺口消失，再把写盘请求拆小，核对尾部延迟和 CPU 开销。

## 现场复核

按每次写入前后的可播放帧数建立折线。若写盘峰值与断声音频重合，但剩余帧数从未接近零，优先排查下游静音与路由切换。若供数有长空窗，计算恰能跨过空窗所需的帧数及新增时延。

## 技术资料与延伸阅读

- [62　ALSA｜PCM 时间戳](https://www.kernel.org/doc/html/latest/sound/designs/timestamping.html)
- [11　ALSA SoC｜数字音频时钟](https://docs.kernel.org/sound/soc/clocking.html)
- [17　Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)

**同章阅读**　[041　音频通道迁移中的两次交换与端点映射](cockpit-041.html)　·　[058　从数字输入到功放的六级音频排查](cockpit-058.html)
