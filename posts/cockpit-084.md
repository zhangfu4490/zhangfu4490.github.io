---
title: 084 · LS-I²S、HS-I²S 与 PCM/TDM 的时隙规划
date: 2026-12-24
category: 音频与交互
tags: 数字音频与外围器件, Linux, ALSA SoC
summary: Ride SX 板卡资料分别列出七路标准与三路高速 I²S。LS、HS 等称谓要回到具体控制器说明，PCM/TDM 还要核对每帧同步方式和时隙表。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 06 章　数字音频与外围器件](sa8295p-06-tdm.html#q084)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-084.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-084.svg" alt="通话样本与多路媒体的路径对照" width="940" height="340"></a><figcaption>图 084　通话样本与多路媒体的路径对照 · 分析示意</figcaption></figure>

把板卡列出的标准口和高速口当作候选集合。逐一计算各方向占用的位时钟，再核对主从、同步类型和并行线数。一个口能满足带宽不代表能同时承载两个采样率。

## 公开案例与验证思路

**[ALSA SoC｜数字音频时钟](https://docs.kernel.org/sound/soc/clocking.html)**

Linux ASoC 的音频时钟文档给出位时钟与帧率、传输字长之间的关系。多时隙链路要把每帧实际发送的所有位置纳入计算，即使其中几个声道静音。

把通话和多声道播放分开计算。16 kHz 双槽 16 位只需 0.512 MHz，48 kHz 八槽 32 位需要 12.288 MHz。再查两端能否同时工作。

## 实算 · 采样率翻倍后的位时钟

下表是教学算例，数值由以下 Python 3 程序计算。x 为线内槽数，y 为48 kHz 位时钟（MHz），z 为96 kHz 位时钟（MHz）。

~~~python
for x in [2, 4, 8, 16]:
    y = 48000*x*32/1e6
    z = 2*y
    print(x, round(y, 4), round(z, 4))
~~~

| 线内槽数 | 48 kHz 位时钟（MHz） | 96 kHz 位时钟（MHz） |
| ---: | ---: | ---: |
| 2 | 3.072 | 6.144 |
| 4 | 6.144 | 12.288 |
| 8 | 12.288 | 24.576 |
| 16 | 24.576 | 49.152 |

每槽 32 位，八槽从 48 kHz 翻到 96 kHz 后需要 24.576 MHz。若最高频率不够，将两组数据平分到同步线上，但还要确认两端支持相同的槽位分组方式。

## 现场复核

将每只麦克风、每个输出声道写入具体的数据线和时隙。即使只有六个有效声道，若协议固定八槽，位时钟仍按八槽计算。切换采样率后重新确认发送端和接收端都接受新的帧同步周期。

## 技术资料与延伸阅读

- [11　ALSA SoC｜数字音频时钟](https://docs.kernel.org/sound/soc/clocking.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [12　ALSA SoC｜数字音频接口](https://docs.kernel.org/sound/soc/dai.html)

**同章阅读**　[012　多路 I²S 的槽宽、位时钟与分线约束](cockpit-012.html)　·　[104　从音频时钟晚到定位首段无声](cockpit-104.html)
