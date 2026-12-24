---
title: 座舱联调 11 · 热管理与驻车能耗
date: 2026-12-24
category: 座舱联调
tags: SA8295P, 热管理, Android, Perfetto
summary: 把交互延迟、热状态和工作队列放进同一个观察窗口，设计一组能区分热降载与任务积压的试验。
---

[118 篇总目录](sa8295p-00-index.html)　/　第 11 章　/　[本章 9 篇文章](#part-4)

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

## 本章技术文章

<h3 id="q006" class="chapter-entry"><a href="cockpit-006.html">006　Arm 平台短任务的能效与空闲成本</a></h3>

指令集说明程序如何运行，工艺名称也无法单独给出完成一次任务需要多少能量。应固定画质、输出质量和温度区间，计算任务时段的能量。

<h3 id="q035" class="chapter-entry"><a href="cockpit-035.html">035　SA8775P 与 SA8295P 的缓存失效成本</a></h3>

外观相同的图形任务可能受 CPU 缓存、GPU 排队或内存争用限制。把工作集从小到大逐级扩大，保持访问方式和总操作量可比。

<h3 id="q037" class="chapter-entry"><a href="cockpit-037.html">037　5G 上行和本地推理并发时的热负载</a></h3>

网络上传、模型计算和显示进入同一壳体后，热压力由多种负载共同形成。把必须持续的任务和可延期的后台任务分开记录。

<h3 id="q067" class="chapter-entry"><a href="cockpit-067.html">067　多窗口并发时的冷态峰值与稳态上限</a></h3>

给同一场景逐步增加独立视频窗口，记录每级实际输出帧率、热状态和内存压力。升档时保留足够的稳定观察时间。

<h3 id="q069" class="chapter-entry"><a href="cockpit-069.html">069　跨制程平台的每千帧能耗与持续性能</a></h3>

联发科产品列表可查到 MT8678。若资料写成 MT8687，先单独保留这个名称，不能直接套用前者的能效数据。

<h3 id="q073" class="chapter-entry"><a href="cockpit-073.html">073　30 TOPS 与 5 nm 背后的整机推理成本</a></h3>

把这两个数字当成待验证的宣传口径。前者需要精度、计数方法与工作频率，后者没有描述整机散热和外围耗电。

<h3 id="q088" class="chapter-entry"><a href="cockpit-088.html">088　从模型完成量估算加速后端的有效吞吐</a></h3>

假设宣传峰值为 30 TOPS，某模型以相同计数口径每次需 60 GOP，每秒完成 25 次，则实际完成的是 1.5 TOPS 等效工作量。

<h3 id="q106" class="chapter-entry"><a href="cockpit-106.html">106　理想 L9 供电拆解中的器件数量与电源相数</a></h3>

涉及理想 L9、SA8797 和电源器件数量的说法，要先确认年款、控制器版本和器件标识。高通公开的零跑双芯案例不能代替另一车型的物料证据。

<h3 id="q115" class="chapter-entry"><a href="cockpit-115.html">115　SA8155P 驻车录像一夜能耗的事件积分</a></h3>

把驻车过程分成低功耗等待、唤醒准备、记录和收尾。计入误触发次数，按整机输入端测量。这里的数字只演示计算。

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

[返回 118 篇总目录](sa8295p-00-index.html)
