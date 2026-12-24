---
title: 115 · SA8155P 驻车录像一夜能耗的事件积分
date: 2026-12-24
category: 电源与能耗
tags: 热管理与驻车能耗, SA8155P, Qualcomm
summary: 把驻车过程分成低功耗等待、唤醒准备、记录和收尾。计入误触发次数，按整机输入端测量。这里的数字只演示计算。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 11 章　热管理与驻车能耗](sa8295p-11-thermal.html#q115)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-115.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-115.svg" alt="从驻车等待到恢复等待" width="940" height="340"></a><figcaption>图 115　从驻车等待到恢复等待 · 分析示意</figcaption></figure>

设每次唤醒恰好录制两分钟，事件互不重叠，等待与录制功率均在同一输入端定义。把八小时全程等待当作基线，只为实际录像时段增加两种功率的差值。

## 公开案例与验证思路

**[Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)**

SA8155P 产品简报提供了座舱计算平台的背景。驻车录像用电取决于整机外围是否随之唤醒，无法从主芯片型号直接获得摄像头、存储和电源转换的合计负载。

八小时内共记录 12 分钟，记录阶段平均 12 W，其余时间平均 0.5 W，合计 6.3 Wh。若唤醒准备另耗电，需按实际时长再分段。

## 实算 · 误触发次数与八小时用电量

下表是教学算例，数值由以下 Python 3 程序计算。x 为触发次数，y 为录像分钟，z 为整夜用电（Wh）。

~~~python
for x in [0, 3, 6, 15]:
    y = 2*x
    z = 8*0.5+(12-0.5)*y/60
    print(x, round(y, 4), round(z, 4))
~~~

| 触发次数 | 录像分钟 | 整夜用电（Wh） |
| ---: | ---: | ---: |
| 0 | 0 | 4 |
| 3 | 6 | 5.15 |
| 6 | 12 | 6.3 |
| 15 | 30 | 9.75 |

六次触发的增量为 2.3 Wh。若多个触发落在同一录像片段，逐次相加会高估时长。先对事件窗口取并集，再从同一时间基准的功率记录积分，补计准备和收尾部分。

## 现场复核

将每次触发映射到开始与结束时间，按起点排序。遇到新片段早于上个片段结束，就延长已有区间。若两次两分钟事件相隔一分钟，合并后只计三分钟。按四分钟计算会多记约 0.192 Wh。

## 技术资料与延伸阅读

- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [04　Linux｜系统睡眠状态](https://www.kernel.org/doc/html/latest/admin-guide/pm/sleep-states.html)

**同章阅读**　[106　理想 L9 供电拆解中的器件数量与电源相数](cockpit-106.html)　·　[088　从模型完成量估算加速后端的有效吞吐](cockpit-088.html)
