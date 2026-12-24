---
title: 107 · SA8775P 高速接口的分步接入与吞吐回归
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, SA8775P, LPDDR5, UFS
summary: 将 LPDDR5、UFS 3.1、PCIe Gen4 与 MIPI CSI/DSI 分成工作内存、持久存储、扩展、图像输入和显示输出。通用接口名不保证目标板全部引出。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q107)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-107.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-107.svg" alt="资源登记的三个分支" width="940" height="340"></a><figcaption>图 107　资源登记的三个分支 · 分析示意</figcaption></figure>

用一条持续写入的数据流作为旁路探针。假设基础吞吐每秒 600 MB，每增加一个负载组就比上一轮减少 8%，与每秒 450 MB 的写入需求比较。比例用于练习逐级归因。

## 公开案例与验证思路

**[Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)**

Ride 的共用设备树里，两个 USB 控制器分别配置为 peripheral 和 host。该实例说明即便属于同一类高速接口，主从角色也可能不同，测试夹具需要与端口方向一致。

优先验证可启动和可记录日志的最小配置，再逐路引入相机、显示及写盘。每一步都记录协商模式和并发时的吞吐变化。

## 实算 · 逐组加压后的持续写入余量

下表是教学算例，数值由以下 Python 3 程序计算。x 为并发组数，y 为实得（MB/s），z 为写入余量（MB/s）。

~~~python
for x in [0, 1, 2, 4]:
    y = 600*0.92**x
    z = y-450
    print(x, round(y, 4), round(z, 4))
~~~

| 并发组数 | 实得（MB/s） | 写入余量（MB/s） |
| ---: | ---: | ---: |
| 0 | 600 | 150 |
| 1 | 552 | 102 |
| 2 | 507.84 | 57.84 |
| 4 | 429.8358 | -20.1642 |

增加四组后吞吐约为 430 MB/s，队列将开始增长。交换负载加入顺序，若总在同一组启用时下降，优先检查该设备与存储共享的资源。另做长写测试排除缓存耗尽。

## 现场复核

让写盘测试贯穿整轮回放，给每次新增负载写入共同时间标记。若接入相机后下降，先把相机输出改到独立接收端。如果写盘仍慢，考虑上游资源争用。若恢复，重点检查应用的共享队列。

## 技术资料与延伸阅读

- [52　Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [08　Linux｜图像传输与像素速率](https://docs.kernel.org/driver-api/media/tx-rx.html)
- [17　Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)

**同章阅读**　[080　Ride SX 4.0 扩展存储的设备归属和计数去重](cockpit-080.html)　·　[010　PCIe 降宽后的吞吐上限与大文件传输](cockpit-010.html)
