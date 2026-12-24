---
title: 005 · 用突发窗口确定数据链路和队列容量
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, Linux, CAN
summary: 按控制、持续数据和突发传输给端点分类。例如车身状态适合按事件记录，相机要给出稳定帧率，地图更新还需核对短时间写入峰值。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q005)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-005.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-005.svg" alt="事件通知与批量数据的分支关系" width="940" height="340"></a><figcaption>图 005　事件通知与批量数据的分支关系 · 分析示意</figcaption></figure>

用最短突发窗口约束队列。若平均速率小于出口容量，但瞬时输入更快，积压等于窗口内到达量减去可发送量。出口空闲只代表以后能排空，已经溢出的数据无法追回。

## 公开案例与验证思路

**[Linux｜SocketCAN 与 CAN FD](https://docs.kernel.org/networking/can.html)**

Linux 的 SocketCAN 同时支持经典 CAN 和 CAN FD，应用可接收不同长度的帧。端点设计既要考虑每帧装多少，还要看一次唤醒需要排空多少帧。

同为每秒 10 MB，均匀发送与集中在 100 ms 内发送的峰值相差十倍。给每个接口补一列允许的最大等待时间。

## 实算 · 十兆字节突发后的队列深度

下表是教学算例，数值由以下 Python 3 程序计算。x 为突发窗口（ms），y 为瞬时（MB/s），z 为积压（MB）。

~~~python
for x in [50, 100, 250, 500]:
    y = 10000/x
    z = max(0,10-40*x/1000)
    print(x, round(y, 4), round(z, 4))
~~~

| 突发窗口（ms） | 瞬时（MB/s） | 积压（MB） |
| ---: | ---: | ---: |
| 50 | 200 | 8 |
| 100 | 100 | 6 |
| 250 | 40 | 0 |
| 500 | 20 | 0 |

每次到达 10 MB，出口可连续消化 40 MB/s。100 ms 的窗口结束时还有 6 MB 在等。此为通用数据链路模型，不能据此推定 CAN 的速率。对实物同时采集排队峰值与丢弃计数。

## 现场复核

假设上游每秒只发一批，下游能稳定处理 40 MB/s。第一批传完后继续观察队尾清空时刻。若下一批到来前仍有旧数据，应把上一轮残留作为初值，不能每轮都从空队列计算。

## 技术资料与延伸阅读

- [19　Linux｜SocketCAN 与 CAN FD](https://docs.kernel.org/networking/can.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [17　Linux｜PCI 设备与 sysfs](https://docs.kernel.org/PCI/sysfs-pci.html)

**同章阅读**　[043　模块选型时被隐藏的共享带宽限制](cockpit-043.html)　·　[010　PCIe 降宽后的吞吐上限与大文件传输](cockpit-010.html)
