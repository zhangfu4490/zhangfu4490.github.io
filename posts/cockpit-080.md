---
title: 080 · Ride SX 4.0 扩展存储的设备归属和计数去重
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, UFS, PCIe, Linux
summary: 开发平台表列两块 128 GB UFS 3.1、可选 NVMe 插槽和不同宽度的 PCIe 接口。容量和接口数不能直接推导出启动顺序与设备归属。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q080)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-080.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-080.svg" alt="存储映射的三个分支" width="940" height="340"></a><figcaption>图 080　存储映射的三个分支 · 分析示意</figcaption></figure>

核对一个地图文件的存储归属时，从挂载点找到分区，再将分区还原至底层设备。统计读流量时选择同一层级，不要把分区和整盘的同一批读请求重复相加。

## 公开案例与验证思路

**[Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)**

Linux 6.16 的 Ride 共用设备树把一个 UFS 主机别名指向 ufs_mem_hc，并给控制器与 PHY 分别配置供电。这是追踪设备关系的入口，无法仅据别名认定实际挂载路径。

先按连接器、根端口、设备编号、驱动和挂载点做映射。为每个测试文件注明实际设备，避免一次跑分跨越两个存储路径。

## 实算 · 整盘与分区读数的重复合计

下表是教学算例，数值由以下 Python 3 程序计算。x 为分区读取（MB），y 为整盘读取（MB），z 为错误合计（MB）。

~~~python
for x in [20, 80, 160, 320]:
    y = x+12
    z = x+y
    print(x, round(y, 4), round(z, 4))
~~~

| 分区读取（MB） | 整盘读取（MB） | 错误合计（MB） |
| ---: | ---: | ---: |
| 20 | 32 | 52 |
| 80 | 92 | 172 |
| 160 | 172 | 332 |
| 320 | 332 | 652 |

假定其他分区另读 12 MB。目标分区读 160 MB 时整盘为 172 MB，将两行相加会误报 332 MB。若设备映射还经过逻辑卷，继续确认统计是否代表相同请求。

## 现场复核

用一次只读回放比较目标分区和整盘计数器的前后差值。两者处在父子层级，计入总量前先选一层。若整盘增量高于所有已记录分区的合计，检查后台任务以及实际读取的设备节点。

## 技术资料与延伸阅读

- [52　Linux 6.16｜Ride 共用板级配置](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p-ride.dtsi)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [17　Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)
- [53　Linux 6.16｜SA8775P 片上资源](https://github.com/torvalds/linux/blob/v6.16/arch/arm64/boot/dts/qcom/sa8775p.dtsi)

**同章阅读**　[107　SA8775P 高速接口的分步接入与吞吐回归](cockpit-107.html)　·　[010　PCIe 降宽后的吞吐上限与大文件传输](cockpit-010.html)
