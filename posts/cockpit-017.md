---
title: 017 · 一帧图像被多个消费者持有时的缓冲预算
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, Linux, DMA-BUF
summary: 同一张相机图可能被预览、录像和识别同时消费。数据流图如果只画一条直线，就看不到哪个消费者一直占着缓冲区。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q017)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-017.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-017.svg" alt="引用分发的三个分支" width="940" height="340"></a><figcaption>图 017　引用分发的三个分支 · 分析示意</figcaption></figure>

为每个消费者记录持有区间。稳态下最慢分支决定一块缓冲多久能再次交给生产者。用持有时长除以生产周期向上取整，再加一块正在写入的空间，估算简化池深。

## 公开案例与验证思路

**[Linux｜DMA-BUF 与同步](https://docs.kernel.org/driver-api/dma-buf.html)**

Linux DMA-BUF 允许驱动间共享缓冲，并使用同步对象描述访问完成条件。拿到同一个文件描述符的引用，不代表其他硬件已经停止使用这块内存。

给每个缓冲区编号，记录各消费者取得和归还时间。三个分支分别在 6、12、45 ms 归还时，共享缓冲最早要在 45 ms 后才能完全释放。

## 实算 · 共享缓冲池需要几张图面

下表是教学算例，数值由以下 Python 3 程序计算。x 为最慢持有（ms），y 为在用缓冲数，z 为含写入总数。

~~~python
from math import ceil, floor
for x in [12, 33, 45, 75]:
    y = ceil(max(12,x)*30/1000)
    z = y+1
    print(x, round(y, 4), round(z, 4))
~~~

| 最慢持有（ms） | 在用缓冲数 | 含写入总数 |
| ---: | ---: | ---: |
| 12 | 1 | 2 |
| 33 | 1 | 2 |
| 45 | 2 | 3 |
| 75 | 3 | 4 |

按每秒 30 帧计算，45 ms 的消费者需要两块在途缓冲。池深只有两块时可能阻塞写入。若复制一份缩小的推理输入能更早释放原图，需把额外带宽与排队收益一起评估。

## 现场复核

分别记录提交给显示、推理、编码的缓冲标识。若编码前已经完成深拷贝，后续 45 ms 可能占用另一个池。先核对实际共享关系，再把最长持有时间代入采集池估算。

## 技术资料与延伸阅读

- [60　Linux｜DMA-BUF 与同步](https://docs.kernel.org/driver-api/dma-buf.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [05　AOSP｜BufferQueue 与 Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)
- [57　AOSP｜图形同步框架](https://source.android.com/docs/core/graphics/sync)

**同章阅读**　[004　低 CPU 占用下的预览卡顿与调度等待](cockpit-004.html)　·　[011　Hexagon 卸载收益与算子间的数据搬运](cockpit-011.html)
