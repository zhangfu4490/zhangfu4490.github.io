---
title: 117 · 五摄驻车录像的环形缓冲容量和关键帧边界
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, V4L2
summary: 行驶预览关注新鲜度，驻车事件录像需要保留触发前一段历史。分开两条消费路径，避免录像分支长时间持有采集缓冲。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q117)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-117.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-117.svg" alt="实时预览与历史环存的分支关系" width="940" height="340"></a><figcaption>图 117　实时预览与历史环存的分支关系 · 分析示意</figcaption></figure>

把单路 4 Mbit/s 看成平均值。为保证片段能从关键帧开始，额外向前保留最多两秒，随后对主码流空间加入 20% 波动余量。这里不含封装索引与写入队列。

## 公开案例与验证思路

**[V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)**

V4L2 的缓冲记录带有序号和时间戳。将这些标记传递到编码后的索引里，能够回查某次事件前的画面是否连续。跨流比较前要确认时间戳来源和时钟域。

假设五路码率各为 4 Mbit/s，保存触发前 15 秒需约 37.5 MB 净数据。再考虑关键帧、码率波动、容器开销和写盘等待。

## 实算 · 预录十五秒还需多少额外空间

下表是教学算例，数值由以下 Python 3 程序计算。x 为预留历史秒，y 为净数据（MB），z 为含余量容量（MB）。

~~~python
for x in [5, 10, 15, 30]:
    y = 5*4*x/8
    z = (y+5*4*2/8)*1.2
    print(x, round(y, 4), round(z, 4))
~~~

| 预留历史秒 | 净数据（MB） | 含余量容量（MB） |
| ---: | ---: | ---: |
| 5 | 12.5 | 21 |
| 10 | 25 | 36 |
| 15 | 37.5 | 51 |
| 30 | 75 | 96 |

十五秒时得到 51 MB。若实际关键帧间隔可能大于两秒，应按最坏间隔重新算。做一次跨越环形末端的事件回放，验证导出从可独立解码的位置开始且时间戳连续。

## 现场复核

用固定触发点分别测试缓冲刚写满、写指针刚回绕、距离上一个关键帧最远三个位置。导出后从空解码器开始逐路播放。若有一条流需要等待数秒才出现画面，检查各路关键帧索引是否被错误共用。

## 技术资料与延伸阅读

- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)

**同章阅读**　[083　SA8775P 多摄预览的积压速度与画面新鲜度](cockpit-083.html)　·　[116　四摄、77 GHz 雷达与 5G 上传的背压定位](cockpit-116.html)
