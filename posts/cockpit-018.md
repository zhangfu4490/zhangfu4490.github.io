---
title: 018 · 用两路就绪信号重建上电时间线
date: 2026-12-24
category: 电源与能耗
tags: 电源树与启动时序, Linux, SA8775P, SA8295P
summary: 电源轨稳定、复位释放、引导程序运行和应用可见属于不同阶段。先按板级资料画出依赖关系，不能从应用日志倒推出每根电源脚的时序。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 02 章　电源树与启动时序](sa8295p-02-wake.html#q018)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-018.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-018.svg" alt="电源稳定与外设准备的汇合关系" width="940" height="340"></a><figcaption>图 018　电源稳定与外设准备的汇合关系 · 分析示意</figcaption></figure>

用公开节点练习依赖图。两路均从同一时刻开始时，等待受较长一路支配。若第二路必须在第一路稳定后使能，等待才累加。系统日志晚于物理事件，还应单列日志初始化。

## 公开案例与验证思路

**[Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)**

Linux 6.16 的 SA8775P Ride 板级文件为两路连接电源各写了 4000 微秒的启动等待。这个数字只适用于对应的供电节点，不能当作 SA8295P 全板时序。

用已有台架记录标出请求、就绪和响应三个边沿。若请求提前而就绪没变，先核对上游依赖和等待窗口，保留原始测量误差。

## 实算 · 第二路就绪偏移对启动的影响

下表是教学算例，数值由以下 Python 3 程序计算。x 为第二路偏移（ms），y 为两路就绪（ms），z 为首条日志（ms）。

~~~python
for x in [0, 2, 4, 9]:
    y = max(4,x+4)
    z = y+7
    print(x, round(y, 4), round(z, 4))
~~~

| 第二路偏移（ms） | 两路就绪（ms） | 首条日志（ms） |
| ---: | ---: | ---: |
| 0 | 4 | 11 |
| 2 | 6 | 13 |
| 4 | 8 | 15 |
| 9 | 13 | 20 |

演示中日志初始化再用 7 ms。零偏移和四毫秒偏移分别得到 11 与 15 ms。测量时先确认两路是否实际参与这次启动，避免把无关外设的等待移到主路径。

## 现场复核

对每次启动计算相对请求时刻的偏移，同时保留第一条日志与最后一个就绪边沿的差。若后者固定而总时间波动，先比对两路上游准备。若后者波动，核查日志输出本身有没有延迟。

## 技术资料与延伸阅读

- [52　Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [04　Linux｜系统睡眠状态](https://www.kernel.org/doc/html/latest/admin-guide/pm/sleep-states.html)
- [47　Linux｜稳压器框架](https://www.kernel.org/doc/html/latest/power/regulator/overview.html)

**同章阅读**　[046　从板级器件追踪共享电源轨的消费者](cockpit-046.html)　·　[101　从 Ride 设备树复核 PMM8650AU 供电假设](cockpit-101.html)
