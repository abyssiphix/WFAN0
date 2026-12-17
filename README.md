# WFAN0 · 双语交互式技术报告

多时间尺度视觉预见、逐动作时间目标与三流动作生成。

在线访问：[中文版](https://abyssiphix.github.io/WFAN0/zh/) · [English](https://abyssiphix.github.io/WFAN0/)。网页公开可读，访客无需 GitHub 账号。

[五碗真机执行](https://abyssiphix.github.io/WFAN0/zh/#five-bowls) · [同步三时距热力图](https://abyssiphix.github.io/WFAN0/zh/#heatmap-replay) · [双臂抬锅回放](https://abyssiphix.github.io/WFAN0/zh/evidence.html#pot-replay) · [双摩卡壶落位](https://abyssiphix.github.io/WFAN0/zh/evidence.html#placement) · [四张 4K 图](https://abyssiphix.github.io/WFAN0/zh/mechanism.html#showcase) · [下载图集与短片（18 MB）](https://abyssiphix.github.io/WFAN0/assets/media/showcase/WFAN0-showcase.zip)

图集展示 SO-101 五碗任务的空间预测增益、逐窗口结果、后验重建对照与多时距记忆。合集含原图、短片、中文讲稿和两份 CSV。前两图中高变化区域由真实未来特征离线选定，预测误差相对沿用当前特征的基线计算。

## 展示主页与学术子页

主页以双臂 SO-101 五碗叠放实拍开篇。30 秒入口聚焦问题、录像与三项发现，3 分钟入口通向架构、干预和控制证据，深入阅读入口按主题连接五篇详解及数据。现场估计只出现在真机段落，纠偏留出集与配对闭环计划单独说明。

- [目标向量与门控](https://abyssiphix.github.io/WFAN0/zh/mechanism.html#goal-similarity) 使用 12,200 步检查点。离线运行 `tools/build-goal-summary.py` 接受测量目录、18 个原始门控值的本地 JSON 数组文件和输出文件名。仅将汇总输出放入 `diagnostics1217.goalPool`，不提交输入文件。矩阵先在每个窗口内计算，按示范等权平均。门控加入量按公式复算。
- [动作前缀](https://abyssiphix.github.io/WFAN0/zh/#prefix-check) 使用公开 12k 干预的双路径结果，按动作位置截取。独立控制记录决定参考范围，不能推出实测关节改变量。
- [任务构成](https://abyssiphix.github.io/WFAN0/zh/#task-mix) 以 14 个公开任务族等权计算平均值，支持逐项留出。逐项差值和平均差距均在显示前才舍入。

- [附录 A](https://abyssiphix.github.io/WFAN0/zh/technical-notes.html#lawam) 对照 WFAN0 和 [LaWAM v2](https://arxiv.org/html/2606.15768v2) 的预测目标、动作读取和训练路径。旧首页的 `#lawam` 链接会跳转到附录。两套完整策略尚未在同一预算下重训对比。
- [单终点与三时域干预](https://abyssiphix.github.io/WFAN0/zh/evidence.html#forecast-study) 从 `report_study.libero_intervention.mse` 读取同一份 WFAN0 权重的测量值。109 条 LIBERO 示范共 128 个窗口，在流匹配时刻 u = 0.5 测得六轴速度场 MSE 为 0.1410 和 0.1171，相对下降 17.0%。该结果仅描述固定权重的输入干预。
- [五碗整局完成率](https://abyssiphix.github.io/WFAN0/zh/#bowl-completion)单列现场估计。WFAN0 使用纠偏续训后的 12,200 步版本，π₀.₅ 使用 12,000 步版本。允许机器人自主补抓，两组均排除机械臂故障。缺少逐局成败和故障计数，保留原始估计口径。[A–E 真机消融](https://abyssiphix.github.io/WFAN0/zh/experiments.html#so101-ablation)使用同一份 WFAN0 权重，列出拟开展的配对试验与评分方式。
- [首碗纠偏离线复核](https://abyssiphix.github.io/WFAN0/zh/evidence.html#recovery-check)使用 `realRobot.correctionProbe`。8 条纠偏留出示范 × 每条 16 个窗口，分首次合爪指令前、后各 8 个起点。图中每列对应一条示范在 12,000 步与 12,200 步的归一化动作 MAE。另列 8 条原任务留出示范的 116 个完整窗口。
- 开场的 `site/assets/media/so101-five-bowls.mp4` 记录一次真机执行。播放时将顶视画面与同期腕部特写交替呈现，剪去双臂回原点的片尾。热力图、三层图、滑动对照与四列图均取自同一段录像的顶视机位，位于 `site/assets/media/z5_step12000/so101-064115/`。两段视频可在同一帧之间跳转。桌面裁切和透视校正只影响展示。
- 更换录像时，同步更新 `step12000.visualization`、`videos` 中的 `step12000_execution` 和两个首页的媒体路径。核对帧率、时间戳、色阶、章节与校验值。图集尺寸和取景偏移见 `comparison` 与 `review_panel`，`source_quad_xy` 按左上、右上、左下、右下记录原画面内的四角。

- [真机滚动控制](https://abyssiphix.github.io/WFAN0/zh/mechanism.html#control-cycle)展示双臂 SO-101 的 32 个预测目标、10 次流匹配积分与 16 个控制周期。首轮的指令序号来自一次 12k 真机运行，完整 80 轮汇总见 `so101_control`。目标计数按下发指令值计算。仿真执行前缀在各自协议中保留。
- SO-101 五碗实拍提供三张预测与实测对照图。Z1 的误差统计和空间增益图使用独立的 8 条留出示范，因果 Cosine 与使用真实未来的后验参考分开标注。
- `pot_replay` 记录 RoboSPA L5 双臂抬锅的同一回合。`pot-horizons.mp4` 展示三个时距，`pot-arms.mp4` 展示锅与机械臂的分区，两者均为 15 FPS、322 帧。切换时保留播放位置。区域掩码只用于展示。
- `report_study.libero_moka` 记录另一项 LIBERO 双摩卡壶实验。40 组配对场景中有 22 组满足双方都抬起两只壶的条件。图中两行分别汇总终局落位数。两种策略每次重规划前执行的动作数不同。
- **实验子页：** 完整保留 E0–E6 协议、离线诊断表与四类交互研究矩阵。未完成的消融与延迟计时放在此处，不在展示主页占用空框。

| 内容 | 英文 | 中文 |
|---|---|---|
| 展示主页 | `site/index.html` | `site/zh/index.html` |
| 模型、注意力与执行 | `site/mechanism.html` | `site/zh/mechanism.html` |
| 真机数据、仿真与失败分析 | `site/evidence.html` | `site/zh/evidence.html` |
| 去噪曲折度研究笔记 | `site/denoising.html` | `site/zh/denoising.html` |
| 方法、梯度与完整核验表 | `site/technical-notes.html` | `site/zh/technical-notes.html` |
| E0–E6 协议与交互实验矩阵 | `site/experiments.html` | `site/zh/experiments.html` |

## 本地打开与修改

直接双击 `site/zh/index.html` 或 `site/index.html`，保存源码后刷新即可。六个页面使用相对路径、普通脚本和本地媒体，无需安装依赖或构建。顶部语言切换保留当前章节。

HTTP 预览：运行 `node preview.mjs`，打开 `http://127.0.0.1:4173/zh/` 或 `http://127.0.0.1:4173/`；完成后按 Ctrl+C 停止。VS Code Live Server 也可使用。

旧组件由 `app.js` 与 `field-report.js` 支持。新版阅读入口、速度控制、前缀曲线、目标池图表和逐项留出比较由 `site/assets/reader.css` 和 `reader.js` 支持。正文保留静态文字与关键数字。更新源数据时须同步核对两种语言的显示值。

`chapter-links.js` 兼容旧主页深链接。移动图表时更新章节映射和导航。原速播放沿用 25 fps 剪辑的帧顺序，播放速率为 0.4，两个画面统一使用剪辑内的帧号跳转。

## 数据维护

[三流注意力](https://abyssiphix.github.io/WFAN0/zh/#stream-attention)与[英文版](https://abyssiphix.github.io/WFAN0/#stream-attention)共用 `site/assets/streams-12200.js`。这组离线读数来自 12,200 步检查点。前一幅双路径图保留 12,000 步的结果。持有测量文件时，可用 NumPy 和 `python tools/build-stream-attention.py /path/to/joint_12200_244.npz --check` 核对发布数据，去掉 `--check` 可重新生成。脚本仅汇总 8 条原任务留出示范的 116 个窗口，示范等权。2.34 倍比较第 32 步与第 1 步的平均动态注意力，116/116 比较每窗后 8 步和前 8 步的均值。

**维护入口：`site/assets/report-data.js`。** 页面从 `window.WFAN_REPORT_DATA` 读取双语数据，无运行时网络请求。

1. **真机视频及结果：** 更新 `realRobot.tasks[]`，为两模型填写 `videoSrc`、`poster`、实际 `fps`、`episodes`、`successRate` 和 `stageProgress`。百分比使用 0–100 数字，未测值保持 `null`，真实零值填 `0`。视频放入 `site/assets/media/`，路径从 `assets/` 开始且大小写准确。章节时间使用秒数。 `realRobot.tasks[].fieldEstimate` 只保存现场估计及来源。核验后再填正式成功率。不要把估计值、示范数量或启动次数写入逐局成败统计。
2. **研究矩阵：** 更新 `ablations[].lines[]`。运行中为 `running`，尚未启动为 `planned`，两者 `metrics:null`；完成核验才设 `verified` 并填写指标来源。`metrics.decimals` 控制精度，`higher_better:false` 标明误差越低越好。Flow MSE 等误差指标保留四位小数。
3. **step12000 核验：** `step12000` 保存 Z1–Z4 原始点估计与区间、样本范围、权重哈希和 Bootstrap 口径；`step12000.visualization` 保存 Z5 素材信息。更新时保持同一检查点与统计口径，不能将非部署后验混为因果预测。
4. **新增离线结果**。comparison12k.series 存放 8k–12k 每 100 步的两模型验证均值，列顺序由 columns 标明。bend12k.points 仅含匿名的曲折度和动作 MAE，不带训练样本或示范索引。P90/P95 的阈值由 120 个训练窗口确定。两个数组均保留 SHA-256 摘要，按 JSON.stringify 的结果计算。
5. **同步归档：** 运行 `node tools/sync-report-data.mjs` 更新 `site/results.json`。网页“导出当前数据”下载当前对象，不能自行覆盖磁盘文件。

`videos[]` 包含 RoboSPA L5 仿真叠碗和 SO-101 真机执行。带 `placement: "cover"` 的视频只在开场出现。真机自主执行的任务成功率须由独立的闭环试验统计。

## 已核验结果与解释范围

| 项目 | step12000 结果 | 解释范围 |
|---|---|---|
| Z1 因果未来特征预测 | +0.4 / +0.8 / +1.6s 的 MSE 下降 21.54% / 26.05% / 28.47% | 8 条留出轨迹、128 密集窗口、轨迹等权；95% 配对轨迹簇 Bootstrap；不能直接推出闭环控制增益 |
| Z2 七档同权重屏蔽 | Flow MSE 与动作误差、7×3 时段矩阵 | `zero_d` 同时去掉当前信息；仅抹除未来未恶化本检查点的离线误差，需匹配重训和闭环对照 |
| Z3 缓存一致性 | Global max / Mean \|ΔA\| 均为 0 | 32 标准窗口及 116 完整密集窗口，N=10；12 个部分动作时间掩码密集窗口排除 |
| Z4 Euler 收敛 | N=10 对 N=50 RMSE 0.0113；N=5 / N=10 对示范 MAE 0.0880 / 0.0882 | 归一化动作坐标；N=50 为数值参考，非真实动作 |
| Z5 三时距热力图 | `execute_20261214_064115`，35.44 秒，25 FPS，886 帧 | 12k 离线重算，`targets=False`。真实未来仅用于对比。统一 P99 Inferno 色阶 [0, 31.86] |

开场短片和热力图都使用 H.264 与前置 `moov`。原片以 10 Hz 录制，取前 886 帧以 25 FPS 播放。第 100、175、465 帧对应播放时间 4.0、7.0、18.6 秒和原片时间 10.0、17.5、46.5 秒。预测时距沿用原片时间。

热力图由 WFAN0 12k 对录制的三路观测、指令与可用关节历史离线重算。历史按采样时刻从记录重建，预测不代表控制器当时的逐次在线输出。对每个空间位置分别计算预测特征与当前特征之差的 L2 范数，以及同一冻结编码器在后续 4、8、16 帧的实测变化。前两帧缺少状态历史，余下 884 帧可作预测。片尾超出剪辑范围的实测目标留空，三个时距分别有 880、876、868 对有效观测。此录像未加入 Z1–Z4 汇总或真机成功率统计。

LIBERO 1,943/2,000 = 97.15% 与 RoboSPA 历史结果来自归档聚合；不能以交接的中期 22k 权重替代其实际评测权重。架构图、缓存动画与时间网格是机制示意，不是实测注意力或延迟。毫秒延迟与未完成的真机闭环成功率保持为空。研究边界见 `RESEARCH_REVIEW.md`。

## 校验与发布

运行 `node tools/verify-reader.mjs`，核对两种语言、内部链接、数据同步、目标矩阵与门控、动作改变量和任务族均值。发布前通过本地 HTTP 和 `file://` 检查 12 个页面、浏览器控制台、录像解码与阶段跳转、图表及语言切换，再核对线上版本。

`.github/workflows/pages.yml` 将 `site/` 发布到 GitHub Pages。推送到 `main` 后自动部署，部署成功后核验中英文线上页面。分享顶部的 `github.io` 链接即可。

原始证据、缓存、临时脚本和压缩交接包不纳入公开仓库；公开文件须通过脱敏与大小检查。Pages 产物仅包含 `site/`，不包含权重或训练数据。作者、机构、最终引用与材料许可仍待补齐。
