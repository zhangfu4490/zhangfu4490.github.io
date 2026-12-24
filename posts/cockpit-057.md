---
title: 057 · Adreno 图形负载跨过刷新周期时的掉帧
date: 2026-12-24
category: 显示图形
tags: 多屏显示与系统合成, Adreno, SA8295P, GPU
summary: SA8295P 开发平台资料列出 Adreno 695。若一张对照表把手机 GPU 型号直接套进车载方案，先回查板卡和驱动标识。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 04 章　多屏显示与系统合成](sa8295p-04-frames.html#q057)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-057.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-057.svg" alt="地图图层与视频图层的汇合关系" width="940" height="340"></a><figcaption>图 057　地图图层与视频图层的汇合关系 · 分析示意</figcaption></figure>

把每帧工作分成基础绘制和额外的客户端合成。先观察合成方式切换是否与长帧重合，再比较同一合成路径下两台样机的渲染成本。

## 公开案例与验证思路

**[AOSP｜硬件合成器 HAL](https://source.android.com/docs/core/graphics/hwc)**

Android HWC 在硬件与客户端合成之间分配图层。即使应用完全相同，不同显示控制器和驱动选择的图层组合也可能不同，因而 GPU 负载来源需要分解。

让 SA8155P 与 SA8295P 运行相同视角的地图，保持渲染比例一致。分别比较 GPU 完成时间和实际呈现时间，识别合成阶段的影响。

## 实算 · 额外合成跨过几个刷新周期

下表是教学算例，数值由以下 Python 3 程序计算。x 为额外合成（ms），y 为帧工作量（ms），z 为60 Hz 周期数。

~~~python
from math import ceil, floor
for x in [0, 2, 5, 9]:
    y = 13+x
    z = ceil(y*60/1000)
    print(x, round(y, 4), round(z, 4))
~~~

| 额外合成（ms） | 帧工作量（ms） | 60 Hz 周期数 |
| ---: | ---: | ---: |
| 0 | 13 | 1 |
| 2 | 15 | 1 |
| 5 | 18 | 2 |
| 9 | 22 | 2 |

假设各段不重叠，基础工作 13 ms，额外 5 ms 就超过单周期。实际流水线存在提前提交和并行处理，应回到 FrameTimeline 对应帧，检查超时是否真的传播到了显示端。

## 现场复核

采用同一套动画，把一个额外图层从隐藏切换为可见。按目标呈现时间对齐应用结束和合成结束两个标记。若应用时长不变、合成末端越过同步点，先核实是否由硬件图层退回客户端合成。

## 技术资料与延伸阅读

- [56　AOSP｜硬件合成器 HAL](https://source.android.com/docs/core/graphics/hwc)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)

**同章阅读**　[065　从 SA8155P 到 SA8295P 的图层合成迁移](cockpit-065.html)　·　[054　820A 界面资源迁移中的放大倍率与细节损失](cockpit-054.html)
