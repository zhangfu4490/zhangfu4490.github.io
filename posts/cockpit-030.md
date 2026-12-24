---
title: 030 · 区分 TOPS、浮点吞吐与前处理像素率
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, TOPS, ONNX Runtime
summary: 整数运算峰值、浮点吞吐和图像尺寸分属不同计量体系。标注数据精度、稀疏假设和乘加计数规则，才有条件进行同类比较。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q030)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-030.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-030.svg" alt="浮点模型与整数量化的分支关系" width="940" height="340"></a><figcaption>图 030　浮点模型与整数量化的分支关系 · 分析示意</figcaption></figure>

假设原图为宽高比 16 比 9，模型始终处理 640 × 360。传感器输入增加时，缩放器读入像素随尺寸增长，而固定输入的模型调用数只跟视频帧率有关。

## 公开案例与验证思路

**[ONNX Runtime｜模型量化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)**

ONNX Runtime 的量化文档区分静态和动态量化。运行时计算量化参数本身也有成本，比较整型与浮点路径时必须把转换前后的工作算完整。

输入从 640 × 360 改到 1280 × 720，像素数变为四倍。固定模型输入若仍为 640 × 360，新增成本可能主要落在缩放和取流。

## 实算 · 缩放前后的像素处理量

下表是教学算例，数值由以下 Python 3 程序计算。x 为源图宽度，y 为源像素百万每秒，z 为相对输入倍数。

~~~python
for x in [640, 1280, 1920, 2560]:
    y = x*(x*9/16)*30/1e6
    z = y/(640*360*30/1e6)
    print(x, round(y, 4), round(z, 4))
~~~

| 源图宽度 | 源像素百万每秒 | 相对输入倍数 |
| ---: | ---: | ---: |
| 640 | 6.912 | 1 |
| 1280 | 27.648 | 4 |
| 1920 | 62.208 | 9 |
| 2560 | 110.592 | 16 |

源宽 1920 时，缩放前每秒读入的像素是模型输入的九倍。若量化后执行快了而总耗时未变，检查缩放、数据类型转换和后处理三段，分别比较实际字节数。

## 现场复核

先把模型输入固定在 640 × 360，逐级增加源图尺寸。如果推理时长不动而端到端耗时增加，检查缩放和格式转换。第二轮固定源图只更换模型，分别记录整数、浮点及回退算子，避免混合计数。

## 技术资料与延伸阅读

- [65　ONNX Runtime｜模型量化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)

**同章阅读**　[055　MT8678、MT8628 与 8295 的量化误差对照](cockpit-055.html)　·　[086　MT8678 与 SA8295P 模型输出的分类边界](cockpit-086.html)
