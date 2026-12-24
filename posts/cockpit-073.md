---
title: 073 · 30 TOPS 与 5 nm 背后的整机推理成本
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, TOPS, ONNX Runtime
summary: 把这两个数字当成待验证的宣传口径。前者需要精度、计数方法与工作频率，后者没有描述整机散热和外围耗电。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q073)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-073.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-073.svg" alt="峰值口径与实际路径的路径对照" width="940" height="340"></a><figcaption>图 073　峰值口径与实际路径的路径对照 · 分析示意</figcaption></figure>

以待核对的 30 TOPS 为思想实验，令一次任务等效运算量为 60 GOP。固定非计算部分为 6 ms，计算段按能达到峰值的比例折算。即使无限加快计算，固定部分也不会消失。

## 公开案例与验证思路

**[ONNX Runtime｜输入输出绑定](https://onnxruntime.ai/docs/performance/tune-performance/iobinding.html)**

ONNX Runtime 的输入输出绑定案例说明，一次推理调用可能连同主机和设备的数据转移一起计时。只看到执行后端的峰值，无法推断这段转移需要多久。

假设同一任务每秒稳定完成 40 次，板级平均功率为 10 W，则每次分摊 0.25 J。只在任务质量相同、功率边界相同的条件下对比。

## 实算 · 峰值达成率与单次请求时长

下表是教学算例，数值由以下 Python 3 程序计算。x 为峰值达成率（%），y 为计算时间（ms），z 为单请求总长（ms）。

~~~python
for x in [10, 25, 50, 100]:
    y = 60/(30*x/100)
    z = 6+y
    print(x, round(y, 4), round(z, 4))
~~~

| 峰值达成率（%） | 计算时间（ms） | 单请求总长（ms） |
| ---: | ---: | ---: |
| 10 | 20 | 26 |
| 25 | 8 | 14 |
| 50 | 4 | 10 |
| 100 | 2 | 8 |

从一半峰值提高到全部峰值，计算时间由 4 降到 2 ms，总时间只从 10 降到 8 ms。接下来应看数据复制、算子回退与排队。该曲线不包含任何制程到频率的换算。

## 现场复核

把一次请求拆成固定的 6 ms 准备与收尾，以及按峰值达成率变化的 60 GOP 计算。再给同一窗口加上整机输入功率测量。若加速后每次请求用时缩短，但高频运行功率升高，需重新算单次能量。

## 技术资料与延伸阅读

- [63　ONNX Runtime｜输入输出绑定](https://onnxruntime.ai/docs/performance/tune-performance/iobinding.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)

**同章阅读**　[088　从模型完成量估算加速后端的有效吞吐](cockpit-088.html)　·　[006　Arm 平台短任务的能效与空闲成本](cockpit-006.html)
