# academic-apple-slides

面向科研场景（**组会文献分享 / 科研进度汇报**）的 Apple Keynote 风格零依赖单文件 HTML 演示文稿 Agent Skill。

适用于 **Antigravity、Codex、Claude Code、Cursor** 等支持 Agent Skills 规范的编程代理，支持 macOS / Windows / Linux 全平台离线使用。

---

## 核心特性

- **零依赖单文件离线演示**：单个 `.html` 文件（通常 `< 1 MB`），断网双击 `file://` 直接打开，内置 KaTeX 预渲染公式与 20 个离线 WOFF2 字体。
- **统一 Apple 浅灰画廊美学**：全篇统一 `#F5F5F7` 瓷灰画布 + `#FFFFFF` 纯白浮卡（杜绝逐页黑白闪切），舞台级字号阶梯与反“空洞假留白”规范。
- **超越静态 PPT 的克制动效**：KaTeX 公式逐项高亮 + 聚焦放大（Spotlight Scale）、SVG 架构图步进绘制、`rAF` 逐帧同步极点与轨迹动画、附录弹窗（Appendix Modal）。
- **1920×1080 锁定舞台 + 双屏提词**：兼容 4:3 老旧投影仪居中留黑边不崩版；支持 `N` 键单屏讲稿、`M` 键全览，以及原生 `BroadcastChannel` 本地双屏提词同步（`?presenter=1`）。
- **自动化质检 + 三项工艺终检 + 矢量 PDF 导出**：自动检测溢出、碰撞、4:3 缩放、公式字体与空洞留白，并可一键导出文字可选的矢量 PDF。

---

## 快速安装（只需 2 步）

### 前置条件

- 已安装 **Node.js**（建议 v18+）
- 本机已安装 **Google Chrome** 或 **Microsoft Edge**（脚本自动复用本机浏览器，无需下载数百 MB 内核）

### 第 1 步：克隆到对应代理的全局 Skills 目录

根据你使用的工具，选择对应的一条命令：

```bash
# Antigravity
git clone https://github.com/yehanghui89-create/academic-apple-slides.git ~/.gemini/config/skills/academic-apple-slides

# Codex
git clone https://github.com/yehanghui89-create/academic-apple-slides.git ~/.agents/skills/academic-apple-slides

# Claude Code
git clone https://github.com/yehanghui89-create/academic-apple-slides.git ~/.claude/skills/academic-apple-slides
```

> **同时用多个工具？** 只需克隆到其中一个目录，再给其他目录建软链接即可（如 `ln -s ~/.gemini/config/skills/academic-apple-slides ~/.agents/skills/academic-apple-slides`）。
> **Windows 用户**可将路径中的 `~` 替换为 `%USERPROFILE%`（如 `C:\Users\<用户名>\.agents\skills\academic-apple-slides`）。

### 第 2 步：安装轻量级工具依赖（一次性，约 3 秒）

进入该 Skill 的 `scripts/` 目录安装 `katex` 和 `playwright-core`：

```bash
cd <skill安装目录>/scripts
npm install
```

完成后重启或新开一次代理对话，即可在任意项目里直接调用！

---

## 使用示例

在任意新对话中附带一篇论文 PDF 或一段实验进度笔记，直接发送类似指令：

- **组会文献分享**：
  > 请使用 `academic-apple-slides` 把这篇论文做成一份约 12 页的 Apple 风格组会文献分享 HTML（中文结论式标题 + 英文专业术语），重点拆解方法原理与核心实验，完成离线公式烘焙、三项工艺终检并导出矢量 PDF。

- **科研进度汇报**：
  > 请使用 `academic-apple-slides` 把我这周的实验结果与对比图整理成一份组会科研进度汇报 HTML，包含上周进展记分卡、核心改进、负结果复盘和下周计划。

---

## 演示快捷键与双屏提词

- `→` / `Space` / `←`：推进 / 回退（含页内分步动画与公式聚焦）
- `N`：呼出/关闭单屏演讲者讲稿
- `M`：打开/关闭幻灯片全览网格
- **本地双屏提词模式**（在 HTML 所在目录运行）：
  ```bash
  python3 -m http.server 8080 --bind 127.0.0.1
  ```
  - 投影仪主屏打开：`http://127.0.0.1:8080/<文件名>.html`
  - 笔记本副屏打开：`http://127.0.0.1:8080/<文件名>.html?presenter=1`

---

## 目录结构

```text
academic-apple-slides/
├── README.md                      # 本说明文档
├── SKILL.md                       # Skill 主入口：硬门禁 + 5阶段流程 + 三项工艺终检
├── references/
│   ├── DESIGN.md                  # Apple 浅灰画廊令牌、舞台字号阶梯、反空洞留白规范
│   ├── ACADEMIC_PATTERNS.md       # 论断-证据法则、文献分享/进度汇报双蓝图、仿真重绘指南
│   ├── MOTION_RECIPES.md          # KaTeX 聚焦放大、SVG 步进、rAF 同步轨迹与双屏同步
│   └── viewport-base.css          # 1920×1080 锁定画布与矢量 PDF 打印基线
└── scripts/
    ├── package.json               # 轻量依赖声明（katex + playwright-core）
    ├── prebake_katex.mjs          # 离线公式预渲染 + 20个 WOFF2 字体内联
    ├── qa_audit.mjs               # 127.0.0.1 沙箱质检（溢出/碰撞/4:3/公式/动效/留白）
    └── export_vector_pdf.mjs      # 高保真可选文字矢量 PDF 导出
```

## 常见问题

- **Windows 提示找不到浏览器？** 设置环境变量指向本地 Chrome 或 Edge 即可：
  ```powershell
  $env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
  ```
- **如何同步作者后续更新？** 进入 Skill 安装目录执行 `git pull` 即可。
