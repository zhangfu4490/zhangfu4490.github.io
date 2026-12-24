---
title: 056 · 闪存升级时解压缓冲和工作内存的峰值
date: 2026-12-24
category: 内存与存储
tags: 内存、带宽与存储容量, SA8155P, SA8295P, MT8678
summary: 对比 SA8155P、SA8295P、MT8678 和 MT8628 时，应用安装包大小、运行时内存峰值与存储顺序读速要分别填写。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 03 章　内存、带宽与存储容量](sa8295p-03-memory.html#q056)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-056.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-056.svg" alt="输入缓冲与输出缓冲的分支关系" width="940" height="340"></a><figcaption>图 056　输入缓冲与输出缓冲的分支关系 · 分析示意</figcaption></figure>

以一次地图资源更新为例，若一次性解压，峰值可能包含整个压缩包和输出。流式解压可以减少同时驻留的数据，但要确认旧图块是否被下游引用，不能在交付前提前释放。

## 公开案例与验证思路

**[Linux｜块设备 I/O 统计](https://docs.kernel.org/admin-guide/iostats.html)**

Linux 块层提供读请求和读扇区等累计统计。应用解压时间已经包含 CPU 与内存分配，不能用它直接表示闪存性能。

地图包从 2 GB 压到 1 GB，若解压时需同时保存新旧缓冲，运行峰值反而可能上升。同步记录首次可见、驻留峰值和解压 CPU 时间。

## 实算 · 解压块大小与更新期间的峰值内存

下表是教学算例，数值由以下 Python 3 程序计算。x 为块大小（MiB），y 为双缓冲（MiB），z 为含旧资源（MiB）。

~~~python
for x in [4, 16, 64, 128]:
    y = 2*x+2*x*2
    z = 256+y
    print(x, round(y, 4), round(z, 4))
~~~

| 块大小（MiB） | 双缓冲（MiB） | 含旧资源（MiB） |
| ---: | ---: | ---: |
| 4 | 24 | 280 |
| 16 | 96 | 352 |
| 64 | 384 | 640 |
| 128 | 768 | 1024 |

设压缩比为一比二，输入和输出均双缓冲，旧资源固定驻留 256 MiB。块大小 64 MiB 时峰值达到 640 MiB。减小粒度以后再统计请求次数，避免内存下降却使首屏变慢。

## 现场复核

把读入、解压、写回、释放四个时刻标在同一时间轴。若上一块仍在写回而下一块已经展开，两组输出会同时存在。减小块尺寸可降低瞬时占用，但应再测调用次数增加后安装总时间是否超限。

## 技术资料与延伸阅读

- [18　Linux｜块设备 I/O 统计](https://docs.kernel.org/admin-guide/iostats.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)

**同章阅读**　[076　从 LPDDR4X 的位容量到 UFS 与 eMMC 的小块吞吐](cockpit-076.html)　·　[052　QAM8295P 共享图像池的内存去重](cockpit-052.html)
