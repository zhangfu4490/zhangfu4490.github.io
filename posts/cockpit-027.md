---
title: 027 · Orin X 与 8295 的有效完成量对照
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, SA8295P, NVIDIA
summary: 以两块候选设备为例，感知侧可测同一批图像的准确性与结果年龄，座舱侧测地图缩放的呈现延迟。两项回答不同问题。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q027)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-027.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-027.svg" alt="输入图像与路线动作的路径对照" width="940" height="340"></a><figcaption>图 027　输入图像与路线动作的路径对照 · 分析示意</figcaption></figure>

若要比较同一推理任务，为每份输出设置两道独立门槛，先核对结果是否正确，再核对是否及时。计算有效吞吐时用总观察时长作分母，保留失败请求消耗的时间。

## 公开案例与验证思路

**[NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)**

NVIDIA DRIVE AGX 的开发定位包含自动驾驶工作负载。SA8295P ADP 则可以围绕座舱显示做实验。两块开发平台的常用评价单位并不相同。

如果必须比较同一模型，固定输入、精度、前后处理与并发量，逐项标出不支持的算子。只计成功完成且质量达标的请求。

## 实算 · 剔除错误和过期结果后的吞吐

下表是教学算例，数值由以下 Python 3 程序计算。x 为正确但超时数，y 为有效结果数，z 为有效结果每秒。

~~~python
for x in [0, 7, 15, 30]:
    y = 96-x
    z = y/4
    print(x, round(y, 4), round(z, 4))
~~~

| 正确但超时数 | 有效结果数 | 有效结果每秒 |
| ---: | ---: | ---: |
| 0 | 96 | 24 |
| 7 | 89 | 22.25 |
| 15 | 81 | 20.25 |
| 30 | 66 | 16.5 |

100 次调用耗时四秒，其中四次不合格。另有 15 个正确结果超时时，有效吞吐只剩 20.25 次/秒。将这一列与原始 25 次/秒并排，才能发现单纯增加并发带来的排队风险。

## 现场复核

给每个请求保留输入编号、输出质量与完成时刻。一次结果同时错误又迟到时，只从总量中剔除一次。另做一张二维计数表，才能区分模型质量问题与排队问题，并避免把重复输出来的同一结果算两次。

## 技术资料与延伸阅读

- [32　NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[024　异构推理按批提交时的首包等待](cockpit-024.html)　·　[030　区分 TOPS、浮点吞吐与前处理像素率](cockpit-030.html)
