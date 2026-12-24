---
title: 090 · 图像 DRC、传感器融合与编码损失的分离
date: 2026-12-24
category: 相机与感知
tags: 多摄接入与图像同步, DRC, V4L2
summary: 同一画面亮度突变可能来自输入曝光、图像动态范围处理或播放器显示。先明确这里的 DRC 指图像动态范围控制，与音频压缩分开。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 05 章　多摄接入与图像同步](sa8295p-05-camera.html#q090)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-090.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-090.svg" alt="预览支路与编解码支路的分支关系" width="940" height="340"></a><figcaption>图 090　预览支路与编解码支路的分支关系 · 分析示意</figcaption></figure>

在受控灰阶输入上构建一条简化、分段的动态范围压缩曲线。分别记录压缩前、压缩后和八位量化后的值，判断亮部细节在哪一级合并。

## 公开案例与验证思路

**[V4L2｜元数据接口](https://docs.kernel.org/userspace-api/media/v4l/dev-meta.html)**

V4L2 元数据接口可交付与图像相关的非像素数据。若设备提供相应字段，可按序号对齐曝光信息与图像，避免把相邻帧的参数拿来解释这一帧的亮度。

选取同一源帧，依次对照 ISP 输出、编码后解码结果和显示画面。若第一个缓冲已经过亮，先回查传感器与图像处理设置。

## 实算 · 亮部压缩后的离散码值

下表是教学算例，数值由以下 Python 3 程序计算。x 为输入亮度码，y 为映射值，z 为量化后码。

~~~python
for x in [80, 160, 200, 240, 255]:
    y = min(x,160)+max(0,x-160)*0.25
    z = round(y)
    print(x, round(y, 4), round(z, 4))
~~~

| 输入亮度码 | 映射值 | 量化后码 |
| ---: | ---: | ---: |
| 80 | 80 | 80 |
| 160 | 160 | 160 |
| 200 | 170 | 170 |
| 240 | 180 | 180 |
| 255 | 183.75 | 184 |

阈值以下保留线性响应，以上斜率只有四分之一。相邻亮部码值可能落在同一输出级。该函数用于构造可辨认的测试现象，真实 ISP 与播放器还可能叠加各自的色彩映射。

## 现场复核

在亮区放入连续递增的灰阶，依次保存动态范围处理前、编码前和解码后的码值。若相邻阶梯在编码前已经重合，增加编码码率无法恢复细节。若只在播放端出现差异，核对显示端的色彩转换。

## 技术资料与延伸阅读

- [75　V4L2｜元数据接口](https://docs.kernel.org/userspace-api/media/v4l/dev-meta.html)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)

**同章阅读**　[096　十一屏十六摄的接口流量与内存读写预算](cockpit-096.html)　·　[114　双 SA8797P 分配十一摄时的像素负载再平衡](cockpit-114.html)
