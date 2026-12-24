---
title: 055 · MT8678、MT8628 与 8295 的量化误差对照
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, MT8678, MT8628, ONNX Runtime
summary: 联发科座舱产品页列出 MT8678 与 MT8628。选择同一套应用并不足以消除差异，后台服务、分辨率和模型后端也要对齐。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q055)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-055.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-055.svg" alt="相同输入与相同输入的路径对照" width="940" height="340"></a><figcaption>图 055　相同输入与相同输入的路径对照 · 分析示意</figcaption></figure>

先比较输入张量的数值区间与通道顺序，再看首个偏差超过阈值的中间节点。若只抽取分类第一名，分数变化较大但尚未翻转名次的样本会被漏掉。

## 公开案例与验证思路

**[ONNX Runtime｜模型量化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)**

ONNX Runtime 的量化调试提供对照浮点模型与量化模型中间激活的方法。这一思路也适合核对 MT8678、MT8628 与 8295 不同工具链的输出偏差。

准备同一输入的三份记录，分别标注 CPU、图形和 AI 阶段的起止时间。若某平台缺少目标后端，把回退耗时单列。

## 实算 · 不同量化步长下的重建误差

下表是教学算例，数值由以下 Python 3 程序计算。x 为量化步长，y 为重建值，z 为绝对误差。

~~~python
for x in [0.1, 0.05, 0.02, 0.01]:
    y = round(0.373/x)*x
    z = abs(0.373-y)
    print(x, round(y, 4), round(z, 4))
~~~

| 量化步长 | 重建值 | 绝对误差 |
| ---: | ---: | ---: |
| 0.1 | 0.4 | 0.027 |
| 0.05 | 0.35 | 0.023 |
| 0.02 | 0.38 | 0.007 |
| 0.01 | 0.37 | 0.003 |

把标量 0.373 映射到等距格点，假设零点为零、无饱和。最近舍入时，误差上界是半个步长，但单个样本未必每次都改善。评估时另看整批分位数和超出表示范围的比例。

## 现场复核

用一组靠近判定阈值的标量替换固定输入，记录量化前、反量化后和最终类别。再补零点、极值与超范围样本。若单点误差变小但类别变化更多，需检查校准集分布及分界附近的样本密度。

## 技术资料与延伸阅读

- [65　ONNX Runtime｜模型量化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[086　MT8678 与 SA8295P 模型输出的分类边界](cockpit-086.html)　·　[030　区分 TOPS、浮点吞吐与前处理像素率](cockpit-030.html)
