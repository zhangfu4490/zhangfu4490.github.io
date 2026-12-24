---
title: 052 · QAM8295P 共享图像池的内存去重
date: 2026-12-24
category: 内存与存储
tags: 内存、带宽与存储容量, QAM8295P, DMA-BUF, Linux
summary: 开发板标配容量、系统可见容量、应用当下可分配容量是三个口径。固件保留、图形缓冲和其他运行环境都可能占用空间。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 03 章　内存、带宽与存储容量](sa8295p-03-memory.html#q052)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-052.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-052.svg" alt="图层进程与编码进程的分支关系" width="940" height="340"></a><figcaption>图 052　图层进程与编码进程的分支关系 · 分析示意</figcaption></figure>

按同一时间点的底层对象身份建立清单。先分清真正新增的对象和已有对象的新引用，再查看进程退出后是否仍有消费者持有。不同时间复用的编号不能跨快照直接合并。

## 公开案例与验证思路

**[Linux｜DMA-BUF 与同步](https://docs.kernel.org/driver-api/dma-buf.html)**

DMA-BUF 允许多个设备共享一个底层对象。系统里可以同时出现多个文件描述符、映射和附件。把每个进程报告的缓冲长度直接相加会重复统计。

用同一启动状态拍两次快照，再启用一项显示功能。统计新增独立缓冲区的大小，避免将跨进程共享的同一块内存重复计算。

## 实算 · 同一图像池被多进程映射时的占用

下表是教学算例，数值由以下 Python 3 程序计算。x 为使用进程数，y 为映射合计（MiB），z 为去重占用（MiB）。

~~~python
for x in [1, 2, 3, 5]:
    y = x*(24+4)
    z = 24+4*x
    print(x, round(y, 4), round(z, 4))
~~~

| 使用进程数 | 映射合计（MiB） | 去重占用（MiB） |
| ---: | ---: | ---: |
| 1 | 28 | 28 |
| 2 | 56 | 32 |
| 3 | 84 | 36 |
| 5 | 140 | 44 |

假定 24 MiB 图像池共享，每个进程另有 4 MiB 私有缓冲。三个进程的映射合计 84 MiB，唯一对象只占 36 MiB。若实测更高，核实是否发生隐式格式转换并另行分配。

## 现场复核

记录每个进程持有的图面标识、平面大小和生命周期。多个进程可以映射同一个分配对象，但在不同地址上访问它。退出其中一个消费者时，若共享对象仍有其他引用，只应预期其私有缓冲释放。

## 技术资料与延伸阅读

- [60　Linux｜DMA-BUF 与同步](https://docs.kernel.org/driver-api/dma-buf.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [05　AOSP｜BufferQueue 与 Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)

**同章阅读**　[071　QCS8550 与 QAM8295P 的图面池增量测量](cockpit-071.html)　·　[056　闪存升级时解压缓冲和工作内存的峰值](cockpit-056.html)
