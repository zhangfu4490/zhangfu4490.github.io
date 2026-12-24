---
title: 032 · 低平均负载下周期任务错过截止时间的原因
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, CPU, Perfetto
summary: 一个每 10 ms 唤醒一次、每次计算 2 ms 的任务，平均只占单核 20%。如果有一次等待调度 9 ms，本轮响应时间已达 11 ms。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q032)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-032.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-032.svg" alt="从周期定时到截止判定" width="940" height="340"></a><figcaption>图 032　从周期定时到截止判定 · 分析示意</figcaption></figure>

设相对期限为 10 ms，执行预算为 2 ms。将每次唤醒后的抢占时间并入等待，再从期限扣除。若唤醒本身就迟到，还应从原计划时刻而非实际唤醒点计时。

## 公开案例与验证思路

**[Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)**

Perfetto 的 CPU 调度轨道能区分运行与可运行等待。同一条任务在不同核心间迁移时，沿线程标识跟踪，才能看见被切走后到再次运行之间的空洞。

统计每轮计划唤醒、实际运行、完成时刻和截止时间。把迟到样本与同期长任务对齐，观察可运行等待和阻塞等待各占多少。

## 实算 · 十毫秒周期内的剩余时间

下表是教学算例，数值由以下 Python 3 程序计算。x 为等待（ms），y 为完成耗时（ms），z 为剩余预算（ms）。

~~~python
for x in [0, 5, 8, 9, 12]:
    y = x+2
    z = 10-y
    print(x, round(y, 4), round(z, 4))
~~~

| 等待（ms） | 完成耗时（ms） | 剩余预算（ms） |
| ---: | ---: | ---: |
| 0 | 2 | 8 |
| 5 | 7 | 3 |
| 8 | 10 | 0 |
| 9 | 11 | -1 |
| 12 | 14 | -4 |

等待 8 ms 时恰好到期。多等 1 ms 就破坏期限，即便平均 CPU 利用率仍然很低。逐个标记负余量样本，检查是否集中在同一段图像处理或日志落盘期间。

## 现场复核

用相同的后台工作总量构造两种排布，一种分散到整个周期，另一种紧贴前台任务唤醒时刻。比较前台等待的高分位和最长连续超期次数。只要工作量相同，平均利用率就可能几乎不变。

## 技术资料与延伸阅读

- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)

**同章阅读**　[024　异构推理按批提交时的首包等待](cockpit-024.html)　·　[011　Hexagon 卸载收益与算子间的数据搬运](cockpit-011.html)
