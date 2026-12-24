---
title: 100 · 融合域控中显示与感知并发的验收设计
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, Qualcomm
summary: 先列出多屏、多摄、推理和系统监测各自的期限。将座舱高负载放在一个可重复的回放窗口，同时保留其他域的响应与故障记录。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q100)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-100.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-100.svg" alt="座舱帧时间与感知帧时间的分支关系" width="940" height="340"></a><figcaption>图 100　座舱帧时间与感知帧时间的分支关系 · 分析示意</figcaption></figure>

取一个每秒六十帧的显示任务和一个每秒三十帧的感知任务，基线耗时分别为 12 和 25 ms。让两端都遇到相同长度的额外等待，分别计算到各自截止点的余量。

## 公开案例与验证思路

**[Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)**

Ride Flex 公开方案涉及多类工作负载的隔离。评审隔离成效时，容易遗漏共享带宽上的排队影响。即使两个任务分属不同分区，也应并发回放相同输入。

依次做基线、只加显示、只加视觉和同时叠加。检查最慢帧发生时其他域是否也迟到。把相关性作为线索，再用单变量试验复核。

## 实算 · 共享等待带来的两种超期边界

下表是教学算例，数值由以下 Python 3 程序计算。x 为附加等待（ms），y 为显示余量（ms），z 为感知余量（ms）。

~~~python
for x in [0, 3, 5, 9]:
    y = 1000/60-12-x
    z = 1000/30-25-x
    print(x, round(y, 4), round(z, 4))
~~~

| 附加等待（ms） | 显示余量（ms） | 感知余量（ms） |
| ---: | ---: | ---: |
| 0 | 4.6667 | 8.3333 |
| 3 | 1.6667 | 5.3333 |
| 5 | -0.3333 | 3.3333 |
| 9 | -4.3333 | -0.6667 |

等待增加到 5 ms 时只有显示先超期。把问题缩小到首次超期的窗口，检查等待栅栏、内存访问和调度唤醒。若只看平均负载，两个任务同时繁忙的短窗口很容易被稀释。

## 现场复核

固定一段输入，让两路任务的开始相位从完全重合逐步错开。若超期只在某个相位区间集中，保留那一轮的调度轨迹。将相同负载拆到不同窗口再测，判断是否与突发访问重合有关。

## 技术资料与延伸阅读

- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)

**同章阅读**　[110　高通与联发科座舱升级中的迁移净收益](cockpit-110.html)　·　[066　用帧龄、输入反馈和连续性拆解座舱体验](cockpit-066.html)
