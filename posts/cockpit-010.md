---
title: 010 · PCIe 降宽后的吞吐上限与大文件传输
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, PCIe, Thundercomm
summary: 以 Gen3 为例，每通道每方向 8 GT/s，编码后约 0.985 GB/s。若一个标称四通道的端点实际只协商出两通道，理论上限也跟着减半。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q010)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-010.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-010.svg" alt="从NVMe端点到地图应用" width="940" height="340"></a><figcaption>图 010　从NVMe端点到地图应用 · 分析示意</figcaption></figure>

把协商速率、有效通道数和上层效率分开。先从端点与上游端口读出当前状态，随后测一段持续传输。用净读字节除以时间，排除由文件缓存直接满足的部分。

## 公开案例与验证思路

**[Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)**

Ride SX 4.0 开发平台将 Gen4 ×2、Gen4 ×4 与可选 NVMe 分开列示。实际盘挂在哪个根端口要看板卡连接。这里另用 Gen3 演示编码损耗。

用 8 × 128 ÷ 130 × 2 ÷ 8 得到约 1.97 GB/s。比对端点和上游口的实际状态，再扣除事务开销，不要直接拿这个数当文件读速。

## 实算 · 不同通道宽度传输 8 GB 的用时

下表是教学算例，数值由以下 Python 3 程序计算。x 为有效通道，y 为编码后（GB/s），z 为传 8 GB 用时（s）。

~~~python
for x in [1, 2, 4]:
    y = 8*128/130*x/8
    z = 8/(y*0.82)
    print(x, round(y, 4), round(z, 4))
~~~

| 有效通道 | 编码后（GB/s） | 传 8 GB 用时（s） |
| ---: | ---: | ---: |
| 1 | 0.9846 | 9.9085 |
| 2 | 1.9692 | 4.9543 |
| 4 | 3.9385 | 2.4771 |

假设上层只用到编码后速率的 82%。从两通道切换到四通道，模型时间减半。若实测未变化，观察控制器队列深度与介质服务时间，尤其检查是否已由小请求延迟主导。

## 现场复核

取连续读同一个 8 GB 文件的两次记录。第一轮可能经过存储介质，第二轮可能命中内存缓存。用设备实际传输字节数核实负载，并在端点与上游桥两侧分别记录协商速度及有效宽度。

## 技术资料与延伸阅读

- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [16　PCI-SIG｜PCIe 3.0 编码与速率](https://pcisig.com/faq?keys=3.0)
- [17　Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)

**同章阅读**　[080　Ride SX 4.0 扩展存储的设备归属和计数去重](cockpit-080.html)　·　[107　SA8775P 高速接口的分步接入与吞吐回归](cockpit-107.html)
