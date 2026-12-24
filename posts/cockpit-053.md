---
title: 053 · 手机语音交互扩展到多座区后的状态组合
date: 2026-12-24
category: 音频与交互
tags: 音区路由与多模交互, AAOS
summary: 车内语音既要区分座位和音区，又要处理导航播报、电话和休眠恢复。只测试单用户前台交互会漏掉跨区问题。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 07 章　音区路由与多模交互](sa8295p-07-routing.html#q053)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-053.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-053.svg" alt="主驾语音与后排影音的汇合关系" width="940" height="340"></a><figcaption>图 053　主驾语音与后排影音的汇合关系 · 分析示意</figcaption></figure>

以动作来源、正在播放的用途和系统状态三个维度生成测试组。先确认每组真实覆盖到的输出设备，再检查焦点与恢复。若只测试能够听见的一次结果，无法发现跨区衰减。

## 公开案例与验证思路

**[AAOS｜音频焦点与并发](https://source.android.com/docs/automotive/audio/audio-focus)**

AAOS 的焦点交互允许在满足条件时进行并发播放，具体行为与请求类型及原持有方的设置有关。把手机的单一前台音源概念直接搬到多座位环境，会漏掉分区行为。

建立“谁发起、谁听见、哪路可中断”三列表。对前排发令和后排发令分别回放同一意图，验证结果是否落到预期设备。

## 实算 · 座区、用途和恢复状态的组合

下表是教学算例，数值由以下 Python 3 程序计算。x 为可用座区，y 为三用途组合数，z 为两状态用例数。

~~~python
for x in [1, 2, 3, 4]:
    y = 3*x*x
    z = 2*y
    print(x, round(y, 4), round(z, 4))
~~~

| 可用座区 | 三用途组合数 | 两状态用例数 |
| ---: | ---: | ---: |
| 1 | 3 | 6 |
| 2 | 12 | 24 |
| 3 | 27 | 54 |
| 4 | 48 | 96 |

允许发令区和播放区分别取任一区，三种用途再乘正常与恢复两种状态。四区有 96 组。优先执行同区与异区各一条作为冒烟测试，再补齐其他组合。

## 现场复核

以副驾发令、后排播放为例，记录麦克风所属区、目标用户、实际输出设备和恢复前后的音量组。把同一指令在切换用户前后各回放一次。若路由正确而音量继承错误，优先检查状态保存键。

## 技术资料与延伸阅读

- [14　AAOS｜音频焦点与并发](https://source.android.com/docs/automotive/audio/audio-focus)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [13　AAOS｜车载音频路由与分区](https://source.android.com/docs/automotive/audio/audio-policy-configuration)

**同章阅读**　[063　语音、触屏、旋钮和手势并发时的操作顺序](cockpit-063.html)　·　[031　以极越 01 类座舱为例拆解语音首声时延](cockpit-031.html)
