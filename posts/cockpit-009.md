---
title: 009 · 座舱与辅助驾驶共用平台时的双重时限
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, Qualcomm
summary: 座舱交互关注反馈、吞吐和画面连续性。辅助驾驶还需在规定工作条件下验证截止时间与隔离。两组硬性条件要分别列出。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q009)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-009.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-009.svg" alt="座舱输入与辅驾输入的路径对照" width="940" height="340"></a><figcaption>图 009　座舱输入与辅驾输入的路径对照 · 分析示意</figcaption></figure>

用两个任务画出最不利的重叠窗口。座舱动画允许跨一帧与传感处理必须按时完成，是两个独立约束。任何一条余量为负都应记录，不能让另一条的富余抵消它。

## 公开案例与验证思路

**[Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)**

高通 Ride Flex 的公开定位是让不同关键程度的任务在共享硬件上运行，并提供资源隔离与服务质量机制。这意味着评审需要一份明确的干扰负载清单。

先按接口、软件支持和项目要求筛除不合格项，再给通过者评成本。某一项硬性条件未知时，标为待证，不能用平均分弥补。

## 实算 · 两类任务各自还能等多久

下表是教学算例，数值由以下 Python 3 程序计算。x 为附加等待（ms），y 为座舱余量（ms），z 为感知余量（ms）。

~~~python
for x in [0, 2, 4, 6]:
    y = 16.67-11-x
    z = 20-17-x
    print(x, round(y, 4), round(z, 4))
~~~

| 附加等待（ms） | 座舱余量（ms） | 感知余量（ms） |
| ---: | ---: | ---: |
| 0 | 5.67 | 3 |
| 2 | 3.67 | 1 |
| 4 | 1.67 | -1 |
| 6 | -0.33 | -3 |

给座舱与感知分别设定 16.67 和 20 ms 的教学期限。额外竞争 4 ms 时只有感知越界。先按共享资源定位阻塞，再重放错峰负载，区分并发冲突和单任务本身过慢。

## 现场复核

将同一轮回放中的每个显示周期与感知周期按时间重叠关系配对。只统计其中一端超期的样本，再与两端同时超期的样本分开。若共同时段明显集中，优先寻找共同的带宽或调度依赖。

## 技术资料与延伸阅读

- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [32　NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)

**同章阅读**　[038　小米 SU7 与特斯拉类座舱的弱网体验对照](cockpit-038.html)　·　[100　融合域控中显示与感知并发的验收设计](cockpit-100.html)
