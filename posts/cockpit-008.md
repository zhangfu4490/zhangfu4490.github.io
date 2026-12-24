---
title: 008 · 域控制器重启后的快照合并与事件重放
date: 2026-12-24
category: 车身与域控
tags: 车身网络与舱驾分工, MCU, VHAL, AOSP
summary: 一次门锁状态可能由网关接收、MCU 保存、主系统展示。若主系统在车端事件之后才启动，单纯订阅增量事件会漏掉最早的变化。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 09 章　车身网络与舱驾分工](sa8295p-09-vehicle.html#q008)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-008.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-008.svg" alt="MCU快照与增量事件的汇合关系" width="940" height="340"></a><figcaption>图 008　MCU快照与增量事件的汇合关系 · 分析示意</figcaption></figure>

设计恢复协议时，先订阅并暂存增量，再读快照，最后按同一门区的版本合并。设备重启后计数器可能重置，要把本次启动代号纳入比较。

## 公开案例与验证思路

**[AOSP｜AIDL 车辆属性接口](https://source.android.com/docs/automotive/vhal/vhal-interface)**

AIDL VHAL 通过属性值传递时间戳与区域等信息。门区是状态键的一部分，不能把左前门的较新时间戳用于淘汰右后门的数据。

在模拟器里让界面晚启动两秒。比较只订阅事件和先同步状态快照的首帧，记录快照序列号，防止旧值覆盖新事件。

## 实算 · 从快照版本反查缺少的事件

下表是教学算例，数值由以下 Python 3 程序计算。x 为快照版本，y 为合并后版本，z 为补放事件数。

~~~python
for x in [6, 8, 9, 11]:
    y = max(x,10)
    z = sum(v>x for v in (8,9,10))
    print(x, round(y, 4), round(z, 4))
~~~

| 快照版本 | 合并后版本 | 补放事件数 |
| ---: | ---: | ---: |
| 6 | 10 | 3 |
| 8 | 10 | 2 |
| 9 | 10 | 1 |
| 11 | 11 | 0 |

假定缓存只有 8、9、10 三条。快照为 6 时虽然能得到最新版本 10，仍缺少 7。绝对门状态可以用后值恢复，若要累计开门次数，必须单列缺口并请求同步。

## 现场复核

用版本 8 的快照起步，先送版本 10，再迟到版本 9。完整状态可以保留版本 10，增量事件却可能需要回补 9 才能正确计算。设计接口时要写明一次消息是整份替换还是基于旧值修改。

## 技术资料与延伸阅读

- [24　AOSP｜AIDL 车辆属性接口](https://source.android.com/docs/automotive/vhal/vhal-interface)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [20　AOSP｜车载硬件抽象层 VHAL](https://source.android.com/docs/automotive/vhal)

**同章阅读**　[087　TC397 状态同步中的偶数次变化与漏报](cockpit-087.html)　·　[016　S32K344 与 SA8295P 的超时重试及去重](cockpit-016.html)
