---
title: 096 · 十一屏十六摄的接口流量与内存读写预算
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, RAW10, Thundercomm
summary: 把数量当作需求。假设 16 路都是 1080p30 RAW10，输入净荷约 9.95 Gbit/s。若 11 块屏都为 1080p60、每像素 4 字节，单次完整扫描约 5.47 GB/s。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q096)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-096.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-096.svg" alt="16路相机与11路显示的汇合关系" width="940" height="340"></a><figcaption>图 096　16路相机与11路显示的汇合关系 · 分析示意</figcaption></figure>

将相机输入实际落到内存的格式明确为每像素两字节。固定 11 路 1080p60 输出，每像素四字节，各完整扫描一次。两者都换成内存侧字节率后才能在这个模型里相加。

## 公开案例与验证思路

**[Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)**

ADP 的 CSI 与显示连接按不同接口分别描述，外接汇聚器和分屏器可能改变可见端点数量。用 11 屏、16 摄作为要求，必须分别证明物理接入和持续处理。

输入位流与内存读流量不是同一测点。另列相机聚合、接收器、ISP、独立显示管线与外部复制关系，算式本身无法证明并发支持。

## 实算 · 十六路写入与十一屏扫描的合计

下表是教学算例，数值由以下 Python 3 程序计算。x 为相机路数，y 为相机写入（GB/s），z 为读写合计（GB/s）。

~~~python
for x in [1, 4, 8, 16]:
    y = x*1920*1080*30*2/1e9
    z = y+11*1920*1080*60*4/1e9
    print(x, round(y, 4), round(z, 4))
~~~

| 相机路数 | 相机写入（GB/s） | 读写合计（GB/s） |
| ---: | ---: | ---: |
| 1 | 0.1244 | 5.5987 |
| 4 | 0.4977 | 5.972 |
| 8 | 0.9953 | 6.4696 |
| 16 | 1.9907 | 7.465 |

十六路时相机端写入约 1.99 GB/s，与十一屏一次扫描合计约 7.47 GB/s。还没有计入 ISP 再读、图层生成和录像。这个数不能用于宣称芯片支持该组合。

## 现场复核

以一路 1080p30 为例，在线紧凑 RAW10 每像素占十位，落入十六位容器后每像素占两字节。先核实存储格式，再将十六路写入和扫描读取相加。若图像在片内直接交接，应扣除没有实际落到外存的阶段。

## 技术资料与延伸阅读

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)

**同章阅读**　[090　图像 DRC、传感器融合与编码损失的分离](cockpit-090.html)　·　[114　双 SA8797P 分配十一摄时的像素负载再平衡](cockpit-114.html)
