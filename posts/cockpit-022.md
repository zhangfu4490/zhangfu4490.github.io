---
title: 022 · 中央计算合并服务后的通信收益与排队代价
date: 2026-12-24
category: 平台选型
tags: 芯片、模组与平台选型, SA8797P, Qualcomm
summary: 把两个服务移进同一控制器可以减少外部消息跳数，但它们也可能开始争抢同一片内存和同一个调度窗口。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 01 章　芯片、模组与平台选型](sa8295p-01-platform.html#q022)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-022.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-022.svg" alt="独立控制器与中央计算的路径对照" width="940" height="340"></a><figcaption>图 022　独立控制器与中央计算的路径对照 · 分析示意</figcaption></figure>

对一段重复投递的事件流，比较原先的打包与传输成本，以及合并后新增的共享队列等待。即便平均值下降，锁竞争仍可能抬高最慢样本。

## 公开案例与验证思路

**[Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)**

高通与零跑披露的 D19 方案将两颗 SA8797P 用在中央控制器中。物理控制器收敛之后，跨处理器数据传递和单独服务的恢复依赖仍然存在。

迁移前后各画一张依赖图，分别统计跨板通信次数、共享队列和可独立重启的单元。重点查单项服务恢复时要等哪些邻居。

## 实算 · 共享队列会抵消多少通信收益

下表是教学算例，数值由以下 Python 3 程序计算。x 为共享等待（ms），y 为合并后（ms），z 为节省（ms）。

~~~python
for x in [0, 2, 5, 8]:
    y = 1.5+x
    z = 6-y
    print(x, round(y, 4), round(z, 4))
~~~

| 共享等待（ms） | 合并后（ms） | 节省（ms） |
| ---: | ---: | ---: |
| 0 | 1.5 | 4.5 |
| 2 | 3.5 | 2.5 |
| 5 | 6.5 | -0.5 |
| 8 | 9.5 | -3.5 |

分布式段固定为 6 ms，合并后本地处理为 1.5 ms。当等待大于 4.5 ms，收益变负。做分布比较时保留服务重启期间的异常点，单独核对它们是否集中在同一个资源上。

## 现场复核

给同一事件分配不变的追踪编号，拆出旧路径的序列化、发送和解包时间。合并后再分开测队列停留与业务计算。仅当去掉的传输开销大于新增等待，合并才会缩短这条路径。

## 技术资料与延伸阅读

- [27　Qualcomm｜双 SA8797P 中央计算案例](https://www.qualcomm.com/news/releases/2026/01/leapmotor-and-qualcomm-debuts-world-s-first-automotive-central-c)
- [26　Qualcomm｜Ride Flex 与混合关键性负载](https://www.qualcomm.com/news/releases/2023/01/qualcomm-unveils-snapdragon-ride-flex---the-automotive-industry-)

**同章阅读**　[025　RK3588 上的视频原型与量产移植边界](cockpit-025.html)　·　[028　MT8195 预研中的软件支持周期缺口](cockpit-028.html)
