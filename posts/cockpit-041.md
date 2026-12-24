---
title: 041 · 音频通道迁移中的两次交换与端点映射
date: 2026-12-24
category: 音频与交互
tags: 数字音频与外围器件, SA8155P, SA8295P, AAOS
summary: 在 SA8155P、SA8295P 和联发科平台之间移植音频，先整理逻辑音源、设备地址、数字通道和扬声器四张表。不同平台的编号可以完全不同。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 06 章　数字音频与外围器件](sa8295p-06-tdm.html#q041)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-041.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-041.svg" alt="前排设备与后排设备的分支关系" width="940" height="340"></a><figcaption>图 041　前排设备与后排设备的分支关系 · 分析示意</figcaption></figure>

把八个逻辑通道当作索引向量，逐级组成映射。发送端交换一次、接收端又交换一次，端到端听感可能恢复正常，但中间录音与回声参考仍会错位。

## 公开案例与验证思路

**[AAOS｜车载音频路由与分区](https://source.android.com/docs/automotive/audio/audio-policy-configuration)**

AAOS 的音频配置把用途上下文关联到设备地址，每个音区有自己的音量组。把旧机型的设备序号直接写进新版配置，很容易在逻辑上选对音区、物理上走错通道。

用每通道唯一的离线样本标记追踪一遍。若两边都有八个声道，仍要确认有效槽位、时钟源、麦克风与回声参考的映射。

## 实算 · 两次相邻通道交换后的结果

下表是教学算例，数值由以下 Python 3 程序计算。x 为逻辑通道，y 为总线槽号，z 为接收通道。

~~~python
for x in [0, 1, 4, 7]:
    y = x^1
    z = y^1
    print(x, round(y, 4), round(z, 4))
~~~

| 逻辑通道 | 总线槽号 | 接收通道 |
| ---: | ---: | ---: |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 4 | 5 | 4 |
| 7 | 6 | 7 |

低位异或 1 会交换相邻通道。两次交换之后 0 仍到 0。比较 SA8155P、SA8295P 与 MTK 实现时，应在总线和最终输出各取一次数字标记，不要只验最后一级。

## 现场复核

为每个逻辑声道生成独立编号的数字测试帧，在软件写入、总线槽位和接收缓存三个端点记录编号。两次左右互换会让终点看似正确，但接上没有第二次互换的功放后，问题就会重新出现。

## 技术资料与延伸阅读

- [13　AAOS｜车载音频路由与分区](https://source.android.com/docs/automotive/audio/audio-policy-configuration)
- [11　ALSA SoC｜数字音频时钟](https://docs.kernel.org/sound/soc/clocking.html)
- [28　Qualcomm｜SA8155P 产品简报](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qul7413_sa8155_productbrief_r4.pdf)
- [43　联发科｜天玑汽车座舱系列](https://www.mediatek.com/zh-cn/products/dimensity-auto/cockpit-platforms)

**同章阅读**　[058　从数字输入到功放的六级音频排查](cockpit-058.html)　·　[036　相机写盘引起音频断续的缓冲耗尽分析](cockpit-036.html)
