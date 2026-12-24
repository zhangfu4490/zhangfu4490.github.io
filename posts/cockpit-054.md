---
title: 054 · 820A 界面资源迁移中的放大倍率与细节损失
date: 2026-12-24
category: 显示图形
tags: 多屏显示与系统合成, Android, AOSP
summary: 老应用迁到更大屏幕后可能仍按原分辨率绘制，再由合成器放大。界面更流畅，也可能伴随文字和细线变模糊。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 04 章　多屏显示与系统合成](sa8295p-04-frames.html#q054)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-054.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-054.svg" alt="从旧版布局到实际像素" width="940" height="340"></a><figcaption>图 054　从旧版布局到实际像素 · 分析示意</figcaption></figure>

同时截取应用侧绘制尺寸和屏幕侧像素尺寸。对同宽高比画面，线性放大倍数与像素面积比不同。若缩放两倍，原图只提供目标像素数量的四分之一。

## 公开案例与验证思路

**[AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)**

Android 合成服务处理可见图层，图层来自应用提交的缓冲。输出模式变为高分辨率之后，应用仍可能沿用旧的缓冲尺寸，合成器负责放大。

同时记录窗口像素尺寸、实际绘制缓冲尺寸和输出模式。将相同字体和线宽的测试图放在屏幕中心与边缘，核对是否存在二次缩放。

## 实算 · 放大前保留了多少源图像素

下表是教学算例，数值由以下 Python 3 程序计算。x 为源宽像素，y 为线性放大倍数，z 为源像素比例（%）。

~~~python
for x in [960, 1280, 1600, 1920]:
    y = 1920/x
    z = 100/(y*y)
    print(x, round(y, 4), round(z, 4))
~~~

| 源宽像素 | 线性放大倍数 | 源像素比例（%） |
| ---: | ---: | ---: |
| 960 | 2 | 25 |
| 1280 | 1.5 | 44.4444 |
| 1600 | 1.2 | 69.4444 |
| 1920 | 1 | 100 |

目标宽 1920，旧版宽 1280 时放大 1.5 倍，面积比例约 44.44%。对照一像素网格与文字边缘，若文字独立绘制仍清晰，应分层查地图纹理与界面元素的分辨率。

## 现场复核

选择带细线、文字和斜边的同一场景，在应用原始图面与最终输出分别截取相同位置。若文字来自低分辨率位图，末端放大只会增加样本数。将文字改成按目标尺寸渲染后再比较边缘清晰度。

## 技术资料与延伸阅读

- [06　AOSP｜SurfaceFlinger 与窗口管理](https://source.android.com/docs/core/graphics/surfaceflinger-windowmanager)
- [40　Qualcomm｜602A 和 820A 平台](https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/qualcomm_snapdragon_automotive_platform_family_graphic.pdf)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)

**同章阅读**　[044　集成 GPU 与独显之间的图面复制预算](cockpit-044.html)　·　[065　从 SA8155P 到 SA8295P 的图层合成迁移](cockpit-065.html)
