---
title: 070 · 从多核总量推导串行瓶颈和任务预算
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, Perfetto
summary: 四个可并发核心在 100 ms 窗口里最多提供 400 核毫秒。假设三项任务用了 140、80 和 60 核毫秒，合计占这个时间预算的 70%。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q070)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-070.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-070.svg" alt="串行线程与并行任务的分支关系" width="940" height="340"></a><figcaption>图 070　串行线程与并行任务的分支关系 · 分析示意</figcaption></figure>

假设关键路径先串行执行 18 ms，再把剩余 96 核毫秒工作理想均分。核心增加只会压缩第二段。并行区段完成后，最慢分支决定何时能继续。

## 公开案例与验证思路

**[Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)**

Perfetto 的调度轨道能显示某条关键线程是否真的在运行。整机利用率描述所有核的累计占用，不能直接回答一条串行任务何时能够交付。

若 UI 的关键工作必须串行执行，空闲核心未必能帮它赶上下一帧。另看关键线程最长连续执行时间和可运行等待。

## 实算 · 并行加速后的整体核心利用率

下表是教学算例，数值由以下 Python 3 程序计算。x 为可用核心数，y 为完成时间（ms），z 为整体利用率（%）。

~~~python
for x in [1, 2, 4, 8]:
    y = 18+96/x
    z = 100*114/(x*y)
    print(x, round(y, 4), round(z, 4))
~~~

| 可用核心数 | 完成时间（ms） | 整体利用率（%） |
| ---: | ---: | ---: |
| 1 | 114 | 100 |
| 2 | 66 | 86.3636 |
| 4 | 42 | 67.8571 |
| 8 | 30 | 47.5 |

八核时工作只需 30 ms，但整体利用率约 47.5%。空闲来自其他核等待串行阶段。若想继续降低时长，优先缩短 18 ms 的共同前置工作，之后才是优化任务分块。

## 现场复核

假设任务有 18 ms 串行工作和 96 核毫秒可均分工作。画出八核时间轴，串行段另外七核空闲。若目标是 25 ms 内完成，单纯增加到八核仍不够，应先找能与串行段重叠的数据准备。

## 技术资料与延伸阅读

- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[024　异构推理按批提交时的首包等待](cockpit-024.html)　·　[011　Hexagon 卸载收益与算子间的数据搬运](cockpit-011.html)
