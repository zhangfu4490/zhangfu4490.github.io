---
title: 108 · 从 MCU 到高算力 SoC 的事件所有权交接
date: 2026-12-24
category: 车身与域控
tags: 车身网络与舱驾分工, MCU, SoC, SA8775P
summary: 把图形与算法并入 SA8775P 类平台，原有的唤醒处理、车身通信和状态监督仍然需要明确的执行者。独立 MCU 是否保留取决于系统分工。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 09 章　车身网络与舱驾分工](sa8295p-09-vehicle.html#q108)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-108.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-108.svg" alt="常驻控制与主系统恢复的分支关系" width="940" height="340"></a><figcaption>图 108　常驻控制与主系统恢复的分支关系 · 分析示意</figcaption></figure>

在主系统不可用时，常驻侧每秒最多接收五十条事件，交接后处理速度为每秒一百五十条，同时新事件继续到达。用两者之差计算积压真正排空的时间。

## 公开案例与验证思路

**[AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)**

AAOS 通过车载电源管理机制协调车辆侧与应用处理器的状态。一次唤醒可横跨两个执行环境，恢复后需要确认待处理事件是否已经在常驻侧消费。

按主系统运行、休眠、重启三个阶段，为每项职责填写当前所有者。若某阶段没有所有者，就必须补上状态保存或交接方案。

## 实算 · 主机恢复后消化积压需要多久

下表是教学算例，数值由以下 Python 3 程序计算。x 为中断时长（s），y 为积压事件数，z 为排空时长（s）。

~~~python
from math import ceil, floor
for x in [0.1, 0.5, 1, 3]:
    y = ceil(x*50)
    z = y/(150-50)
    print(x, round(y, 4), round(z, 4))
~~~

| 中断时长（s） | 积压事件数 | 排空时长（s） |
| ---: | ---: | ---: |
| 0.1 | 5 | 0.05 |
| 0.5 | 25 | 0.25 |
| 1 | 50 | 0.5 |
| 3 | 150 | 1.5 |

三秒内约积压一百五十条，恢复后还需 1.5 秒消化。若缓冲只容纳一百二十八条，要设计溢出记录和补取方式。使用单调序号确认交接前后的重复消费与事件缺口。

## 现场复核

给交接双方保存同一个已确认序号。接收方先恢复快照，再从下一条开始接收增量。若交接期间双方都确认同一事件，动作可能重复。把两端最后确认位置与首次实际执行记录配对核查。

## 技术资料与延伸阅读

- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [31　Renesas｜RH850/U2A 域控 MCU](https://www.renesas.com/en/products/rh850-u2a)

**同章阅读**　[097　从 SA8775P 单芯到双 SA8797P 的服务划分](cockpit-097.html)　·　[078　SA8775P 融合域控中的资源预留与故障隔离](cockpit-078.html)
