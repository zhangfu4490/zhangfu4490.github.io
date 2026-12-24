---
title: 020 · Orin X、8295 与 TC397 之间的消息时效
date: 2026-12-24
category: 车身与域控
tags: 车身网络与舱驾分工, TC397, NVIDIA
summary: 在三处理器假设方案中，让感知端交付带源时间的对象列表，座舱端生成视图，控制端记录电源与运行状态。先约定谁判断数据过期。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 09 章　车身网络与舱驾分工](sa8295p-09-vehicle.html#q020)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-020.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-020.svg" alt="Orin感知与TC397状态的汇合关系" width="940" height="340"></a><figcaption>图 020　Orin感知与TC397状态的汇合关系 · 分析示意</figcaption></figure>

沿链路保留采集时间、模型结束时间、发送时间和显示时间。设定年龄上限后，对最新到达的消息也做时效检查。重启事件单独带代号，避免新旧序号交叉。

## 公开案例与验证思路

**[NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)**

NVIDIA DRIVE AGX 提供车辆计算开发平台。与独立座舱处理器组合时，公开平台能力不能替代应用消息约定，特别是时间戳代表采集还是推理完成。

模拟一批乱序对象。记录采集序号、网关到达序号和画面使用序号。若新画面倒退，检查是否把到达顺序当成采集顺序。

## 实算 · 消息经过网络后是否仍有效

下表是教学算例，数值由以下 Python 3 程序计算。x 为网络等待（ms），y 为结果年龄（ms），z 为超出 80 ms 标志。

~~~python
for x in [3, 17, 29, 42]:
    y = 33+x+18
    z = int(y>80)
    print(x, round(y, 4), round(z, 4))
~~~

| 网络等待（ms） | 结果年龄（ms） | 超出 80 ms 标志 |
| ---: | ---: | ---: |
| 3 | 54 | 0 |
| 17 | 68 | 0 |
| 29 | 80 | 0 |
| 42 | 93 | 1 |

假定感知用 33 ms，接收至画面用 18 ms。网络等待 29 ms 刚好达到示例边界，42 ms 时超出 13 ms。对迟到对象应按产品定义提示状态，不能悄悄把旧结果当作当前帧。

## 现场复核

把过期上限设为 80 ms，采集和末端处理固定消耗 51 ms，链路只剩 29 ms。分别输入刚好等于边界和多出一毫秒的样本，验证比较条件。时钟误差大于一毫秒时，应将边缘样本单独列出。

## 技术资料与延伸阅读

- [32　NVIDIA｜DRIVE AGX 平台](https://developer.nvidia.com/drive/agx/)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [30　Infineon｜TC3X7 开发套件](https://www.infineon.com/assets/row/public/documents/10/44/infineon-applicationkitmanual-tc3x7-usermanual-en.pdf)

**同章阅读**　[021　征程 5 结果叠加中的裁切、缩放与镜像](cockpit-021.html)　·　[087　TC397 状态同步中的偶数次变化与漏报](cockpit-087.html)
