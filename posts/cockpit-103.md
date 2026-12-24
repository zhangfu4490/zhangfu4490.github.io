---
title: 103 · QAM8775P 启动、关机与挂起的状态依赖
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, QAM8775P, Linux
summary: 启动要求依赖先满足，关闭时还会遇到存储收尾、外设应答和待机状态保留。把启动过程倒放，容易漏掉这些条件。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q103)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-103.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-103.svg" alt="从收到关机请求到迁移完成" width="940" height="340"></a><figcaption>图 103　从收到关机请求到迁移完成 · 分析示意</figcaption></figure>

模拟一次有 500 ms 软件收尾窗口的状态迁移。固定清理占用 80 ms，余下用于以每秒 40 MB 排空写入。反推不同积压量下的剩余窗口，只讨论软件侧任务。

## 公开案例与验证思路

**[Linux｜系统挂起流程](https://docs.kernel.org/admin-guide/pm/suspend-flows.html)**

Linux 系统挂起流程把设备挂起与更晚阶段分开处理。对照 QAM8775P 项目日志时，可以据此标出最后一次还能使用常规设备服务的时间点，具体流程仍取决于目标软件。

对指定板卡分别画唤醒、完全关机和挂起三张状态表。用批准的测试记录核对每次状态迁移的触发者与完成标志，不给出未经核实的延时值。

## 实算 · 关机窗口能否排空待写数据

下表是教学算例，数值由以下 Python 3 程序计算。x 为待写入（MB），y 为总收尾（ms），z 为剩余窗口（ms）。

~~~python
for x in [2, 8, 16, 24]:
    y = 80+1000*x/40
    z = 500-y
    print(x, round(y, 4), round(z, 4))
~~~

| 待写入（MB） | 总收尾（ms） | 剩余窗口（ms） |
| ---: | ---: | ---: |
| 2 | 130 | 370 |
| 8 | 280 | 220 |
| 16 | 480 | 20 |
| 24 | 680 | -180 |

积压 16 MB 时只剩 20 ms，24 MB 则超出窗口。若记录里写入早已结束而应答迟到，应回查设备状态通知和等待队列。仿真窗口不能替代硬件上下电规范。

## 现场复核

在一次离线回放中标记最后一次允许提交新请求、最后一次设备完成和最后一次确认。若允许新写入的窗口迟于排空开始点，队列可能反复增长。把迟到请求单列后再给每个阶段估算上限。

## 技术资料与延伸阅读

- [66　Linux｜系统挂起流程](https://docs.kernel.org/admin-guide/pm/suspend-flows.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [47　Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)
- [70　AAOS｜车载电源策略](https://source.android.com/docs/automotive/power/power_policy)

**同章阅读**　[101　从 Ride 设备树复核 PMM8650AU 供电假设](cockpit-101.html)　·　[105　PM_PWR_EN_N、PMS_ENABLE 与 PM_RESIN_N 的极性核查](cockpit-105.html)
