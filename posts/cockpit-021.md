---
title: 021 · 征程 5 结果叠加中的裁切、缩放与镜像
date: 2026-12-24
category: 车身与域控
tags: 车身网络与舱驾分工, SA8295P, TC397, 地平线
summary: 在征程 5、SA8295P、TC397 的组合练习中，感知端坐标可能以原图为基准，座舱端显示的却是经过裁切和镜像的预览。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 09 章　车身网络与舱驾分工](sa8295p-09-vehicle.html#q021)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-021.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-021.svg" alt="从征程5输出到座舱叠加" width="940" height="340"></a><figcaption>图 021　从征程5输出到座舱叠加 · 分析示意</figcaption></figure>

约定坐标表示连续图像边界，左边为零，右边为宽度。先减去裁切偏移，再按有效宽度缩放，最后镜像。离散像素索引则需要处理末列与半像素中心，边界公式不可照搬。

## 公开案例与验证思路

**[地平线｜征程系列](https://www.horizon.auto/solutions/horizon-journey)**

地平线征程平台可作为感知侧的参考。将对象框叠到另一处理器输出的预览上，需要额外传递有效裁区和方向。TC397 的运行状态无法替代逐帧图像元数据。

原图宽 1920，左右各裁 160，再缩到 800。原横坐标 560 应映射到 200。用四角和中心五个点检验，镜像另算。

## 实算 · 裁切再镜像的坐标换算

下表是教学算例，数值由以下 Python 3 程序计算。x 为源图横坐标，y 为缩放后位置，z 为镜像后位置。

~~~python
for x in [160, 560, 960, 1760]:
    y = (x-160)*800/1600
    z = 800-y
    print(x, round(y, 4), round(z, 4))
~~~

| 源图横坐标 | 缩放后位置 | 镜像后位置 |
| ---: | ---: | ---: |
| 160 | 0 | 800 |
| 560 | 200 | 600 |
| 960 | 400 | 400 |
| 1760 | 800 | 0 |

镜像后左右端点交换，中心固定在 400。若中心准确而边缘偏差随距离线性增长，检查宽度比例。全部点偏移相同则先查裁切原点。越界的对象框还需裁回显示区域。

## 现场复核

在有效区两端和中线放三个标记。若两端误差同方向且等量，先核对裁切偏移。若误差从中心向两侧变大，则复查缩放因子。若只有镜像后相差一个像素，检查使用的是边界还是像素中心。

## 技术资料与延伸阅读

- [41　地平线｜征程系列](https://www.horizon.auto/solutions/horizon-journey)
- [30　Infineon｜TC3X7 开发套件](https://www.infineon.com/assets/row/public/documents/10/44/infineon-applicationkitmanual-tc3x7-usermanual-en.pdf)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[020　Orin X、8295 与 TC397 之间的消息时效](cockpit-020.html)　·　[087　TC397 状态同步中的偶数次变化与漏报](cockpit-087.html)
