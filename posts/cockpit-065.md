---
title: 065 · 从 SA8155P 到 SA8295P 的图层合成迁移
date: 2026-12-24
category: 显示图形
tags: 多屏显示与系统合成, SA8155P, SA8295P, AOSP
summary: 迁移时先固定应用版本、外接屏模式与图层数量。硬件合成策略改变后，同一画面在两个平台上产生的中间缓冲和读写次数可能不同。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 04 章　多屏显示与系统合成](sa8295p-04-frames.html#q065)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-065.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-065.svg" alt="设备合成与客户端合成的分支关系" width="940" height="340"></a><figcaption>图 065　设备合成与客户端合成的分支关系 · 分析示意</figcaption></figure>

考虑某个透明覆盖层使系统改走客户端合成。按每次额外引入一张完整中间面的写入与读取估算流量。只统计发生切换的帧，并核对中间面是否实际覆盖整个屏幕。

## 公开案例与验证思路

**[AOSP｜硬件合成器 HAL](https://source.android.com/docs/core/graphics/hwc)**

HWC 可以让一部分图层由专用硬件处理，其余部分转由客户端合成。SA8155P 与 SA8295P 迁移中，哪条路径被采用要跟具体帧和软件版本对应。

各录一段同样的导航转场。先比图层组成，再比客户端合成比例与超时帧。若差异只出现在特定透明层，单独重放该组合。

## 实算 · 合成回退新增的图面读写量

下表是教学算例，数值由以下 Python 3 程序计算。x 为切换帧比例（%），y 为每秒切换帧，z 为额外读写（MB/s）。

~~~python
for x in [0, 10, 50, 100]:
    y = 60*x/100
    z = y*1920*1080*4*2/1e6
    print(x, round(y, 4), round(z, 4))
~~~

| 切换帧比例（%） | 每秒切换帧 | 额外读写（MB/s） |
| ---: | ---: | ---: |
| 0 | 0 | 0 |
| 10 | 6 | 99.5328 |
| 50 | 30 | 497.664 |
| 100 | 60 | 995.328 |

1080p60 全量切换时额外读写约 995 MB/s。若只有十分之一的帧发生切换，平均增量较小，单帧压力仍可能很高。抓取透明层出现和消失附近的连续时间线。

## 现场复核

从连续帧里挑出合成方式切换前后各十帧，记录图层数量、缩放比例和像素格式。若流量随切换上升，再临时移除一个覆盖层做对照。额外读写量要按真正发生回退的帧数统计。

## 技术资料与延伸阅读

- [56　AOSP｜硬件合成器 HAL](https://source.android.com/docs/core/graphics/hwc)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)

**同章阅读**　[057　Adreno 图形负载跨过刷新周期时的掉帧](cockpit-057.html)　·　[054　820A 界面资源迁移中的放大倍率与细节损失](cockpit-054.html)
