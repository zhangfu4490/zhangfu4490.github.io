---
title: 011 · Hexagon 卸载收益与算子间的数据搬运
date: 2026-12-24
category: 性能分析
tags: 异构算力与任务调度, Hexagon, ONNX Runtime
summary: 图像算子加速的收益可能被输入转换和同步吞掉。为同一个输入保存参考输出，先确认边缘填充、色彩范围和舍入方式一致。
---

[118 篇总目录](sa8295p-00-index.html)　/　[第 10 章　异构算力与任务调度](sa8295p-10-compute.html#q011)

## 架构与依赖关系

<figure class="arch"><a href="../assets/architecture/cockpit-011.svg" aria-label="放大查看架构图"><img src="../assets/architecture/cockpit-011.svg" alt="图像源与输入绑定的路径对照" width="940" height="340"></a><figcaption>图 011　图像源与输入绑定的路径对照 · 分析示意</figcaption></figure>

若多个图像阶段串联，逐个调用时每步都可能经历格式整理和回传。让中间结果留在同一个可访问的内存域，只在最终消费点回传。先验证输出误差再对比端到端时间。

## 公开案例与验证思路

**[ONNX Runtime｜输入输出绑定](https://onnxruntime.ai/docs/performance/tune-performance/iobinding.html)**

ONNX Runtime 提供 I/O Binding，允许把输入输出关联到目标设备内存。它适合用来检验常规调用中是否混入了主机与设备之间的数据搬运开销。

若 CPU 用 9 ms，加速执行用 3 ms，往返准备另耗 7 ms，串行总时间反增 1 ms。将相邻算子放在同一端后，再测中间拷贝。

## 实算 · 合并算子能省几次往返

下表是教学算例，数值由以下 Python 3 程序计算。x 为连续算子数，y 为逐次往返（ms），z 为合并往返（ms）。

~~~python
for x in [1, 2, 3, 5]:
    y = (7+3)*x
    z = 7+3*x
    print(x, round(y, 4), round(z, 4))
~~~

| 连续算子数 | 逐次往返（ms） | 合并往返（ms） |
| ---: | ---: | ---: |
| 1 | 10 | 10 |
| 2 | 20 | 13 |
| 3 | 30 | 16 |
| 5 | 50 | 22 |

单次往返 7 ms，执行每步 3 ms。三步合并后从 30 ms 降为 16 ms。该算例说明数据复用价值，不能当作 Hexagon 成绩。若出现后端回退，回传点可能重新出现在图中间。

## 现场复核

让相邻算子的输入尺寸保持不变，先只计执行，再把输入准备与结果取回放回计时范围。若减少一次往返能省 7 ms，连续两个算子合并后需 13 ms，已经低于两次 CPU 串行的 18 ms。

## 技术资料与延伸阅读

- [63　ONNX Runtime｜输入输出绑定](https://onnxruntime.ai/docs/performance/tune-performance/iobinding.html)
- [01　Thundercomm｜SA8295P 开发平台规格](https://www.thundercomm.com/product/sa8295p-automotive-development-platform/)
- [22　Perfetto｜CPU 调度事件](https://perfetto.dev/docs/data-sources/cpu-scheduling)

**同章阅读**　[004　低 CPU 占用下的预览卡顿与调度等待](cockpit-004.html)　·　[024　异构推理按批提交时的首包等待](cockpit-024.html)
