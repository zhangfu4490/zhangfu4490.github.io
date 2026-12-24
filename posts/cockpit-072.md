---
title: 072 · QNX Screen 的窗口分配与合成回退
date: 2026-12-24
category: 显示图形
tags: 多屏显示与系统合成, QNX, Android
summary: 在 QNX Screen 中，应用提交窗口缓冲，合成路径取决于显示与窗口配置。可以用 Android 的图层概念辅助理解，但两个系统的对象和事件不能直接等同。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 04 章　多屏显示与系统合成](sa8295p-04-frames.html#q072)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-072.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-072.svg" alt="硬件管线与软件合成的分支关系" width="940" height="340"></a><figcaption>图 072　硬件管线与软件合成的分支关系 · 分析示意</figcaption></figure>

构造多个重叠窗口的简化分配器。若超过可用管线，预留一条给合成后的结果，剩余管线继续承载独立窗口。这个模型用于估算需要合并的层数，不复刻特定驱动算法。

## 公开案例与验证思路

**[QNX｜Screen 图层合成](https://qnx.com/developers/docs/8.0/com.qnx.doc.screen/topic/manual/cscreen_composition.html)**

QNX Screen 的合成说明区分直接使用显示管线和需要额外合成的情况。窗口层级、格式与显示控制器的资源共同决定执行路径。

记录窗口归属的显示器、层级、透明度、缓冲格式和提交节奏。只改变一个覆盖层的可见性，对比合成负载与最终画面。

## 实算 · 三条显示管线能直接承载几层

下表是教学算例，数值由以下 Python 3 程序计算。x 为可见窗口，y 为直接显示层，z 为待合成层。

~~~python
for x in [2, 3, 4, 6]:
    y = x if x<=3 else 2
    z = x-y
    print(x, round(y, 4), round(z, 4))
~~~

| 可见窗口 | 直接显示层 | 待合成层 |
| ---: | ---: | ---: |
| 2 | 2 | 0 |
| 3 | 3 | 0 |
| 4 | 2 | 2 |
| 6 | 2 | 4 |

假定有三条可用管线。增加第四个窗口后需要合并两个窗口，因为合成结果也占一条。若两个窗口时就已发生合成，应检查透明混合、变换和像素格式约束。

## 现场复核

固定窗口数量，只改变一个窗口的透明度或缩放需求。若直接显示层数减少，说明管线能力匹配也参与分配。回查窗口所用的显示器、管线和最终合成目标，确认额外图面由哪个处理单元写出。

## 技术资料与延伸阅读

- [35　QNX｜Screen 图层合成](https://qnx.com/developers/docs/8.0/com.qnx.doc.screen/topic/manual/cscreen_composition.html)
- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)

**同章阅读**　[065　从 SA8155P 到 SA8295P 的图层合成迁移](cockpit-065.html)　·　[082　四路 DisplayPort 与独立桌面的映射关系](cockpit-082.html)
