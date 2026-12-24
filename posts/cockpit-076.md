---
title: 076 · 从 LPDDR4X 的位容量到 UFS 与 eMMC 的小块吞吐
date: 2026-12-24
category: 内存与存储
tags: 内存、带宽与存储容量, LPDDR4X, UFS, Linux
summary: 假设两颗存储密度各为 64 Gbit 的内存器件，忽略预留，合计 128 Gbit，除以 8 得 16 GByte 量级。核对器件表中 G 的定义后再换算精确字节。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 03 章　内存、带宽与存储容量](sa8295p-03-memory.html#q076)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-076.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-076.svg" alt="内存器件与存储介质的路径对照" width="940" height="340"></a><figcaption>图 076　内存器件与存储介质的路径对照 · 分析示意</figcaption></figure>

对比 UFS 和 eMMC 时，先用同一块大小做单队列基线，再改变并发深度。假设每个请求平均 0.8 ms、最多吞吐 60 MB/s，观察并行收益何时受到介质限制。

## 公开案例与验证思路

**[Linux｜块层统计接口](https://docs.kernel.org/block/stat.html)**

Linux 块层分别记录完成次数、读扇区和耗时。相同总容量的两台机器可能在未完成请求数和平均块大小上差异很大。

UFS 与 eMMC 的测试另做。保持相同块大小、队列深度、填充率与冷热状态，分别记录小读延迟和长写入后的稳定吞吐。

## 实算 · 小块请求深度与介质吞吐上限

下表是教学算例，数值由以下 Python 3 程序计算。x 为在途请求数，y 为并行上限（MB/s），z 为受限吞吐（MB/s）。

~~~python
for x in [1, 4, 8, 16]:
    y = x*4096/0.0008/1e6
    z = min(60,y)
    print(x, round(y, 4), round(z, 4))
~~~

| 在途请求数 | 并行上限（MB/s） | 受限吞吐（MB/s） |
| ---: | ---: | ---: |
| 1 | 5.12 | 5.12 |
| 4 | 20.48 | 20.48 |
| 8 | 40.96 | 40.96 |
| 16 | 81.92 | 60 |

队列深度为 16 时，未经限制的模型给出 81.92 MB/s，受上限约束后只有 60。实机若连单队列基线都达不到，先确认缓存状态与后台写入，再解释深队列结果。

## 现场复核

固定每次请求 4096 字节、平均耗时 0.8 ms，逐步提高并发深度。若单请求服务时间随队列一起上升，用新一轮延迟更新公式。另查实际在途请求数，应用给出的队列上限未必能传到设备端。

## 技术资料与延伸阅读

- [69　Linux｜块层统计接口](https://docs.kernel.org/block/stat.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [18　Linux｜块设备 I/O 统计](https://docs.kernel.org/admin-guide/iostats.html)

**同章阅读**　[056　闪存升级时解压缓冲和工作内存的峰值](cockpit-056.html)　·　[071　QCS8550 与 QAM8295P 的图面池增量测量](cockpit-071.html)
