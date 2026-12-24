---
title: 106 · 理想 L9 供电拆解中的器件数量与电源相数
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, SA8797, SA8797P, Qualcomm
summary: 涉及理想 L9、SA8797 和电源器件数量的说法，要先确认年款、控制器版本和器件标识。高通公开的零跑双芯案例不能代替另一车型的物料证据。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q106)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-106.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-106.svg" alt="器件照片与电路网表的汇合关系" width="940" height="340"></a><figcaption>图 106　器件照片与电路网表的汇合关系 · 分析示意</figcaption></figure>

假设在一张板图上识别到十二个相同功率级。分析每路采用相同相数、没有空焊且全部独立分组的几种可能。再假定每路向负载提供 6 W，观察错误分组会怎样影响推断。

## 公开案例与验证思路

**[Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)**

零跑 D19 的公开材料明确描述双 SA8797P 的系统对象。把这类已知信息录入拆解台账时，要把车型和消息来源绑定，避免后续表格合并把信息移到理想 L9 一栏。

把板上重复电路按负载和供电网分组，区分多相转换、独立电源轨和备用位置。仅靠照片中的芯片颗数无法计算整板功耗。

## 实算 · 十二个功率级的不同分组

下表是教学算例，数值由以下 Python 3 程序计算。x 为每路相数，y 为假设电源路数，z 为负载合计（W）。

~~~python
for x in [1, 2, 3, 4]:
    y = 12//x
    z = y*6
    print(x, round(y, 4), round(z, 4))
~~~

| 每路相数 | 假设电源路数 | 负载合计（W） |
| ---: | ---: | ---: |
| 1 | 12 | 72 |
| 2 | 6 | 36 |
| 3 | 4 | 24 |
| 4 | 3 | 18 |

相同的十二个位置能对应三路或十二路。功率合计的差距来自分组与固定负载假设，照片本身没有给出负载功率。实际核对应补齐控制器、共用输出网和工作模式。

## 现场复核

为照片上的每个可辨认位置保留独立编号。只有在位号、控制关系和共用输出网都有证据时，才将多个功率级归入同一轨。未装选件与无法识别的位置分栏，避免把器件识别置信度误当成测量精度。

## 技术资料与延伸阅读

- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [42　TI｜电源分配网络分析](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)

**同章阅读**　[115　SA8155P 驻车录像一夜能耗的事件积分](cockpit-115.html)　·　[088　从模型完成量估算加速后端的有效吞吐](cockpit-088.html)
