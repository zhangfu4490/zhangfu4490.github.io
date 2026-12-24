---
title: 044 · 集成 GPU 与独显之间的图面复制预算
date: 2026-12-24
category: 显示图形
tags: 多屏显示与系统合成, GPU, Intel
summary: Intel 公布过车载独立 GPU 方案。与集成平台比较时，绘制完成到画面呈现之间可能还有跨设备同步或复制。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 04 章　多屏显示与系统合成](sa8295p-04-frames.html#q044)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-044.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-044.svg" alt="集成图形与独立图形的路径对照" width="940" height="340"></a><figcaption>图 044　集成图形与独立图形的路径对照 · 分析示意</figcaption></figure>

把额外复制放到关键路径上计算最坏的串行开销。若能和下一帧渲染重叠，吞吐可能不变但端到端延迟仍然增加。共享句柄也不保证底层完全没有复制。

## 公开案例与验证思路

**[Intel｜车载独立图形处理方案](https://newsroom.intel.com/automotive/intel-brings-discrete-gpu-automotive-ai-cockpit)**

Intel 的车载独立图形方案给座舱增加了另一类执行资源。评估独显是否划算，先核对哪侧负责扫描输出，以及渲染后的图面是否必须跨越设备边界。

若每帧额外复制一张 2560 × 1440 的四字节图像，60 帧/秒对应约 885 MB/s 的单向有效数据。先核实是否真的复制，再计入预算。

## 实算 · 复制一帧 1440p 后的剩余预算

下表是教学算例，数值由以下 Python 3 程序计算。x 为有效带宽（GB/s），y 为复制耗时（ms），z 为剩余帧预算（ms）。

~~~python
for x in [1, 2, 4, 8]:
    y = 2560*1440*4/1e6/x
    z = 1000/60-y
    print(x, round(y, 4), round(z, 4))
~~~

| 有效带宽（GB/s） | 复制耗时（ms） | 剩余帧预算（ms） |
| ---: | ---: | ---: |
| 1 | 14.7456 | 1.9211 |
| 2 | 7.3728 | 9.2939 |
| 4 | 3.6864 | 12.9803 |
| 8 | 1.8432 | 14.8235 |

四字节 1440p 图面在 1 GB/s 下单次复制约用 14.75 ms，几乎占满 60 Hz 的周期。用相同画质分别开启直出与中转，核对实际完成栅栏及首个可见像素。

## 现场复核

在同一帧上记录渲染完成、跨设备复制结束、扫描开始三个点。若复制和下一帧绘制可以重叠，吞吐下降可能很小，当前帧显示仍会变晚。分开报告首帧时延和稳定帧间隔，才能看清代价。

## 技术资料与延伸阅读

- [49　Intel｜车载独立图形处理方案](https://newsroom.intel.com/automotive/intel-brings-discrete-gpu-automotive-ai-cockpit)
- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[054　820A 界面资源迁移中的放大倍率与细节损失](cockpit-054.html)　·　[065　从 SA8155P 到 SA8295P 的图层合成迁移](cockpit-065.html)
