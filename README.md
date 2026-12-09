# WFAN0

English research project webpage for **WFAN0: Short-Horizon Visual Prediction for Tri-Stream Robot Control**.

The website is plain HTML, CSS, and JavaScript, with no build step, external font service, analytics, or runtime framework. Public hosting is currently disabled; use `site/` for local preview.

## 本地编辑与快速预览

最直接的查看方式：打开 `site/index.html`，视频和交互均可离线使用。

自动刷新预览（有 Node.js 时）：

```sh
node preview.mjs
```

打开终端显示的 `http://127.0.0.1:4173`。保存 `site/` 下文件后页面自动刷新；`Ctrl+C` 关闭预览。端口占用时可通过 `PORT` 环境变量指定其他端口。

也可以在 VS Code 使用 Live Server 打开 `site/index.html`。我们共同修改同一目录，不需要 Overleaf 或 Git 同步付费功能。

| 修改内容 | 文件 |
|---|---|
| 首页英文文案、视频位置、图表数值 | `site/index.html` |
| 技术细节与限制 | `site/technical-notes.html` |
| 字体、颜色、布局、手机适配 | `site/assets/styles.css` |
| 架构切换、结果切换、原创概念动画 | `site/assets/app.js` |
| 公开结果摘要 | `site/results.json` |
| 自主执行视频、封面 | `site/assets/media/` |

## 当前公开访问已停用

GitHub Pages 已取消发布。自动发布文件改为 `.github/workflows/pages.yml.disabled`，GitHub Actions 不会将其作为工作流执行；正常编辑和推送不会重新公开网站。继续使用上面的本地预览方式。

只有负责人再次明确要求公开时，才恢复发布配置并选择合适的访问权限。网页使用相对资源路径，仍兼容项目路径 `/WFAN0/`。

改名时同步修改本地 remote、README 中的地址，以及两个 HTML 页脚中的 GitHub 链接。GitHub Pages 项目网址通常随仓库名改变。

## 内容与视频说明

- 页面正文为英文，源码中 `TODO[中文-...]` 标记待补材料。
- LIBERO/RoboSPA 数值来自交接材料中的历史聚合结果，已核对算术；网页制作未重跑模型或实验。
- 用户确认提供的视频为 **WFAN0 自主执行**。画面展示 RoboSPA L5 五碗堆叠及 +0.8 秒预测特征变化。保留原画幅、帧率和画面，只调整 MP4 的网页加载顺序；没有重新编码、裁剪或变速。
- 概念动画是原创网页示意，已明确标注，不能当作模型输出。
- 视频中的 target/arm mask 是模拟器展示层；不将其描述为模型推理额外输入。
- 此仓库只包含展示页、展示素材与公开结果摘要；没有上传原始交接包、模型权重、服务器路径或训练数据。

## 待补充

- [ ] 作者、机构、最终发布日期、最终论文链接与引用信息。
- [ ] 视频的 checkpoint、episode/seed、原视频播放倍速、可复现 overlay 配置。
- [ ] 更多成功与失败样例，分别注明模拟器/实机，不以单个视频代替成功率。
- [ ] LIBERO 完整 checkpoint/config 绑定与 benchmark 专用评估权重。
- [ ] 匹配训练消融、真实推理延迟和机器人实际时间标定。
- [ ] 模型、代码、视频等公开材料的具体许可证与下载地址。

修改实验结果时，请同时更新首页表格、技术说明和 `site/results.json`。保留每个任务的独立权重、演示数量、训练步数和执行设置，避免将不匹配的协议画成公平对比。
