---
title: 025 · RK3588 上的视频原型与量产移植边界
date: 2026-12-24
category: 平台选型
tags: 芯片、模组与平台选型, Rockchip
summary: 用 RK3588 验证应用时，优先找可跨平台重复的任务，例如地图资源加载和布局计算。设备专用的媒体栈、显示接口与电源管理要另开验证项。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 01 章　芯片、模组与平台选型](sa8295p-01-platform.html#q025)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-025.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-025.svg" alt="RK3588板与8295板的路径对照" width="940" height="340"></a><figcaption>图 025　RK3588板与8295板的路径对照 · 分析示意</figcaption></figure>

保持图像为 1920 × 1080、每秒 30 帧。假设一条路径直接交付紧密排列的八位 4:2:0，另一条交付四字节 RGBA。即使解码时间相同，下游每多一次完整复制都会放大两边的差异。

## 公开案例与验证思路

**[Rockchip｜RK3588 数据简表](https://www.rock-chips.com/uploads/pdf/2022.8.26/191/Rockchip%20RK3588%20Brief%20Datasheet%20V1.0_20250828.pdf)**

瑞芯微发布的 RK3588 简表列出多媒体功能，第三方板厂仍需决定如何引出接口和交付驱动。用两套平台对照同一段素材时，先核对解码器实际输出的像素布局。

让原型和目标机处理同一段离线素材。核对输出格式和实际解码路径。如果一边走软件回退，这轮只能对比当前软件组合。

## 实算 · 两种像素格式的单向写入速率

下表是教学算例，数值由以下 Python 3 程序计算。x 为每秒帧数，y 为原格式（MB/s），z 为RGBA 写入（MB/s）。

~~~python
for x in [15, 24, 30, 60]:
    y = 1920*1080*x*1.5/1e6
    z = 1920*1080*x*4/1e6
    print(x, round(y, 4), round(z, 4))
~~~

| 每秒帧数 | 原格式（MB/s） | RGBA 写入（MB/s） |
| ---: | ---: | ---: |
| 15 | 46.656 | 124.416 |
| 24 | 74.6496 | 199.0656 |
| 30 | 93.312 | 248.832 |
| 60 | 186.624 | 497.664 |

表中只算单向写入。若测的是读写总和，先补上读取源面的流量。跑满四路时，检查转换由哪个单元执行、是否产生中间缓冲，避免将平台差异归到解码器。

## 现场复核

以同一段 1080p 短片贯穿两套板卡，记录解码输出、缩放输入和合成输入的格式。若原型只在转换到 RGBA 后才能显示，应把中间图面的读写也放进迁移预算。色彩范围和帧序要与原始片段逐帧核对。

## 技术资料与延伸阅读

- [37　Rockchip｜RK3588 数据简表](https://www.rock-chips.com/uploads/pdf/2022.8.26/191/Rockchip%20RK3588%20Brief%20Datasheet%20V1.0_20250828.pdf)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[028　MT8195 预研中的软件支持周期缺口](cockpit-028.html)　·　[034　从 Intel 产品代号到独显整机功耗](cockpit-034.html)
