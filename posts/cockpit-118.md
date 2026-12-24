---
title: 118 · SA8295P、QCM8838、SA8797 与 MT8678V 的选型门槛
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, SA8295P, QCM8838, SA8797
summary: 将传统座舱、舱联模组和跨域计算分列。SA8797 的具体后缀、MT8678V 与公开 MT8678 的关系都需核对，不能套用同系列的最高参数。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q118)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-118.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-118.svg" alt="测量口径的三个分支" width="940" height="340"></a><figcaption>图 118　测量口径的三个分支 · 分析示意</figcaption></figure>

为四组匿名回放设定一个简化筛选题。功率固定为 30 W，每帧只处理一次有效请求，计算每秒稳定完成量和每帧耗能。假设请求串行，输出质量已通过统一门槛。

## 公开案例与验证思路

**[联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)**

联发科官方座舱页面分别列出 MT8678 等型号。与 QCM8838 模组和双芯计算方案同表评估时，先核实供货形态，再把缺少同等测试条件的条目标为待测。

为每个候选给出 CPU 响应、GPU 帧时间、AI 结果年龄、DDR 实际读写四个指标。只有同一输入、同等质量、同一功率口径的结果才进入最终排序。

## 实算 · 按有效完成量折算单帧能耗

下表是教学算例，数值由以下 Python 3 程序计算。x 为单帧用时（ms），y 为每秒完成量，z 为单帧能耗（J）。

~~~python
for x in [12, 16, 24, 32]:
    y = 1000/x
    z = 30/y
    print(x, round(y, 4), round(z, 4))
~~~

| 单帧用时（ms） | 每秒完成量 | 单帧能耗（J） |
| ---: | ---: | ---: |
| 12 | 83.3333 | 0.36 |
| 16 | 62.5 | 0.48 |
| 24 | 41.6667 | 0.72 |
| 32 | 31.25 | 0.96 |

16 ms 一帧时需要约 0.48 J。若需求为每秒六十帧，24 ms 档即使价格低也过不了这一项。把性能、功率、成本分列，保留未通过原因，不能将匿名算例套到四款产品上。

## 现场复核

将可验证的能力、已跑通的应用和可采购的配置分为三列。对通过初筛的候选逐一保存软件版本、实际后端、散热方式和运行轨迹。若缺失一项会改变排序的证据，先安排补测，保留尚未定论的状态。

## 技术资料与延伸阅读

- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [48　美格智能｜QCM8838 模组验证](https://www.meigsmart.com/articledetail/574.html)

**同章阅读**　[040　五种候选平台的硬性条件筛选](cockpit-040.html)　·　[110　高通与联发科座舱升级中的迁移净收益](cockpit-110.html)
