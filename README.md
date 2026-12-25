# WFAN0 · 视觉预测驱动的双臂长程操作

[中文技术报告](https://abyssiphix.github.io/WFAN0/zh/) · [English report](https://abyssiphix.github.io/WFAN0/en/)

## v7.8

从[五碗叠放与视觉预测](https://abyssiphix.github.io/WFAN0/zh/#films)开始，可以切换仿真回放、真机录像和三个预测时刻，或在[框架图](https://abyssiphix.github.io/WFAN0/zh/#framework)中分别查看时间目标池与联合注意力如何使用动态记忆。

[第 4 节](https://abyssiphix.github.io/WFAN0/zh/#robospa-study)展示评测后选出的 13 项 RoboSPA 长程任务。它们在 L3 和 L5 上均领先公开的 π₀.₅ 结果。各档均值仅涵盖这 13 项，两档平均按 26 组结果等权计算。逐项数据位于 `site/assets/edition.js`。V2 的 14 项统计保存在历史数据文件中，两个版本的任务集合不同。

### 本地预览与检查

- 直接打开 [中文](site/zh/index.html) 或 [英文](site/index.html) 页面，或运行 `node preview.mjs` 预览[中文版](http://127.0.0.1:4173/zh/)和[英文版](http://127.0.0.1:4173/en/)。
- 运行 `node tools/verify-reader.mjs` 检查双语页面、媒体引用、实验数据和图表汇总。
- 运行 `node tools/export-reader.mjs ../WFAN0-reader` 将阅读所需文件导出到一个新目录。保留目录结构即可离线浏览。

<details>
<summary>V1 存档说明及历史维护记录</summary>

多时间尺度视觉预见、逐动作时间目标与三流动作生成。

在线访问：[中文版](https://abyssiphix.github.io/WFAN0/zh/) · [English](https://abyssiphix.github.io/WFAN0/)。网页公开可读，访客无需 GitHub 账号。

[五碗真机执行](https://abyssiphix.github.io/WFAN0/zh/#five-bowls) · [同步三时距热力图](https://abyssiphix.github.io/WFAN0/zh/#heatmap-replay) · [抬锅与叠碗仿真回放](https://abyssiphix.github.io/WFAN0/zh/#pot-replay) · [双摩卡壶落位](https://abyssiphix.github.io/WFAN0/zh/#placement) · [四张 4K 图](https://abyssiphix.github.io/WFAN0/zh/#showcase) · [下载图集与短片（18 MB）](https://abyssiphix.github.io/WFAN0/assets/media/showcase/WFAN0-showcase.zip)

图集展示 SO-101 五碗任务的空间预测增益、逐窗口结果、后验重建对照与多时距记忆。合集含原图、短片、中文讲稿和两份 CSV。前两图中高变化区域由真实未来特征离线选定，预测误差相对沿用当前特征的基线计算。

## 单页阅读顺序

中英文报告都以 SO-101 五碗实拍开场。[研究动机](https://abyssiphix.github.io/WFAN0/zh/#motivation)解释为什么用短时视觉预测做长程操作。六章正文可连续阅读，每章提供页内链接。展开补充材料可查看推导、逐帧对照、统计口径和方法对照。

1. [模型框架](https://abyssiphix.github.io/WFAN0/zh/#architecture)沿两条读取路径解释语义、动态和历史信息，随后介绍[模型来源](https://abyssiphix.github.io/WFAN0/zh/#expert-training)、[联合训练](https://abyssiphix.github.io/WFAN0/zh/#training)与梯度路径。
2. [视觉预测](https://abyssiphix.github.io/WFAN0/zh/#foresight)对照预测和实拍，用[留出示范](https://abyssiphix.github.io/WFAN0/zh/#visual-evaluation)比较特征误差与高变化区域。
3. [动作控制](https://abyssiphix.github.io/WFAN0/zh/#time-lab)区分 32 个目标、10 次积分与 16 条控制指令，用真机日志说明[目标推进](https://abyssiphix.github.io/WFAN0/zh/#execution-progress)、观测延迟和滚动重规划。
4. [仿真评测](https://abyssiphix.github.io/WFAN0/zh/#results)比较 RoboSPA 的 [14 个任务族](https://abyssiphix.github.io/WFAN0/zh/#robospa-table)，分析任务构成对平均差值的影响，并报告 [LIBERO 跨任务表现](https://abyssiphix.github.io/WFAN0/zh/#libero-analysis)。
5. [真机测试](https://abyssiphix.github.io/WFAN0/zh/#comparison)比较[重规划时的目标变化与推理耗时](https://abyssiphix.github.io/WFAN0/zh/#pilot)，并说明[初始状态改变后的任务完成率](https://abyssiphix.github.io/WFAN0/zh/#bowl-completion)及两组实验各自的训练条件。
6. [机制分析](https://abyssiphix.github.io/WFAN0/zh/#forecast-study)按输入内容、动作位置和读取路径解释干预结果，最后给出[讨论与结论](https://abyssiphix.github.io/WFAN0/zh/#discussion)。

[技术附录](https://abyssiphix.github.io/WFAN0/zh/#resources)提供[预测误差与输入干预统计](https://abyssiphix.github.io/WFAN0/zh/#audit)，以及 [WFAN0 与 LaWAM 的设计对照](https://abyssiphix.github.io/WFAN0/zh/#lawam)。

## 计算口径与辅助工具

- [目标池干预](https://abyssiphix.github.io/WFAN0/zh/#goal-intervention)比较共享目标、倒置查询时刻和移除目标池信号对动作的影响。[逐层门控](https://abyssiphix.github.io/WFAN0/zh/#gate-study)展示各层加入的目标信号。用离线脚本 `tools/build-goal-summary.py` 生成汇总时，传入测量目录、18 个原始门控值的本地 JSON 数组文件和输出文件名。仅将汇总输出放入 `diagnostics1217.goalPool`，不提交输入文件。
- [动作前缀](https://abyssiphix.github.io/WFAN0/zh/#prefix-check) 使用公开 12k 干预的双路径结果，按动作位置截取。独立控制记录决定参考范围，不能推出实测关节改变量。
- [任务构成](https://abyssiphix.github.io/WFAN0/zh/#task-mix) 以 14 个公开任务族等权计算平均值，支持逐项留出。逐项差值和平均差距均在显示前才舍入。

- [附录 B](https://abyssiphix.github.io/WFAN0/zh/#lawam) 对照 WFAN0 和 [LaWAM v2](https://arxiv.org/html/2606.15768v2) 的预测目标、动作读取和训练路径。访问 `#lawam` 时自动展开附录 B。
- [单终点与三时域干预](https://abyssiphix.github.io/WFAN0/zh/#forecast-study) 从 `report_study.libero_intervention.mse` 读取同一份 WFAN0 权重的测量值。109 条 LIBERO 示范共 128 个窗口，在流匹配时刻 u = 0.5 测得六轴速度场 MSE 为 0.1410 和 0.1171，相对下降 17.0%。该结果仅描述固定权重的输入干预。
- [第二只碗翘起](https://abyssiphix.github.io/WFAN0/zh/#bowl-completion)的五碗整局完成率，WFAN0 较 π₀.₅ 高 **20 个百分点**，每套策略各 10 局。WFAN0 额外使用了 34 条针对首次抓取的示范。两组训练数据不同，样本量有限，无法单独判断主动恢复或模型结构的贡献。侧视图为起始状态示意，开场录像取自常规演示。
- 开场的 `site/assets/media/so101-five-bowls.mp4` 记录一次真机执行。播放时将顶视画面与同期腕部特写交替呈现，剪去双臂回原点的片尾。热力图、三层图、滑动对照与四列图均取自同一段录像的顶视机位，位于 `site/assets/media/z5_step12000/so101-064115/`。两段视频可在同一帧之间跳转。桌面裁切和透视校正只影响展示。
- 更换录像时，同步更新 `step12000.visualization`、`videos` 中的 `step12000_execution` 和中英文正文的媒体路径。核对帧率、时间戳、色阶、章节与校验值。图集尺寸和取景偏移见 `comparison` 与 `review_panel`，`source_quad_xy` 按左上、右上、左下、右下记录原画面内的四角。

- [真机滚动控制](https://abyssiphix.github.io/WFAN0/zh/#control-cycle)展示双臂 SO-101 的 32 个预测目标、10 次流匹配积分与 16 个控制周期。首轮的指令序号来自一次 12k 真机运行，完整 80 轮汇总见 `so101_control`。目标计数按下发指令值计算。仿真执行前缀在各自协议中保留。
- SO-101 五碗实拍提供三张预测与实测对照图。Z1 的误差统计和空间增益图使用独立的 8 条留出示范，因果 Cosine 与使用真实未来的后验参考分开标注。
- [RoboSPA L5 回放](https://abyssiphix.github.io/WFAN0/zh/#pot-replay)共用一个播放器。`pot_replay` 的 `pot-horizons.mp4` 和 `pot-arms.mp4` 记录同一回合的双臂抬锅，共享 15 FPS、322 帧的时间轴。`videos` 中的 `latent_five_bowls` 记录五碗叠放，单独保留进度和五次叠放的复查点。成绩与下方任务表均取自 `report_study.robospa.rows` 对应的 L5 列。区域掩码只用于展示。
- `report_study.libero_moka` 记录另一项 LIBERO 双摩卡壶实验。40 组配对场景中有 22 组满足双方都抬起两只壶的条件。图中两行分别汇总终局落位数。两种策略每次重规划前执行的动作数不同。
- [输入替换](https://abyssiphix.github.io/WFAN0/zh/#vision-controls)与[分路径干预](https://abyssiphix.github.io/WFAN0/zh/#influence-paths)在固定权重下测量视觉条件对动作误差和动作输出的影响。

## 本地打开与修改

直接打开 `site/zh/index.html` 或 `site/index.html`。网页使用相对路径、普通脚本和本地媒体，保存后刷新即可。顶部导航在报告内跳转，切换语言保留当前章节。

运行 `node preview.mjs` 后，可预览[本地中文版](http://127.0.0.1:4173/zh/)和[本地英文版](http://127.0.0.1:4173/)。完成后按 Ctrl+C 停止。

`site/assets/single-report.css` 与 `single-report.js` 负责单页排版、旧锚点兼容和批量展开。`app.js`、`field-report.js` 和 `reader.js` 管理架构图、播放控制、前缀曲线、目标池图表及逐项留出比较。正文保留静态文字与关键数字。更新源数据时同步核对两种语言的显示值。

`mechanism.html`、`evidence.html`、`denoising.html`、`technical-notes.html` 和 `experiments.html` 及其中文入口只为兼容旧链接保留。`chapter-links.js` 将旧地址中的查询参数和章节锚点带入同语言的完整报告。新链接请直接使用 `/WFAN0/zh/#章节ID` 或 `/WFAN0/#章节ID`。原速播放沿用 25 fps 剪辑的帧顺序，播放速率为 0.4，两个画面统一使用剪辑内的帧号跳转。

## 数据维护

[三流注意力](https://abyssiphix.github.io/WFAN0/zh/#stream-attention)与[英文版](https://abyssiphix.github.io/WFAN0/#stream-attention)共用 `site/assets/streams-12200.js`。这组离线读数来自 12,200 步检查点。前一幅双路径图保留 12,000 步的结果。持有测量文件时，可用 NumPy 和 `python tools/build-stream-attention.py /path/to/joint_12200_244.npz --check` 核对发布数据，去掉 `--check` 可重新生成。脚本仅汇总 8 条原任务留出示范的 116 个窗口，示范等权。2.34 倍比较第 32 步与第 1 步的平均动态注意力，116/116 比较每窗后 8 步和前 8 步的均值。

**维护入口：`site/assets/report-data.js`。** 页面从 `window.WFAN_REPORT_DATA` 读取双语数据，无运行时网络请求。

1. **真机测试与视频**使用 `realRobot.tasks[].tiltedStart` 记录翘碗测试的条件、检查点、样本量和完成率差值。单位使用百分点，方向为 WFAN0 减 π₀.₅。保持整局完成率、首抓、翘碗恢复和控制日志分开统计。媒体路径从 `assets/` 开始，章节时间以秒计。
2. **研究矩阵：** 更新 `ablations[].lines[]`。运行中为 `running`，尚未启动为 `planned`，两者 `metrics:null`；完成核验才设 `verified` 并填写指标来源。`metrics.decimals` 控制精度，`higher_better:false` 标明误差越低越好。Flow MSE 等误差指标保留四位小数。
3. **step12000 核验：** `step12000` 保存 Z1–Z4 原始点估计与区间、样本范围、权重哈希和 Bootstrap 口径；`step12000.visualization` 保存 Z5 素材信息。更新时保持同一检查点与统计口径，不能将非部署后验混为因果预测。
4. **新增离线结果**。comparison12k.series 存放 8k–12k 每 100 步的两模型验证均值，列顺序由 columns 标明。bend12k.points 仅含匿名的曲折度和动作 MAE，不带训练样本或示范索引。P90/P95 的阈值由 120 个训练窗口确定。两个数组均保留 SHA-256 摘要，按 JSON.stringify 的结果计算。
5. **同步归档：** 运行 `node tools/sync-report-data.mjs` 更新 `site/results.json`。`node tools/verify-reader.mjs` 检查该文件与 `site/assets/report-data.js` 的内容是否一致。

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

运行 `node tools/verify-reader.mjs`，核对两种语言、内部链接、数据同步、目标池干预、逐层门控、动作改变量和任务族均值。发布前通过本地 HTTP 和 `file://` 检查中英文报告、十个旧地址的跳转、浏览器控制台、录像解码与阶段跳转、图表及语言切换，再核对线上版本。

`.github/workflows/pages.yml` 将 `site/` 发布到 GitHub Pages。推送到 `main` 后自动部署，部署成功后核验中英文线上页面。分享顶部的 `github.io` 链接即可。

原始证据、缓存、临时脚本和压缩交接包不纳入公开仓库；公开文件须通过脱敏与大小检查。Pages 产物仅包含 `site/`，不包含权重或训练数据。作者、机构、最终引用与材料许可仍待补齐。

</details>
