---
title: 015 · 双屏独立显示的计数器与停顿测试
date: 2026-12-24
category: 显示图形
tags: 多屏显示与系统合成, Android, AOSP
summary: 两块屏同时点亮，只能证明当前连接能够出图。独立显示还涉及图层去向、触控目标、显示标识和各自休眠后的恢复。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 04 章　多屏显示与系统合成](sa8295p-04-frames.html#q015)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-015.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-015.svg" alt="主屏窗口与副屏窗口的路径对照" width="940" height="340"></a><figcaption>图 015　主屏窗口与副屏窗口的路径对照 · 分析示意</figcaption></figure>

保持主屏 60 Hz、副屏 30 Hz，只让副屏重建窗口。用单调计数器辨别内容是否重复，不以屏幕亮灭作为唯一证据。主屏被连带阻塞时再核查合成和共享锁。

## 公开案例与验证思路

**[AOSP｜多显示器支持](https://source.android.com/docs/core/display/multi_display/displays)**

Android 区分物理显示与虚拟显示，显示设备加入系统后还会形成应用可见的逻辑显示关系。通过系统显示列表能核对标识，仍需验证每块屏上的真实内容。

让主屏与副屏分别显示递增和递减计数器。只重建副屏窗口，记录主屏有无停顿、触控是否串屏、两个计数器是否仍独立。

## 实算 · 停顿窗口内跨过的刷新周期

下表是教学算例，数值由以下 Python 3 程序计算。x 为停顿时长（ms），y 为主屏错过周期，z 为副屏错过周期。

~~~python
for x in [20, 35, 70, 120]:
    y = int(x*60/1000)
    z = int(x*30/1000)
    print(x, round(y, 4), round(z, 4))
~~~

| 停顿时长（ms） | 主屏错过周期 | 副屏错过周期 |
| ---: | ---: | ---: |
| 20 | 1 | 0 |
| 35 | 2 | 1 |
| 70 | 4 | 2 |
| 120 | 7 | 3 |

模型从刚完成刷新的一刻开始，统计停顿内跨过的完整周期。70 ms 对应主屏四次、副屏两次。若主屏序号连续而副屏倒退，改查副屏计数器生命周期，不要追整机性能。

## 现场复核

将副屏切换为不同刷新率，再重复窗口重建。一个固定停顿可能恰好跨越垂直同步边界，也可能完全落在两次同步之间。算例按整周期统计，实际漏显次数要根据停顿起点的相位复查。

## 技术资料与延伸阅读

- [73　AOSP｜多显示器支持](https://source.android.com/docs/core/display/multi_display/displays)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)

**同章阅读**　[044　集成 GPU 与独显之间的图面复制预算](cockpit-044.html)　·　[054　820A 界面资源迁移中的放大倍率与细节损失](cockpit-054.html)
