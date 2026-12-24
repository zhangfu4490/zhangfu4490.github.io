---
title: 092 · 8397、D9000 与联发科平台代号的证据归档
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, MT8676, MT2715, 联发科
summary: 清单同时出现 8397、比亚迪 D9000、CT-X1、MT8676 和 MT2715 时，先区分车型方案名、芯片料号和厂商公开产品名。相似字符串不能充当对应关系。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q092)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-092.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-092.svg" alt="商品名称与芯片代号的汇合关系" width="940" height="340"></a><figcaption>图 092　商品名称与芯片代号的汇合关系 · 分析示意</figcaption></figure>

将 8397、D9000、CT-X1、MT8676、MT2715 分行登记。设有若干行已能唯一对应实物，其余各保留两个可能版本。观察候选组合怎样随不确定项数量增加。

## 公开案例与验证思路

**[联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)**

联发科公开页面可以查到 MT8676，厂商新闻稿又使用 C-X1 等名称。产品名、市场宣传名和硬件编号的粒度不同，一条网页不能同时证明一整批代号之间的关系。

为每行补厂商页面、完整后缀和目标板版本。只在这些字段核对后比较性能。现有资料不足的组合保留原称谓，不补猜测的跑分。

## 实算 · 名称歧义产生的候选组合

下表是教学算例，数值由以下 Python 3 程序计算。x 为未核实名称数，y 为可能组合，z 为多余组合。

~~~python
for x in [0, 1, 3, 5]:
    y = 2**x
    z = y-1
    print(x, round(y, 4), round(z, 4))
~~~

| 未核实名称数 | 可能组合 | 多余组合 |
| ---: | ---: | ---: |
| 0 | 1 | 0 |
| 1 | 2 | 1 |
| 3 | 8 | 7 |
| 5 | 32 | 31 |

若五项各有两种独立解释，理论上出现 32 种组合。先补齐对结论影响最大的板卡身份，通常比对未确认对象做更多跑分更有效。此处的组合数不代表任何厂商实际发售的版本数。

## 现场复核

建立名称、发布方、应用对象、硬件版本四列。匹配时保留后缀和年款，禁止只凭相同数字自动合并。若一份材料描述整车功能而另一份描述芯片规格，应先找到两者的明确关联再引用参数。

## 技术资料与延伸阅读

- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)
- [33　MediaTek｜Dimensity Auto C-X1 系列](https://www.mediatek.com/press-room/mediatek-brings-advanced-ai-capabilities-to-vehicles-with-new-dimensity-auto-cockpit-chipsets-enabled-by-nvidia-technology)

**同章阅读**　[110　高通与联发科座舱升级中的迁移净收益](cockpit-110.html)　·　[118　SA8295P、QCM8838、SA8797 与 MT8678V 的选型门槛](cockpit-118.html)
