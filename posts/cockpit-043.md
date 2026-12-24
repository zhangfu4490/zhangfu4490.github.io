---
title: 043 · 模块选型时被隐藏的共享带宽限制
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, Linux
summary: 把无线、相机和存储扩展板放到同一张资源表里。即使数据接口彼此独立，仍可能共用复位线、电源域或上游带宽。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q043)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-043.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-043.svg" alt="无线模块与存储模块的分支关系" width="940" height="340"></a><figcaption>图 043　无线模块与存储模块的分支关系 · 分析示意</figcaption></figure>

将上游有效吞吐设为一个单向总额，再给实时业务保留预算。即使每个端点各自跑分都合格，负载叠加时也可能由共享出口形成瓶颈。只有同方向流量才放在同一栏相加。

## 公开案例与验证思路

**[Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)**

Linux 的 PCI sysfs 会按总线和设备标识暴露层级资源。两个端点的设备号不同，仍可能向上汇入同一座桥，审核扩展卡时应把共同上游画出来。

逐一画出设备到控制器的路径。若设备 A 重启会中断设备 B，先核查共享依赖，再决定故障隔离需要改硬件还是改启动顺序。

## 实算 · 无线业务增长后的存储缺口

下表是教学算例，数值由以下 Python 3 程序计算。x 为无线流量（MB/s），y 为存储可用（MB/s），z 为存储缺口（MB/s）。

~~~python
for x in [50, 120, 240, 420]:
    y = max(0,800-x)
    z = max(0,650-y)
    print(x, round(y, 4), round(z, 4))
~~~

| 无线流量（MB/s） | 存储可用（MB/s） | 存储缺口（MB/s） |
| ---: | ---: | ---: |
| 50 | 750 | 0 |
| 120 | 680 | 0 |
| 240 | 560 | 90 |
| 420 | 380 | 270 |

假定总额为 800 MB/s，存储要求 650 MB/s。无线占 240 MB/s 时短缺 90 MB/s。更换插槽后先查共同上游是否改变，再测吞吐，避免把拓扑变化归因于驱动。

## 现场复核

分别记录无线单独运行、存储单独运行和并行运行的实际吞吐。若两个端点各自达标，合并后总量固定在相近水平，可顺着桥接拓扑寻找共同上游。若总量也下降，再检查排队、包长和热状态变化。

## 技术资料与延伸阅读

- [17　Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[005　用突发窗口确定数据链路和队列容量](cockpit-005.html)　·　[029　扩展板换版后存储设备枚举超时的定位](cockpit-029.html)
