---
title: 099 · SA8775 的 72 TOPS 说法与八路视觉预算
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, SA8775, TOPS, CPU
summary: 将 72 TOPS 当成待核对的输入。检查它是否合计多个引擎、是否依赖稀疏性，以及这些引擎能否同时被同一任务使用。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q099)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-099.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-099.svg" alt="视频路数与单帧模型的汇合关系" width="940" height="340"></a><figcaption>图 099　视频路数与单帧模型的汇合关系 · 分析示意</figcaption></figure>

将 72 TOPS 暂作理想上限，固定八路、每路每秒三十帧。令单帧操作量变化，按十进制单位折算利用率下界。模型和芯片需采用相同的乘加计数约定。

## 公开案例与验证思路

**[Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)**

Ride SX 规格把 CPU、GPU 和 AI 资源分别列项。为一个摄像头模型选执行目标时，应先验证运行时是否支持对应算子，不能把不参与执行的引擎算入分母。

若场景每秒处理 8 路 × 30 帧，每帧 50 GOP，则需求为 12 TOPS 等效计算。还须验证每帧的截止时间、访存和可用精度。

## 实算 · 八路视觉模型的计算量与峰值占比

下表是教学算例，数值由以下 Python 3 程序计算。x 为单帧运算量（GOP），y 为计算需求（TOPS），z 为峰值占比（%）。

~~~python
for x in [25, 50, 150, 300]:
    y = 8*30*x/1000
    z = y/72*100
    print(x, round(y, 4), round(z, 4))
~~~

| 单帧运算量（GOP） | 计算需求（TOPS） | 峰值占比（%） |
| ---: | ---: | ---: |
| 25 | 6 | 8.3333 |
| 50 | 12 | 16.6667 |
| 150 | 36 | 50 |
| 300 | 72 | 100 |

300 GOP 一帧时，需求恰好等于假设峰值，无法为数据转换和调度预留时间。用运行时分段记录核对回退至 CPU 的节点，再用整段回放的过期帧比例验证性能。

## 现场复核

把每帧 50 GOP 的模型单独跑一次，再以八路错峰和八路同时到达两种方式回放。两组平均需求相同，排队峰值可能差很多。按通道统计每秒在期限内完成的帧数，防止某一路被长期推迟。

## 技术资料与延伸阅读

- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)

**同章阅读**　[109　Kryo 的 DMIPS 与多核应用的加速上限](cockpit-109.html)　·　[079　Kryo、Hexagon 与 GPU 的跨帧流水调度](cockpit-079.html)
