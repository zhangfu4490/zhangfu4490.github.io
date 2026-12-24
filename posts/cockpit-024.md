---
title: 024 · 异构推理按批提交时的首包等待
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, ALSA
summary: 一次语音交互包含音频收集、特征计算、推理和界面反馈。各模块单次都很快，模块之间仍可能积累整帧等待。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q024)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-024.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-024.svg" alt="从音频采样到界面反馈" width="940" height="340"></a><figcaption>图 024　从音频采样到界面反馈 · 分析示意</figcaption></figure>

以首包到达为零点，按固定周期攒足若干包后再推理。首包等待最长，末包几乎不等待。只要后级持续跟得上，就可以直接求同一批内各包的平均等待。

## 公开案例与验证思路

**[ALSA｜PCM 时间戳](https://www.kernel.org/doc/html/latest/sound/designs/timestamping.html)**

ALSA 的 PCM 时间信息区分应用写入、DMA 位置与链路侧时间。用应用收到一批数据的时刻代表声音第一次到达，会漏掉前面的缓存等待。

某段采集每 20 ms 交付一包，后级攒满五包才处理。首包额外等了 80 ms。先测批量策略，再决定是否值得换更快的处理器。

## 实算 · 批量推理前的首包与平均等待

下表是教学算例，数值由以下 Python 3 程序计算。x 为每批包数，y 为首包等待（ms），z 为平均等待（ms）。

~~~python
for x in [1, 2, 5, 8]:
    y = (x-1)*20
    z = y/2
    print(x, round(y, 4), round(z, 4))
~~~

| 每批包数 | 首包等待（ms） | 平均等待（ms） |
| ---: | ---: | ---: |
| 1 | 0 | 0 |
| 2 | 20 | 10 |
| 5 | 80 | 40 |
| 8 | 140 | 70 |

每包间隔 20 ms，八包一批会让最早数据多等 140 ms。减小批量后应同时看模型调用次数和处理耗时。若队列不断增长，批内等待已经不足以解释全部延迟。

## 现场复核

假定每 20 ms 收到一个包，五包一组时首包会等 80 ms。若首包期限为 60 ms，即使推理瞬间完成也已超时。可以设置最大等待时间提前提交小批次，再比较设备利用率和超期率。

## 技术资料与延伸阅读

- [62　ALSA｜PCM 时间戳](https://www.kernel.org/doc/html/latest/sound/designs/timestamping.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)

**同章阅读**　[011　Hexagon 卸载收益与算子间的数据搬运](cockpit-011.html)　·　[004　低 CPU 占用下的预览卡顿与调度等待](cockpit-004.html)
