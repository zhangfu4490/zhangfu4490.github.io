---
title: 座舱联调 04 · 多屏显示与系统合成
date: 2026-12-24
category: 座舱联调
tags: SA8295P, Android, Perfetto, SurfaceFlinger
summary: 在 Perfetto 中对齐应用帧和系统合成帧，从一次 33.3 ms 的长间隔追到最早超时的环节。
---

[118 问总目录](sa8295p-00-index.html)　/　第 04 篇　/　[本篇 9 个问题](#part-4)

## 找出最早错过期限的环节

一次导航缩放中，路线箭头突然跳了一小段。整分钟的平均帧率变化很小，却足够让乘客察觉。把问题改成“哪一帧错过了预期呈现时间”，就能找到下一步要看的轨道。

**观察路径**　应用绘制 → 缓冲队列 → 系统合成 → 屏幕呈现

SA8295P 上的 Adreno GPU 和显示处理单元承担不同工作。在 Android 中，SurfaceFlinger 收集可见图层的缓冲区，与硬件合成器 HWC 协商合成方式。即使 GPU 忙碌，仍要检查应用是否按时交帧和系统是否按时呈现。

| 观察位置 | 对照什么 | 要防止的误读 |
| --- | --- | --- |
| 应用帧 | 预期结束与实际结束 | 回调返回不等于 GPU 完成 |
| 系统合成 | 对应帧的合成与呈现 | 同一时刻可能有多帧在途 |
| 屏幕外观 | 动态标记和录像 | 系统反馈无法替代光学观察 |

Android 12 及以上的适用场景可查看 Perfetto 的 FrameTimeline。沿帧标识关联应用与 SurfaceFlinger，比较 Expected 与 Actual。遇到缺失轨道或未覆盖的图层类型，用应用标记、合成记录和录像交叉验证。

> **刷新周期**　固定 60 Hz 时周期约 16.67 ms。流水线中每个环节的可用时间取决于实际调度。

## 从一次长间隔找到可疑线程

设某应用在固定刷新率下依次呈现三帧。根据预期与实际时间，可以分清是整个时钟偏移，还是局部出现一次长间隔。所有数字均为同一时间轴上的毫秒值。

**三帧时间序列 / ms**

| 帧号 | 41 | 42 | 43 |
| --- | --- | --- | --- |
| 预期 | 16.7 | 33.3 | 50.0 |
| 实际 | 16.7 | 50.0 | 66.7 |

1. **从间隔入手**　41 到 42 帧用时约 33.3 ms。42 到 43 恢复到约 16.7 ms，但第 43 帧仍晚于原计划。帧间隔恢复和延迟消失是两件事。
2. **对齐同一帧**　若第 42 帧的应用切片已经超时，检查主线程、渲染线程与 GPU 工作。若应用按时完成，沿关联线检查合成与显示，避免把后一帧的工作归给前一帧。
3. **分清等待与计算**　在调度轨道区分正在运行、可运行但没得到 CPU、阻塞等待三种情况。可运行等待很长时，先查同期竞争者，再决定是否需要优化绘制。

## 动手验证

固定 90 Hz 的屏幕连续两次呈现相隔 22.2 ms，相当于几个周期？

<details><summary>查看参考答案</summary><p>约两个周期。单周期约 11.11 ms，还需用帧标识判断是否错过预期呈现。</p></details>

## 工程问答

[015 双屏方案怎样判断能否独立显示](#q015)　·　[044 集成 GPU 和独显怎样比较呈现成本](#q044)　·　[054 820A 应用迁移后画质能否保持](#q054)　·　[057 Adreno 型号能推断帧率吗](#q057)　·　[065 SA8155P 与 SA8295P 的显示迁移](#q065)　·　[072 QNX Screen 的窗口如何到达显示器](#q072)　·　[082 四个显示接口能组成几块桌面](#q082)　·　[091 四平台多屏比较怎样统一分母](#q091)　·　[102 十块 4K 屏意味着多少扫描流量](#q102)

<h3 id="q015" style="scroll-margin-top:105px;margin-top:2em">015　双屏方案怎样判断能否独立显示</h3>

两块屏同时点亮，只能证明当前连接能够出图。独立显示还涉及图层去向、触控目标、显示标识和各自休眠后的恢复。

让主屏与副屏分别显示递增和递减计数器。只重建副屏窗口，记录主屏有无停顿、触控是否串屏、两个计数器是否仍独立。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 06](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)　·　[返回本篇问题](#part-4)

<h3 id="q044" style="scroll-margin-top:105px;margin-top:2em">044　集成 GPU 和独显怎样比较呈现成本</h3>

Intel 公布过车载独立 GPU 方案。与集成平台比较时，绘制完成到画面呈现之间可能还有跨设备同步或复制。

若每帧额外复制一张 2560 × 1440 的四字节图像，60 帧/秒对应约 885 MB/s 的单向有效数据。先核实是否真的复制，再计入预算。

[资料 49](https://newsroom.intel.com/automotive/intel-brings-discrete-gpu-automotive-ai-cockpit)　[资料 06](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　·　[返回本篇问题](#part-4)

<h3 id="q054" style="scroll-margin-top:105px;margin-top:2em">054　820A 应用迁移后画质能否保持</h3>

老应用迁到更大屏幕后可能仍按原分辨率绘制，再由合成器放大。界面更流畅，也可能伴随文字和细线变模糊。

同时记录窗口像素尺寸、实际绘制缓冲尺寸和输出模式。将相同字体和线宽的测试图放在屏幕中心与边缘，核对是否存在二次缩放。

[资料 40](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qualcomm_snapdragon_automotive_platform_family_graphic.pdf)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 06](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)　·　[返回本篇问题](#part-4)

<h3 id="q057" style="scroll-margin-top:105px;margin-top:2em">057　Adreno 型号能推断帧率吗</h3>

SA8295P 开发平台资料列出 Adreno 695。若一张对照表把手机 GPU 型号直接套进车载方案，先回查板卡和驱动标识。

让 SA8155P 与 SA8295P 运行相同视角的地图，保持渲染比例一致。分别比较 GPU 完成时间和实际呈现时间，识别合成阶段的影响。

[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 28](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)　[资料 07](https://perfetto.dev/docs/data-sources/frametimeline)　·　[返回本篇问题](#part-4)

<h3 id="q065" style="scroll-margin-top:105px;margin-top:2em">065　SA8155P 与 SA8295P 的显示迁移</h3>

迁移时先固定应用版本、外接屏模式与图层数量。硬件合成策略改变后，同一画面在两个平台上产生的中间缓冲和读写次数可能不同。

各录一段同样的导航转场。先比图层组成，再比客户端合成比例与超时帧。若差异只出现在特定透明层，单独重放该组合。

[资料 28](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　[资料 06](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)　·　[返回本篇问题](#part-4)

<h3 id="q072" style="scroll-margin-top:105px;margin-top:2em">072　QNX Screen 的窗口如何到达显示器</h3>

在 QNX Screen 中，应用提交窗口缓冲，合成路径取决于显示与窗口配置。可以用 Android 的图层概念辅助理解，但两个系统的对象和事件不能直接等同。

记录窗口归属的显示器、层级、透明度、缓冲格式和提交节奏。只改变一个覆盖层的可见性，对比合成负载与最终画面。

[资料 35](https://qnx.com/developers/docs/8.0/com.qnx.doc.screen/topic/manual/cscreen_composition.html)　[资料 06](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)　·　[返回本篇问题](#part-4)

<h3 id="q082" style="scroll-margin-top:105px;margin-top:2em">082　四个显示接口能组成几块桌面</h3>

Ride SX 开发平台列出四个 DisplayPort。输出连接器、独立图像源、逻辑显示器和物理面板是四种对象，数量未必相同。

逐端口记录当前模式与内容标识。若两块面板永远显示同一个计数器，先查是否有克隆配置或外部扇出，再算独立桌面数。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 35](https://qnx.com/developers/docs/8.0/com.qnx.doc.screen/topic/manual/cscreen_composition.html)　·　[返回本篇问题](#part-4)

<h3 id="q091" style="scroll-margin-top:105px;margin-top:2em">091　四平台多屏比较怎样统一分母</h3>

将 SA8295、芯驰 X10、Exynos Auto V920 和 MT8676 放在同一张需求表中，分别确认分辨率、刷新率、独立内容和同步约束。X9 数据不可替代 X10。

两块 1080p60 的有效像素量和一块 4K30 相同，均约 2.49 亿像素/秒。但两者的独立输出路径、时钟和图层分配不同。

[资料 34](https://semiconductor.samsung.com/processor/automotive-processor/exynos-auto-v920/)　[资料 43](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)　[资料 45](https://www.semidrive.com/product/X9-processor)　[资料 01](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)　·　[返回本篇问题](#part-4)

<h3 id="q102" style="scroll-margin-top:105px;margin-top:2em">102　十块 4K 屏意味着多少扫描流量</h3>

把 4K 定义为 3840 × 2160，每像素 4 字节，固定 60 Hz。十个独立未压缩画面各完整读一次，理论扫描流量约 19.91 GB/s。

若一份内容在外部设备复制到多块面板，芯片侧读次数可能更少。检查每条输出、桥接路径和显示控制器限制，不能将十屏当作已证实规格。

[资料 25](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)　[资料 06](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)　·　[返回本篇问题](#part-4)

## 资料与适用范围

按公开资料独立撰写。板卡信息以所引版本为限，算例与故障描述用于教学，不代表量产车型实测。车型与未核实的料号作为需求场景讨论，不能据此确认物料清单。

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [05　AOSP｜BufferQueue 与 Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)
- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)
- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [34　Samsung｜Exynos Auto V920](https://semiconductor.samsung.com/processor/automotive-processor/exynos-auto-v920/)
- [35　QNX｜Screen 图层合成](https://qnx.com/developers/docs/8.0/com.qnx.doc.screen/topic/manual/cscreen_composition.html)
- [40　Qualcomm｜602A 和 820A 平台](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qualcomm_snapdragon_automotive_platform_family_graphic.pdf)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)
- [45　芯驰科技｜X9 智舱处理器](https://www.semidrive.com/product/X9-processor)
- [49　Intel｜车载独立图形处理方案](https://newsroom.intel.com/automotive/intel-brings-discrete-gpu-automotive-ai-cockpit)

[返回 118 问总目录](sa8295p-00-index.html)
