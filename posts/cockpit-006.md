---
title: 006 · Arm 平台短任务的能效与空闲成本
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, Arm, Linux, CPU
summary: 指令集说明程序如何运行，工艺名称也无法单独给出完成一次任务需要多少能量。应固定画质、输出质量和温度区间，计算任务时段的能量。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q006)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-006.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-006.svg" alt="方案A与方案B的路径对照" width="940" height="340"></a><figcaption>图 006　方案A与方案B的路径对照 · 分析示意</figcaption></figure>

选择一个能容纳两种实现的固定观察窗，把任务结束到窗口结束的空闲能量算进去。若只测运行段，较快方案提前进入空闲的好处或空闲基线偏高的代价都会消失。

## 公开案例与验证思路

**[Linux｜CPUFreq 策略域](https://docs.kernel.org/admin-guide/pm/cpufreq.html)**

Linux CPUFreq 允许多个逻辑 CPU 共用一个策略对象。把工作从一颗核搬到另一颗核，即使迁移成功，也未必让原来的频率域进入低功耗状态。

若路径 A 平均 8 W、持续 2 s，路径 B 平均 6 W、持续 3 s，两者分别用 16 J 和 18 J。比较前统一是否扣除待机功耗。

## 实算 · 四秒窗口内的两种功耗曲线

下表是教学算例，数值由以下 Python 3 程序计算。x 为空闲功率（W），y 为A总能量（J），z 为B总能量（J）。

~~~python
for x in [0, 1, 2, 3]:
    y = 8*2+x*2
    z = 6*3+x
    print(x, round(y, 4), round(z, 4))
~~~

| 空闲功率（W） | A总能量（J） | B总能量（J） |
| ---: | ---: | ---: |
| 0 | 16 | 18 |
| 1 | 18 | 19 |
| 2 | 20 | 20 |
| 3 | 22 | 21 |

窗口固定 4 s，两台机器暂用相同空闲功率。基线达到 2 W 时两条路径打平。真正对比不同工艺的样机，应分开测各自空闲基线并记录热状态，避免把屏幕耗电算成 CPU 差异。

## 现场复核

固定四秒为观察窗口，用执行完成信号把记录切成忙、闲两段。若路径 A 先完成却一直保持高频，它的实际空闲功率应单独测量。可以把公式中的两个空闲项分别替换后再寻找交点。

## 技术资料与延伸阅读

- [59　Linux｜CPUFreq 策略域](https://docs.kernel.org/admin-guide/pm/cpufreq.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)

**同章阅读**　[035　SA8775P 与 SA8295P 的缓存失效成本](cockpit-035.html)　·　[073　30 TOPS 与 5 nm 背后的整机推理成本](cockpit-073.html)
