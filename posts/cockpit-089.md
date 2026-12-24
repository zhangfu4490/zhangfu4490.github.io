---
title: 089 · UIS7870 与 A7870 的型号核对及音量恢复回放
date: 2026-12-24
category: 音频与交互
tags: 音区路由与多模交互, 紫光展锐
summary: 紫光展锐公开座舱页面使用 A7870 名称。若候选清单写 UIS7870，在确认订货号、板卡与软件包之前，保留两个称谓，避免跨产品套用资料。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 07 章　音区路由与多模交互](sa8295p-07-routing.html#q089)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-089.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-089.svg" alt="从座舱软件到媒体恢复" width="940" height="340"></a><figcaption>图 089　从座舱软件到媒体恢复 · 分析示意</figcaption></figure>

用通话退出后的媒体恢复作为跨平台对照。分开记录焦点归还、流再次运行和音量回到目标三个时刻。对数增益的恢复不能只看播放器是否处于播放状态。

## 公开案例与验证思路

**[紫光展锐｜A7870 产品页](https://www.unisoc.com/cn/product/SmartCar/A7870)**

紫光展锐发布的 A7870 页面提供了可核验的产品名称。若样机只标 UIS7870，将其保留为独立样本，直到板号和供货文件能证明与公开产品的关系。

与 SA8295P 做音响体验对照时，使用同一音区脚本，分别记录冷启动首次有声、导航压低和通话结束恢复，避免用芯片名称代替结果。

## 实算 · 从负十二分贝恢复需要多少步

下表是教学算例，数值由以下 Python 3 程序计算。x 为增益恢复步长（dB），y 为恢复步数，z 为恢复时长（ms）。

~~~python
from math import ceil, floor
for x in [1, 2, 3, 6]:
    y = ceil(12/x)
    z = 20*y
    print(x, round(y, 4), round(z, 4))
~~~

| 增益恢复步长（dB） | 恢复步数 | 恢复时长（ms） |
| ---: | ---: | ---: |
| 1 | 12 | 240 |
| 2 | 6 | 120 |
| 3 | 4 | 80 |
| 6 | 2 | 40 |

从压低 12 dB 的状态恢复，假设每 20 ms 处理一步，末步限定在目标值。步长 3 dB 需 80 ms。实际曲线还涉及平滑处理，应以端点电平记录与用户体验共同核对。

## 现场复核

用同一份音频策略日志比较导航提示结束到媒体音量恢复的过程。记录每步目标增益、实际回报和起止时间。若恢复总长相同但第一步开始更晚，应查焦点释放时机，不能据此判断平台混音性能。

## 技术资料与延伸阅读

- [44　紫光展锐｜A7870 产品页](https://www.unisoc.com/cn/product/SmartCar/A7870)
- [13　AAOS｜车载音频路由与分区](https://source.android.com/docs/automotive/audio/audio-policy-configuration)

**同章阅读**　[063　语音、触屏、旋钮和手势并发时的操作顺序](cockpit-063.html)　·　[053　手机语音交互扩展到多座区后的状态组合](cockpit-053.html)
