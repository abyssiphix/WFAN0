# WFAN0 · 双语交互式技术报告

多时间尺度视觉预见、逐动作时间目标与三流动作生成的交互式技术报告。

在线访问：[中文版](https://abyssiphix.github.io/WFAN0/zh/) · [English](https://abyssiphix.github.io/WFAN0/)。可直接分享网页链接，访客无需 GitHub 账号。网站公开可读；未完成实验仍以 planned / running 状态呈现。

## 打开与修改

直接双击 `site/zh/index.html` 查看中文版，`site/index.html` 查看英文版。保存文件后刷新浏览器即可查看修改。六个页面均使用相对路径、普通脚本与本地媒体，不需要安装依赖、构建、联网或启动服务器。顶部语言切换保留当前章节。

可选的 HTTP 检查方式：在本目录运行 `node preview.mjs`，打开 `http://127.0.0.1:4173/zh/index.html`，完成后按 Ctrl+C 停止。修改后需手动刷新；VS Code 的 Live Server 可提供自动刷新。

| 内容 | 英文 | 中文 |
|---|---|---|
| 交互式报告首页 | `site/index.html` | `site/zh/index.html` |
| 方法、梯度与来源 | `site/technical-notes.html` | `site/zh/technical-notes.html` |
| E0–E6 实验协议 | `site/experiments.html` | `site/zh/experiments.html` |

正文最大 800px，视觉舞台最大 1320px。共享设计在 `site/assets/styles.css`、`technical.css`；交互在 `app.js`。所有源文件可直接编辑，不需运行任何页面生成器。

## 只改一个文件补视频和数据

**维护入口：`site/assets/report-data.js`。** 文件顶部包含中文字段说明，页面从 `window.WFAN_REPORT_DATA` 读取并自动生成两种语言的看板。

1. **补真机视频和结果：** 在 `realRobot.tasks[]` 找到 `five_bowls`（五碗叠放）、`desk_cleanup`（桌面清理）或 `fast_food`（快餐店配餐）。视频放入 `site/assets/media/`，分别给 `wfan.videoSrc` 与 `pi05.videoSrc` 填写相对路径，例如 `assets/media/real_five_bowls_wfan.mp4`；中文页使用同一路径。给两模型的 `successRate`、`stageProgress` 填入已核验的 **0–100 百分比数字**，看板即自动绘图；未知值保持 `null`，真实零值填 `0`。可补充 `poster`、实际 `fps`、`audio`、双语 `summary`，以及每模型评测回合数 `episodes`。任务的 `chapters` 使用秒数 `time` 和双语 `label`，左右剪辑应以相同任务起点对齐。默认选择首个有视频的真机任务；当前无实录时显示双栏待机面板，可一键切换到现有仿真视频。某栏加载失败时仅该栏显示提示。
2. **更新实验：** 在 `ablations[].lines[]` 中修改对应研究线。运行中用 `status:"running", metrics:null`；尚未启动用 `planned`。完成并核验后设为 `verified`，填写带真实运行来源 `source` 的 `metrics`。`bar` 的 `values` 使用该变体的 `id` 与真实 `value`；`line` 的 `series` 使用 `variant` 与真实 `{x,y}` 点。具体格式见文件顶部。缺测用 `null`，不要填成 0；真实测得的零值会正常展示。未经核验的数字不会绘图。
3. **补系统指标：** 可记录 `p50_ms`、`p95_ms`、`peak_vram_gb`、`max_action_error`、`planning_hz`、`measured_control_hz`。规划吞吐与实际闭环控制频率分开记录，不能用名义 20Hz 网格代替实测频率。
4. **归档导出：** 网页“导出当前数据”直接下载当前数据对象的 JSON。同步磁盘上的 `site/results.json`，运行 `node tools/sync-report-data.mjs`。这是可选的归档操作，不是网页构建步骤；普通网页不能自行覆盖磁盘文件。

`videos[]` 保留仿真预见视频及已禁用的历史空槽位；三项真机内容统一维护于 `realRobot.tasks[]`。当前 SO-101 真机研究线与 8×RTX 4090 的运行状态由负责人确认；视频尚待导出，实验指标仍为空。80/120 episodes 表示计划对照预算，不表示已经完成的数据量。历史评测的计数、协议与来源哈希保留，不能用中期 22k 权重代替其评测权重。

## 交互模块

- 三任务双模型视频舞台：同屏/单模型切换，独立待机面板，联动播放、暂停、重播、进度、静音、1×/2×/4× 倍速和章节；已知且一致的帧率可逐帧观察。另保留独立仿真预见 Tab。
- 全链路 SVG：S / D / H、时间桥与动作专家可选；训练模式显示未来教师、损失、冻结模块和梯度阻断。
- 时间实验室：384 个结构网格、32 个动作查询及滚动执行动画，分别展示缓存一次、积分十次、执行十步。
- 潜空间预见：现有 +0.8s 视频与 8×8 / 16×16 张量结构；其他时刻没有伪造可视化。
- 结果诊断：三任务 WFAN0 vs π₀.₅ 真机看板（空值显示待核验），随后是 LIBERO、RoboSPA 等级筛选、累计阶段完成数与严格归位判据示意。
- 四类实验矩阵：匹配重训、时间表征、同权重诊断/真机规模、缓存计时；真实核验指标填入后生成条形图或折线图。

滚动渐显、路径脉冲和自动播放遵循减少动态效果设置；用户仍可手动播放交互演示。小屏下宽架构图、时间图和规格表在各自区域横向滚动，不撑开正文。

## 证据约定与检查范围

LIBERO 1,943/2,000 = 97.15% 与 RoboSPA 十项百局结果来自归档聚合，本轮核对计数、算术和哈希，未重新训练或独立重跑基准。当前仿真预见视频由负责人确认为 WFAN0 自主执行，源文件未裁剪或重新编码；播放器提供显式倍速选择。原始速度、检查点、episode 与 overlay 元数据待补。章节是人工复查点，并非精确首次完成时间。

时间图、缓存动画及归位几何均为机制/判据示意，不是实测注意力、真实推理时长或模型预测图。没有生成任何未完成实验的成功率或延迟。研究论证与 E0–E6 优先级见 `RESEARCH_REVIEW.md`。

本轮使用本机 HTTP 预览检查了双语页面、桌面/窄屏布局和主要交互，另检查本地资源、普通脚本、归档一致性与图表数值校验。自动化浏览器的 URL 安全策略禁止访问 `file://`，因此没有宣称已自动验证该协议下的零控制台错误；实现不依赖跨域读取、模块脚本或外部资源。

## 自动发布

`.github/workflows/pages.yml` 将 `site/` 发布到 GitHub Pages。提交到 `main` 后自动部署，也可在 Actions 中手动运行。请在仓库 Settings → Pages 将 Source 设为 GitHub Actions；在 Actions 中确认部署成功后刷新网页。仓库文件页与展示网页是两个不同入口，给读者分享上方的 `github.io` 链接即可。

本地修改仍需上传到仓库后才会同步到网站。网页不会暴露本地目录；部署产物仅包含 `site/`，不包含权重、训练数据或交接包。作者、机构、最终引用和材料许可仍待补齐。
