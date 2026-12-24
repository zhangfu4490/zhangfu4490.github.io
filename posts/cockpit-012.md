---
title: 012 · 多路 I²S 的槽宽、位时钟与分线约束
date: 2026-12-24
category: 音频与交互
tags: 数字音频与外围器件, Thundercomm
summary: 高速接口名称无法说明位宽、时隙数或接收端限制。逐项核对线数、时钟主从、数据边沿、帧同步极性和两端支持的最高位时钟。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 06 章　数字音频与外围器件](sa8295p-06-tdm.html#q012)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-012.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-012.svg" alt="标准I²S与高速I²S的分支关系" width="940" height="340"></a><figcaption>图 012　标准I²S与高速I²S的分支关系 · 分析示意</figcaption></figure>

以一根数据线为单位核算。时钟由发送端还是接收端提供要写清楚。示波记录里分别数同一帧内的位时钟周期和有效数据位置，防止把有效位数当作总槽宽。

## 公开案例与验证思路

**[Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)**

Ride SX 4.0 规格分别登记标准与高速 I²S，说明设计时需要先区分端口类型。外部编解码器能接收的时钟范围还要独立核实。

96 kHz、八槽、每槽 32 位需要 24.576 MHz。若超出其中一端的规格，可评估分线方案，再核对时钟同步条件。

## 实算 · 96 kHz 采样下的时钟要求

下表是教学算例，数值由以下 Python 3 程序计算。x 为每线槽数，y 为位时钟（MHz），z 为单帧周期数。

~~~python
for x in [2, 4, 6, 8]:
    y = 96000*x*32/1e6
    z = x*32
    print(x, round(y, 4), round(z, 4))
~~~

| 每线槽数 | 位时钟（MHz） | 单帧周期数 |
| ---: | ---: | ---: |
| 2 | 6.144 | 64 |
| 4 | 12.288 | 128 |
| 6 | 18.432 | 192 |
| 8 | 24.576 | 256 |

按 96 kHz、32 位槽计算。假设接收器只允许 16 MHz，六槽已经越过上界。考虑拆到两根同步线时，需要复核引脚可用性和接收端是否支持并行布局。

## 现场复核

给每个发送槽放入不同的递增标记，接收端逐槽检查首位偏移、符号扩展与左右顺序。若把八槽拆成两条四槽数据线，还要确认接收端能在同一帧边界重组两条线上的数据。

## 技术资料与延伸阅读

- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [11　ALSA SoC｜数字音频时钟](https://docs.kernel.org/sound/soc/clocking.html)
- [12　ALSA SoC｜数字音频接口](https://docs.kernel.org/sound/soc/dai.html)

**同章阅读**　[084　LS-I²S、HS-I²S 与 PCM/TDM 的时隙规划](cockpit-084.html)　·　[036　相机写盘引起音频断续的缓冲耗尽分析](cockpit-036.html)
