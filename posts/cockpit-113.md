---
title: 113 · SA8775P 与双 SA8797P 的模型副本和内存边界
date: 2026-12-24
category: 内存与存储
tags: 内存、带宽与存储容量, SA8775P, SA8797P, Qualcomm
summary: 单芯平台和双芯控制器不能按芯片颗数简单合并内存池。分别列出每颗芯片本地可用空间、跨芯链路以及必须保留的冗余数据。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 03 章　内存、带宽与存储容量](sa8295p-03-memory.html#q113)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-113.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-113.svg" alt="芯片甲与芯片乙的路径对照" width="940" height="340"></a><figcaption>图 113　芯片甲与芯片乙的路径对照 · 分析示意</figcaption></figure>

假定两端可用于模型和中间量的内存各为 8 GB。两端都加载完整模型，运行时再分别占用 1.5 GB 与 2.5 GB。按压力较大的一端计算还能增长多少，避免系统总量掩盖单端不足。

## 公开案例与验证思路

**[Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)**

零跑 D19 的双芯公开信息适合引出模型副本问题。公开案例给出了系统形态，具体内存分配、权重压缩和任务放置仍需依据各端运行时报告。

假设双端各自保留一份 2 GB 的模型权重，系统共占 4 GB。若改成单端推理，重新预算输入传输量、结果延迟和服务中断的影响。

## 实算 · 模型双份部署后的单端余量

下表是教学算例，数值由以下 Python 3 程序计算。x 为单份权重（GB），y 为双份合计（GB），z 为较紧端余量（GB）。

~~~python
for x in [1, 2, 4, 6]:
    y = 2*x
    z = 8-2.5-x
    print(x, round(y, 4), round(z, 4))
~~~

| 单份权重（GB） | 双份合计（GB） | 较紧端余量（GB） |
| ---: | ---: | ---: |
| 1 | 2 | 4.5 |
| 2 | 4 | 3.5 |
| 4 | 8 | 1.5 |
| 6 | 12 | -0.5 |

每份权重 6 GB 时，乙端缺少 0.5 GB，甲端仍有剩余。若尝试远端调用，应把原有内存压力换算为新增的通信量，并重新检查失去对端服务时哪些本地任务还可完成。

## 现场复核

在每一端分别记录加载前、权重加载后、首轮推理和稳定运行四个时刻。若首轮峰值高于稳定值，应保留临时工作区预算。仅凭两端稳定占用的总和，无法证明任一端都能顺利启动。

## 技术资料与延伸阅读

- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)

**同章阅读**　[112　从 LPDDR4X 升级 LPDDR5 的位宽折损](cockpit-112.html)　·　[093　8295 内存换代的兼容性证据和零失败统计](cockpit-093.html)
