---
title: 031 · 以极越 01 类座舱为例拆解语音首声时延
date: 2026-12-24
category: 音频与交互
tags: 音区路由与多模交互, AAOS, Android
summary: 以极越 01 这类车机的语音交互为观察对象，先固定软件版本、网络状态与座位。把唤醒反馈、识别完成和结果播报分开计时。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 07 章　音区路由与多模交互](sa8295p-07-routing.html#q031)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-031.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-031.svg" alt="本地唤醒与联网服务的汇合关系" width="940" height="340"></a><figcaption>图 031　本地唤醒与联网服务的汇合关系 · 分析示意</figcaption></figure>

把唤醒到文本、文本到首声拆开。针对同一意图，固定离线识别和播报准备时间，分别让网络返回与音频设备准备在文本之后并行发生。把两条依赖都满足的时间视为可播点。

## 公开案例与验证思路

**[AAOS｜音频控制 HAL](https://source.android.com/docs/automotive/audio/audio-control-hal)**

AAOS 的音频控制 HAL 允许来自 Android 外部的声音参与焦点协调。用户看到识别文本后，声音仍可能等待输出路径就绪。此处用公开机制解释可测信号，不推断极越 01 内部实现。

做离线和联网各十次同意图回放。若唤醒反馈不变而播报差异大，检查请求到达和响应返回时间。外部体验不能证明内部芯片分工。

## 实算 · 联网回复与设备准备谁更晚

下表是教学算例，数值由以下 Python 3 程序计算。x 为网络耗时（ms），y 为可播时刻（ms），z 为实际首声（ms）。

~~~python
for x in [30, 80, 150, 300]:
    y = 140+max(x,90)
    z = y+35
    print(x, round(y, 4), round(z, 4))
~~~

| 网络耗时（ms） | 可播时刻（ms） | 实际首声（ms） |
| ---: | ---: | ---: |
| 30 | 230 | 265 |
| 80 | 230 | 265 |
| 150 | 290 | 325 |
| 300 | 440 | 475 |

以唤醒为零点，文本出现用 140 ms，设备准备 90 ms，首个缓冲输出另用 35 ms。网络从 80 降到 30 ms 没有收益。若录像显示文字变化也变慢，就要检查更早的识别阶段。

## 现场复核

在可重复的语音回放里，记录唤醒、文本完成、回复就绪、首包提交和可听首声。再以预存回复替代网络应答。若两条路径首声几乎同步，继续优化服务器时延未必能改善这轮交互。

## 技术资料与延伸阅读

- [54　AAOS｜音频控制 HAL](https://source.android.com/docs/automotive/audio/audio-control-hal)
- [13　AAOS｜车载音频路由与分区](https://source.android.com/docs/automotive/audio/audio-policy-configuration)
- [14　AAOS｜音频焦点与并发](https://source.android.com/docs/automotive/audio/audio-focus)

**同章阅读**　[053　手机语音交互扩展到多座区后的状态组合](cockpit-053.html)　·　[063　语音、触屏、旋钮和手势并发时的操作顺序](cockpit-063.html)
