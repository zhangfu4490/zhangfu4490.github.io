---
title: 051 · 多颗 PMIC 级联时的电流折算与损耗
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, Linux
summary: 不同电压轨的电流直接相加没有给出输入功率。需要先分别乘以各轨电压，再计入转换效率和同步峰值。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q051)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-051.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-051.svg" alt="低压轨与外围轨的汇合关系" width="940" height="340"></a><figcaption>图 051　低压轨与外围轨的汇合关系 · 分析示意</figcaption></figure>

用能量守恒逐级向上折算。先算末级输入功率，再加同层其他负载，最后除以上游效率。每个效率都按本级处理的功率使用，不能用一个不加权的平均效率代替。

## 公开案例与验证思路

**[Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)**

Linux 稳压器框架把供电端和用电设备的关系分开表达。若上游转换器还给下一层转换器供电，直接把所有节点的输出功率相加就会重复计算中间传输。

假设两条独立输出分别是 1 V × 4 A 和 1.8 V × 2 A，合计 7.6 W。以 90% 总效率估计，上游需约 8.44 W。此处不代表模组电压定值。

## 实算 · 两级转换中的入口电流

下表是教学算例，数值由以下 Python 3 程序计算。x 为末级效率（%），y 为上级输出（W），z 为入口电流（A）。

~~~python
for x in [75, 80, 90, 95]:
    y = 4/(x/100)+3.6
    z = y/(12*0.9)
    print(x, round(y, 4), round(z, 4))
~~~

| 末级效率（%） | 上级输出（W） | 入口电流（A） |
| ---: | ---: | ---: |
| 75 | 8.9333 | 0.8272 |
| 80 | 8.6 | 0.7963 |
| 90 | 8.0444 | 0.7449 |
| 95 | 7.8105 | 0.7232 |

末级提供 4 W，上游另带 3.6 W，入口 12 V，上游效率 90%。在末级效率为 80% 时，入口约需 0.796 A。若实物上两路各自独立转换，就应先分别折算再相加。

## 现场复核

从最末端负载向入口逆推，每经过一级先除以该级效率，再与同一电压节点上的其他支路合计。若从入口监测到的功率明显更高，先逐项查漏掉的常开轨和静态损耗，避免将输出电流跨电压域直接相加。

## 技术资料与延伸阅读

- [47　Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [42　TI｜电源分配网络分析](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)

**同章阅读**　[046　从板级器件追踪共享电源轨的消费者](cockpit-046.html)　·　[001　SA8295P 低压供电下的电流与线束损耗](cockpit-001.html)
