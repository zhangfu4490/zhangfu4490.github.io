---
title: 004 · 低 CPU 占用下的预览卡顿与调度等待
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, CPU, Perfetto
summary: 摄像头预览由多个执行单元接力。CPU 线程等待缓冲区时，整体利用率可能很低。仅看百分比，无法区分帧还没到和帧已到却无人处理。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q004)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-004.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-004.svg" alt="从相机到帧到图像处理" width="940" height="340"></a><figcaption>图 004　从相机到帧到图像处理 · 分析示意</figcaption></figure>

把一帧的耗时切成数据未就绪、线程已可运行和线程正在执行三段。抓取范围应从相机帧完成前就开始，否则第一段会被截断。多次唤醒不能重复计算同一个等待区间。

## 公开案例与验证思路

**[Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)**

Perfetto 的调度轨迹把唤醒和切换上处理器分成不同事件。用线程号关联同一次唤醒后的首次运行，能直接量出就绪到获得 CPU 的等待。

同时记下驱动帧就绪、线程被唤醒和首次获得 CPU 的时刻。前两点之间查事件传递，后两点之间查调度竞争。

## 实算 · 调度等待占了多少响应时间

下表是教学算例，数值由以下 Python 3 程序计算。x 为调度等待（ms），y 为响应时间（ms），z 为等待占比（%）。

~~~python
for x in [1, 4, 8, 12]:
    y = 3+x+4
    z = 100*x/y
    print(x, round(y, 4), round(z, 4))
~~~

| 调度等待（ms） | 响应时间（ms） | 等待占比（%） |
| ---: | ---: | ---: |
| 1 | 8 | 12.5 |
| 4 | 11 | 36.3636 |
| 8 | 15 | 53.3333 |
| 12 | 19 | 63.1579 |

假定帧完成到唤醒用 3 ms，实际计算占 4 ms。等待升至 12 ms 时，占比超过六成。检查同核竞争和允许的 CPU 集合。若线程此时仍睡眠，应回到缓冲同步或驱动通知。

## 现场复核

给采集线程的每次唤醒附上对应缓冲序号。若在运行队列中等待的时间随后台编译任务增加而变长，但帧就绪间隔稳定，可缩小到调度竞争。若线程一直休眠，应先检查生产者是否交付。

## 技术资料与延伸阅读

- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [57　AOSP｜图形同步框架](https://source.android.com/docs/core/graphics/sync)

**同章阅读**　[011　Hexagon 卸载收益与算子间的数据搬运](cockpit-011.html)　·　[017　一帧图像被多个消费者持有时的缓冲预算](cockpit-017.html)
