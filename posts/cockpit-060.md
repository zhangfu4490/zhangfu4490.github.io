---
title: 060 · 77 GHz 雷达目标列表的 CAN FD 分帧预算
date: 2026-12-24
category: 车身与域控
tags: 车身网络与舱驾分工, CAN, TI
summary: 雷达工作频段与车内消息速率是不同概念。先确认传输的是原始采样、检测点还是目标列表，再核算每个周期的数据量。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 09 章　车身网络与舱驾分工](sa8295p-09-vehicle.html#q060)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-060.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-060.svg" alt="从毫米波前端到座舱接收" width="940" height="340"></a><figcaption>图 060　从毫米波前端到座舱接收 · 分析示意</figcaption></figure>

假设每帧 CAN FD 数据区最多 64 字节，其中留 4 字节给应用分包。允许对象跨包拆开时，每帧能承载 60 字节对象流，最后一帧的空位无法结转给下一周期。

## 公开案例与验证思路

**[TI｜AWR1443 毫米波雷达](https://www.ti.com/product/AWR1443)**

TI 的 AWR1443 是集成式毫米波雷达器件，可用作区分射频前端与应用输出的例子。即使工作在 77 GHz 附近，送往域控的内容仍可能只是周期更新的目标描述。

设每个目标 16 字节、每周期 20 个目标，净载荷为 320 字节。按每帧最多 64 字节，至少需要五帧，实际还要给序号、分包和协议留空间。

## 实算 · 目标数量与每秒所需数据帧

下表是教学算例，数值由以下 Python 3 程序计算。x 为每周期目标数，y 为每周期帧数，z 为每秒帧数。

~~~python
from math import ceil, floor
for x in [3, 4, 12, 20]:
    y = ceil(x*16/60)
    z = y*20
    print(x, round(y, 4), round(z, 4))
~~~

| 每周期目标数 | 每周期帧数 | 每秒帧数 |
| ---: | ---: | ---: |
| 3 | 1 | 20 |
| 4 | 2 | 40 |
| 12 | 4 | 80 |
| 20 | 6 | 120 |

每个对象 16 字节，更新 20 次/秒。20 个目标需要六帧，每秒 120 帧。若要求一条对象记录不能跨包，每帧只容三个，改为七帧。总线占用还要另算仲裁与填充开销。

## 现场复核

按 64 字节数据域、4 字节应用头组织分片。接收方应检查批次号和分片号，避免把相邻周期的目标拼在一起。让倒数第二帧迟到，验证接收端能标记残缺批次，并在下一周期正确恢复。

## 技术资料与延伸阅读

- [46　TI｜AWR1443 毫米波雷达](https://www.ti.com/product/AWR1443)
- [19　Linux｜SocketCAN 与 CAN FD](https://docs.kernel.org/networking/can.html)

**同章阅读**　[078　SA8775P 融合域控中的资源预留与故障隔离](cockpit-078.html)　·　[033　RH850/U2A 在主机重启窗口里的事件缓存](cockpit-033.html)
