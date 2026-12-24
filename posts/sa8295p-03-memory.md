---
title: 座舱联调 03 · 内存、带宽与存储容量
date: 2026-12-24
category: 座舱联调
tags: SA8295P, LPDDR4X, 多屏, 带宽
summary: 从一帧 RGBA 的字节数出发，分别核算三缓冲驻留、多屏读写和半透明图层带来的额外开销。
---

[118 篇总目录](sa8295p-00-index.html)　/　第 03 章　/　[本章 9 篇文章](#part-4)

## 先给一块缓冲区算账

两张预算表看起来差了几十倍，可能只是一个人在算“放下三帧需要多少空间”，另一个人在算“每秒要搬多少数据”。两项都要算，单位要分开。

**观察路径**　像素尺寸 → 每行字节 → 驻留帧数 → 读写频次

假设画面为 1920 × 1080，RGBA 每像素 4 字节，行尾无填充。每帧占 8,294,400 字节，约 7.91 MiB。三块同尺寸缓冲区约 23.73 MiB。手机或车机上还要核对实际行跨度、平面布局、对齐和分配高度。

| 预算项 | 简化条件 | 结果 |
| --- | --- | --- |
| 一块屏幕 | 60 Hz，逐帧完整读一次 | 497.664 MB/s |
| 两块同规格屏 | 各完整读一次 | 995.328 MB/s |
| 两屏各读写一次 | 每帧各读一次、写一次 | 1,990.656 MB/s |

在 Thundercomm 的 ADP 示例中，LPDDR4X 总位宽按 8 × 16 bit 计算。若把 2133 MHz 按双倍数据率折算为 4266 MT/s，理论值为 68.256 GB/s。仲裁、刷新、访问模式和并发会影响持续可用吞吐。

> **别漏掉单位**　GB/s 按十进制，MiB 按 2 的 20 次方字节。已知 MT/s 时，无需再乘 2。

## 多开一层，为什么流量跳升？

假设一块 1080p60 屏幕已有一层全屏画面，现增加一层同规格半透明图像。先把源图生成的开销放在账外，只计算合成与扫描输出，且所有访问都按未压缩完整帧估算。

**每秒流量简模**

| 路径 | 访问次数 | 估算流量 |
| --- | --- | --- |
| 单层直接扫描 | 1 读 | 约 498 MB/s |
| 双层直接叠加 | 2 读 | 约 995 MB/s |
| 中间合成再扫描 | 3 读 + 1 写 | 约 1,991 MB/s |

1. **按访问次数求差**　双层直接叠加约 995.328 MB/s。中间合成要读两个源、写一张结果、再读结果，合计约 1,990.656 MB/s。两条路径差约 0.995 GB/s。
2. **验证合成选择**　在支持的系统中查看图层与合成类型。只开关半透明层，保持刷新率、窗口大小、采样时长和亮度不变，记录内存控制器读写计数及掉帧。
3. **解释偏差**　若差值远小于估算，检查缓存、压缩、局部更新和计数器覆盖范围。若差值更大，再查额外缩放、屏幕录制、格式转换和其他并发链路。

## 动手验证

同格式的 2560 × 1440 画面以 60 Hz 完整读一次，每秒多少字节？

<details><summary>查看参考答案</summary><p>2560 × 1440 × 4 × 60 = 884,736,000 B/s，即 884.736 MB/s。</p></details>

## 本章技术文章

<h3 id="q052" class="chapter-entry"><a href="cockpit-052.html">052　QAM8295P 共享图像池的内存去重</a></h3>

开发板标配容量、系统可见容量、应用当下可分配容量是三个口径。固件保留、图形缓冲和其他运行环境都可能占用空间。

<h3 id="q056" class="chapter-entry"><a href="cockpit-056.html">056　闪存升级时解压缓冲和工作内存的峰值</a></h3>

对比 SA8155P、SA8295P、MT8678 和 MT8628 时，应用安装包大小、运行时内存峰值与存储顺序读速要分别填写。

<h3 id="q071" class="chapter-entry"><a href="cockpit-071.html">071　QCS8550 与 QAM8295P 的图面池增量测量</a></h3>

比较处理器平台和已配内存的模组时，先确认两边提供的是控制器支持范围、板上实装数量还是系统可用容量。

<h3 id="q076" class="chapter-entry"><a href="cockpit-076.html">076　从 LPDDR4X 的位容量到 UFS 与 eMMC 的小块吞吐</a></h3>

假设两颗存储密度各为 64 Gbit 的内存器件，忽略预留，合计 128 Gbit，除以 8 得 16 GByte 量级。核对器件表中 G 的定义后再换算精确字节。

<h3 id="q081" class="chapter-entry"><a href="cockpit-081.html">081　SA8775P 的 LPDDR5 带宽峰值与并发余量</a></h3>

以 Ride SX 4.0 资料列出的六组 16 位、3200 MHz 为例。若有效传输率为 6400 MT/s，总位宽 96 位，则理论带宽为 6400 × 96 ÷ 8 = 76,800 MB/s。

<h3 id="q093" class="chapter-entry"><a href="cockpit-093.html">093　8295 内存换代的兼容性证据和零失败统计</a></h3>

公开的 QAM8295P 示例采用 LPDDR4X，Ride SX 示例采用 LPDDR5。两份配置属于不同平台，无法据此推导直接换料的兼容性。

<h3 id="q098" class="chapter-entry"><a href="cockpit-098.html">098　反查 67 GB/s 标称值的位宽、频点和单位</a></h3>

若按八个 16 位通道、4266 MT/s 计算，结果是 68.256 GB/s，约 63.57 GiB/s。看到 67 GB/s 时，不能简单解释为十进制与二进制单位差异。

<h3 id="q112" class="chapter-entry"><a href="cockpit-112.html">112　从 LPDDR4X 升级 LPDDR5 的位宽折损</a></h3>

按两份开发板示例的位宽与有效速率估算，68.256 GB/s 到 76.8 GB/s 增幅约 12.5%。只用 6400 除以 4266 会遗漏总位宽变化。

<h3 id="q113" class="chapter-entry"><a href="cockpit-113.html">113　SA8775P 与双 SA8797P 的模型副本和内存边界</a></h3>

单芯平台和双芯控制器不能按芯片颗数简单合并内存池。分别列出每颗芯片本地可用空间、跨芯链路以及必须保留的冗余数据。

## 资料与适用范围

按公开资料独立撰写。板卡信息以所引版本为限，算例与故障描述用于教学，不代表量产车型实测。车型与未核实的料号作为需求场景讨论，不能据此确认物料清单。

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [05　AOSP｜BufferQueue 与 Gralloc](https://source.android.com/docs/core/graphics/arch-bq-gralloc)
- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)
- [18　Linux｜块设备 I/O 统计](https://docs.kernel.org/admin-guide/iostats.html)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [36　Qualcomm｜QCS8550 产品页](https://www.qualcomm.com/internet-of-things/products/q8-series/qcs8550)
- [42　TI｜电源分配网络分析](https://www.ti.com/lit/an/swpa222a/swpa222a.pdf)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)

[返回 118 篇总目录](sa8295p-00-index.html)
