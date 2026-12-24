---
title: 101 · 从 Ride 设备树复核 PMM8650AU 供电假设
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, SA8775P, Linux, Linux 6.16
summary: 看到 PMM8650AU 与 SA8775P 并列时，先查目标板的物料版本与电源网表。公开开发平台的整板输入范围无法确认每颗 PMIC 的型号、输出与连接方式。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q101)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-101.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-101.svg" alt="从板号确认到版本复核" width="940" height="340"></a><figcaption>图 101　从板号确认到版本复核 · 分析示意</figcaption></figure>

把一份假设物料清单的十六路供电作为审计范围。每路必须同时有驱动源、负载和状态证据才算闭合。用完成路数衡量评审缺口，防止把核对比例误解为电气裕量。

## 公开案例与验证思路

**[Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)**

Linux 的 SA8775P Ride 板级文件通过 PMIC 公共描述组织电源，连接电源使能可追溯到 PMM8654AU 的 GPIO。这个明确的器件名值得与待核实的 PMM8650AU 分开记录。

将各路稳压器的输入、输出、使能源、负载和状态读回对应起来。凡未获得器件版本依据的电压和时序，只列核对项，不填推荐值。

## 实算 · 十六路供电的证据缺口

下表是教学算例，数值由以下 Python 3 程序计算。x 为已确认路数，y 为待确认路数，z 为证据覆盖率（%）。

~~~python
for x in [4, 8, 12, 16]:
    y = 16-x
    z = x/16*100
    print(x, round(y, 4), round(z, 4))
~~~

| 已确认路数 | 待确认路数 | 证据覆盖率（%） |
| ---: | ---: | ---: |
| 4 | 12 | 25 |
| 8 | 8 | 50 |
| 12 | 4 | 75 |
| 16 | 0 | 100 |

核对十二路时，剩余四路可能恰好覆盖存储和唤醒。优先顺着启动失败所对应的负载回查引用。多个负载共用一路时，应保留全部消费者，避免把共享供电误记成重名。

## 现场复核

从负载节点的供电属性反向追踪稳压器标签，再回查所属器件。以 Ride 的 UFS 为例，主机 vcc-supply 指向 vreg_l8a，PHY 的 vdda-supply 指向 vreg_l4a。名称相近，仍是两条应分别核实的引用。

## 技术资料与延伸阅读

- [52　Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [47　Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)

**同章阅读**　[103　QAM8775P 启动、关机与挂起的状态依赖](cockpit-103.html)　·　[046　从板级器件追踪共享电源轨的消费者](cockpit-046.html)
