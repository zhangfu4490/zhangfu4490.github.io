---
title: 069 · 跨制程平台的每千帧能耗与持续性能
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, MT8678, MT8687, 联发科
summary: 联发科产品列表可查到 MT8678。若资料写成 MT8687，先单独保留这个名称，不能直接套用前者的能效数据。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q069)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-069.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-069.svg" alt="方案A与方案B的路径对照" width="940" height="340"></a><figcaption>图 069　方案A与方案B的路径对照 · 分析示意</figcaption></figure>

比较制程时常见的问题是只看功率。假设新平台平均功率更高，但完成了更多有效工作，按每千帧能耗衡量可能反而更低。将有效输出和电能积分放在同一个窗口。

## 公开案例与验证思路

**[联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)**

联发科座舱产品线资料列出的 MT8678 与其他后缀需要逐项核实。对外部资料中的相似编号，先把硬件身份核对完成，再检查编译器和系统频率策略。

对已确认的平台，在相同亮度与负载下积分输入功率。若半小时平均多消耗 4 W，额外用电为 2 Wh。估算整车影响还要知道其他负载。

## 实算 · 每千帧能量与半小时有效输出

下表是教学算例，数值由以下 Python 3 程序计算。x 为稳定帧率，y 为每千帧能耗（J），z 为半小时有效帧。

~~~python
for x in [20, 24, 30, 40]:
    y = 12*1000/x
    z = x*1800
    print(x, round(y, 4), round(z, 4))
~~~

| 稳定帧率 | 每千帧能耗（J） | 半小时有效帧 |
| ---: | ---: | ---: |
| 20 | 600 | 36000 |
| 24 | 500 | 43200 |
| 30 | 400 | 54000 |
| 40 | 300 | 72000 |

固定总输入 12 W。每秒 24 帧时每千帧需要 500 J，30 帧时只需 400 J。若渲染分辨率不同则需先恢复同一画质。整车续航还涉及远超座舱的能量项。

## 现场复核

从相同时间窗口取得入口能量和真正有效的输出数量。若一端为了控温降低分辨率，应把降级后的帧另列。比较时附上算法版本、显示亮度与冷却条件，不能把整机能效差异全部归给工艺节点。

## 技术资料与延伸阅读

- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)

**同章阅读**　[067　多窗口并发时的冷态峰值与稳态上限](cockpit-067.html)　·　[073　30 TOPS 与 5 nm 背后的整机推理成本](cockpit-073.html)
