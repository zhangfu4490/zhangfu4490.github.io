---
title: 074 · TC397 与主机唤醒的分阶段确认
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, TC397, MCU, AAOS
summary: 在候选方案中，把唤醒请求、系统已恢复、应用可服务设计成三个独立状态。MCU 收到第一条确认时，用户界面可能仍在准备。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q074)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-074.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-074.svg" alt="电源应答与应用应答的分支关系" width="940" height="340"></a><figcaption>图 074　电源应答与应用应答的分支关系 · 分析示意</figcaption></figure>

把同一轮唤醒的两个应答放在状态机中。仅当两个应答都属于本轮、均有效时才允许开放服务。迟到的旧应答先按轮次剔除，再比较这次等待是否越过门槛。

## 公开案例与验证思路

**[AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)**

AAOS 通过电源管理服务与车辆侧协调状态。电源进入允许工作的状态，并不自动表示应用已经收齐启动所需的配置或设备。

用三种合成日志回放应答正常、应答迟到和重复应答。以事件编号配对，防止上次恢复的回报误触发本轮状态变化。

## 实算 · 只看电源应答会提前多久

下表是教学算例，数值由以下 Python 3 程序计算。x 为应用应答（ms），y 为完整就绪（ms），z 为只等电源的误差（ms）。

~~~python
for x in [40, 90, 150, 260]:
    y = max(75,x)
    z = y-75
    print(x, round(y, 4), round(z, 4))
~~~

| 应用应答（ms） | 完整就绪（ms） | 只等电源的误差（ms） |
| ---: | ---: | ---: |
| 40 | 75 | 0 |
| 90 | 90 | 15 |
| 150 | 150 | 75 |
| 260 | 260 | 185 |

电源回报固定在 75 ms。若只看它，最后一组会提早 185 ms 宣布完成。回放中加入上轮迟到应答，检查当前轮次在应用就绪前是否被错误推进。

## 现场复核

在事件记录里添加本轮唤醒编号、应答来源和状态级别。令上轮的应用就绪应答在本轮电源确认之后到达，状态机仍应停留在等待本轮应用的阶段。再核对超时重试是否会清掉已经确认的阶段。

## 技术资料与延伸阅读

- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [30　Infineon｜TC3X7 开发套件](https://www.infineon.com/assets/row/public/documents/10/44/infineon-applicationkitmanual-tc3x7-usermanual-en.pdf)

**同章阅读**　[051　多颗 PMIC 级联时的电流折算与损耗](cockpit-051.html)　·　[046　从板级器件追踪共享电源轨的消费者](cockpit-046.html)
