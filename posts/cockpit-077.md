---
title: 077 · 从 SA8155 升级后首写提前而首声不变的原因
date: 2026-12-24
category: 音频与交互
tags: 音区路由与多模交互, SA8155, Android, ALSA
summary: 点下播放到第一次听见声音，可能包含应用准备、焦点等待、设备打开和静音解除。升级前后采用同一段本地测试素材，排除网络下载。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 07 章　音区路由与多模交互](sa8295p-07-routing.html#q077)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-077.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-077.svg" alt="媒体应用与焦点策略的汇合关系" width="940" height="340"></a><figcaption>图 077　媒体应用与焦点策略的汇合关系 · 分析示意</figcaption></figure>

在两代样机的同一输入下，把首次有效样本与允许输出作为并行条件。若音源提早就位而设备仍在恢复，应用部分的收益就会被后级等待吸收。

## 公开案例与验证思路

**[ALSA｜PCM 时间戳](https://www.kernel.org/doc/html/latest/sound/designs/timestamping.html)**

ALSA 对应用侧时间与音频链路时间的区分，解释了为何第一次写成功可能比实际出声早得多。Android 上还可能经过混音和独立功放控制。

记录首次写入与实际端点输出的相对时间。若应用已经提前 80 ms 写入，首声却只提前 10 ms，继续分解后级等待。

## 实算 · 首批写入到首声的时间差

下表是教学算例，数值由以下 Python 3 程序计算。x 为首写时刻（ms），y 为首声时刻（ms），z 为写入后等待（ms）。

~~~python
for x in [60, 100, 140, 180]:
    y = max(x,130)+20
    z = y-x
    print(x, round(y, 4), round(z, 4))
~~~

| 首写时刻（ms） | 首声时刻（ms） | 写入后等待（ms） |
| ---: | ---: | ---: |
| 60 | 150 | 90 |
| 100 | 150 | 50 |
| 140 | 160 | 20 |
| 180 | 200 | 20 |

假设 130 ms 时允许输出，随后还需 20 ms。首写从 140 移到 60 ms，首声仅提前 10 ms。若首声时刻随音量设置改变，另查渐入、静音解除和测量阈值。

## 现场复核

用相同起点对齐两次播放，将第一帧数据写入、设备打开、解除静音和端点输出分别标记。若最早两项都已提前，最后两项没有变化，说明提速发生在等待窗口内。比较首段是否缺失以区分静音和排队。

## 技术资料与延伸阅读

- [62　ALSA｜PCM 时间戳](https://www.kernel.org/doc/html/latest/sound/designs/timestamping.html)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [14　AAOS｜音频焦点与并发](https://source.android.com/docs/automotive/audio/audio-focus)

**同章阅读**　[085　芯驰 X9H 与 8295 的多用户音区切换测试](cockpit-085.html)　·　[063　语音、触屏、旋钮和手势并发时的操作顺序](cockpit-063.html)
