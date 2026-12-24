---
title: 019 · DP 与 USB 共享资源的组合验证
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, DP, USB, Thundercomm
summary: Thundercomm 的 ADP 说明标出一路 DisplayPort 与 USB 3.1 共享资源。设计清单若只列两个接口名，就会漏掉某些插接组合的限制。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q019)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-019.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-019.svg" alt="显示路径与USB路径的分支关系" width="940" height="340"></a><figcaption>图 019　显示路径与USB路径的分支关系 · 分析示意</figcaption></figure>

把独占关系先做成最保守的互斥模型，再用实测放宽。用位 0 表示显示请求，位 1 表示高速存储。并发不满足时既可能降级，也可能有一路不可用，要在记录中分开。

## 公开案例与验证思路

**[Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)**

公开 ADP 资料将一条 DP 与 USB 3.1 标为共享。能确认存在资源耦合，但页面没有给出所有转接设备、工作模式和启动顺序下的协商结果。

按“仅显示、仅存储、同时接入、交换接入顺序”四种情况记录实际显示模式和 USB 协商速率。兼容性结论绑定当前板卡和线缆。

## 实算 · 两类外设请求的冲突检测

下表是教学算例，数值由以下 Python 3 程序计算。x 为请求掩码，y 为请求数，z 为独占冲突。

~~~python
for x in [0, 1, 2, 3]:
    y = (x&1)+((x>>1)&1)
    z = int(y>1)
    print(x, round(y, 4), round(z, 4))
~~~

| 请求掩码 | 请求数 | 独占冲突 |
| ---: | ---: | ---: |
| 0 | 0 | 0 |
| 1 | 1 | 0 |
| 2 | 1 | 0 |
| 3 | 2 | 1 |

输出 1 表示在独占假设下发生冲突。只有掩码 3 需要重点测。若两路同时可用，继续检查实际速率与分辨率。仅看到挂载和画面，无法证实双方保持了满规格。

## 现场复核

以两个标志记录 DP 与高速 USB 请求，同为一时仅表示需要核查复用约束。若两路都能工作，检查是否其中一路协商到了较低模式。保留实际分辨率、刷新率和传输速率，才能说明同时工作的代价。

## 技术资料与延伸阅读

- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[029　扩展板换版后存储设备枚举超时的定位](cockpit-029.html)　·　[005　用突发窗口确定数据链路和队列容量](cockpit-005.html)
