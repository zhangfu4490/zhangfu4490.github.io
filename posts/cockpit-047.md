---
title: 047 · 跨域传感器时间差引起的投影偏移
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, V4L2
summary: 左右相机的帧编号相同，仍可能在不同时间曝光。跨域传输还会引入排队和不同的时钟基准。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q047)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-047.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-047.svg" alt="左路曝光与右路曝光的汇合关系" width="940" height="340"></a><figcaption>图 047　左路曝光与右路曝光的汇合关系 · 分析示意</figcaption></figure>

使用带固定偏移的同一时间基准，计算两帧的相对时间。再把移动目标在该时间内的位移投影到图像平面。靠近镜头的对象比远处对象更容易暴露时间错位。

## 公开案例与验证思路

**[V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)**

V4L2 缓冲区携带时间戳，同时提供与时钟和时间戳来源有关的标志。两路流即使都输出毫秒数字，也要确认记录的是曝光、帧结束还是其他时刻。

在共同时间轴上，两帧若相差 20 ms，横向速度为 5 m/s 的模拟目标会移动 10 cm。用采集时间做配对，再检查传输造成的到达偏差。

## 实算 · 横向运动引起的像素偏差

下表是教学算例，数值由以下 Python 3 程序计算。x 为时间差（ms），y 为横向位移厘米，z 为像素偏差。

~~~python
for x in [2, 5, 10, 20]:
    y = 5*x/10
    z = 800*(y/100)/4
    print(x, round(y, 4), round(z, 4))
~~~

| 时间差（ms） | 横向位移厘米 | 像素偏差 |
| ---: | ---: | ---: |
| 2 | 1 | 2 |
| 5 | 2.5 | 5 |
| 10 | 5 | 10 |
| 20 | 10 | 20 |

假设目标横向 5 m/s，焦距为 800 像素，深度为 4 m。相差 20 ms 会对应约 20 像素偏移。用静止目标作对照，若静止时仍有明显偏差，就要复核内外参。

## 现场复核

先用静止目标估计固定几何误差，再让同一个回放目标以相反方向运动。若误差方向随运动反转，优先检查时间偏移。保持横向速度不变并增加距离，简单针孔模型预测像素误差将按距离反比减小。

## 技术资料与延伸阅读

- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [21　Linux｜网络接口统计](https://docs.kernel.org/networking/statistics.html)

**同章阅读**　[062　MIPI RAW10 图像的行跨度与错行定位](cockpit-062.html)　·　[090　图像 DRC、传感器融合与编码损失的分离](cockpit-090.html)
