---
title: 066 · 用帧龄、输入反馈和连续性拆解座舱体验
date: 2026-12-24
category: 平台选型
tags: 跨平台对比与并发验收, Perfetto
summary: 分别测用户动作后的首次反馈、摄像头画面的新鲜度和持续运行的稳定性。三项分别对应交互、数据年龄和热稳态。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 12 章　跨平台对比与并发验收](sa8295p-12-validation.html#q066)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-066.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-066.svg" alt="验收统计的三个分支" width="940" height="340"></a><figcaption>图 066　验收统计的三个分支 · 分析示意</figcaption></figure>

在同一时间轴中给摄像帧标注采集时刻，给界面事件标注触发时刻。固定显示延迟改变队列深度，观察哪些指标变化。用持续运行后的同类窗口检查这种趋势是否稳定。

## 公开案例与验证思路

**[Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)**

FrameTimeline 的实际呈现与预期呈现适合排查卡顿。相机数据若早已在采集队列里等了几帧，即使显示端每次准时，用户看到的也可能是旧画面。

将响应时间 p95、预览帧龄 p95 和最后十分钟超时率并排展示。若屏幕很流畅但预览总是落后，继续追相机队列。

## 实算 · 队列加深时的帧龄与操作响应

下表是教学算例，数值由以下 Python 3 程序计算。x 为待处理帧数，y 为预览帧龄（ms），z 为操作反馈（ms）。

~~~python
for x in [0, 1, 2, 4]:
    y = 18+1000*x/30
    z = 35
    print(x, round(y, 4), round(z, 4))
~~~

| 待处理帧数 | 预览帧龄（ms） | 操作反馈（ms） |
| ---: | ---: | ---: |
| 0 | 18 | 35 |
| 1 | 51.3333 | 35 |
| 2 | 84.6667 | 35 |
| 4 | 151.3333 | 35 |

假设采集 30 帧/秒，固定处理和显示共 18 ms，独立交互路径为 35 ms。三项指标中，新增两帧就让帧龄超过 84 ms。此时应先检查消费端，而非只优化按键响应。

## 现场复核

在每个预览图面保留原始采集序号，同时对操作显示独立的响应标记。若触控反馈始终固定而画面越来越旧，先确认预览队列是否按先入先出排空。加入丢旧帧策略后，还需核对运动连续性。

## 技术资料与延伸阅读

- [07　Perfetto｜FrameTimeline 判读](https://perfetto.dev/docs/data-sources/frametimeline)
- [10　V4L2｜缓冲区序号与时间戳](https://docs.kernel.org/userspace-api/media/v4l/buffer.html)
- [23　AOSP｜热管理与降载](https://source.android.com/docs/core/power/thermal-mitigation)

**同章阅读**　[026　给平台排名做权重敏感性分析](cockpit-026.html)　·　[064　样机通过后的量产配置与回归工时](cockpit-064.html)
