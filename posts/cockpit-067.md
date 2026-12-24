---
title: 067 · 多窗口并发时的冷态峰值与稳态上限
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, Android, AOSP
summary: 给同一场景逐步增加独立视频窗口，记录每级实际输出帧率、热状态和内存压力。升档时保留足够的稳定观察时间。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q067)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-067.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-067.svg" alt="从视频窗口到稳态帧率" width="940" height="340"></a><figcaption>图 067　从视频窗口到稳态帧率 · 分析示意</figcaption></figure>

设单路目标为 30 帧/秒，冷态和稳态可完成的总帧数不同。假定各路公平分配预算，求出每路能得到的帧数。真实设备还要记录最低一路，避免平均值掩盖局部饥饿。

## 公开案例与验证思路

**[AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)**

Android 热管理可能在持续负载后降低可用性能。短时间内同时打开多个窗口只能证明启动成功，具体持续能力需要观察热状态稳定后的输出。

若第四个窗口打开后前三个窗口全部降帧，退回三个再测。区分可瞬时启动的数量、满足质量的数量和长时间可维持的数量。

## 实算 · 冷态和稳态下的每路帧率

下表是教学算例，数值由以下 Python 3 程序计算。x 为并发窗口，y 为冷态每路帧率，z 为稳态每路帧率。

~~~python
for x in [2, 3, 4, 5]:
    y = min(30,135/x)
    z = min(30,100/x)
    print(x, round(y, 4), round(z, 4))
~~~

| 并发窗口 | 冷态每路帧率 | 稳态每路帧率 |
| ---: | ---: | ---: |
| 2 | 30 | 30 |
| 3 | 30 | 30 |
| 4 | 30 | 25 |
| 5 | 27 | 20 |

冷态总能力假设为 135 帧/秒，热稳态为 100。四路时冷态都能达到 30，稳态仅得 25。退回三路再次观察恢复速度，判断是否需要在场景进入前预留热余量。

## 现场复核

由两路逐步加到五路，每档分别保留刚启动和温度稳定后的结果。统计每一路最慢的帧间隔，防止总帧率达标却由某个窗口承担全部丢帧。再逆序减载，检查恢复频率与升温时是否存在差异。

## 技术资料与延伸阅读

- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)

**同章阅读**　[069　跨制程平台的每千帧能耗与持续性能](cockpit-069.html)　·　[073　30 TOPS 与 5 nm 背后的整机推理成本](cockpit-073.html)
