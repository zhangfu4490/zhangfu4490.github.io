---
title: 003 · 从开发板网口失联追到未装配的 PHY
date: 2026-12-24
category: 平台选型
tags: 芯片、模组与平台选型, Lantronix
summary: 芯片方框旁的接口名只给出起点。一路外设连通还需要引脚复用、板上桥接、连接器、线束、对端和驱动都对应。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 01 章　芯片、模组与平台选型](sa8295p-01-platform.html#q003)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-003.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-003.svg" alt="从主控制器到对端设备" width="940" height="340"></a><figcaption>图 003　从主控制器到对端设备 · 分析示意</figcaption></figure>

板图上的虚线常代表选装关系。把每一段状态编码为一个比特，按图从左向右用低位到高位表示。只有已确认存在的环节才置位，缺证与确认为空在正式清单里另作区分。

## 公开案例与验证思路

**[Lantronix｜ADP-8295-IVI 实装说明](https://estore.lantronix.com/products/sa8295p-automotive-development-platform)**

Lantronix 对 ADP-8295-IVI 明示 U10 对应的千兆以太网 PHY 与 J3 接口没有装配。把这个板号作为样本，可以解释为什么控制器存在，外部仍无通路。

选一个实际端口，逆向列出连接器编号、桥接器位号、上游控制器和系统设备名。遇到空焊位就暂停追软件，把装配版本写进记录。

## 实算 · 用六位掩码检查硬件通路

下表是教学算例，数值由以下 Python 3 程序计算。x 为实装掩码，y 为缺失掩码，z 为完整路径数。

~~~python
for x in [63, 59, 55, 51]:
    y = 63^x
    z = int(y==0)
    print(x, round(y, 4), round(z, 4))
~~~

| 实装掩码 | 缺失掩码 | 完整路径数 |
| ---: | ---: | ---: |
| 63 | 0 | 1 |
| 59 | 4 | 0 |
| 55 | 8 | 0 |
| 51 | 12 | 0 |

51 的缺失掩码是 12，对应第 3、4 个环节。先对照装配清单，一旦确认这两处为空，驱动重载就失去了验证价值。替换板卡时还需确认物理层和对端匹配。

## 现场复核

把六位掩码按二进制写成 110011，最低位代表控制器。缺失的两位分别对应 PHY 和插座。若供应商给出替代板号，复核两个位号之外，还应比较对端是车载单对线还是普通以太网设备。

## 技术资料与延伸阅读

- [02　Lantronix｜ADP-8295-IVI 实装说明](https://estore.lantronix.com/products/sa8295p-automotive-development-platform)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[007　为多屏四摄座舱编制图面内存清单](cockpit-007.html)　·　[039　SiP 集成后的载板工作量与成本交点](cockpit-039.html)
