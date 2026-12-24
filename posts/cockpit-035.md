---
title: 035 · SA8775P 与 SA8295P 的缓存失效成本
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, SA8775P, SA8295P, CPU
summary: 外观相同的图形任务可能受 CPU 缓存、GPU 排队或内存争用限制。把工作集从小到大逐级扩大，保持访问方式和总操作量可比。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q035)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-035.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-035.svg" alt="固定工作集与扩大工作集的路径对照" width="940" height="340"></a><figcaption>图 035　固定工作集与扩大工作集的路径对照 · 分析示意</figcaption></figure>

把每次访问拆成固定命中成本与额外失效代价。在同一测试线程内交替运行不同工作集，避免尺寸增加正好伴随温升。随机访问与连续访问应分成两组。

## 公开案例与验证思路

**[Linux｜CPUFreq 策略域](https://docs.kernel.org/admin-guide/pm/cpufreq.html)**

Linux 用 CPUFreq 策略对象组织共享性能控制的 CPU。对比 SA8775P 与 SA8295P 上的内存访问时，即使测试线程保持不变，同策略域的邻居仍可能改变频率。

依次回放 1、4、16、64 MiB 的数据集。若每次访问耗时出现拐点，同时记录频率和内存流量。仅凭拐点不能断言缓存容量。

## 实算 · 一百万次串行访问的代价

下表是教学算例，数值由以下 Python 3 程序计算。x 为未命中率（%），y 为平均代价（ns），z 为百万次用时（ms）。

~~~python
for x in [1, 5, 15, 30]:
    y = 4+x/100*80
    z = y*1e6/1e6
    print(x, round(y, 4), round(z, 4))
~~~

| 未命中率（%） | 平均代价（ns） | 百万次用时（ms） |
| ---: | ---: | ---: |
| 1 | 4.8 | 4.8 |
| 5 | 8 | 8 |
| 15 | 16 | 16 |
| 30 | 28 | 28 |

设命中代价 4 ns、额外开销 80 ns，且访问严格串行。失效率 15% 时平均为 16 ns。真实硬件可并发处理访问，若实测小于模型值，检查预取和并发请求再讨论缓存。

## 现场复核

分别回放连续数组扫描和下一地址依赖上次结果的随机链。前者容易重叠访存，后者更接近串行算例。若两组未命中率相似而耗时不同，再检查预取、并发请求数和工作集是否超过可用缓存。

## 技术资料与延伸阅读

- [59　Linux｜CPUFreq 策略域](https://docs.kernel.org/admin-guide/pm/cpufreq.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)

**同章阅读**　[006　Arm 平台短任务的能效与空闲成本](cockpit-006.html)　·　[073　30 TOPS 与 5 nm 背后的整机推理成本](cockpit-073.html)
