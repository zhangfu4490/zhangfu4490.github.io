---
title: 088 · 从模型完成量估算加速后端的有效吞吐
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, TOPS, CPU, ONNX Runtime
summary: 假设宣传峰值为 30 TOPS，某模型以相同计数口径每次需 60 GOP，每秒完成 25 次，则实际完成的是 1.5 TOPS 等效工作量。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q088)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-088.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-088.svg" alt="从模型运算量到峰值比值" width="940" height="340"></a><figcaption>图 088　从模型运算量到峰值比值 · 分析示意</figcaption></figure>

用两个口径比较，一列是所有模型任务的等效工作量，另一列只计目标后端承担的比例。保持模型大小和输出速度不变，改变分配比例，就能看到同一端到端结果背后存在不同执行结构。

## 公开案例与验证思路

**[ONNX Runtime｜执行提供程序](https://onnxruntime.ai/docs/execution-providers/)**

ONNX Runtime 将可执行子图分配给不同后端。按整个模型的运算量反推某个专用加速器的利用率，会把 CPU 回退和其他设备完成的工作算到同一单元头上。

两者相除为 5%。这只是简化比值，不能直接称为硬件利用率。先核对精度、稀疏性、算子回退、带宽和空闲窗口。

## 实算 · 剔除其他执行端后的等效吞吐

下表是教学算例，数值由以下 Python 3 程序计算。x 为目标后端占比（%），y 为后端等效算力（TOPS），z 为峰值占比（%）。

~~~python
for x in [25, 50, 80, 100]:
    y = 60*25*x/100/1000
    z = 100*y/30
    print(x, round(y, 4), round(z, 4))
~~~

| 目标后端占比（%） | 后端等效算力（TOPS） | 峰值占比（%） |
| ---: | ---: | ---: |
| 25 | 0.375 | 1.25 |
| 50 | 0.75 | 2.5 |
| 80 | 1.2 | 4 |
| 100 | 1.5 | 5 |

每次 60 GOP，每秒 25 次。目标后端承担八成时，等效工作为 1.2 TOPS，占假定峰值 4%。只有性能计数器和时间占用证据才能进一步解释硬件忙碌程度。

## 现场复核

用运行时图分区报告统计由目标后端实际执行的操作量，再乘有效输出速率。把未使用该后端的部分单列。这个方法衡量的是模型等效工作，无法直接得出执行单元物理忙碌的周期比例。

## 技术资料与延伸阅读

- [64　ONNX Runtime｜执行提供程序](https://onnxruntime.ai/docs/execution-providers/)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)

**同章阅读**　[073　30 TOPS 与 5 nm 背后的整机推理成本](cockpit-073.html)　·　[006　Arm 平台短任务的能效与空闲成本](cockpit-006.html)
