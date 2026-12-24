---
title: 智能座舱芯片与域控联调 · 118 篇技术文章总目录
date: 2026-12-24
category: 座舱联调
tags: SA8295P, SA8775P, SA8797P, 智能座舱
summary: 从 SA8295P、SA8775P 到双 SA8797P，按 12 个工程主题阅读。每篇含架构图、公开案例、计算程序和复核方法。
---

遇到具体故障，可以从下面的章节案例进入。要看从规格到计算的完整过程，推荐先读 [003　从开发板网口失联追到未装配的 PHY](cockpit-003.html)、[083　SA8775P 多摄预览的积压速度与画面新鲜度](cockpit-083.html) 和 [114　双 SA8797P 分配十一摄时的像素负载再平衡](cockpit-114.html)。

> 本系列依据公开的产品资料、系统文档和开源代码独立撰写。架构图用于解释分析路径。回放、计算与故障案例为教学设计，未做实车测试。板卡配置以引用版本为限，不能据此认定具体车型用料。

## 按工程主题阅读

| 章节 | 联调案例 | 篇数 |
| --- | --- | ---: |
| [01 芯片、模组与平台选型](sa8295p-01-platform.html) | 网口没有反应，先查哪一页？ | 12 |
| [02 电源树与启动时序](sa8295p-02-wake.html) | 唤醒变慢，系统恢复却没变 | 9 |
| [03 内存、带宽与存储容量](sa8295p-03-memory.html) | 多开一层，为什么流量跳升？ | 9 |
| [04 多屏显示与系统合成](sa8295p-04-frames.html) | 从一次长间隔找到可疑线程 | 9 |
| [05 多摄接入与图像同步](sa8295p-05-camera.html) | 只有第四路预览偶发停顿 | 8 |
| [06 数字音频与外围器件](sa8295p-06-tdm.html) | 时钟正确，左右声道却错位 | 7 |
| [07 音区路由与多模交互](sa8295p-07-routing.html) | 一次跨区衰减的定位过程 | 8 |
| [08 高速外设与存储延迟](sa8295p-08-storage.html) | 四千次小读如何吃掉两秒 | 10 |
| [09 车身网络与舱驾分工](sa8295p-09-vehicle.html) | 延迟每隔一百毫秒变一次 | 10 |
| [10 异构算力与任务调度](sa8295p-10-compute.html) | 把加速收益算到结果可用时 | 15 |
| [11 热管理与驻车能耗](sa8295p-11-thermal.html) | 温度和排队一起上升怎么办？ | 9 |
| [12 跨平台对比与并发验收](sa8295p-12-validation.html) | 识别两种负载同时出现的代价 | 12 |

## 文章 001 至 024

- [001　SA8295P 低压供电下的电流与线束损耗](cockpit-001.html)
- [002　从视频叠图看 SA8295P 的解码、绘制与合成](cockpit-002.html)
- [003　从开发板网口失联追到未装配的 PHY](cockpit-003.html)
- [004　低 CPU 占用下的预览卡顿与调度等待](cockpit-004.html)
- [005　用突发窗口确定数据链路和队列容量](cockpit-005.html)
- [006　Arm 平台短任务的能效与空闲成本](cockpit-006.html)
- [007　为多屏四摄座舱编制图面内存清单](cockpit-007.html)
- [008　域控制器重启后的快照合并与事件重放](cockpit-008.html)
- [009　座舱与辅助驾驶共用平台时的双重时限](cockpit-009.html)
- [010　PCIe 降宽后的吞吐上限与大文件传输](cockpit-010.html)
- [011　Hexagon 卸载收益与算子间的数据搬运](cockpit-011.html)
- [012　多路 I²S 的槽宽、位时钟与分线约束](cockpit-012.html)
- [013　芯片选型表中的未知参数与得分区间](cockpit-013.html)
- [014　外置 MCU 与片内管理单元的启动交接](cockpit-014.html)
- [015　双屏独立显示的计数器与停顿测试](cockpit-015.html)
- [016　S32K344 与 SA8295P 的超时重试及去重](cockpit-016.html)
- [017　一帧图像被多个消费者持有时的缓冲预算](cockpit-017.html)
- [018　用两路就绪信号重建上电时间线](cockpit-018.html)
- [019　DP 与 USB 共享资源的组合验证](cockpit-019.html)
- [020　Orin X、8295 与 TC397 之间的消息时效](cockpit-020.html)
- [021　征程 5 结果叠加中的裁切、缩放与镜像](cockpit-021.html)
- [022　中央计算合并服务后的通信收益与排队代价](cockpit-022.html)
- [023　CT-X1 与 C-X1 的型号核验和版本归档](cockpit-023.html)
- [024　异构推理按批提交时的首包等待](cockpit-024.html)

## 文章 025 至 048

- [025　RK3588 上的视频原型与量产移植边界](cockpit-025.html)
- [026　给平台排名做权重敏感性分析](cockpit-026.html)
- [027　Orin X 与 8295 的有效完成量对照](cockpit-027.html)
- [028　MT8195 预研中的软件支持周期缺口](cockpit-028.html)
- [029　扩展板换版后存储设备枚举超时的定位](cockpit-029.html)
- [030　区分 TOPS、浮点吞吐与前处理像素率](cockpit-030.html)
- [031　以极越 01 类座舱为例拆解语音首声时延](cockpit-031.html)
- [032　低平均负载下周期任务错过截止时间的原因](cockpit-032.html)
- [033　RH850/U2A 在主机重启窗口里的事件缓存](cockpit-033.html)
- [034　从 Intel 产品代号到独显整机功耗](cockpit-034.html)
- [035　SA8775P 与 SA8295P 的缓存失效成本](cockpit-035.html)
- [036　相机写盘引起音频断续的缓冲耗尽分析](cockpit-036.html)
- [037　5G 上行和本地推理并发时的热负载](cockpit-037.html)
- [038　小米 SU7 与特斯拉类座舱的弱网体验对照](cockpit-038.html)
- [039　SiP 集成后的载板工作量与成本交点](cockpit-039.html)
- [040　五种候选平台的硬性条件筛选](cockpit-040.html)
- [041　音频通道迁移中的两次交换与端点映射](cockpit-041.html)
- [042　设备晚到时的音量恢复与默认值覆盖](cockpit-042.html)
- [043　模块选型时被隐藏的共享带宽限制](cockpit-043.html)
- [044　集成 GPU 与独显之间的图面复制预算](cockpit-044.html)
- [045　MT2718 与 8295 语音链路中的时钟漂移](cockpit-045.html)
- [046　从板级器件追踪共享电源轨的消费者](cockpit-046.html)
- [047　跨域传感器时间差引起的投影偏移](cockpit-047.html)
- [048　从 602A 到 8295 的存量功能迁移预算](cockpit-048.html)

## 文章 049 至 072

- [049　QAM8295P 模组与载板的物料清单分界](cockpit-049.html)
- [050　QCS8550 算法移植到车机后的算子回退](cockpit-050.html)
- [051　多颗 PMIC 级联时的电流折算与损耗](cockpit-051.html)
- [052　QAM8295P 共享图像池的内存去重](cockpit-052.html)
- [053　手机语音交互扩展到多座区后的状态组合](cockpit-053.html)
- [054　820A 界面资源迁移中的放大倍率与细节损失](cockpit-054.html)
- [055　MT8678、MT8628 与 8295 的量化误差对照](cockpit-055.html)
- [056　闪存升级时解压缓冲和工作内存的峰值](cockpit-056.html)
- [057　Adreno 图形负载跨过刷新周期时的掉帧](cockpit-057.html)
- [058　从数字输入到功放的六级音频排查](cockpit-058.html)
- [059　USB 写盘延迟与电磁兼容问题的证据区分](cockpit-059.html)
- [060　77 GHz 雷达目标列表的 CAN FD 分帧预算](cockpit-060.html)
- [061　用数字标记定位音频接口的位对齐偏差](cockpit-061.html)
- [062　MIPI RAW10 图像的行跨度与错行定位](cockpit-062.html)
- [063　语音、触屏、旋钮和手势并发时的操作顺序](cockpit-063.html)
- [064　样机通过后的量产配置与回归工时](cockpit-064.html)
- [065　从 SA8155P 到 SA8295P 的图层合成迁移](cockpit-065.html)
- [066　用帧龄、输入反馈和连续性拆解座舱体验](cockpit-066.html)
- [067　多窗口并发时的冷态峰值与稳态上限](cockpit-067.html)
- [068　车内多任务 AI 的不可抢占区段与语音延迟](cockpit-068.html)
- [069　跨制程平台的每千帧能耗与持续性能](cockpit-069.html)
- [070　从多核总量推导串行瓶颈和任务预算](cockpit-070.html)
- [071　QCS8550 与 QAM8295P 的图面池增量测量](cockpit-071.html)
- [072　QNX Screen 的窗口分配与合成回退](cockpit-072.html)

## 文章 073 至 096

- [073　30 TOPS 与 5 nm 背后的整机推理成本](cockpit-073.html)
- [074　TC397 与主机唤醒的分阶段确认](cockpit-074.html)
- [075　冷启动时 UFS 读入、解压和 LPDDR4X 驻留](cockpit-075.html)
- [076　从 LPDDR4X 的位容量到 UFS 与 eMMC 的小块吞吐](cockpit-076.html)
- [077　从 SA8155 升级后首写提前而首声不变的原因](cockpit-077.html)
- [078　SA8775P 融合域控中的资源预留与故障隔离](cockpit-078.html)
- [079　Kryo、Hexagon 与 GPU 的跨帧流水调度](cockpit-079.html)
- [080　Ride SX 4.0 扩展存储的设备归属和计数去重](cockpit-080.html)
- [081　SA8775P 的 LPDDR5 带宽峰值与并发余量](cockpit-081.html)
- [082　四路 DisplayPort 与独立桌面的映射关系](cockpit-082.html)
- [083　SA8775P 多摄预览的积压速度与画面新鲜度](cockpit-083.html)
- [084　LS-I²S、HS-I²S 与 PCM/TDM 的时隙规划](cockpit-084.html)
- [085　芯驰 X9H 与 8295 的多用户音区切换测试](cockpit-085.html)
- [086　MT8678 与 SA8295P 模型输出的分类边界](cockpit-086.html)
- [087　TC397 状态同步中的偶数次变化与漏报](cockpit-087.html)
- [088　从模型完成量估算加速后端的有效吞吐](cockpit-088.html)
- [089　UIS7870 与 A7870 的型号核对及音量恢复回放](cockpit-089.html)
- [090　图像 DRC、传感器融合与编码损失的分离](cockpit-090.html)
- [091　四平台多屏测试中的像素率归一化](cockpit-091.html)
- [092　8397、D9000 与联发科平台代号的证据归档](cockpit-092.html)
- [093　8295 内存换代的兼容性证据和零失败统计](cockpit-093.html)
- [094　8295、Orin 与 R-Car 的电源完整性预算](cockpit-094.html)
- [095　8295 共用主板的三种配置与互斥条件](cockpit-095.html)
- [096　十一屏十六摄的接口流量与内存读写预算](cockpit-096.html)

## 文章 097 至 118

- [097　从 SA8775P 单芯到双 SA8797P 的服务划分](cockpit-097.html)
- [098　反查 67 GB/s 标称值的位宽、频点和单位](cockpit-098.html)
- [099　SA8775 的 72 TOPS 说法与八路视觉预算](cockpit-099.html)
- [100　融合域控中显示与感知并发的验收设计](cockpit-100.html)
- [101　从 Ride 设备树复核 PMM8650AU 供电假设](cockpit-101.html)
- [102　十块 4K 面板的独立扫描量与镜像成本](cockpit-102.html)
- [103　QAM8775P 启动、关机与挂起的状态依赖](cockpit-103.html)
- [104　从音频时钟晚到定位首段无声](cockpit-104.html)
- [105　PM_PWR_EN_N、PMS_ENABLE 与 PM_RESIN_N 的极性核查](cockpit-105.html)
- [106　理想 L9 供电拆解中的器件数量与电源相数](cockpit-106.html)
- [107　SA8775P 高速接口的分步接入与吞吐回归](cockpit-107.html)
- [108　从 MCU 到高算力 SoC 的事件所有权交接](cockpit-108.html)
- [109　Kryo 的 DMIPS 与多核应用的加速上限](cockpit-109.html)
- [110　高通与联发科座舱升级中的迁移净收益](cockpit-110.html)
- [111　QCM8838 舱联模组的注册与首屏并行启动](cockpit-111.html)
- [112　从 LPDDR4X 升级 LPDDR5 的位宽折损](cockpit-112.html)
- [113　SA8775P 与双 SA8797P 的模型副本和内存边界](cockpit-113.html)
- [114　双 SA8797P 分配十一摄时的像素负载再平衡](cockpit-114.html)
- [115　SA8155P 驻车录像一夜能耗的事件积分](cockpit-115.html)
- [116　四摄、77 GHz 雷达与 5G 上传的背压定位](cockpit-116.html)
- [117　五摄驻车录像的环形缓冲容量和关键帧边界](cockpit-117.html)
- [118　SA8295P、QCM8838、SA8797 与 MT8678V 的选型门槛](cockpit-118.html)
