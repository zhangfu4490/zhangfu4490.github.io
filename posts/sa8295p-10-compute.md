---
title: 座舱联调 10 · 异构算力与任务调度
date: 2026-12-24
category: 座舱联调
tags: SA8295P, Hexagon, 推理, 性能
summary: 按输入帧编号记录预处理、排队、执行和后处理。看一次局部加速怎样让端到端延迟反而增加。
---

[118 问总目录](sa8295p-00-index.html)　/　第 10 篇　/　[本篇 15 个问题](#part-4)

## 按数据流列成本

把图像处理切到加速后端，性能面板显示模型耗时从 12 ms 降到 7 ms。预览叠加的框却更滞后。先问结果对应哪一帧，再看从采集到结果可用过去了多久。

**观察路径**　输入帧 → 格式转换 → 推理执行 → 结果发布

开发板资料列出 Hexagon 张量处理器、GPU 和图像处理单元。应用选中某个后端后，仍要核实哪些算子在目标单元执行、是否有回退、阶段之间是否重新排布数据。模型名称相同不代表执行路径相同。

| 阶段 | 记录字段 | 异常信号 |
| --- | --- | --- |
| 输入准备 | 分辨率、布局、拷贝字节 | 多次缩放和格式往返 |
| 执行与同步 | 后端、精度、提交与完成 | 只计提交，不计等待 |
| 输出关联 | 源帧编号、发布时间 | 结果已过期却仍在显示 |

给每个请求分配唯一编号，并沿队列传递。对异步接口，记录真实完成事件，不只测调用返回时间。多级流水并行时，用同一请求的起止时间求延迟，另数单位时间完成的请求量。

> **两个指标**　吞吐看每秒完成多少份，时效看当前结果距离源画面多久。增加并发可能让两者反向变化。

## 把加速收益算到结果可用时

对同一批离线图像做 A/B 实验，固定尺寸、模型版本与输出质量要求。为便于手算，假定单个请求的四段互不重叠，时间单位均为毫秒。

**单请求耗时分解 / ms**

| 路径 | 预处理 | 排队 | 执行 | 后处理 |
| --- | --- | --- | --- | --- |
| A | 3 | 1 | 12 | 2 |
| B | 5 | 8 | 7 | 2 |

1. **求总账**　A 用时 18 ms，B 用时 22 ms。执行省了 5 ms，预处理和排队却多了 9 ms。先查新增的 7 ms 排队出现在哪个交接处。
2. **查队列**　记录提交深度、可用缓冲数和完成通知时间。若关键线程已经可运行但迟迟未被调度，结合 CPU 调度轨道查同时运行的任务。
3. **先做最小实验**　在可丢弃旧结果的预览场景中，比较按序处理和只保留最新待处理帧。同步报告结果年龄、舍弃数量和输出质量，避免用丢帧换来表面提速。

## 动手验证

B 路径若把排队缩到 2 ms，其他项保持原值，相比 A 快多少？

<details><summary>查看参考答案</summary><p>B 合计 16 ms，比 A 快 2 ms。并行场景仍需用实际关键路径重新核算。</p></details>

## 工程问答

[004 为何空闲的 CPU 仍在等图像](#q004)　·　[011 Hexagon 图像任务值得搬过去吗](#q011)　·　[017 画出一帧画面经过的处理单元](#q017)　·　[024 给异构模块做一份时间账本](#q024)　·　[027 Orin X 和 8295 应该各测什么](#q027)　·　[030 TOPS、浮点吞吐和像素量怎么分开](#q030)　·　[032 平均负载低，周期任务为何迟到](#q032)　·　[050 QCS8550 算法能直接迁到车机吗](#q050)　·　[055 MT8678、MT8628 如何和 8295 对测](#q055)　·　[068 从单模型到车内多任务 AI](#q068)　·　[070 多核算力怎样换成任务预算](#q070)　·　[079 SA8775P 的任务要放到哪个单元](#q079)　·　[086 MT8678 与 SA8295P 的模型如何对齐](#q086)　·　[099 如何评价 SA8775 的 72 TOPS 说法](#q099)　·　[109 Kryo 的 DMIPS 能换算成应用帧率吗](#q109)

<h3 id="q004" style="scroll-margin-top:105px;margin-top:2em">004　为何空闲的 CPU 仍在等图像</h3>

摄像头预览由多个执行单元接力。CPU 线程等待缓冲区时，整体利用率可能很低。仅看百分比，无法区分帧还没到和帧已到却无人处理。

同时记下驱动帧就绪、线程被唤醒和首次获得 CPU 的时刻。前两点之间查事件传递，后两点之间查调度竞争。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

<h3 id="q011" style="scroll-margin-top:105px;margin-top:2em">011　Hexagon 图像任务值得搬过去吗</h3>

图像算子加速的收益可能被输入转换和同步吞掉。为同一个输入保存参考输出，先确认边缘填充、色彩范围和舍入方式一致。

若 CPU 用 9 ms，加速执行用 3 ms，往返准备另耗 7 ms，串行总时间反增 1 ms。将相邻算子放在同一端后，再测中间拷贝。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

<h3 id="q017" style="scroll-margin-top:105px;margin-top:2em">017　画出一帧画面经过的处理单元</h3>

同一张相机图可能被预览、录像和识别同时消费。数据流图如果只画一条直线，就看不到哪个消费者一直占着缓冲区。

给每个缓冲区编号，记录各消费者取得和归还时间。三个分支分别在 6、12、45 ms 归还时，共享缓冲最早要在 45 ms 后才能完全释放。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 05](https://source.android.com/docs/core/graphics/arch-bq-gralloc)　·　[返回本篇问题](#part-4)

<h3 id="q024" style="scroll-margin-top:105px;margin-top:2em">024　给异构模块做一份时间账本</h3>

一次语音交互包含音频收集、特征计算、推理和界面反馈。各模块单次都很快，模块之间仍可能积累整帧等待。

某段采集每 20 ms 交付一包，后级攒满五包才处理。首包额外等了 80 ms。先测批量策略，再决定是否值得换更快的处理器。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

<h3 id="q027" style="scroll-margin-top:105px;margin-top:2em">027　Orin X 和 8295 应该各测什么</h3>

以两块候选设备为例，感知侧可测同一批图像的准确性与结果年龄，座舱侧测地图缩放的呈现延迟。两项回答不同问题。

如果必须比较同一模型，固定输入、精度、前后处理与并发量，逐项标出不支持的算子。只计成功完成且质量达标的请求。

[资料 32](https://developer.nvidia.com/drive/agx/)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　·　[返回本篇问题](#part-4)

<h3 id="q030" style="scroll-margin-top:105px;margin-top:2em">030　TOPS、浮点吞吐和像素量怎么分开</h3>

整数运算峰值、浮点吞吐和图像尺寸分属不同计量体系。标注数据精度、稀疏假设和乘加计数规则，才有条件进行同类比较。

输入从 640 × 360 改到 1280 × 720，像素数变为四倍。固定模型输入若仍为 640 × 360，新增成本可能主要落在缩放和取流。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 26](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)　·　[返回本篇问题](#part-4)

<h3 id="q032" style="scroll-margin-top:105px;margin-top:2em">032　平均负载低，周期任务为何迟到</h3>

一个每 10 ms 唤醒一次、每次计算 2 ms 的任务，平均只占单核 20%。如果有一次等待调度 9 ms，本轮响应时间已达 11 ms。

统计每轮计划唤醒、实际运行、完成时刻和截止时间。把迟到样本与同期长任务对齐，观察可运行等待和阻塞等待各占多少。

[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　[资料 07](https://perfetto.dev/docs/data-sources/frametimeline)　·　[返回本篇问题](#part-4)

<h3 id="q050" style="scroll-margin-top:105px;margin-top:2em">050　QCS8550 算法能直接迁到车机吗</h3>

QCS8550 与车载 SA8295P 的产品定位不同。相同推理接口也可能因运行时版本、算子支持、量化参数而走不同的执行后端。

先在两个后端跑同一组固定输入，逐级核对预处理张量、推理输出与最终排序。若输出不一致，先找首次偏差，再比较速度。

[资料 36](https://www.qualcomm.com/internet-of-things/products/q8-series/qcs8550)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　·　[返回本篇问题](#part-4)

<h3 id="q055" style="scroll-margin-top:105px;margin-top:2em">055　MT8678、MT8628 如何和 8295 对测</h3>

联发科座舱产品页列出 MT8678 与 MT8628。选择同一套应用并不足以消除差异，后台服务、分辨率和模型后端也要对齐。

准备同一输入的三份记录，分别标注 CPU、图形和 AI 阶段的起止时间。若某平台缺少目标后端，把回退耗时单列。

[资料 43](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　·　[返回本篇问题](#part-4)

<h3 id="q068" style="scroll-margin-top:105px;margin-top:2em">068　从单模型到车内多任务 AI</h3>

单独执行语音或图像模型时，模型可以独占后端。并行运行时，权重驻留、队列深度和任务切换也会影响首次响应。

先预热两项任务，再让语音请求随机插入持续图像处理中。比较插入前后的语音等待和相机帧龄，并记录是否发生模型重新加载。

[资料 26](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)　[资料 27](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)　[资料 33](https://www.mediatek.com/press-room/mediatek-brings-advanced-ai-capabilities-to-vehicles-with-new-dimensity-auto-cockpit-chipsets-enabled-by-nvidia-technology)　·　[返回本篇问题](#part-4)

<h3 id="q070" style="scroll-margin-top:105px;margin-top:2em">070　多核算力怎样换成任务预算</h3>

四个可并发核心在 100 ms 窗口里最多提供 400 核毫秒。假设三项任务用了 140、80 和 60 核毫秒，合计占这个时间预算的 70%。

若 UI 的关键工作必须串行执行，空闲核心未必能帮它赶上下一帧。另看关键线程最长连续执行时间和可运行等待。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

<h3 id="q079" style="scroll-margin-top:105px;margin-top:2em">079　SA8775P 的任务要放到哪个单元</h3>

Ride SX 4.0 资料列有 Kryo、Adreno 和 Hexagon。按任务依赖划分工作，比把所有可并行任务一次性提交给最快后端更容易找瓶颈。

将图像转换和推理分别记录提交、开始、结束三个时间点。如果执行短、提交后等待长，优先检查共享后端调度和队列深度。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

<h3 id="q086" style="scroll-margin-top:105px;margin-top:2em">086　MT8678 与 SA8295P 的模型如何对齐</h3>

同一模型文件在不同工具链中可能走不同算子实现。报告编译结果、量化校准集、运行时版本和实际启用的后端。

以同一批 100 个输入做逐例对照。先查输出差异最大的五个样本，再比较同等质量下的延迟中位数与尾部延迟。

[资料 43](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　·　[返回本篇问题](#part-4)

<h3 id="q099" style="scroll-margin-top:105px;margin-top:2em">099　如何评价 SA8775 的 72 TOPS 说法</h3>

将 72 TOPS 当成待核对的输入。检查它是否合计多个引擎、是否依赖稀疏性，以及这些引擎能否同时被同一任务使用。

若场景每秒处理 8 路 × 30 帧，每帧 50 GOP，则需求为 12 TOPS 等效计算。还须验证每帧的截止时间、访存和可用精度。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 26](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)　·　[返回本篇问题](#part-4)

<h3 id="q109" style="scroll-margin-top:105px;margin-top:2em">109　Kryo 的 DMIPS 能换算成应用帧率吗</h3>

DMIPS 来自特定整数基准。即使给出八核总分，仍缺少应用里的串行比例、内存等待、图形任务和同步开销。

假设任务中 25% 必须串行，余下能在八核完美并行。理想加速上限为 1 ÷ (0.25 + 0.75 ÷ 8)，约 2.91 倍，还未考虑调度成本。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 22](https://perfetto.dev/docs/data-sources/cpu-scheduling)　·　[返回本篇问题](#part-4)

## 资料与适用范围

按公开资料独立撰写。板卡信息以所引版本为限，算例与故障描述用于教学，不代表量产车型实测。车型与未核实的料号作为需求场景讨论，不能据此确认物料清单。

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [05　AOSP｜BufferQueue 与 Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [32　NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)
- [33　MediaTek｜Dimensity Auto C-X1 系列](https://www.mediatek.com/press-room/mediatek-brings-advanced-ai-capabilities-to-vehicles-with-new-dimensity-auto-cockpit-chipsets-enabled-by-nvidia-technology)
- [36　Qualcomm｜QCS8550 产品页](https://www.qualcomm.com/internet-of-things/products/q8-series/qcs8550)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)

[返回 118 问总目录](sa8295p-00-index.html)
