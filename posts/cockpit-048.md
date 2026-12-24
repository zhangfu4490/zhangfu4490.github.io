---
title: 048 · 从 602A 到 8295 的存量功能迁移预算
date: 2026-12-24
category: 平台选型
tags: 芯片、模组与平台选型, SA8295P, Qualcomm
summary: 高通的历史平台资料列出 602A 和 820A。跨代复盘可沿功能变化展开，先看单屏信息娱乐，再看独立副屏、多相机和并发交互。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 01 章　芯片、模组与平台选型](sa8295p-01-platform.html#q048)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-048.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-048.svg" alt="从单屏应用到整机负载" width="940" height="340"></a><figcaption>图 048　从单屏应用到整机负载 · 分析示意</figcaption></figure>

建立固定任务集和扩展任务集。先用旧界面在新硬件上测一次，再逐项启用新增功能。若只记录最后一次结果，就无法知道提升被哪些新增工作消耗。

## 公开案例与验证思路

**[Qualcomm｜602A 和 820A 平台](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qualcomm_snapdragon_automotive_platform_family_graphic.pdf)**

高通的历史资料将 602A 和 820A 放在不同世代。到 SA8295P 开发平台，公开文档已有多种显示、摄像头和音频接口。功能清单的变化会改变基准测试的工作量。

从旧系统保留一条相同的应用路径，再加上新一代需求。两组分别计时，避免把新功能引入的工作量全部归为性能退化。

## 实算 · 新增功能消耗了多少提速收益

下表是教学算例，数值由以下 Python 3 程序计算。x 为新增负载（ms），y 为新平台总时长（ms），z 为相对旧版收益（%）。

~~~python
for x in [0, 3, 6, 10]:
    y = 9+x
    z = 100*(15-y)/15
    print(x, round(y, 4), round(z, 4))
~~~

| 新增负载（ms） | 新平台总时长（ms） | 相对旧版收益（%） |
| ---: | ---: | ---: |
| 0 | 9 | 40 |
| 3 | 12 | 20 |
| 6 | 15 | 0 |
| 10 | 19 | -26.6667 |

旧版固定 15 ms，新平台执行相同任务只需 9 ms。扩展工作增加 6 ms 时，表面耗时与旧版相同。保留两条基线，就能解释为什么体验持平同时功能增加。

## 现场复核

采用旧软件、移植后同功能版本、启用新增功能版本三组对照。第二组与第一组的差说明原有工作提速多少，第三组与第二组的差给出新功能开销。若只比较首尾，结果相近也可能掩盖明显提速。

## 技术资料与延伸阅读

- [40　Qualcomm｜602A 和 820A 平台](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qualcomm_snapdragon_automotive_platform_family_graphic.pdf)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[049　QAM8295P 模组与载板的物料清单分界](cockpit-049.html)　·　[039　SiP 集成后的载板工作量与成本交点](cockpit-039.html)
