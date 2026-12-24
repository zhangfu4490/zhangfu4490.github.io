---
title: 037 · 5G 上行和本地推理并发时的热负载
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, Android, AOSP
summary: 网络上传、模型计算和显示进入同一壳体后，热压力由多种负载共同形成。把必须持续的任务和可延期的后台任务分开记录。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q037)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-037.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-037.svg" alt="蜂窝上行与本地推理的汇合关系" width="940" height="340"></a><figcaption>图 037　蜂窝上行与本地推理的汇合关系 · 分析示意</figcaption></figure>

用一分钟为窗口统计上传占空比。若计算负载持续、上传只在前十秒活跃，平均附加功率会被摊薄。再用一秒窗口计算峰值，才能分清供电瞬态与慢速温升。

## 公开案例与验证思路

**[AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)**

Android 热管理框架将热压力通过状态等级提供给系统组件。相同温度值在不同设备上不一定触发相同措施。关联上传与推理时，应保留原始等级变化时间。

依次比较仅上传、仅推理和两者并行，逐分钟记录处理量、温度和热状态。项目规定必须保持的功能另列通过条件，保留所有保护机制。

## 实算 · 上传占空比与半小时用电量

下表是教学算例，数值由以下 Python 3 程序计算。x 为上传占空比（%），y 为平均功率（W），z 为半小时用电（Wh）。

~~~python
for x in [0, 20, 60, 100]:
    y = 9+5*x/100
    z = y*0.5
    print(x, round(y, 4), round(z, 4))
~~~

| 上传占空比（%） | 平均功率（W） | 半小时用电（Wh） |
| ---: | ---: | ---: |
| 0 | 9 | 4.5 |
| 20 | 10 | 5 |
| 60 | 12 | 6 |
| 100 | 14 | 7 |

系统与推理共耗 9 W，上行活动增加 5 W。即使只活跃两成，峰值仍有 14 W。若热状态随平均值变化而非随瞬时启停跳变，应延长观察并比较稳态吞吐。

## 现场复核

将相同的数据量安排成连续上传与周期突发两组，保持模型和输入帧率相同。记录温度、实际频率及推理尾延迟随时间的变化。平均电量相近时，短时热点仍可能触发不同的频率限制。

## 技术资料与延伸阅读

- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)

**同章阅读**　[067　多窗口并发时的冷态峰值与稳态上限](cockpit-067.html)　·　[006　Arm 平台短任务的能效与空闲成本](cockpit-006.html)
