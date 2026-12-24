---
title: 002 · 从视频叠图看 SA8295P 的解码、绘制与合成
date: 2026-12-24
category: 平台选型
tags: 芯片、模组与平台选型, SA8295P, GPU, Adreno
summary: 导航界面有一块视频窗口。视频解码、地图绘制和最后的屏幕输出可以分由 VPU、GPU 与 DPU 完成。三项工作同时发生，瓶颈却可能只在其中一项。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 01 章　芯片、模组与平台选型](sa8295p-01-platform.html#q002)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-002.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-002.svg" alt="视频码流与地图指令的汇合关系" width="940" height="340"></a><figcaption>图 002　视频码流与地图指令的汇合关系 · 分析示意</figcaption></figure>

给两条输入贴上同一呈现周期的标记。若必须等两边完成，合成开始点由更晚到达的一边决定。串行相加会夸大耗时，单独看较快一侧又会漏掉等待。

## 公开案例与验证思路

**[Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)**

SA8295P 的开发资料把 Adreno 665 VPU、Adreno 695 GPU 与 DPU 1199 分列。画面上同一个视频窗口，内部可以先完成解码，再作为独立图层参与合成。

固定地图视角，依次暂停视频、隐藏视频层、移除解码器。三种操作保留的负载不同，分别观察哪一步恢复流畅。

## 实算 · 两路就绪后的合成余量

下表是教学算例，数值由以下 Python 3 程序计算。x 为地图耗时（ms），y 为合成结束（ms），z 为超预算时长（ms）。

~~~python
for x in [5, 9, 13, 17]:
    y = max(9,x)+2
    z = max(0,y-1000/60)
    print(x, round(y, 4), round(z, 4))
~~~

| 地图耗时（ms） | 合成结束（ms） | 超预算时长（ms） |
| ---: | ---: | ---: |
| 5 | 11 | 0 |
| 9 | 11 | 0 |
| 13 | 15 | 0 |
| 17 | 19 | 2.3333 |

视频固定 9 ms，合成另用 2 ms。将地图从 9 ms 压到 5 ms，呈现前的准备时间仍是 11 ms。对真实异步时间线，应以对应帧的就绪栅栏代替模型里的共同起点。

## 现场复核

制作一段带帧号的视频，地图层另叠独立计数。若视频号停在上一帧而地图仍连续刷新，优先对齐解码输出和取帧记录。两组计数一同停住时，再比较合成提交与实际呈现的间隔。

## 技术资料与延伸阅读

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[003　从开发板网口失联追到未装配的 PHY](cockpit-003.html)　·　[007　为多屏四摄座舱编制图面内存清单](cockpit-007.html)
