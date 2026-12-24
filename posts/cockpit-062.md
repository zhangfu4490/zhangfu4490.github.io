---
title: 062 · MIPI RAW10 图像的行跨度与错行定位
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, RAW10, V4L2
summary: 分辨率和帧率相同的传感器，可能有不同的像素格式、嵌入行、空白区间与可选链路频率。接收器要支持实际启用的模式。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q062)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-062.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-062.svg" alt="从传感器到图像缓冲" width="940" height="340"></a><figcaption>图 062　从传感器到图像缓冲 · 分析示意</figcaption></figure>

将有效像素字节数按对齐粒度向上取整，下一行起始地址由行号乘跨度得到。若把有效宽度当作跨度，偏差会逐行累积，图像常表现为斜向错位。

## 公开案例与验证思路

**[V4L2｜单平面像素格式](https://docs.kernel.org/userspace-api/media/v4l/pixfmt-v4l2.html)**

V4L2 的单平面格式接口同时提供宽度、每行跨度和图像尺寸等字段。驱动可能在行尾留出额外字节，应用逐行寻址时应以实际返回的行跨度为准。

以 1280 像素宽的紧凑 RAW10 为例，有效行长 1600 字节。若内存跨度为 1664，每行多 64 字节，720 行每帧多占 46,080 字节。

## 实算 · 行对齐给每帧增加了多少字节

下表是教学算例，数值由以下 Python 3 程序计算。x 为对齐字节，y 为实际行长（B），z 为每帧填充（B）。

~~~python
from math import ceil, floor
for x in [16, 64, 128, 256]:
    y = ceil(1600/x)*x
    z = (y-1600)*720
    print(x, round(y, 4), round(z, 4))
~~~

| 对齐字节 | 实际行长（B） | 每帧填充（B） |
| ---: | ---: | ---: |
| 16 | 1600 | 0 |
| 64 | 1600 | 0 |
| 128 | 1664 | 46080 |
| 256 | 1792 | 138240 |

在 128 字节对齐下，每行偏差为 64 字节。到第 100 行起点已差 6400 字节，行号从零算起。先打印前几行的起始偏移，确认布局后再查色彩和 Bayer 顺序。

## 现场复核

在每行开头写入行号，按驱动返回的实际跨度读取下一行。若第一行正常、越往下偏移越大，优先比较紧凑行长和内存行距。CSI 有效载荷大小不能直接替代接收端分配的每行字节数。

## 技术资料与延伸阅读

- [61　V4L2｜单平面像素格式](https://docs.kernel.org/userspace-api/media/v4l/pixfmt-v4l2.html)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [09　V4L2｜紧凑型 RAW10](https://docs.kernel.org/userspace-api/media/v4l/pixfmt-srggb10p.html)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)

**同章阅读**　[047　跨域传感器时间差引起的投影偏移](cockpit-047.html)　·　[090　图像 DRC、传感器融合与编码损失的分离](cockpit-090.html)
