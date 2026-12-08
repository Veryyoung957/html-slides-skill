# slide-deck-html · 单文件 HTML 幻灯片

用一个 `deck.html` 做 16:9 演示文稿：**内嵌 CSS / JS / GSAP，零外部请求，1280×720 固定舞台**，浏览器全屏即可投影，`P` 打印成一页一张的 PDF，diff 得出来、能进版本库。

默认版式是**学术形态**：页面结构逐页对齐 SUSTech Beamer 论文分享主题（标题页 → 目录 → 每节「Part 分隔页 + 内容帧」→ 参考文献 → Q&A → 附录），Beamer 的一帧 = 这里的一页。另保留一套通用编辑风版式，做路演 / 技术分享够用。

**在线示例**（19 页，虚构论文，纯看版式）：<https://veryyoung957.github.io/html-slides-skill/>

---

## 为什么是单文件

| 常见做法 | 问题 | 这里的做法 |
|---|---|---|
| 引 CDN 上的 reveal.js / 字体 / GSAP | 投影现场断网、被墙、版本漂移，当场挂 | 全部内联；GSAP 91KB 就在文件里，拔网线照放 |
| 响应式流式布局 | 投影仪分辨率一变，排版错位 | 固定 1280×720 舞台，整体 `transform: scale()` 适配窗口 |
| 每页手工调样式 | 十页一个样，返工 | 页型 class + 设计 token，一页只填内容 |
| 靠肉眼说"做好了" | 溢出、字号过小、丢图看不见 | 两个脚本机检：截图看版面，静态检查页序/帧号/页脚/密度 |

## 快速开始

```bash
# 直接用模板（不需要安装任何东西）
cp templates/deck.html deck.html
# 打开看效果：浏览器全屏，← → 翻页

# 自检（需要 Node ≥ 18 与本机 Chrome/Chromium）
node scripts/shoot.mjs deck.html            # 逐页截图 + 版面机检
node scripts/check-structure.mjs deck.html  # 页序 / 帧号 / 页脚 / 密度
```

作为 agent skill 安装（可选）：

```bash
# DeepSeek Harness
cp -r . ~/.dsh/skills/slide-deck-html
# Claude Code / 其他读取 SKILL.md 的宿主
cp -r . ~/.claude/skills/slide-deck-html
```

安装后说「做一个论文分享的 slides」就会触发；也可以 `/slide-deck-html`。

**依赖**：模板本身零依赖（字体用系统 CJK 字体栈）。只有两个自检脚本需要 Node 和 Chrome，脚本只用 Node 内置模块，不装 npm 包。

## 键盘

| 键 | 作用 |
|---|---|
| `←` `→` / `Space` | 上一页 / 下一页 |
| `Home` / `End` | 首页 / 末页 |
| `1`–`9` | 跳到第 N 页 |
| `F` | 全屏 |
| `P` | 打印（一页一张 PDF，页面尺寸 1280×720） |

URL 参数：`?t=0.35` 冻结在第 0.35 秒（查动效中途），`?render` 直接给终态（截图/审计用）。

## 两种形态，两套皮肤

| 形态 | 何时用 | 怎么开 |
|---|---|---|
| **学术（默认）** | 论文分享 / 组会 / 答辩 / 文献汇编 | 模板默认 `data-theme="sustech-minimal"` + `.s-*` 页型 |
| **通用（编辑风）** | 路演 / 技术分享 / 非学术汇报 | 去掉 `data-theme`，改用 `.cover` / `.cards` / `.papers` / `.section`，页码手写 |

皮肤只改 `<html data-theme="…">` 一处，结构与机检都不变：

| 皮肤 | `data-theme` | 视觉 | 用在哪 |
|---|---|---|---|
| **融合（默认）** | `sustech-minimal` | 暖白纸、hairline、等宽小字、去色块/去阴影；机构蓝 + 强调橙 | 组会、汇报、答辩——投影舒服 |
| 完整复刻 | `sustech` | 白底、蓝标题条、色块 block、三段蓝页脚 | 需要和 Beamer 版视觉一致时 |

## 学术形态的页序

| # | 页型 | class | 页脚 | 帧号 |
|---|---|---|---|---|
| 1 | 标题页 | `.s-title` | 无 | 无 |
| 2 | 目录 | `.s-frame.s-toc` | 有 | 无 |
| 3 | 每节分隔页 | `.s-part` | 无 | 无 |
| 4 | 内容帧 | `.s-frame` | 有 | `N.M` |
| 5 | 图页 | `.s-figure` | 无 | 无 |
| 6 | 参考文献 | `.s-frame` + `.s-refs` | 有 | `N.M` |
| 7 | Q&A | `.s-qa` | 无 | 无 |
| 8 | 附录分隔页 | `.s-appendix` | 无 | 无 |
| 9 | 附录帧 | `.s-frame`（无 `.s-no`） | 有 | 无 |

九节顺序：作者介绍 → 研究背景与动机 → 相关工作 → 方法 → 实验设计 → 实验结果 → 局限性 → 要点总结 → 参考文献。汇编 deck 把「每篇论文」当一节。

**页码由脚本自动写入 `.f-p`，不要手写**；帧号 `N.M` 手写进 `.s-no`，删帧后要重排——`check-structure.mjs` 会逐页核对。

## 动效

GSAP 3.13 + SplitText + DrawSVGPlugin + CustomEase 已内联，**不要加 `<script src>`、不要 `import`**，只写 `data-anim` 属性：

| `data-anim` | 效果 | 用在哪 |
|---|---|---|
| `rise` | 上浮 14px 淡入（默认） | 单块内容、kicker、takeaway |
| `split` | 逐字升起，带行遮罩 | 封面 / 章节页大标题 |
| `stagger` | 子元素依次入场 | 卡片组、列表行 |
| `draw` | SVG 描边 + `.pop` 弹出 + `.draw-label` 淡入 | 时间线、流程、图表 |
| `count` | 数字从 0 滚到目标值 | 指标、对比表 |
| `wipe` | 色块擦除 | 章节页转场 |

预算：单元素 ≤ 460ms，普通页整页 ≤ 900ms，图页 ≤ 1.3s，一页最多 3 组。只动 `transform` / `opacity` / `clip-path`。`prefers-reduced-motion` 与打印会自动静默成静态页（计数器也会落到终值，不会印出一片 0）。

## 自检

```bash
node scripts/shoot.mjs deck.html             # 逐页截图（终帧）+ 版面机检
node scripts/shoot.mjs deck.html --only 3    # 只看第 3 页
node scripts/shoot.mjs deck.html --at 0.35   # 冻结在第 0.35 秒查动效中途

node scripts/check-structure.mjs deck.html           # 页序 / 帧号 / 页脚 / 密度
node scripts/check-structure.mjs deck.html --final   # 交付前：抓未替换的 〈…〉 占位
node scripts/check-structure.mjs deck.html --strict  # 密度建议按硬错误处理
```

- `shoot.mjs`：输出 `shots/slide-01.png …`，机检溢出边界、<12px 字号、空白页、丢图。退出码 0/1/2。
- `check-structure.mjs`：不需要浏览器，查页序、`N.M` 连续性、plain 页型不应有页脚、每帧密度、目录节数一致性。
- **两份报告都绿才算完**；结论别凭想象写。

## 硬规则（选摘）

- 标题写结论：「本文方法」= 不合格，「加一层核对就让忠实度过 90%」= 合格。
- 一帧一页，Beamer 的一帧不许压成 HTML 的半页。
- 正文 ≥ 16px；写不下删内容，**不许缩字号**。
- 图默认独占一页；论文截图不直接贴，重画成内联 SVG。
- 数字必须能指回论文表格或原始数据；拿不准写「待确认」，不许编。
- 不用 emoji 当图标，不用紫蓝渐变 + 玻璃拟态。

## 目录结构

```
SKILL.md                     技能正文：产出契约、页序、字段、动效、反模式
templates/deck.html          唯一模板：舞台 + 引擎 + GSAP + 28 页骨架（全是 〈…〉 占位）
references/sustech-structure.md  学术形态的结构契约：页序、字段映射、迁移步骤、验收清单
references/layouts.md        页型速查 + 通用形态配方 + 页数节奏
references/motion.md         GSAP 时间轴细节与踩坑
scripts/shoot.mjs            逐页截图 + 版面机检
scripts/check-structure.mjs  结构机检（无需浏览器）
docs/index.html              示例 deck（GitHub Pages 首页，虚构论文）
```

## 关于配套技能

正文提到的 `paper-to-beamer`（生成同结构的 Beamer 版）、`slide-visuals`（画图）等是本 skill 的同族技能，**不包含在本仓库**；不装也能独立运行——只是少了「Beamer 与 HTML 两边逐页对照」这条额外便利。

## 许可

本仓库代码与文档采用 [MIT](LICENSE)。

`templates/deck.html` 内联了 GSAP 3.13（含 SplitText、DrawSVGPlugin、CustomEase），版权归 GreenSock，使用需遵守 <https://gsap.com/standard-license>；MIT 许可不覆盖这部分第三方代码。