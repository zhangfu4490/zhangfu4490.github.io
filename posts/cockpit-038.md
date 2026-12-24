---
title: 038 · 小米 SU7 与特斯拉类座舱的弱网体验对照
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, Qualcomm
summary: 高通公开说明了与小米在汽车平台上的合作。涉及 SU7 的具体版本、Orin X 配置或特斯拉硬件代际时，需要额外的车型对应资料。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q038)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-038.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-038.svg" alt="车机A与车机B的路径对照" width="940" height="340"></a><figcaption>图 038　车机A与车机B的路径对照 · 分析示意</figcaption></figure>

将网络请求与本地绘制分开。假设两台设备本地首帧不同，在线数据大小也不同。若不限制网络，排序可以随链路改变。先用离线缓存复测，再在受控网络中改变带宽。

## 公开案例与验证思路

**[Qualcomm｜与小米的汽车平台合作](https://www.qualcomm.com/news/releases/2025/05/qualcomm-and-xiaomi-expand-collaboration-with-multi-year-agreeme)**

高通与小米的合作公告确认汽车平台合作。对比小米 SU7 与指定年款特斯拉的导航体验，还需分别核对车辆版本、地图版本和网络条件，不能从合作公告反推 Orin X 的具体部署。

在静止测试环境回放相同导航动作，分别记录地图可操作和路线绘制完成的时刻。先比离线界面，再比较联网时间，避免把服务端差异算给芯片。

## 实算 · 两种下载策略的响应交点

下表是教学算例，数值由以下 Python 3 程序计算。x 为下行速率（Mbps），y 为A总时长（ms），z 为B总时长（ms）。

~~~python
for x in [5, 10, 25, 100]:
    y = 180+8000*0.5/x
    z = 240+8000*0.25/x
    print(x, round(y, 4), round(z, 4))
~~~

| 下行速率（Mbps） | A总时长（ms） | B总时长（ms） |
| ---: | ---: | ---: |
| 5 | 980 | 640 |
| 10 | 580 | 440 |
| 25 | 340 | 320 |
| 100 | 220 | 260 |

A 下载 0.5 MB、B 下载 0.25 MB，忽略往返和解析重叠。100 Mbps 时 A 快 40 ms，10 Mbps 时反而慢 140 ms。该反转说明测量结果属于整条业务路径，不能直接用于处理器排名。

## 现场复核

仅在匿名应用模型中比较两条路径，固定服务端与缓存状态。方程相等时下行速率约为 33.33 Mbit/s。低于该速率时较小的下载包占优势，高于该速率时应重点核对本地准备时间。

## 技术资料与延伸阅读

- [50　Qualcomm｜与小米的汽车平台合作](https://www.qualcomm.com/news/releases/2025/05/qualcomm-and-xiaomi-expand-collaboration-with-multi-year-agreeme)
- [32　NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)

**同章阅读**　[009　座舱与辅助驾驶共用平台时的双重时限](cockpit-009.html)　·　[040　五种候选平台的硬性条件筛选](cockpit-040.html)
