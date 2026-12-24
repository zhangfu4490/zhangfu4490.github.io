---
title: 097 · 从 SA8775P 单芯到双 SA8797P 的服务划分
date: 2026-12-24
category: 车身与域控
tags: 车身网络与舱驾分工, SA8775P, SA8797P, Qualcomm
summary: 对照 Ride SX 开发板与公开的双 SA8797P 中央计算案例，先确定比较的是单颗芯片、开发套件还是完整控制器。跨芯通信在三种对象里含义不同。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 09 章　车身网络与舱驾分工](sa8295p-09-vehicle.html#q097)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-097.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-097.svg" alt="单芯部署与双芯部署的路径对照" width="940" height="340"></a><figcaption>图 097　单芯部署与双芯部署的路径对照 · 分析示意</figcaption></figure>

假设图像服务每秒产生三十个独立消息，链路有效净荷上限为每秒 500 MB。把单个消息的序列化发送时间与一个周期相比，观察传整帧与传目标列表会怎样改变余量。

## 公开案例与验证思路

**[Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)**

零跑 D19 的双 SA8797P 方案给出了按整机比较的实例。对照 Ride SX 板卡做方案预研时，还需要定义服务边界，公开信息并没有提供每条跨芯消息的大小。

给每项服务标部署位置和依赖设备。若从单芯迁到双芯，增加一列“对端重启时本端还能提供什么”，再核对数据恢复时间。

## 实算 · 三十帧消息占用的跨芯带宽

下表是教学算例，数值由以下 Python 3 程序计算。x 为单消息大小（MB），y 为发送时间（ms），z 为链路占用率（%）。

~~~python
for x in [0.1, 2, 8, 16]:
    y = x/500*1000
    z = x*30/500*100
    print(x, round(y, 4), round(z, 4))
~~~

| 单消息大小（MB） | 发送时间（ms） | 链路占用率（%） |
| ---: | ---: | ---: |
| 0.1 | 0.2 | 0.6 |
| 2 | 4 | 12 |
| 8 | 16 | 48 |
| 16 | 32 | 96 |

16 MB 每帧时只剩约 4% 的链路余量。即使平均值尚可，一次重传也可能让后续消息排队。分别做对端重启和慢消费回放，检查是否有过期帧在恢复后送达。

## 现场复核

给两个候选部署分别统计跨边界消息。若将推理移到摄像头接入端，只传结果列表，链路负担通常会降低。另做一次对端断开回放，确认本端是否能识别结果过期，并记录重连后首条有效结果的时间。

## 技术资料与延伸阅读

- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [25　Thundercomm｜Ride SX 4.0 开发平台](https://www.thundercomm.com/product/sa8255p-sa8775p-automotive-development-platform/)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)

**同章阅读**　[108　从 MCU 到高算力 SoC 的事件所有权交接](cockpit-108.html)　·　[078　SA8775P 融合域控中的资源预留与故障隔离](cockpit-078.html)
