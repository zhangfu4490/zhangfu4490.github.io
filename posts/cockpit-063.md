---
title: 063 · 语音、触屏、旋钮和手势并发时的操作顺序
date: 2026-12-24
category: 音频与交互
tags: 音区路由与多模交互, AAOS
summary: 语音、触控、手势和实体按键都可能改变同一设置。把来源、目标、动作和状态版本记录在一起，先分清绝对值设置与增量调整。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 07 章　音区路由与多模交互](sa8295p-07-routing.html#q063)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-063.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-063.svg" alt="顺序仲裁的三个分支" width="940" height="340"></a><figcaption>图 063　顺序仲裁的三个分支 · 分析示意</figcaption></figure>

把语音、触控、手势和按键都转成带有目标、时间、动作与请求编号的事件。按目标串行处理。绝对值可以覆盖早先值，相对步进却依赖上一个已接受的状态。

## 公开案例与验证思路

**[AAOS｜音量管理](https://source.android.com/docs/automotive/audio/volume-management)**

AAOS 将输出设备组织成音量组。对同一组的绝对音量设置和相对步进，最终生效值与顺序有关。多模交互需要先识别命令究竟作用在哪个区域和组。

语音要求音量设为 12，旋钮又增加一格。用模拟事件交换两者的到达顺序，检查界面、播报和最终设备值是否遵循相同的优先级约定。

## 实算 · 先设置和先旋转的两种结果

下表是教学算例，数值由以下 Python 3 程序计算。x 为旋钮增量，y 为先设置后旋转，z 为先旋转后设置。

~~~python
for x in [-3, -1, 1, 4]:
    y = min(15,max(0,12+x))
    z = 12
    print(x, round(y, 4), round(z, 4))
~~~

| 旋钮增量 | 先设置后旋转 | 先旋转后设置 |
| ---: | ---: | ---: |
| -3 | 9 | 12 |
| -1 | 11 | 12 |
| 1 | 13 | 12 |
| 4 | 15 | 12 |

以 0 到 15 为模拟音量档位。增加四格时两种顺序分别得到 15 和 12。记录最终被确认的版本号，让界面忽略迟到的旧反馈，并以实际设备回报校正显示。

## 现场复核

将音量设为 12 与增加一档组成一对事件，使用相同编号重送一条，再反转两条到达次序。若去重后结果仍不同，说明业务需要额外定义排序依据。分别记录事件产生时刻、受理顺序和最终状态。

## 技术资料与延伸阅读

- [55　AAOS｜音量管理](https://source.android.com/docs/automotive/audio/volume-management)
- [13　AAOS｜车载音频路由与分区](https://source.android.com/docs/automotive/audio/audio-policy-configuration)
- [14　AAOS｜音频焦点与并发](https://source.android.com/docs/automotive/audio/audio-focus)
- [20　AOSP｜车载硬件抽象层 VHAL](https://source.android.com/docs/automotive/vhal)

**同章阅读**　[042　设备晚到时的音量恢复与默认值覆盖](cockpit-042.html)　·　[053　手机语音交互扩展到多座区后的状态组合](cockpit-053.html)
