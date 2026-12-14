# WFAN0 · 双语交互式技术报告

多时间尺度视觉预见、逐动作时间目标与三流动作生成。

在线访问：[中文版](https://abyssiphix.github.io/WFAN0/zh/) · [English](https://abyssiphix.github.io/WFAN0/)。网页公开可读，访客无需 GitHub 账号。

[四张 4K 图与 23.2 秒短片](https://abyssiphix.github.io/WFAN0/zh/#showcase) · [English guide](https://abyssiphix.github.io/WFAN0/#showcase) · [下载完整合集（18 MB）](https://abyssiphix.github.io/WFAN0/assets/media/showcase/WFAN0-showcase.zip)

图集展示 SO-101 五碗任务的空间预测增益、逐窗口结果、后验重建对照与多时距记忆。合集含原图、短片、中文讲稿和两份 CSV。前两图中高变化区域由真实未来特征离线选定，预测误差相对沿用当前特征的基线计算。

## 展示主页与学术子页

主页从 LaWAM 的单终点子目标讲起，依次展示 WFAN0 的多时距视觉记忆、逐动作查询、SO-101 预测核验、与 π₀.₅ 的真机评测设计、去噪曲折度及归档仿真。正文最大宽度 760px，图表最大宽度 1190px。

- 论文机制对比参考 [LaWAM v2](https://arxiv.org/html/2606.15768v2) 第 3 节与附录 E.3–E.6。LaWAM 已使用物理时间编码。WFAN0 进一步让每步动作查询多时距记忆。没有同条件 LaWAM 成绩。
- 真机三时距热力图默认播放六格版，切换到四列版时保留播放时间。首页三层图和滑动对照取自同一组校正后的四列审阅图。视频和审阅图位于 `site/assets/media/z5_step12000/tabletop-v2/`。裁切只影响展示，模型评测沿用全幅数据。
- 换用新示范时，同步更新 `step12000.visualization` 和 `videos` 中的 `step12000_heldout`。检查两版帧率、时间戳与色阶，核对审阅帧、章节及文件校验值。图集尺寸和取景偏移见 `comparison` 与 `review_panel`，`source_quad_xy` 按左上、右上、左下、右下记录原画面内的四角。

- [真机滚动控制](https://abyssiphix.github.io/WFAN0/zh/#control-cycle)展示双臂 SO-101 的 32 个预测目标、10 次流匹配积分与 16 个控制周期。首轮的指令序号来自一次 12k 真机运行，完整 80 轮汇总见 `so101_control`。目标计数按下发指令值计算。仿真执行前缀在各自协议中保留。
- **潜空间预见：** 留出 SO-101 五碗轨迹的三时点预测/真实未来对比视频，37.8 秒、30 FPS；三个审阅阶段支持跳转与高清图展开。视频下方直接展示 Z1 误差下降及 95% 轨迹簇 Bootstrap 区间，并将因果 Cosine 与非部署 LAM 后验参考分开标注。
- **实验子页：** 完整保留 E0–E6 协议、离线诊断表与四类交互研究矩阵。未完成的消融与延迟计时放在此处，不在展示主页占用空框。

| 内容 | 英文 | 中文 |
|---|---|---|
| 展示主页 | `site/index.html` | `site/zh/index.html` |
| 方法、梯度与完整核验表 | `site/technical-notes.html` | `site/zh/technical-notes.html` |
| E0–E6 协议与交互实验矩阵 | `site/experiments.html` | `site/zh/experiments.html` |

## 本地打开与修改

直接双击 `site/zh/index.html` 或 `site/index.html`，保存源码后刷新即可。六个页面使用相对路径、普通脚本和本地媒体，无需安装依赖或构建。顶部语言切换保留当前章节。

HTTP 预览：运行 `node preview.mjs`，打开 `http://127.0.0.1:4173/zh/` 或 `http://127.0.0.1:4173/`；完成后按 Ctrl+C 停止。VS Code Live Server 也可使用。

共享样式位于 `site/assets/styles.css`、`technical.css`、`step12000.css`；交互位于 `app.js`。主页的精度图、机制卡和子页表格均读取同一份已核验数据，不单独硬编码展示数字。

长文首页新增样式与交互分别在 site/assets/field-report.css 和 field-report.js。覆盖性修改后需检查窄屏数值区间表、同帧滑块、快捷步数及视频定位。

## 数据维护

**维护入口：`site/assets/report-data.js`。** 页面从 `window.WFAN_REPORT_DATA` 读取双语数据，无运行时网络请求。

1. **真机视频及结果：** 更新 `realRobot.tasks[]`，为两模型填写 `videoSrc`、`poster`、实际 `fps`、`episodes`、`successRate` 和 `stageProgress`。百分比使用 0–100 数字，未测值保持 `null`，真实零值填 `0`。视频放入 `site/assets/media/`，路径从 `assets/` 开始且大小写准确。章节时间使用秒数。
2. **研究矩阵：** 更新 `ablations[].lines[]`。运行中为 `running`，尚未启动为 `planned`，两者 `metrics:null`；完成核验才设 `verified` 并填写指标来源。`metrics.decimals` 控制精度，`higher_better:false` 标明误差越低越好。Flow MSE 等误差指标保留四位小数。
3. **step12000 核验：** `step12000` 保存 Z1–Z4 原始点估计与区间、样本范围、权重哈希和 Bootstrap 口径；`step12000.visualization` 保存 Z5 素材信息。更新时保持同一检查点与统计口径，不能将非部署后验混为因果预测。
4. **新增离线结果**。comparison12k.series 存放 8k–12k 每 100 步的两模型验证均值，列顺序由 columns 标明。bend12k.points 仅含匿名的曲折度和动作 MAE，不带训练样本或示范索引。P90/P95 的阈值由 120 个训练窗口确定。两个数组均保留 SHA-256 摘要，按 JSON.stringify 的结果计算。
5. **同步归档：** 运行 `node tools/sync-report-data.mjs` 更新 `site/results.json`。网页“导出当前数据”下载当前对象，不能自行覆盖磁盘文件。

`videos[]` 的默认项仍为已有 RoboSPA L5 自主叠碗视频，另有独立的留出真机热力图页签。闭环视频就绪后，对应任务才会出现在播放器中。SO-101 真机闭环对照仍为 `running`，已留出视频不是闭环自主执行成绩。计划中的 80/120 回合预算不表示已经完成的回合数。

## 已核验结果与解释范围

| 项目 | step12000 结果 | 解释范围 |
|---|---|---|
| Z1 因果未来特征预测 | +0.4 / +0.8 / +1.6s 的 MSE 下降 21.54% / 26.05% / 28.47% | 8 条留出轨迹、128 密集窗口、轨迹等权；95% 配对轨迹簇 Bootstrap；不能直接推出闭环控制增益 |
| Z2 七档同权重屏蔽 | Flow MSE 与动作误差、7×3 时段矩阵 | `zero_d` 同时去掉当前信息；仅抹除未来未恶化本检查点的离线误差，需匹配重训和闭环对照 |
| Z3 缓存一致性 | Global max / Mean \|ΔA\| 均为 0 | 32 标准窗口及 116 完整密集窗口，N=10；12 个部分动作时间掩码密集窗口排除 |
| Z4 Euler 收敛 | N=10 对 N=50 RMSE 0.0113；N=5 / N=10 对示范 MAE 0.0880 / 0.0882 | 归一化动作坐标；N=50 为数值参考，非真实动作 |
| Z5 三时点热力图 | `thor_so101:bowls:episode_82`，37.8 秒、30 FPS、1134 帧 | `targets=False` 因果先验；真实未来仅用于对比；统一 P99 Inferno 色阶 [0, 34.85] |

网页热力图 MP4 使用 H.264 / yuv420p 与前置 `moov`，保持全部帧、时长、帧率与画幅，无裁剪或变速。三个审阅图对应 5.2 / 5.8 / 7.0 秒。热力图来自留出示范图像，不是一次新的自主执行回合。

LIBERO 1,943/2,000 = 97.15% 与 RoboSPA 历史结果来自归档聚合；不能以交接的中期 22k 权重替代其实际评测权重。架构图、缓存动画与时间网格是机制示意，不是实测注意力或延迟。毫秒延迟与未完成的真机闭环成功率保持为空。研究边界见 `RESEARCH_REVIEW.md`。

## 校验与发布

发布前通过本地 HTTP 检查全部六页、浏览器错误、视频解码及阶段跳转、首页 Z1 / Z3 / Z4 与子页图表精度；相对资源路径按大小写核验，并同步检查 `report-data.js` 与 `results.json` 一致。页面同样兼容直接 `file://` 打开。

`.github/workflows/pages.yml` 将 `site/` 发布到 GitHub Pages。推送到 `main` 后自动部署，部署成功后核验中英文线上页面。分享顶部的 `github.io` 链接即可。

原始证据、缓存、临时脚本和压缩交接包不纳入公开仓库；公开文件须通过脱敏与大小检查。Pages 产物仅包含 `site/`，不包含权重或训练数据。作者、机构、最终引用与材料许可仍待补齐。
