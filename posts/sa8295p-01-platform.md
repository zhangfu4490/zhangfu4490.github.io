---
title: 座舱联调 01 · 芯片、模组与平台选型
date: 2026-12-24
category: 座舱联调
tags: SA8295P, ADP, QAM8295P, 以太网
summary: 一块开发板连不上千兆网络，排查从订货号开始。理解 SA8295P、QAM8295P 和载板的分工，再把接口能力写成验收条件。
---

[118 篇总目录](sa8295p-00-index.html)　/　第 01 章　/　[本章 12 篇文章](#part-4)

## 把规格拆成四层

拿到一块标着 8295 的板子，最容易踩的坑是把芯片能力、模组集成和板卡实装写进同一列。采购问“能不能接这台设备”时，必须先确认问题指向哪一层。

**观察路径**　SA8295P → QAM8295P → ADP 载板 → 项目整机

在 Thundercomm 列出的开发平台上，SA8295P 负责计算，QAM8295P 把它和内存、电源管理器件集成起来。开发板再引出外设。项目整机还要加上线束、屏幕、散热与软件版本。每向外走一层，都可能遇到裁剪。

| 核查层次 | 公开示例 | 需要补的证据 |
| --- | --- | --- |
| 计算芯片 | Kryo 695、Adreno 695 | 具体任务在哪个单元运行 |
| 模组 | LPDDR4X、电源管理器件 | 订货号、容量和物料版本 |
| 开发板 | 标有外部 TC397 系列 MCU | 板卡版本、接口实装与走线 |

不要把芯片内部的安全管理子系统和板上的独立 MCU 画成同一个方框。图上分别写清谁接收唤醒事件、谁报告状态、谁控制外设。没有项目依据的职责先留空。

> **验收句式**　在指定板号、指定软件和指定线束下，目标设备完成了哪项可重复的测试？

## 网口没有反应，先查哪一页？

一块开发板进了实验室，测试人员计划用普通千兆网线传文件。系统里能看见网络设备，但连接交换机后指示灯一直不亮。此时最便宜的测试是对照订货号。

**板卡实装记录**

| 核查项 | 标识 | 说明 |
| --- | --- | --- |
| 订货号 | ADP-8295-IVI | 公开配置 |
| 1000BASE-T PHY | U10 | 未装 |
| 1000BASE-T 接口 | J3 | 未装 |

1. **对照准确料号**　Lantronix 的该款商品页明示 U10 和 J3 未装。这个结论只对应所列配置。对其他版本，应核对实物丝印、物料清单和装配选项。
2. **确认物理层**　另一份开发板说明列有 1000BASE-T1。名称里的 T1 很关键。请查清两端 PHY 和转接设备的规格，不能凭“千兆”二字认定可以直接连接。
3. **把检查写成验收项**　用“端点、物理层、连接介质、对端、协商结果”五列替代“有网口”。硬件路径确认后，再查驱动绑定、链路状态与 IP 配置。

## 动手验证

同一颗 SoC 的另一台样机已经联网，足以判定本机驱动异常吗？

<details><summary>查看参考答案</summary><p>不足。先比对板号、PHY、连接器和对端。路径相同后再比较驱动与链路状态。</p></details>

## 本章技术文章

<h3 id="q002" class="chapter-entry"><a href="cockpit-002.html">002　从视频叠图看 SA8295P 的解码、绘制与合成</a></h3>

导航界面有一块视频窗口。视频解码、地图绘制和最后的屏幕输出可以分由 VPU、GPU 与 DPU 完成。三项工作同时发生，瓶颈却可能只在其中一项。

<h3 id="q003" class="chapter-entry"><a href="cockpit-003.html">003　从开发板网口失联追到未装配的 PHY</a></h3>

芯片方框旁的接口名只给出起点。一路外设连通还需要引脚复用、板上桥接、连接器、线束、对端和驱动都对应。

<h3 id="q007" class="chapter-entry"><a href="cockpit-007.html">007　为多屏四摄座舱编制图面内存清单</a></h3>

“双屏加四摄”缺少工作模式。先为每块屏列独立或镜像、刷新率、像素格式，再为每路摄像头列采集模式和预览去向。

<h3 id="q014" class="chapter-entry"><a href="cockpit-014.html">014　外置 MCU 与片内管理单元的启动交接</a></h3>

在 SA8295P 开发板上能同时看到内部管理单元与外部 TC397。功能名字接近时，尤其要区分哪个单元能直接看到目标信号。

<h3 id="q022" class="chapter-entry"><a href="cockpit-022.html">022　中央计算合并服务后的通信收益与排队代价</a></h3>

把两个服务移进同一控制器可以减少外部消息跳数，但它们也可能开始争抢同一片内存和同一个调度窗口。

<h3 id="q025" class="chapter-entry"><a href="cockpit-025.html">025　RK3588 上的视频原型与量产移植边界</a></h3>

用 RK3588 验证应用时，优先找可跨平台重复的任务，例如地图资源加载和布局计算。设备专用的媒体栈、显示接口与电源管理要另开验证项。

<h3 id="q028" class="chapter-entry"><a href="cockpit-028.html">028　MT8195 预研中的软件支持周期缺口</a></h3>

联发科发布 MT8195 时面向 Chromebook。用它做座舱原型时，可以比较应用兼容性，但仍要另行取得项目要求的环境与供货资料。

<h3 id="q034" class="chapter-entry"><a href="cockpit-034.html">034　从 Intel 产品代号到独显整机功耗</a></h3>

拿到标注 Malibu Lake 的比较表时，先要求完整处理器型号、板卡和显卡信息。仅凭代号无法确认具体功耗等级、图形能力和车载适用条件。

<h3 id="q039" class="chapter-entry"><a href="cockpit-039.html">039　SiP 集成后的载板工作量与成本交点</a></h3>

把计算、内存和电源器件集成在模组内，可以改变设计分工。外部存储、接插件、桥接芯片、系统散热与软件适配依然需要整板确认。

<h3 id="q048" class="chapter-entry"><a href="cockpit-048.html">048　从 602A 到 8295 的存量功能迁移预算</a></h3>

高通的历史平台资料列出 602A 和 820A。跨代复盘可沿功能变化展开，先看单屏信息娱乐，再看独立副屏、多相机和并发交互。

<h3 id="q049" class="chapter-entry"><a href="cockpit-049.html">049　QAM8295P 模组与载板的物料清单分界</a></h3>

公开开发平台说明把 SA8295P、两颗 LPDDR4X 器件、四颗 PMM8295AU 与另一颗电源管理器件列入模组。器件数量和内存通道数是两种信息。

<h3 id="q095" class="chapter-entry"><a href="cockpit-095.html">095　8295 共用主板的三种配置与互斥条件</a></h3>

假设基础款仅主屏，中配增加独立副屏，高配再加入后排娱乐。每次扩展都要同时核对显示输出、声音去向和新增散热负担。

## 资料与适用范围

按公开资料独立撰写。板卡信息以所引版本为限，算例与故障描述用于教学，不代表量产车型实测。车型与未核实的料号作为需求场景讨论，不能据此确认物料清单。

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [02　Lantronix｜ADP-8295-IVI 实装说明](https://estore.lantronix.com/products/sa8295p-automotive-development-platform)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [30　Infineon｜TC3X7 开发套件](https://www.infineon.com/assets/row/public/documents/10/44/infineon-applicationkitmanual-tc3x7-usermanual-en.pdf)
- [37　Rockchip｜RK3588 数据简表](https://www.rock-chips.com/uploads/pdf/2022.8.26/191/Rockchip%20RK3588%20Brief%20Datasheet%20V1.0_20250828.pdf)
- [38　MediaTek｜MT8195 产品定位](https://www.mediatek.com/press-room/mediatek-announces-new-mt8192-and-mt8195-chipsets-designed-for-next-generation-of-chromebooks)
- [40　Qualcomm｜602A 和 820A 平台](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qualcomm_snapdragon_automotive_platform_family_graphic.pdf)
- [49　Intel｜车载独立图形处理方案](https://newsroom.intel.com/automotive/intel-brings-discrete-gpu-automotive-ai-cockpit)

[返回 118 篇总目录](sa8295p-00-index.html)
