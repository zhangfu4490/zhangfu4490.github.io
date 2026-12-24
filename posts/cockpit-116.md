---
title: 116 · 四摄、77 GHz 雷达与 5G 上传的背压定位
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, SA8775P, TI
summary: 在 SA8775P 假设系统中，让四路图像带统一采样编号，雷达保留目标生成时刻，通信侧记录每批上传起止。先把本地处理和远端传输分开。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q116)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-116.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-116.svg" alt="本地融合与远端上传的分支关系" width="940" height="340"></a><figcaption>图 116　本地融合与远端上传的分支关系 · 分析示意</figcaption></figure>

固定四摄编码合计每秒 24 Mbit，雷达列表另占每秒 1 Mbit。改变上传可用速率，计算从空队列开始连续三十秒形成的积压。假设发送端未限流且有足够缓存。

## 公开案例与验证思路

**[TI｜AWR1443 毫米波雷达](https://www.ti.com/product/AWR1443)**

TI AWR1443 展示了毫米波雷达前端的一种实现。用这个器件作系统讨论的参照时，要区分传感器采集、目标列表生成和主机接收三个时刻，避免把网络等待算进雷达采样。

若网络变慢时预览帧龄增长，先在回放中将上传改为本地接收。若现象消失，查看编码队列与发送队列是否共用缓冲池。

## 实算 · 上行受限三十秒后的积压量

下表是教学算例，数值由以下 Python 3 程序计算。x 为上行速率（Mbit/s），y 为积压（Mbit/s），z 为三十秒积压（MB）。

~~~python
for x in [5, 15, 25, 40]:
    y = max(0,25-x)
    z = 30*y/8
    print(x, round(y, 4), round(z, 4))
~~~

| 上行速率（Mbit/s） | 积压（Mbit/s） | 三十秒积压（MB） |
| ---: | ---: | ---: |
| 5 | 20 | 75 |
| 15 | 10 | 37.5 |
| 25 | 0 | 0 |
| 40 | 0 | 0 |

每秒只能发送 15 Mbit 时，半分钟就多出 37.5 MB。若预览与上传复用同一组不可回收的缓冲，预览可能先出现停顿。分离缓冲后复测本地帧龄并保留上传丢弃计数。

## 现场复核

同时保存相机采样号、目标列表生成时刻和上传队列深度。先固定采集回放并逐档限制发送速率。若队列增长先于预览帧龄增加，换成独立缓冲后重测。还要检查编码器是否因等待上传而迟迟不归还输入。

## 技术资料与延伸阅读

- [46　TI｜AWR1443 毫米波雷达](https://www.ti.com/product/AWR1443)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [19　Linux｜SocketCAN 与 CAN FD](https://docs.kernel.org/networking/can.html)
- [76　Linux｜网络时间戳](https://docs.kernel.org/networking/timestamping.html)

**同章阅读**　[117　五摄驻车录像的环形缓冲容量和关键帧边界](cockpit-117.html)　·　[083　SA8775P 多摄预览的积压速度与画面新鲜度](cockpit-083.html)
