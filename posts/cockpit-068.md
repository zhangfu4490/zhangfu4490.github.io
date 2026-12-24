---
title: 068 · 车内多任务 AI 的不可抢占区段与语音延迟
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, ONNX Runtime
summary: 单独执行语音或图像模型时，模型可以独占后端。并行运行时，权重驻留、队列深度和任务切换也会影响首次响应。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q068)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-068.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-068.svg" alt="视觉任务与语音请求的汇合关系" width="940" height="340"></a><figcaption>图 068　视觉任务与语音请求的汇合关系 · 分析示意</figcaption></figure>

以不能抢占的一段视觉任务为例，语音到达时只能等当前任务完成。若到达相位在这段内均匀分布，平均剩余等待是该段长度的一半。拆小任务还会引入调度成本。

## 公开案例与验证思路

**[ONNX Runtime｜执行提供程序](https://onnxruntime.ai/docs/execution-providers/)**

ONNX Runtime 允许计算图由不同执行后端处理。若两套模型共用同一后端，应用线程并行提交也可能在设备内部串行，尤其要注意长算子占用。

先预热两项任务，再让语音请求随机插入持续图像处理中。比较插入前后的语音等待和相机帧龄，并记录是否发生模型重新加载。

## 实算 · 视觉占用期间的语音等待上限

下表是教学算例，数值由以下 Python 3 程序计算。x 为连续执行（ms），y 为平均响应（ms），z 为最坏响应（ms）。

~~~python
for x in [4, 10, 20, 40]:
    y = 7+x/2
    z = 7+x
    print(x, round(y, 4), round(z, 4))
~~~

| 连续执行（ms） | 平均响应（ms） | 最坏响应（ms） |
| ---: | ---: | ---: |
| 4 | 9 | 11 |
| 10 | 12 | 17 |
| 20 | 17 | 27 |
| 40 | 27 | 47 |

语音自身执行 7 ms。40 ms 的视觉区段可让最坏响应上升到 47 ms。若目标为 25 ms，最长连续占用应控制在 18 ms 以内，随后另验切分是否让视频掉帧。

## 现场复核

让同一条语音请求在视觉任务开始前、刚开始后和结束前三个位置到达。对照三次等待时间判断长尾是否来自不可抢占区段。缩小视觉批次后应同时检查推理吞吐和语音响应，避免只把代价移到另一端。

## 技术资料与延伸阅读

- [64　ONNX Runtime｜执行提供程序](https://onnxruntime.ai/docs/execution-providers/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [33　MediaTek｜Dimensity Auto C-X1 系列](https://www.mediatek.com/press-room/mediatek-brings-advanced-ai-capabilities-to-vehicles-with-new-dimensity-auto-cockpit-chipsets-enabled-by-nvidia-technology)

**同章阅读**　[050　QCS8550 算法移植到车机后的算子回退](cockpit-050.html)　·　[099　SA8775 的 72 TOPS 说法与八路视觉预算](cockpit-099.html)
