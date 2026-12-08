---
name: slide-deck-html
description: 用单文件 HTML 做 16:9 幻灯片，默认版式对齐 SUSTech Beamer 论文分享主题（标题页 / 目录 / Part 分隔页 / 带 §.N 编号的内容帧 / 全幅图页 / 主表 / 参考文献 / Q&A / 附录），可与同结构的 Beamer 版逐页对应（视觉为暖白纸极简的融合皮肤，南科大蓝橙点睛，可切回完整复刻）；另保留一套通用编辑风版式。当用户说要做 PPT / slides / 幻灯片 / 汇报 / 组会 / 答辩 / 宣讲，或要把多篇论文、多条进展汇编成一套演示文稿时使用。内置固定舞台、中文排版规则、截图与结构双自检，产出可投影、可打印 PDF、可 diff 的 deck.html；论文输入优先取 LaTeX/TeX 源码，拿不到源才退回 PDF。
whenToUse: 用户要"做个 PPT/幻灯片/组会汇报/文献汇编/答辩 slides/技术分享 deck"，或要把已有材料排成 16:9 演示文稿；尤其是要把已有的 SUSTech Beamer 内容改成 HTML 时。
---

# 单文件 HTML 幻灯片

产出一个 `deck.html`：内嵌 CSS/JS、零外部请求、1280×720 固定舞台，浏览器全屏即可投影，`P` 打印成一页一张的 PDF。

默认是**学术形态**：页面结构逐页对齐 SUSTech Beamer 论文分享主题
（`beamerthemesustech.sty` 那一套的 HTML 变体；不用 Beamer 也能直接用）。
Beamer 的一帧 = 这里的一页。完整契约见 `references/sustech-structure.md`。

## 产出契约（不可协商）

- **单文件**：不引 CDN、不引网络字体、不引外部图片。字体用系统 CJK 字体栈。
- **固定舞台**：内容永远按 1280×720 排版，整体 `transform: scale()` 适配窗口。绝不改成响应式流式布局——投影时会错位。
- **结构（学术形态）**：页序 = 标题页 → 目录 → 每节「Part 分隔页 + 内容帧」→ 参考文献 → Q&A → 附录；
  内容帧 anatomy = `.s-head`（帧标题栏）→ `.s-main` →（可选）`.s-callout` → `.s-foot`（三段页脚）。
  Beamer 自动生成的 Part 分隔页，这里必须手写；`[plain]` 帧没有页脚，这里也不加。
- **键盘可用**：`← →`/`Space` 翻页、`F` 全屏、`P` 打印、`Home/End` 首尾、数字键跳页——模板已实现，不要重写。

## 两种形态

| 形态 | 何时用 | 怎么开 |
|---|---|---|
| **学术（默认）** | 论文分享 / 组会 / 答辩 / 文献汇编 | 模板默认 `data-theme="sustech-minimal"` + `.s-*` 页型 |
| **通用（编辑风）** | 路演 / 技术分享 / 非学术汇报 | 去掉 `data-theme`，改用 `.cover` / `.cards` / `.papers` / `.section`，页码手写 |

两种形态的页脚不同：学术 `.s-foot`（随皮肤：hairline 或三段蓝；页码自动），通用 `.foot`（等宽小字 + 手写页码）。别混用。

### 皮肤：融合版默认，完整复刻可选

结构（页序、`§.N`、页脚信息位、图页/表页规则）与皮肤无关，换肤只改 `<html data-theme="…">` 一处：

| 皮肤 | `data-theme` | 视觉 | 用在哪 |
|---|---|---|---|
| **融合（默认）** | `sustech-minimal` | 暖白纸、hairline、等宽小字、去色块/去阴影；保留机构蓝（帧号/栏目名/来源行/领域标签）与强调橙（关键词/大数字/规则线） | 组会、汇报、答辩——投影舒服，像自己排的稿 |
| 完整复刻 | `sustech` | 白底、蓝标题条、色块 block、三段蓝页脚，贴近 Beamer 主题 | 需要和 Beamer 版视觉一致时 |

融合皮肤是「一页论文」的排版语言：标题 40px ink、栏目名 12px 等宽蓝、正文 17px、
结论用左侧 3px 橙线、主表用 hairline 不用填充色块。**不要为了像 Beamer 把蓝条和色块搬回来**——
要视觉复刻就切 `data-theme="sustech"`，不要改 CSS 把两套皮肤搅在一起。

## 输入：论文 LaTeX 优先

做论文分享时，**先拿论文的 TeX 源码**，不要一上来抠 PDF：LaTeX 里的章节、表格、公式、图注都是
干净的，比 MinerU/PDF 提取准，也省一次转码。判断顺序：

1. **arXiv URL / 裸 ID**（`^\d{4}\.\d{4,5}(v\d+)?$` 或含 `arxiv.org/(abs|pdf|e-print)/`）：
   一条命令把 e-print 源拉下来解包：

   ```bash
   mkdir -p paper_src && curl -L "https://arxiv.org/e-print/<id>" -o paper.tar.gz \
     && tar xzf paper.tar.gz -C paper_src
   ```

   解开后看 `paper_src/` 里有没有主 `.tex`：有就直接读；
   只有 PDF、没有源码，按第 4 条处理。

2. **`.tar.gz` / `.tgz`**：解包到 `paper_src/`，读里面的主 `.tex`。
3. **`.tex`**：直接读。
4. **PDF**：先看同目录有没有 `paper_src/`、`*.tar.gz`、`*.tex`——有就先读 TeX；
   确认没有才走 `pdf-to-markdown`（MinerU）。
5. 目录里已有 `paper_src/` 时直接复用，不要重复下载。

从 TeX 里取：`\title` / `\author` / `\institute`、abstract、`\section` 结构、
`table`/`tabular` 里的真实数字、`figure` + `\caption` 的图注、`\includegraphics` 指向的矢量图。

图怎么进 HTML（单文件约束）：

```bash
# 矢量图：PDF/EPS -> SVG（优先；复杂图先看体积，>300KB 考虑手写 SVG 重画）
pdftocairo -svg paper_src/images/fig1.pdf /tmp/fig1.svg
# 位图：-> PNG 后 base64 内嵌
pdftoppm -png -r 200 paper_src/images/fig1.pdf /tmp/fig1
```

读不到 TeX 才用 PDF/MinerU，并在交付时说明内容来源（TeX 源 / PDF）。

## 开工顺序

1. **先取内容源（LaTeX 优先）**：按上一节判断输入；能拿到 `.tex` 就不从 PDF 抠。
2. **复制模板**：把 `templates/deck.html` 整份复制成工作目录里的 `deck.html`。模板是一份 28 页的
   **完整论文分享骨架**：标题页 + 目录 + 9 个 Part 分隔页 + 11 个编号内容帧 + 1 张图页 + Q&A +
   附录页（A/C/H，其中 C/H 必做），全部是 `〈…〉` 占位，删改比从空白写快得多。
3. **先大纲，后内容**：按页序列清单——每一行 = 一帧（含「Part N 标题」和「图 N」），
   交用户确认。大纲阶段不要开始写 HTML。用不上的节整节删（分隔页 + 该节帧），然后重排 Part 编号。
4. **逐页填 + 定动效**：一次只写 2~3 页；每页同时定 1~2 组 `data-anim`（见「动效」一节），
   填完就截图看。全写完再看的返工成本最高。
5. **自检**：`shoot.mjs`（版面）+ `check-structure.mjs`（页序/帧号/页脚/密度），两条都要绿。
6. **交付**：说明页数、文件大小、怎么投、怎么导 PDF、内容来自 TeX 源还是 PDF；若同时有 Beamer 版，说明两边页序一致。

## 学术形态：页序与字段

页序总表（对应 `main_template.tex`，细节见 `references/sustech-structure.md`）：

| # | 页型 | class | Beamer | 页脚 | 帧号 |
|---|---|---|---|---|---|
| 1 | 标题页 | `.s-title` | `\titlepage` (plain) | 无 | 无 |
| 2 | 目录 | `.s-frame.s-toc` | `\twopane` 目录帧 | 有 | 无 |
| 3 | 每节分隔页 | `.s-part` | `\AtBeginSection` (plain) | 无 | 无 |
| 4 | 内容帧 | `.s-frame` | `{N.M …}` | 有 | `N.M` |
| 5 | 图页 | `.s-figure` | `[plain,c]` + `\figcap` | 无 | 无 |
| 6 | 参考文献 | `.s-frame` + `.s-refs` | `thebibliography` | 有 | `N.M` |
| 7 | Q&A | `.s-qa` | `[plain,c]` | 无 | 无 |
| 8 | 附录分隔页 | `.s-appendix` | `\appendix` 后 plain 帧 | 无 | 无 |
| 9 | 附录帧 | `.s-frame`（无 `.s-no`） | `{附录 A/B/C/H —— …}`；**C/H 必做** | **有** | 无 |

九节顺序：作者介绍 → 研究背景与动机 → 相关工作 → 方法 → 实验设计 → 实验结果 → 局限性 →
要点总结 → 参考文献。汇编 deck 把「每篇论文」当一节。

### 内容模板（与 Beamer 版对齐）

页序只解决「放哪」，每节**写什么**必须按 `references/sustech-structure.md` §12：

| 节 | 必写 | 判据 |
|---|---|---|
| 作者介绍 | 一作/通讯的中文名、职位、实验室、代表作、本文角色 + callout 研究脉络 | 只抄论文 PDF 的单位 = 不合格；必须联网核对 |
| 研究背景与动机 | 问题 + 方法名 + 关键特性 + 3 个关键数字（`.s-metrics`） | 用形容词代替数字 = 不合格 |
| 相关工作 | 所属领域 2~3 + 与基线/最相关工作关系 + callout 关键差异 | 罗列文献不说明差异 = 不合格 |
| 方法 | 总览（组件 2~3 + 数据流）+ 核心设计 3~4 要素 + callout 要点 | 方法和实验混一帧 = 不合格 |
| 实验设计 | 任务/数据 + 评测协议 + 基线（同数据同预算） | 缺基线口径 = 不合格 |
| 实验结果 | 主表（≤5 列 × 6 行，最优值 `.best`）+ 分析 3~4 条 + callout 结论 | 结论没有数字 = 不合格 |
| 局限性 | 3~4 条 + callout 作者展望 | 写成「未来工作」套话 = 不合格 |
| 要点总结 | 3 条 takeaway（编号）+ callout 一句话带走 | 复述目录 = 不合格 |
| 参考文献 | 本文在第一条并标「（本文）」+ 3~5 个关键 baseline | 堆 10 条无关文献 = 不合格 |

目录右栏三块也必须按内容写：核心观察 3~5 条（尽量带数字）、附录亮点 3~5 条（指向 A/C/H）、
一句话概括（一句，不是摘要）。**附录 C（Oral 信号）与附录 H（历史视角）是必做帧**，
附录 A/B 可选；模板里这两页已经备好（第 27/28 页），按 `references/sustech-structure.md` §12 的附录模板填。

标题页字段 = 主题宏，一个不能少（`\setsource` / `\setdomains` / `\setpresenter` / `\setvenue`）：

| 位置 | class | 宏 | 要求 |
|---|---|---|---|
| 中文主标题 | `.s-title-main` | `\title` | 一句结论，≤2 行 |
| 英文副标题 | `.s-subtitle` | `\subtitle` | 论文原题 |
| 全部作者 | `.s-authors` | `\author` | 原署名顺序 |
| 团队单位 | `.s-inst` | `\institute` | `·` 分隔 |
| 论文来源 | `.s-source` | `\setsource{venue}{year}` | `<em>会议/期刊</em> · 年份`，斜体橙 |
| 领域标签 | `.s-domains span` | `\setdomains` | 3~4 个，**必须中文** |
| 汇报人·地点·时间 | `.s-title-meta` | `\titlemetaline` | 默认 `汇报人：〈姓名〉 · 〈单位 / 会议室〉 · YYYY-MM-DD`；换人/换场地时改这两处（标题页与 Q&A 同名行） |

帧内分区：

| 区块 | class | 规则 |
|---|---|---|
| 帧标题栏 | `.s-head` + `.s-no` + `.s-ftitle` | 帧号 `N.M`；标题写结论 |
| 内容块 | `.s-block`（可加 `.example`） | 默认竖向堆叠；并列/图文并置用 `.s-grid` / `.s-split`；一帧建议 2~4 块 |
| 列表 | `.s-list` / `.s-list.num` | 橙点/橙数字；`<b>` 橙关键词，`.hl` 金色高亮 |
| 提示框 | `.s-callout` | 建议 1 个，最多 2 个；放在内容之后 |
| 指标 | `.s-metrics` + 2~4 个 `.s-metric` | 大号橙数字，默认 3 个 |
| 主表 | `.s-table` | 蓝表头、隔行浅灰、`.best` 橙；建议 ≤5 列 × 6 行，超出只提醒 |
| 自由布局 | `.s-grid.c2/.c3` / `.s-split` / `.s-row` / `.s-figbox` | 见 `sustech-structure.md` §3.5；一帧仍只讲一个论点 |
| 页脚 | `.s-foot` | `.f-a` 作者 / `.f-t` 短标题 / `.f-tail` 日期 · `.f-p` 页码 |

- **帧号** `N.M` 手写进 `.s-no`（第 N 节第 M 帧），删帧/并帧后要重排；`check-structure.mjs` 会逐页核对。
- **页码**由模板脚本自动写进 `.f-p`（绝对页序 / 总页数），**不要手写**，增删页不用改。
- 附录帧不编号，但保留页脚（Beamer 里它仍是普通帧）。

## 动效（GSAP 已内联，不要引 CDN）

模板内置 GSAP 3.13 + SplitText + DrawSVGPlugin + CustomEase，全部内联进同一个文件（GSAP 约 91KB，整份模板约 157KB），
运行时依然零网络请求。**不要**加 `<script src>`、不要 `import`，只写 `data-anim` 属性：

| `data-anim` | 效果 | 用在哪 |
|---|---|---|
| `rise` | 上浮 14px 淡入（默认，`.anim` 同义） | 单块内容、kicker、takeaway |
| `split` | 逐字升起，带行遮罩（SplitText） | 封面 / 章节页大标题 |
| `stagger` | 子元素依次入场 | 卡片组、列表行 |
| `draw` | SVG 描边 + `.pop` 弹出 + `.draw-label` 淡入 | 时间线、流程、图表 |
| `count` | 数字从 0 滚到目标值 | 指标、对比表 |
| `wipe` | 色块擦除 | 章节页转场 |

- `data-at="0.2"` 指定绝对起点（秒）；不写则按 DOM 顺序 ×0.06 自动排。
- `data-each="0.07"`、`data-from="start|center|end"` 控制 stagger 节奏与方向。
- 计数写法：`<span data-count="63.8" data-decimals="1">0</span>`。
- 时间预算：**单元素 ≤ 460ms；普通页整页 ≤ 900ms，图页（draw+pop+label 链）≤ 1.3s**；一页最多 3 组。
- 只动 `transform` / `opacity` / `clip-path`；不要动宽高、`top/left`、阴影。
- **禁止**：无限循环、视差、粒子、打字机效果（`split` 是升起，不是逐字打出来）。
- `prefers-reduced-motion` 下模板自动静默成静态页，不要覆盖。
- 陷阱：模板一律用 `fromTo` 而不是 `from`。容器初始是 `opacity:0`（防首帧闪烁），
  `from()` 会把"当前值 0"记成终点，元素永远不出现。

动效是默认动作，不是可选项：标题页用 `split`、章节页用 `wipe` / `split`、内容组用 `stagger`、
图页用 `draw`、数字用 `count`，`rise` 兜底单元素。要做图表和示意图，先读 `references/layouts.md`
的布局一节，图一律内联 SVG 重画；时间线、逐字、描边、计数这些细节和踩坑清单在
`references/motion.md`。打印与 `prefers-reduced-motion`
会自动静默成静态页，所以不要为了导 PDF 删掉动效。

## 硬规则

| 规则 | 判据 |
|---|---|
| 标题写结论 | 只读标题就能复述观点；写"方法"= 不合格 |
| 一帧一页 | Beamer 一帧 = HTML 一页；两帧挤一页 = 返工 |
| 结构顺序 | 标题页 → 目录 → 每节「分隔页 + 帧」→ 参考文献 → Q&A → 附录；不许省分隔页 |
| 图默认独占页 | 默认独占（Beamer `[plain,c]`）；需要图文对照时用 `.s-split` 并置，图注仍写 `图 N:` |
| callout 默认一个 | 对照 / 正反结论可以放 2 个；再多就拆帧 |
| 双栏要克制 | 默认竖向堆叠；并列对比、图文并置可用 `.s-grid` / `.s-split`，但一帧仍只表达一个论点 |
| 页码自动 | 不手写；增删页后跑 `check-structure.mjs` |
| 正文 ≥ 16px | 720p 投影下更小后排看不清；写不下就删内容，**不许缩字号** |
| 每行建议 ≤ 26 汉字 | 超了优先拆页；确需长句可以放，但别整页都是长行 |
| 每帧建议 ≤ 4 组内容 | block ≤4、表 ≤6 行、指标 2~4、callout ≤2；超了只提醒，`--strict` 才报错 |
| 数字必须真实 | 每个数字标注来源；拿不准写"待确认"，不许编 |
| 不用 emoji 当图标 | 用编号或自绘 SVG |
| 内容模板对齐 | 每节按 `sustech-structure.md` §12 的必写项；附录 C（Oral 信号）与 H（历史视角）不许缺 |
| 动效是默认动作 | 每页至少一组入场：标题页 `split`、章节页 `wipe`/`split`、内容组 `stagger`、图页 `draw`、数字 `count`；打印时自动静默 |

## 自检（必做）

```bash
node scripts/shoot.mjs deck.html            # 逐页截图（终帧）+ 版面机检
node scripts/shoot.mjs deck.html --only 3   # 只看第 3 页
node scripts/shoot.mjs deck.html --at 0.35  # 冻结在第 0.35 秒，检查动效中途

node scripts/check-structure.mjs deck.html          # 页序 / 帧号 / 页脚 / 密度
node scripts/check-structure.mjs deck.html --final  # 交付前：抓未替换的 〈…〉 占位
```

- `shoot.mjs` 输出 `shots/slide-01.png …`，机检溢出边界、<12px 字号、空白页、丢图。
- `check-structure.mjs` 不需要浏览器，查 Beamer 结构等价项：页序、`N.M` 连续性、plain 页型不应有页脚、
  每帧密度、目录与实际节数是否一致。**两份报告都绿才算完**。
- 密度是**建议值**（block ≤4、callout ≤2、指标 2~4、表 ≤6 行），默认只提醒、不拦截；
  要按硬约束校验加 `--strict`。
- **看完截图再回复用户**，不要凭想象说"做好了"。

人眼检查四件事：
1. 三秒测试：每帧能不能一眼读出结论？
2. 投影对比度：灰字在浅底上够不够黑？
3. 打印：`P` 预览 28 页是否一页一张、没有被切开的页（Chrome 打印页面尺寸应为 1280×720）。
4. 动效：`--at` 抓两帧（0.2s / 0.6s），确认没有元素始终不出现、没有错位。

## 反模式

- 把摘要整段贴进 slide —— 观众不读，你也讲不完。
- 把 Beamer 的 9 节压成 5 页：省掉 Part 分隔页、图页和文字页合并 —— 结构一乱，讲的时候找不到节奏。
- 给分隔页 / 图页 / Q&A 加页脚和页码 —— 它们在 Beamer 里是 plain 帧，本来就没有页脚。
- 手写页码，删页后忘了改 —— 页码是脚本写的，别碰。
- 每页都是"标题 + 三条 bullet"，十页一个样。
- 紫蓝渐变 + 玻璃拟态 + emoji 图标 —— 这是 AI 味的最大来源。
- 用 `<img>` 贴论文截图当图 —— 用内联 SVG 重画关键结构（画法见 `references/layouts.md`）。
- 在默认的融合皮肤上手改 CSS 加回蓝标题条 / 玻璃卡片 —— 那是在两套皮肤之间搅浑水；要复刻就切 `data-theme="sustech"`。
- 只搬结构不搬内容：作者介绍只写单位、总结不给数字、附录 C/H 被删 —— 结构对齐了，内容模板没有。
- 字号不统一：正文 15/16/17 混用。整套 deck 只允许阶梯里的档位。
- 页数膨胀：通用形态组会 15 分钟 = 10~14 页；学术形态 22~30 页（含分隔页与图页）属正常节奏。

## 交付话术

给出：文件路径、页数、`← →` 翻页与 `P` 导 PDF、以及一句话说明这套 deck 的叙事线（让用户知道该怎么讲）。
若用户同时有 Beamer 版，补一句两边页序/帧号是否一致（`check-structure.mjs` 的输出可以直接贴）。

## 相关文件

| 文件 | 用途 |
|---|---|
| `templates/deck.html` | 唯一模板：舞台 + 引擎 + GSAP + 28 页 SUSTech 骨架（含必做附录 C/H） |
| `references/sustech-structure.md` | 学术形态的结构契约：页序、字段映射、迁移步骤、验收清单 |
| `references/layouts.md` | 页型速查 + 通用形态配方 + 页数节奏 |
| `references/motion.md` | GSAP 时间轴细节与踩坑 |
| `scripts/shoot.mjs` | 逐页截图 + 版面机检 |
| `scripts/check-structure.mjs` | 结构机检（无需浏览器） |
