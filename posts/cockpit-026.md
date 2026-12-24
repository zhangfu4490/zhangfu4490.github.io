---
title: 026 · 给平台排名做权重敏感性分析
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, Perfetto
summary: 把各项指标统一换成越高越好的分数。假设 A 的响应与能效得分为 90、60，B 为 70、85。等权时 A 得 75，B 得 77.5。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q026)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-026.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-026.svg" alt="帧时间与功耗积分的汇合关系" width="940" height="340"></a><figcaption>图 026　帧时间与功耗积分的汇合关系 · 分析示意</figcaption></figure>

将响应与能效各自按统一基准归一化。两项分数之差对响应权重呈线性变化，把两个候选的总分设为相等即可得到排序翻转点。权重应在看到测试结果之前确定。

## 公开案例与验证思路

**[Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)**

Perfetto 用预期与实际呈现时间来判定卡顿。它能为响应维度提供观测依据，却不会自动告诉采购团队，一个迟到帧值得用多少电量交换。

若响应权重改成 80%，A 得 84，B 得 73。把权重随结论一起公布，并单列未满足的必要条件。

## 实算 · 响应权重引起的排名翻转

下表是教学算例，数值由以下 Python 3 程序计算。x 为响应权重（%），y 为方案A分，z 为方案B分。

~~~python
for x in [25, 50, 56, 80]:
    y = 60+30*x/100
    z = 85-15*x/100
    print(x, round(y, 4), round(z, 4))
~~~

| 响应权重（%） | 方案A分 | 方案B分 |
| ---: | ---: | ---: |
| 25 | 67.5 | 81.25 |
| 50 | 75 | 77.5 |
| 56 | 76.8 | 76.6 |
| 80 | 84 | 73 |

相等条件是 45 倍的权重等于 25，临界点约为 55.56%。若两个部门认可的区间正好跨过临界点，报告应列出两种场景的优选项，随后用实际场景出现的时间比例复核。

## 现场复核

把响应与另一项指标的原始得分保留下来，分别用通勤和后排娱乐的偏好重排。当排序在 55% 与 56% 之间翻转，说明结论受主观权重影响很大。请评审者给出能接受的区间，再检验首选是否稳定。

## 技术资料与延伸阅读

- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)

**同章阅读**　[066　用帧龄、输入反馈和连续性拆解座舱体验](cockpit-066.html)　·　[064　样机通过后的量产配置与回归工时](cockpit-064.html)
