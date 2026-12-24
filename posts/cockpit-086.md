---
title: 086 · MT8678 与 SA8295P 模型输出的分类边界
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, MT8678, SA8295P, ONNX Runtime
summary: 同一模型文件在不同工具链中可能走不同算子实现。报告编译结果、量化校准集、运行时版本和实际启用的后端。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q086)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-086.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-086.svg" alt="原模型与量化模型的路径对照" width="940" height="340"></a><figcaption>图 086　原模型与量化模型的路径对照 · 分析示意</figcaption></figure>

若两个候选类别的分数非常接近，小误差也可能使排序翻转。固定前两名的原始差值，让误差向相反方向作用。把风险样本单独列出，用来检查量化后行为。

## 公开案例与验证思路

**[ONNX Runtime｜模型量化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)**

ONNX Runtime 的量化说明提供了比较浮点与量化中间值的调试方法。对于 MT8678 和 SA8295P，跨工具链对照时应保留同一份经过预处理的输入。

以同一批 100 个输入做逐例对照。先查输出差异最大的五个样本，再比较同等质量下的延迟中位数与尾部延迟。

## 实算 · 两类分差从领先到翻转的临界点

下表是教学算例，数值由以下 Python 3 程序计算。x 为单侧扰动，y 为剩余分差，z 为严格翻转。

~~~python
for x in [0.001, 0.005, 0.01, 0.02]:
    y = 0.02-2*x
    z = int(y<0)
    print(x, round(y, 4), round(z, 4))
~~~

| 单侧扰动 | 剩余分差 | 严格翻转 |
| ---: | ---: | ---: |
| 0.001 | 0.018 | 0 |
| 0.005 | 0.01 | 0 |
| 0.01 | 0 | 0 |
| 0.02 | -0.02 | 1 |

原始分差为 0.02。两侧各偏 0.01 时出现平局，再增大才反转。平局还涉及实现的排序规则。若差异集中在近似平局样本，先核对精度和校准集，再讨论执行加速。

## 现场复核

优先挑出第一名与第二名分数最接近的样本。在两个运行时分别导出同一层的输出并检查排序。若只在最终排名变化，比较并列处理与阈值规则。若差异从第一层出现，复查归一化、通道顺序和量化尺度。

## 技术资料与延伸阅读

- [65　ONNX Runtime｜模型量化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[055　MT8678、MT8628 与 8295 的量化误差对照](cockpit-055.html)　·　[030　区分 TOPS、浮点吞吐与前处理像素率](cockpit-030.html)
