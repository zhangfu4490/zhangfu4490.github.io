---
title: 079 · Kryo、Hexagon 与 GPU 的跨帧流水调度
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, Kryo, Hexagon, GPU
summary: Ride SX 4.0 资料列有 Kryo、Adreno 和 Hexagon。按任务依赖划分工作，比把所有可并行任务一次性提交给最快后端更容易找瓶颈。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q079)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-079.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-079.svg" alt="从视觉输入到可视结果" width="940" height="340"></a><figcaption>图 079　从视觉输入到可视结果 · 分析示意</figcaption></figure>

把预处理、推理、叠加分配给独立的执行单元。一个请求依次经历 4、9、3 ms。忽略传输和资源冲突时，第一帧要走完全程，其后每隔最慢阶段的时间可出一帧。

## 公开案例与验证思路

**[Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)**

Ride SX 的公开计算资源包括 Kryo、Adreno 和 Hexagon。异构方案中，同一个帧号的预处理必须先于该帧的推理，跨帧才可能让两个执行单元同时工作。

将图像转换和推理分别记录提交、开始、结束三个时间点。如果执行短、提交后等待长，优先检查共享后端调度和队列深度。

## 实算 · 三段流水处理十帧的总用时

下表是教学算例，数值由以下 Python 3 程序计算。x 为输入帧数，y 为串行总长（ms），z 为流水总长（ms）。

~~~python
for x in [1, 2, 5, 10]:
    y = 16*x
    z = 16+(x-1)*9
    print(x, round(y, 4), round(z, 4))
~~~

| 输入帧数 | 串行总长（ms） | 流水总长（ms） |
| ---: | ---: | ---: |
| 1 | 16 | 16 |
| 2 | 32 | 25 |
| 5 | 80 | 52 |
| 10 | 160 | 97 |

十帧串行要 160 ms，流水约 97 ms。第一帧仍需 16 ms。若优化目标是首次交互响应，应沿单帧关键路径排查；若目标是持续处理能力，优先缩短九毫秒阶段。

## 现场复核

画出三条执行时间轴，把第一帧的 4 ms 预处理、9 ms 推理和 3 ms 叠加依次放上去。再从第四毫秒开始安排第二帧。若两帧共用不可修改的临时空间，必须等待归还或增加独立缓冲，理论吞吐才有实现条件。

## 技术资料与延伸阅读

- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)

**同章阅读**　[109　Kryo 的 DMIPS 与多核应用的加速上限](cockpit-109.html)　·　[070　从多核总量推导串行瓶颈和任务预算](cockpit-070.html)
