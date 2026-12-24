---
title: 114 · 双 SA8797P 分配十一摄时的像素负载再平衡
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, SA8797P, ISP, Qualcomm
summary: 把双 SA8797P 当作架构参考，11 路相机作为假设需求。按 6 路与 5 路均分数量，未必均分了每秒像素数和处理工作。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q114)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-114.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-114.svg" alt="六路1080p与五路4K的汇合关系" width="940" height="340"></a><figcaption>图 114　六路1080p与五路4K的汇合关系 · 分析示意</figcaption></figure>

把一路 1080p30 记作一个像素单位，4K30 为四个单位。从最初的六比二十开始，每次把一路 4K 的处理移到甲端，计算两端每秒需要处理的百万像素数。

## 公开案例与验证思路

**[Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)**

高通披露的零跑 D19 方案使用双 SA8797P。这里将相机分配作为独立设计题，假定两端能处理相同的像素格式，暂不引入不同 ISP 管线的能力差异。

若 A 端六路 1080p30、B 端五路 4K30，B 的像素负载约为 A 的 3.33 倍。再核对哪几路要跨芯、是否传压缩视频、谁负责显示。

## 实算 · 迁移 4K 处理任务后的两端像素率

下表是教学算例，数值由以下 Python 3 程序计算。x 为转移 4K 路数，y 为甲端像素率（Mpix/s），z 为乙端像素率（Mpix/s）。

~~~python
for x in [0, 1, 2, 3]:
    y = (6+4*x)*1920*1080*30/1e6
    z = (5-x)*3840*2160*30/1e6
    print(x, round(y, 4), round(z, 4))
~~~

| 转移 4K 路数 | 甲端像素率（Mpix/s） | 乙端像素率（Mpix/s） |
| ---: | ---: | ---: |
| 0 | 373.248 | 1244.16 |
| 1 | 622.08 | 995.328 |
| 2 | 870.912 | 746.496 |
| 3 | 1119.744 | 497.664 |

转移两路后两端为十四与十二个单位，差距最小。若相机仍在乙端接入，迁移的是处理任务，还需跨芯搬运图像。应把重接线和传输原始帧两种方案分开估算。

## 现场复核

假设转移两路 4K30，每像素以两字节无压缩容器搬运，每秒净流量约为 995.33 MB。若跨芯通道承担不了这份增量，可以评估在接入端先缩放。复测小目标召回率后再判断减小输入的代价。

## 技术资料与延伸阅读

- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)

**同章阅读**　[096　十一屏十六摄的接口流量与内存读写预算](cockpit-096.html)　·　[090　图像 DRC、传感器融合与编码损失的分离](cockpit-090.html)
