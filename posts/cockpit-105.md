---
title: 105 · PM_PWR_EN_N、PMS_ENABLE 与 PM_RESIN_N 的极性核查
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, Linux 6.16
summary: PM_PWR_EN_N、PMS_ENABLE、PM_RESIN_N 这样的网名只能提供线索。后缀可能暗示设计约定，板上反相、上拉电源域和器件版本都会改变实际判断。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q105)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-105.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-105.svg" alt="从原理图网名到状态日志" width="940" height="340"></a><figcaption>图 105　从原理图网名到状态日志 · 分析示意</figcaption></figure>

用离线逻辑表演示多级反相的效果。假定控制器原始位为一，逐个增加理想反相级数，再按低电平有效的接收端解释。这里的一和零只代表抽象状态。

## 公开案例与验证思路

**[Linux 6.16｜Ride 主板设备树](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dts)**

Ride 主板设备树的两处以太网 PHY 复位引用使用了 GPIO_ACTIVE_LOW，控制端分别关联 GPIO 8 和 9。这是核对特定复位线的实例，其他网名仍需另查。

按授权原理图核查驱动端、接收端、逻辑极性、默认状态和电平域。在信息不全时只读已有记录，不据名称施加电平或修改时序。

## 实算 · 反相级数与接收端有效状态

下表是教学算例，数值由以下 Python 3 程序计算。x 为反相级数，y 为接收端逻辑位，z 为有效标志。

~~~python
for x in [0, 1, 2, 3]:
    y = 1-(x%2)
    z = 1-y
    print(x, round(y, 4), round(z, 4))
~~~

| 反相级数 | 接收端逻辑位 | 有效标志 |
| ---: | ---: | ---: |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 2 | 1 | 0 |
| 3 | 0 | 1 |

加一级与加三级给出的静态结果相同。凭单个瞬间的状态无法判断经过多少级转换。把逻辑配置与信号走向逐段对应，并单独记录悬空或未供电时不能确定的区间。

## 现场复核

以一个完整状态变迁为单位，对照软件逻辑请求、控制器原始读数和接收端定义。若驱动已处理低有效语义，上层再次取反会造成逻辑颠倒。只凭默认值也无法判断信号处于主动驱动还是被动上拉。

## 技术资料与延伸阅读

- [51　Linux 6.16｜Ride 主板设备树](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dts)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [47　Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)

**同章阅读**　[103　QAM8775P 启动、关机与挂起的状态依赖](cockpit-103.html)　·　[018　用两路就绪信号重建上电时间线](cockpit-018.html)
