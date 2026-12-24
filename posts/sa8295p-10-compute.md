---
title: 座舱联调 10 · 异构算力与任务调度
date: 2026-12-24
category: 座舱联调
tags: SA8295P, Hexagon, 推理, 性能
summary: 按输入帧编号记录预处理、排队、执行和后处理。看一次局部加速怎样让端到端延迟反而增加。
---

[118 篇总目录](sa8295p-00-index.html)　/　第 10 章　/　[本章 15 篇文章](#part-4)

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

## 本章技术文章

<h3 id="q004" class="chapter-entry"><a href="cockpit-004.html">004　低 CPU 占用下的预览卡顿与调度等待</a></h3>

摄像头预览由多个执行单元接力。CPU 线程等待缓冲区时，整体利用率可能很低。仅看百分比，无法区分帧还没到和帧已到却无人处理。

<h3 id="q011" class="chapter-entry"><a href="cockpit-011.html">011　Hexagon 卸载收益与算子间的数据搬运</a></h3>

图像算子加速的收益可能被输入转换和同步吞掉。为同一个输入保存参考输出，先确认边缘填充、色彩范围和舍入方式一致。

<h3 id="q017" class="chapter-entry"><a href="cockpit-017.html">017　一帧图像被多个消费者持有时的缓冲预算</a></h3>

同一张相机图可能被预览、录像和识别同时消费。数据流图如果只画一条直线，就看不到哪个消费者一直占着缓冲区。

<h3 id="q024" class="chapter-entry"><a href="cockpit-024.html">024　异构推理按批提交时的首包等待</a></h3>

一次语音交互包含音频收集、特征计算、推理和界面反馈。各模块单次都很快，模块之间仍可能积累整帧等待。

<h3 id="q027" class="chapter-entry"><a href="cockpit-027.html">027　Orin X 与 8295 的有效完成量对照</a></h3>

以两块候选设备为例，感知侧可测同一批图像的准确性与结果年龄，座舱侧测地图缩放的呈现延迟。两项回答不同问题。

<h3 id="q030" class="chapter-entry"><a href="cockpit-030.html">030　区分 TOPS、浮点吞吐与前处理像素率</a></h3>

整数运算峰值、浮点吞吐和图像尺寸分属不同计量体系。标注数据精度、稀疏假设和乘加计数规则，才有条件进行同类比较。

<h3 id="q032" class="chapter-entry"><a href="cockpit-032.html">032　低平均负载下周期任务错过截止时间的原因</a></h3>

一个每 10 ms 唤醒一次、每次计算 2 ms 的任务，平均只占单核 20%。如果有一次等待调度 9 ms，本轮响应时间已达 11 ms。

<h3 id="q050" class="chapter-entry"><a href="cockpit-050.html">050　QCS8550 算法移植到车机后的算子回退</a></h3>

QCS8550 与车载 SA8295P 的产品定位不同。相同推理接口也可能因运行时版本、算子支持、量化参数而走不同的执行后端。

<h3 id="q055" class="chapter-entry"><a href="cockpit-055.html">055　MT8678、MT8628 与 8295 的量化误差对照</a></h3>

联发科座舱产品页列出 MT8678 与 MT8628。选择同一套应用并不足以消除差异，后台服务、分辨率和模型后端也要对齐。

<h3 id="q068" class="chapter-entry"><a href="cockpit-068.html">068　车内多任务 AI 的不可抢占区段与语音延迟</a></h3>

单独执行语音或图像模型时，模型可以独占后端。并行运行时，权重驻留、队列深度和任务切换也会影响首次响应。

<h3 id="q070" class="chapter-entry"><a href="cockpit-070.html">070　从多核总量推导串行瓶颈和任务预算</a></h3>

四个可并发核心在 100 ms 窗口里最多提供 400 核毫秒。假设三项任务用了 140、80 和 60 核毫秒，合计占这个时间预算的 70%。

<h3 id="q079" class="chapter-entry"><a href="cockpit-079.html">079　Kryo、Hexagon 与 GPU 的跨帧流水调度</a></h3>

Ride SX 4.0 资料列有 Kryo、Adreno 和 Hexagon。按任务依赖划分工作，比把所有可并行任务一次性提交给最快后端更容易找瓶颈。

<h3 id="q086" class="chapter-entry"><a href="cockpit-086.html">086　MT8678 与 SA8295P 模型输出的分类边界</a></h3>

同一模型文件在不同工具链中可能走不同算子实现。报告编译结果、量化校准集、运行时版本和实际启用的后端。

<h3 id="q099" class="chapter-entry"><a href="cockpit-099.html">099　SA8775 的 72 TOPS 说法与八路视觉预算</a></h3>

将 72 TOPS 当成待核对的输入。检查它是否合计多个引擎、是否依赖稀疏性，以及这些引擎能否同时被同一任务使用。

<h3 id="q109" class="chapter-entry"><a href="cockpit-109.html">109　Kryo 的 DMIPS 与多核应用的加速上限</a></h3>

DMIPS 来自特定整数基准。即使给出八核总分，仍缺少应用里的串行比例、内存等待、图形任务和同步开销。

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

[返回 118 篇总目录](sa8295p-00-index.html)
