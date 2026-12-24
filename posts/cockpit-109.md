---
title: 109 · Kryo 的 DMIPS 与多核应用的加速上限
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, Kryo, Linux
summary: DMIPS 来自特定整数基准。即使给出八核总分，仍缺少应用里的串行比例、内存等待、图形任务和同步开销。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q109)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-109.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-109.svg" alt="并行工作甲与并行工作乙的分支关系" width="940" height="340"></a><figcaption>图 109　并行工作甲与并行工作乙的分支关系 · 分析示意</figcaption></figure>

用固定工作量的加速模型拆出串行段。假设一次任务单核耗时 40 ms，其中 10 ms 无法拆分，其余部分可理想均分。把最后结果与六十帧应用可用的时间对照。

## 公开案例与验证思路

**[Linux｜CPUFreq 策略域](https://docs.kernel.org/admin-guide/pm/cpufreq.html)**

Linux CPUFreq 用策略对象管理共享性能控制能力的处理器。并行基准跑分时，多条工作线程可能处在同一个调频策略下，独立线程数与独立频率控制域数量并不相等。

假设任务中 25% 必须串行，余下能在八核完美并行。理想加速上限为 1 ÷ (0.25 + 0.75 ÷ 8)，约 2.91 倍，还未考虑调度成本。

## 实算 · 四十毫秒任务的多核加速上限

下表是教学算例，数值由以下 Python 3 程序计算。x 为工作核数，y 为总耗时（ms），z 为理论加速倍数。

~~~python
for x in [1, 2, 4, 8]:
    y = 10+30/x
    z = 40/y
    print(x, round(y, 4), round(z, 4))
~~~

| 工作核数 | 总耗时（ms） | 理论加速倍数 |
| ---: | ---: | ---: |
| 1 | 40 | 1 |
| 2 | 25 | 1.6 |
| 4 | 17.5 | 2.2857 |
| 8 | 13.75 | 2.9091 |

四核需要 17.5 ms，八核降至 13.75 ms。若八核实测仍有 20 ms，应通过调度轨迹区分线程未同时运行、任务分配不均和尾部等待。只用平均分数无法指明优化位置。

## 现场复核

分别将线程池限制为一、二、四、八个工作线程，保持输入和输出内容一致。用单线程时长除以每档实际完成时间得到加速比。若四线程后曲线趋平，可按阶段分解屏障等待、串行准备和工作不均。

## 技术资料与延伸阅读

- [59　Linux｜CPUFreq 策略域](https://docs.kernel.org/admin-guide/pm/cpufreq.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)

**同章阅读**　[079　Kryo、Hexagon 与 GPU 的跨帧流水调度](cockpit-079.html)　·　[099　SA8775 的 72 TOPS 说法与八路视觉预算](cockpit-099.html)
