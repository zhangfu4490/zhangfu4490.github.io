---
title: 094 · 8295、Orin 与 R-Car 的电源完整性预算
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, SA8295, TI
summary: 跨平台比较电源分配网络时，先统一允许的电压波动、负载阶跃和观察频段。量测参考点不同，会把连接路径上的压降混进结果。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q094)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-094.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-094.svg" alt="从输入供电到采样窗口" width="940" height="340"></a><figcaption>图 094　从输入供电到采样窗口 · 分析示意</figcaption></figure>

先在总预算中留出直流误差和纹波，再用余量除以电流阶跃，得到频域分析前的数量级目标。输入端测得的电压不一定代表器件端，量测位置必须标记在同一个参考点。

## 公开案例与验证思路

**[TI｜电源分配网络分析](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)**

TI 的电源分配网络分析讨论从供电路径到负载的阻抗约束。跨 SA8295、Orin 和 R-Car 方案评审时，允许电压波动与负载变化必须来自各自的设计条件。

教学算例中，若允许变化 30 mV、负载阶跃 3 A，简化目标阻抗为 10 mΩ。实际还要分配直流误差、纹波和瞬态预算。

## 实算 · 从剩余电压预算估算目标阻抗

下表是教学算例，数值由以下 Python 3 程序计算。x 为已分配预算（mV），y 为剩余预算（mV），z 为目标毫欧。

~~~python
for x in [0, 6, 12, 21]:
    y = 30-x
    z = y/3
    print(x, round(y, 4), round(z, 4))
~~~

| 已分配预算（mV） | 剩余预算（mV） | 目标毫欧 |
| ---: | ---: | ---: |
| 0 | 30 | 10 |
| 6 | 24 | 8 |
| 12 | 18 | 6 |
| 21 | 9 | 3 |

总预算 30 mV，阶跃 3 A。已使用 12 mV 后，简化目标从 10 降到 6 毫欧。该数字只给出一个约束，无法直接决定电容数量，还应核对响应频段与寄生参数。

## 现场复核

将静态偏差、走线压降和动态波动分别记账，确认已有额度是否重复扣除。用允许的剩余电压变化除以假设电流阶跃，得到简化阻抗目标。实际频域评审还需覆盖负载变化频段和稳压器响应。

## 技术资料与延伸阅读

- [42　TI｜电源分配网络分析](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)
- [39　Renesas｜R-Car 产品系列](https://www.renesas.com/en/products/automotive-products/automotive-system-chips-socs)
- [32　NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)

**同章阅读**　[051　多颗 PMIC 级联时的电流折算与损耗](cockpit-051.html)　·　[001　SA8295P 低压供电下的电流与线束损耗](cockpit-001.html)
