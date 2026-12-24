---
title: 046 · 从板级器件追踪共享电源轨的消费者
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, Linux 6.16
summary: 一次板卡分析先根据公开框图和授权物料清单划出电源入口、转换级、负载和使能来源。相邻器件并不一定属于同一电源轨。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q046)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-046.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-046.svg" alt="共享电源轨的三个分支" width="940" height="340"></a><figcaption>图 046　共享电源轨的三个分支 · 分析示意</figcaption></figure>

给每条电源轨列出消费者。简化为两个使用者各持有一个请求，只有最后一个消费者释放后才允许考虑关断。真实系统还可能有常开约束或固件持有者。

## 公开案例与验证思路

**[Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)**

Ride 板级配置把 WCN6855 电源单元的若干输入指向同一上游稳压器，同时分别描述蓝牙和无线局域网的使能信号。控制线分离不代表所有电源依赖都分离。

用一张表记录上游电源、使能条件、就绪反馈和下游负载。两个器件的上游相同时，检查恢复其中一个会不会同时影响另一个。

## 实算 · 两个消费者的电源需求计数

下表是教学算例，数值由以下 Python 3 程序计算。x 为活动掩码，y 为需求计数，z 为无活动请求。

~~~python
for x in [0, 1, 2, 3]:
    y = bin(x).count("1")
    z = int(y==0)
    print(x, round(y, 4), round(z, 4))
~~~

| 活动掩码 | 需求计数 | 无活动请求 |
| ---: | ---: | ---: |
| 0 | 0 | 1 |
| 1 | 1 | 0 |
| 2 | 1 | 0 |
| 3 | 2 | 0 |

掩码从 3 变为 2，说明一个使用者已退出，另一个仍在使用。若此时两个功能同时离线，核对共享供电和状态引用。算例只验证依赖逻辑，不用于直接控制真实电源。

## 现场复核

对两路客户端分别写出申请、释放和空闲时刻。若使用者甲退出时乙仍在工作，整条轨应继续有需求。计数归零后也应检查常开约束和父级依赖，软件引用数只是一项观测证据。

## 技术资料与延伸阅读

- [52　Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [47　Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)

**同章阅读**　[051　多颗 PMIC 级联时的电流折算与损耗](cockpit-051.html)　·　[018　用两路就绪信号重建上电时间线](cockpit-018.html)
