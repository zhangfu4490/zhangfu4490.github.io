---
title: 座舱联调 11 · 热管理与驻车能耗
date: 2026-12-24
category: 座舱联调
tags: SA8295P, 热管理, Android, Perfetto
summary: 把交互延迟、热状态和工作队列放进同一个观察窗口，设计一组能区分热降载与任务积压的试验。
---

[118 问总目录](sa8295p-00-index.html)　/　第 11 篇　/　[本篇 9 个问题](#part-4)

## 先固定散热边界

第一次跑动画很顺，连续运行后才开始卡。若只截一张温度图，很难区分热管理、后台负载和内存积压。让环境、负载、系统策略和用户体验出现在同一张时间表里。

**观察路径**　环境条件 → 持续工作量 → 热状态 → 交互延迟

Lantronix 为 SA8295P 开发平台列出不同散热配置。散热结构、风道、环境温度和安装方式都是测试条件。台架裸板跑出的短时成绩，不能直接推导封闭整机的持续表现。

| 证据组 | 连续记录 | 对照变量 |
| --- | --- | --- |
| 热环境 | 环境温度、传感器位置 | 壳体、风道、起始状态 |
| 系统状态 | 热等级、频率、运行队列 | 后台任务与频率约束 |
| 用户体验 | 帧时间、响应分位数、卡顿 | 亮度、刷新率、回放内容 |

Android 热状态用于表达系统认定的热压力。不同厂商对传感器和阈值的定义会有差异。保留设备上报的原始等级和采样时间，并把频率变化与工作量放在一起看。

> **容易混淆的现象**　任务做完后时钟也会下降。若要归因于降载，需证明当时仍有工作等待处理。

## 温度和排队一起上升怎么办？

同一套合成场景连续循环，每个窗口收集 1000 次交互。示例中的 p95 按升序第 950 项取值。温度只代表同一个测点，不能用作其他板卡的阈值。

**两个观测窗口**

| 起点 | 温度 | 热状态 | p95 |
| --- | --- | --- | --- |
| 第 1 分钟 | 54°C | NONE | 39 ms |
| 第 30 分钟 | 76°C | MODERATE | 68 ms |

1. **先陈述观察**　p95 增加了 29 ms，热状态也发生变化。缺少同期工作队列和后台负载时，还无法断定温度是唯一原因。比较前先确认窗口内交互类型分布相同。
2. **做交叉对照**　在设备规定条件内，使用两套经过批准的散热配置重复同一负载。保持系统保护开启，交替安排试验顺序，每轮恢复相同初始状态。
3. **找失效证据**　若两组热状态不同，交互延迟却随队列长度同幅上升，优先查积压。若只有热等级变化之后才稳定变差，再查策略事件、频率上限和运行时间。

## 动手验证

把 1000 个样本从小到大排序，按最近秩法，p99 对应第几项？

<details><summary>查看参考答案</summary><p>第 990 项，序号从 1 开始。还应列出样本数和最慢样本，避免漏掉少量严重卡顿。</p></details>

## 工程问答

[006 Arm 内核与工艺如何影响能效判断](#q006)　·　[035 SA8775P 与 SA8295P 怎样测缓存影响](#q035)　·　[037 5G 上传与本地 AI 如何分配热预算](#q037)　·　[067 怎样找到可长期维持的负载上限](#q067)　·　[069 制程对比怎样避开型号误差](#q069)　·　[073 如何读懂 30 TOPS 和 5 nm 两个标签](#q073)　·　[088 标称峰值与持续推理相差多大](#q088)　·　[106 怎么核对理想 L9 的供电拆解说法](#q106)　·　[115 SA8155P 驻车录像怎样算一夜用电](#q115)

<h3 id="q006" style="scroll-margin-top:105px;margin-top:2em">006　Arm 内核与工艺如何影响能效判断</h3>

指令集说明程序如何运行，工艺名称也无法单独给出完成一次任务需要多少能量。应固定画质、输出质量和温度区间，计算任务时段的能量。

若路径 A 平均 8 W、持续 2 s，路径 B 平均 6 W、持续 3 s，两者分别用 16 J 和 18 J。比较前统一是否扣除待机功耗。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 23](https://source.android.com/docs/core/power/thermal-mitigation)　·　[返回本篇问题](#part-4)

<h3 id="q035" style="scroll-margin-top:105px;margin-top:2em">035　SA8775P 与 SA8295P 怎样测缓存影响</h3>

外观相同的图形任务可能受 CPU 缓存、GPU 排队或内存争用限制。把工作集从小到大逐级扩大，保持访问方式和总操作量可比。

依次回放 1、4、16、64 MiB 的数据集。若每次访问耗时出现拐点，同时记录频率和内存流量。仅凭拐点不能断言缓存容量。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

<h3 id="q037" style="scroll-margin-top:105px;margin-top:2em">037　5G 上传与本地 AI 如何分配热预算</h3>

网络上传、模型计算和显示进入同一壳体后，热压力由多种负载共同形成。把必须持续的任务和可延期的后台任务分开记录。

依次比较仅上传、仅推理和两者并行，逐分钟记录处理量、温度和热状态。项目规定必须保持的功能另列通过条件，保留所有保护机制。

[资料 23](https://source.android.com/docs/core/power/thermal-mitigation)　[资料 26](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)　·　[返回本篇问题](#part-4)

<h3 id="q067" style="scroll-margin-top:105px;margin-top:2em">067　怎样找到可长期维持的负载上限</h3>

给同一场景逐步增加独立视频窗口，记录每级实际输出帧率、热状态和内存压力。升档时保留足够的稳定观察时间。

若第四个窗口打开后前三个窗口全部降帧，退回三个再测。区分可瞬时启动的数量、满足质量的数量和长时间可维持的数量。

[资料 07](https://perfetto.dev/docs/data-sources/frametimeline)　[资料 23](https://source.android.com/docs/core/power/thermal-mitigation)　·　[返回本篇问题](#part-4)

<h3 id="q069" style="scroll-margin-top:105px;margin-top:2em">069　制程对比怎样避开型号误差</h3>

联发科产品列表可查到 MT8678。若资料写成 MT8687，先单独保留这个名称，不能直接套用前者的能效数据。

对已确认的平台，在相同亮度与负载下积分输入功率。若半小时平均多消耗 4 W，额外用电为 2 Wh。估算整车影响还要知道其他负载。

[资料 43](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)　[资料 23](https://source.android.com/docs/core/power/thermal-mitigation)　·　[返回本篇问题](#part-4)

<h3 id="q073" style="scroll-margin-top:105px;margin-top:2em">073　如何读懂 30 TOPS 和 5 nm 两个标签</h3>

把这两个数字当成待验证的宣传口径。前者需要精度、计数方法与工作频率，后者没有描述整机散热和外围耗电。

假设同一任务每秒稳定完成 40 次，板级平均功率为 10 W，则每次分摊 0.25 J。只在任务质量相同、功率边界相同的条件下对比。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 23](https://source.android.com/docs/core/power/thermal-mitigation)　·　[返回本篇问题](#part-4)

<h3 id="q088" style="scroll-margin-top:105px;margin-top:2em">088　标称峰值与持续推理相差多大</h3>

假设宣传峰值为 30 TOPS，某模型以相同计数口径每次需 60 GOP，每秒完成 25 次，则实际完成的是 1.5 TOPS 等效工作量。

两者相除为 5%。这只是简化比值，不能直接称为硬件利用率。先核对精度、稀疏性、算子回退、带宽和空闲窗口。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 23](https://source.android.com/docs/core/power/thermal-mitigation)　·　[返回本篇问题](#part-4)

<h3 id="q106" style="scroll-margin-top:105px;margin-top:2em">106　怎么核对理想 L9 的供电拆解说法</h3>

涉及理想 L9、SA8797 和电源器件数量的说法，要先确认年款、控制器版本和器件标识。高通公开的零跑双芯案例不能代替另一车型的物料证据。

把板上重复电路按负载和供电网分组，区分多相转换、独立电源轨和备用位置。仅靠照片中的芯片颗数无法计算整板功耗。

[资料 27](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)　[资料 42](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)　·　[返回本篇问题](#part-4)

<h3 id="q115" style="scroll-margin-top:105px;margin-top:2em">115　SA8155P 驻车录像怎样算一夜用电</h3>

把驻车过程分成低功耗等待、唤醒准备、记录和收尾。计入误触发次数，按整机输入端测量。这里的数字只演示计算。

八小时内共记录 12 分钟，记录阶段平均 12 W，其余时间平均 0.5 W，合计 6.3 Wh。若唤醒准备另耗电，需按实际时长再分段。

[资料 28](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)　[资料 03](https://source.android.com/docs/automotive/power/power)　[资料 04](https://www.kernel.org/doc/html/latest/admin-guide/pm/sleep-states.html)　·　[返回本篇问题](#part-4)

## 资料与适用范围

按公开资料独立撰写。板卡信息以所引版本为限，算例与故障描述用于教学，不代表量产车型实测。车型与未核实的料号作为需求场景讨论，不能据此确认物料清单。

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [02　Lantronix｜ADP-8295-IVI 实装说明](https://estore.lantronix.com/products/sa8295p-automotive-development-platform)
- [03　AOSP｜车载电源管理](https://source.android.com/docs/automotive/power/power)
- [04　Linux｜系统睡眠状态](https://www.kernel.org/doc/html/latest/admin-guide/pm/sleep-states.html)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [42　TI｜电源分配网络分析](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)

[返回 118 问总目录](sa8295p-00-index.html)
