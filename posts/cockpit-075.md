---
title: 075 · 冷启动时 UFS 读入、解压和 LPDDR4X 驻留
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, UFS, LPDDR4X, SA8295P
summary: 以 SA8295P 配合 TC397 的域控为例，持久化资源从 UFS 读出后还要解压、校验并进入工作内存。MCU 报告唤醒的时刻可作为外部参考。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q075)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-075.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-075.svg" alt="从TC397唤醒到主屏可用" width="940" height="340"></a><figcaption>图 075　从TC397唤醒到主屏可用 · 分析示意</figcaption></figure>

将冷启动关键路径简化为固定准备、从 UFS 读取压缩资源、内存中解压三部分。暖启动复用已解压资源时，后两段都可能消失。区分缓存命中与物理介质速度。

## 公开案例与验证思路

**[AOSP｜启动时间分析](https://source.android.com/docs/core/perf/boot-times)**

AOSP 的启动优化资料强调分阶段观测启动过程。外部唤醒信号、内核开始和用户可操作属于不同里程碑。将它们混成一个点就无法判断更换存储的价值。

对比首次加载与重复加载。若重复加载很快且块读请求减少，先识别缓存收益，再判断是否受存储速度限制。

## 实算 · 读入 96 MB 对冷启动的影响

下表是教学算例，数值由以下 Python 3 程序计算。x 为顺序读（MB/s），y 为读 96 MB 用时（ms），z 为冷启动总长（ms）。

~~~python
for x in [150, 300, 600, 1200]:
    y = 96000/x
    z = 310+y+180
    print(x, round(y, 4), round(z, 4))
~~~

| 顺序读（MB/s） | 读 96 MB 用时（ms） | 冷启动总长（ms） |
| ---: | ---: | ---: |
| 150 | 640 | 1130 |
| 300 | 320 | 810 |
| 600 | 160 | 650 |
| 1200 | 80 | 570 |

固定准备 310 ms，解压另需 180 ms。从 600 提到 1200 MB/s 仅节省 80 ms。若目标是再省 150 ms，就应查看解压和首屏必需资源集合，而非继续外推盘速。

## 现场复核

对 96 MB 资源记录第一笔读开始、最后一笔读完成、解压完成和首次可用时刻。若解压早在最后一笔读之前就开始，两个时段已经重叠。将重叠部分从串行模型中扣除，定位真正能被提速的区段。

## 技术资料与延伸阅读

- [77　AOSP｜启动时间分析](https://source.android.com/docs/core/perf/boot-times)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [18　Linux｜块设备 I/O 统计](https://docs.kernel.org/admin-guide/iostats.html)

**同章阅读**　[059　USB 写盘延迟与电磁兼容问题的证据区分](cockpit-059.html)　·　[043　模块选型时被隐藏的共享带宽限制](cockpit-043.html)
