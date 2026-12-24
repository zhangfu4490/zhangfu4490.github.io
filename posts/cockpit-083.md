---
title: 083 · SA8775P 多摄预览的积压速度与画面新鲜度
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, SA8775P, Android, AAOS
summary: 若采集每秒 30 帧、显示每秒刷新 60 次，同一帧重复出现两次可以是正常现象。判断预览是否落后，应追踪源帧时间。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q083)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-083.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-083.svg" alt="主屏显示与副屏显示的分支关系" width="940" height="340"></a><figcaption>图 083　主屏显示与副屏显示的分支关系 · 分析示意</figcaption></figure>

假设采集每秒稳定到达 30 帧，消费端偶尔只能完成 24 帧。若不丢弃旧帧，差额会逐秒累积。只看显示器的 60 Hz 刷新计数无法发现源帧变旧。

## 公开案例与验证思路

**[AAOS｜车载摄像头 HAL](https://source.android.com/docs/automotive/camera/evs/camera-hal)**

Android 的 EVS 提供车辆相机与显示接口，可用于研究早期预览的缓冲交接。预览队列被后端长期占用时，用户看到的图像可能连续但明显滞后。

在模拟回放中逐路增加相机。若每多一路都会让某一路缓冲数增加一帧，30 帧/秒时可能多出约 33 ms 排队时间，需用实际时间戳核实。

## 实算 · 每秒积压六帧后的队尾等待

下表是教学算例，数值由以下 Python 3 程序计算。x 为持续秒数，y 为积压帧数，z 为队尾等待（ms）。

~~~python
for x in [0.5, 1, 2, 4]:
    y = round((30-24)*x)
    z = 1000*y/24
    print(x, round(y, 4), round(z, 4))
~~~

| 持续秒数 | 积压帧数 | 队尾等待（ms） |
| ---: | ---: | ---: |
| 0.5 | 3 | 125 |
| 1 | 6 | 250 |
| 2 | 12 | 500 |
| 4 | 24 | 1000 |

按当前消费速度估算，两秒后队尾前方有 12 帧，需要再等约 500 ms。真实池深可能更早触发阻塞。记录归还时间与丢帧序列，区别主动舍弃旧帧与生产者停顿。

## 现场复核

把每个采集序号与显示时刻配对。若消费者固定每秒取 24 帧，只要持续输入 30 帧，扩大队列只能延后溢出。尝试在预览分支只取最新帧，另对录像分支核查丢帧，防止两条路径共用错误的策略。

## 技术资料与延伸阅读

- [58　AAOS｜车载摄像头 HAL](https://source.android.com/docs/automotive/camera/evs/camera-hal)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)

**同章阅读**　[117　五摄驻车录像的环形缓冲容量和关键帧边界](cockpit-117.html)　·　[090　图像 DRC、传感器融合与编码损失的分离](cockpit-090.html)
