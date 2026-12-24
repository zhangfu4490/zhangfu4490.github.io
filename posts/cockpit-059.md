---
title: 059 · USB 写盘延迟与电磁兼容问题的证据区分
date: 2026-12-24
category: 内存与存储
tags: 高速外设与存储延迟, USB, Linux
summary: 插入某个外设后出现掉盘，先分清枚举重试、链路断开、块请求超时和应用停止写入。现象随线缆改变，只是排查线索。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 08 章　高速外设与存储延迟](sa8295p-08-storage.html#q059)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-059.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-059.svg" alt="从用户写入到完成回报" width="940" height="340"></a><figcaption>图 059　从用户写入到完成回报 · 分析示意</figcaption></figure>

在隔离环境挑出同一批请求，把总耗时拆成提交前、USB 在途与完成后处理。对齐事件标识而非仅凭时间相近匹配。另将系统重新枚举和单次请求变慢分开统计。

## 公开案例与验证思路

**[Linux｜usbmon 总线记录](https://docs.kernel.org/usb/usbmon.html)**

Linux usbmon 可以记录主机侧的 USB 请求提交与完成。它反映软件栈所见事件，不能直接展示线缆上的模拟信号质量或电磁辐射。

固定文件、端口和设备，每次只替换一件配件。记录断开时间和接口错误。涉及 EMC 的判断需有对应实验室测试条件与报告。

## 实算 · USB 在途时间占总耗时的比例

下表是教学算例，数值由以下 Python 3 程序计算。x 为总耗时（ms），y 为在途时间（ms），z 为在途占比（%）。

~~~python
for x in [6, 12, 24, 60]:
    y = x-4
    z = 100*y/x
    print(x, round(y, 4), round(z, 4))
~~~

| 总耗时（ms） | 在途时间（ms） | 在途占比（%） |
| ---: | ---: | ---: |
| 6 | 2 | 33.3333 |
| 12 | 8 | 66.6667 |
| 24 | 20 | 83.3333 |
| 60 | 56 | 93.3333 |

假设提交前后合计始终 4 ms。总耗时达到 24 ms 时，USB 段占比约 83%。这只能缩小排查范围。换线、换口和换设备需各自独立对照，不能把时间相关性直接定为 EMC 根因。

## 现场复核

将同一个传输请求的提交与完成记录配对，按端点分组。若大量时间在提交前消耗，先看应用锁和文件系统。若在途时间变长，也还要排除介质内部整理与集线器争用，单靠软件延迟无法判定电磁干扰。

## 技术资料与延伸阅读

- [68　Linux｜usbmon 总线记录](https://docs.kernel.org/usb/usbmon.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [18　Linux｜块设备 I/O 统计](https://docs.kernel.org/admin-guide/iostats.html)

**同章阅读**　[075　冷启动时 UFS 读入、解压和 LPDDR4X 驻留](cockpit-075.html)　·　[043　模块选型时被隐藏的共享带宽限制](cockpit-043.html)
