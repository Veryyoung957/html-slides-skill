# SUSTech 结构规范（学术 deck 默认形态）

> 对齐对象：SUSTech Beamer 论文分享主题里的
> `beamerthemesustech.sty`、`beamerthemesustech-elements.sty`、`beamercolorthemesustech.sty`，
> 以及 `main_template.tex` 的页面骨架与 `§.N` 帧号约定。
>
> 一句话契约：**Beamer 的一帧 = 这里的一页**。Beamer 由 `\AtBeginSection` 自动生成的
> Part 分隔页，HTML 必须手写；Beamer 的 `[plain]` 帧没有页脚，HTML 也不加 `.s-foot`。
>
> **结构与皮肤分离**：下文所有页型、编号、页脚有无的规则都与皮肤无关。视觉有两套皮肤——
> 默认 `data-theme="sustech-minimal"`（融合：暖白纸 + hairline + 南科大蓝橙点缀），
> `data-theme="sustech"`（完整复刻 Beamer 主题），见第 11 节。

## 1. 页序总表

一篇论文分享（单篇）的完整页序，逐页对应 `main_template.tex`：

| # | 页型 | HTML | 对应 Beamer | 页脚 | 帧号 |
|---|---|---|---|---|---|
| 1 | 标题页 | `.slide.s-title` | `\titlepage`（plain） | 无 | 无 |
| 2 | 目录 | `.slide.s-frame.s-toc` | `\twopane` 目录帧 | 有 | 无（标题就是「目录」） |
| 3 | 每节分隔页 | `.slide.s-part` | `\AtBeginSection` 自动生成（plain） | 无 | 无 |
| 4 | 内容帧 | `.slide.s-frame` | `\begin{frame}{N.M …}` | 有 | `N.M` |
| 5 | 图页 | `.slide.s-figure` | `\begin{frame}[plain,c]` + `\figcap` | 无 | 无 |
| 6 | 参考文献 | `.slide.s-frame` + `.s-refs` | `thebibliography` | 有 | `N.M` |
| 7 | Q&A | `.slide.s-qa` | `\begin{frame}[plain,c]` | 无 | 无 |
| 8 | 附录分隔页 | `.slide.s-appendix` | `\appendix` 后的 plain 帧 | 无 | 无 |
| 9 | 附录帧 | `.slide.s-frame`（无 `.s-no`） | `{附录 A/B/C/H —— …}`；**C/H 必做** | **有** | 无 |

九节标准顺序（可直接抄 TOC）：作者介绍 → 研究背景与动机 → 相关工作 → 方法 →
实验设计 → 实验结果 → 局限性 → 要点总结 → 参考文献。

**汇编 deck（多篇论文）**：把「每篇论文」当作一节，节名换成论文短名，其余页型与规则不变；
目录列出各篇；参考文献放在最后。不要为省页数删掉 Part 分隔页——它是演讲的换气点。

## 2. 标题页字段（逐个对应主题宏）

| 位置 | class | 主题宏 | 写法 |
|---|---|---|---|
| 中文主标题 | `.s-title-main` | `\title` | 一句结论，不是主题词；≤ 2 行 |
| 英文副标题 | `.s-subtitle` | `\subtitle` | 论文原题，保留英文 |
| 全部作者 | `.s-authors` | `\author` | 按原署名顺序，N 个作者一行写不下就换行 |
| 团队单位 | `.s-inst` | `\institute` | 一级单位即可，用 `·` 分隔 |
| 论文来源 | `.s-source` | `\setsource{venue}{year}` | `<em>会议 / 期刊</em> · 年份`；`em` 自动斜体橙 |
| 领域标签 | `.s-domains span` | `\setdomains{\domaintag{}}` | 3~4 个，**必须中文**（英文标签与中文正文不搭） |
| 汇报人·地点·时间 | `.s-title-meta` | `\titlemetaline` | 默认 `汇报人：〈姓名〉 · 〈单位 / 会议室〉 · YYYY-MM-DD`；标题页与 Q&A 两处同改 |

标题页是 `\titlepage` 的等价物：**只放元信息，不放论点、不放目录、不放致谢**。
标题页**不预置任何平台 / 频道 / 仓库落款**：这是给别人用的模板，不替某个账号打广告。
如果自己的组需要落款（单位、实验室），手动加一行 `<p class="s-credit">单位 · 实验室</p>`，
样式已经备好；默认模板里这一行不存在。

## 3. 内容帧解剖

```html
<section class="slide s-frame" data-title="2.1 这篇论文在做什么？">
  <header class="s-head"><span class="s-no">2.1</span><h1 class="s-ftitle">这篇论文在做什么？</h1></header>
  <div class="s-main">
    <!-- 2~4 个 .s-block，或用 .s-grid / .s-split 自由排布（见 §3.5） -->
    <aside class="s-callout"><h4>结论</h4><p>一句话。</p></aside>  <!-- 可选，≤1 个 -->
  </div>
  <div class="s-foot">
    <span class="f-a">一作 et al.（机构缩写）</span>
    <span class="f-t">短标题 论文分享</span>
    <span class="f-tail"><span>YYYY-MM-DD</span><span class="f-p">00 / 00</span></span>
  </div>
</section>
```

| 区块 | 规则 |
|---|---|
| `.s-head` + `.s-no` + `.s-ftitle` | 帧标题栏；帧号 `N.M`；标题写结论，不写「方法」这种类别词 |
| `.s-block`（`>h3` + `>div`） | 蓝标题条 + 浅灰块体；默认竖向堆叠，也可以放进 `.s-grid` / `.s-split` 做并列 |
| `.s-block.example` | 灰绿标题条，用于评测协议、补充说明 |
| `.s-list` / `.s-list.num` | 橙点列表 / 橙数字有序列表；`<b>` 是橙色关键词，`.hl` 是金色底高亮数字 |
| `.s-callout` | 橙标题条 + 浅橙块体；建议 1 个，最多 2 个，放在内容之后 |
| `.s-metrics`（2~4 个 `.s-metric`） | 大号橙色数字 + 灰色说明，对应 `\metric`；默认 3 个 |
| `.s-table` | 蓝表头白字、隔行浅灰、最优值 `.best` 橙 |
| `.s-note` | 附录帧底部参考行（12px 等宽灰），对应 Beamer 的 `\fontsize{6}{7}` 引用小字 |
| 页脚 `.s-foot` | 作者 / 短标题 / 日期·页码三段；**页码由脚本自动写，不要手填** |

### 3.5 自由布局工具箱

结构（页序 / `§.N` / 页脚）是硬的，**正文怎么排是软的**。默认竖向堆叠；需要并列、对比、
图文并置时用下面这些 class，不要手写 `style`：

| 想要 | class | 说明 |
|---|---|---|
| 两栏 / 三栏 / 四栏并列 | `.s-grid.c2` / `.c3` / `.c4` | 每栏放一个 `.s-block`、`.s-list` 或 `.s-figbox` |
| 左文右图 / 左图右文 | `.s-split`（可加 `.wide-left` / `.wide-right`） | 左右两栏，`.s-figbox` 放图 + `图 N:` 图注 |
| 局部纵排 | `.s-stack` | 在某一栏里再竖向分组 |
| 一行指标 / 一行小标签 | `.s-row` | 水平排列、自动换行 |
| 占满剩余高度 | `.s-fill` | 给图或大数字块 |

```html
<!-- 左文右图 -->
<div class="s-main">
  <div class="s-split wide-left">
    <div class="s-stack">
      <div class="s-block"><h3>任务 / 数据</h3><div><ul class="s-list">…</ul></div></div>
      <div class="s-block example"><h3>评测协议</h3><div>…</div></div>
    </div>
    <figure class="s-figbox">
      <svg viewBox="0 0 480 320" role="img" aria-label="任务示意">…</svg>
      <figcaption class="s-figcap"><span class="figno">图 3:</span> 任务示意</figcaption>
    </figure>
  </div>
</div>

<!-- 两栏对照 -->
<div class="s-main">
  <div class="s-grid c2">
    <div class="s-block"><h3>本方法</h3><div>…</div></div>
    <div class="s-block example"><h3>最相关基线</h3><div>…</div></div>
  </div>
</div>
```

三条底线（放松的是排布，不是叙事）：

1. **一帧仍然只讲一个论点**——两栏是同一论点的对照，不是两个论点。
2. 图注仍是 `图 N:`；图与文字并置时，图注放图下方（`.s-figbox .s-figcap`）。
3. 双栏/图文并置是 HTML 的排版自由，**不会镜像回 Beamer**；如果这套 deck 要和 Beamer 版
   逐页一致，就保持竖向堆叠。密度建议（block ≤4、callout ≤2、指标 2~4、表 ≤6 行）超了只提醒，
   `--strict` 下才报错。

## 4. 编号与页码

- **帧号** `N.M` = 第 N 节第 M 帧，从 1 起；节号就是前一个 `.s-part` 的 `Part N`。
  跳节、并帧、删帧之后必须改编号，`check-structure.mjs` 会逐页核对连续性。
- **页码**：`.f-p` 由模板脚本写成「绝对页序 / 总页数」（含分隔页），增删页不用动。
- **附录帧不编号**（Beamer 附录帧标题没有 `§.N`），但**要页脚**——它仍是普通帧。
- **plain 页型**（标题页、分隔页、图页、Q&A、附录分隔页）没有页脚，页码随之消失，
  与 Beamer `[plain]` 的行为一致。

## 5. 图页

- 图**默认独占一页**（Beamer `[plain,c]`，HTML `.s-figure`）；需要图文对照时用
  `.s-split` + `.s-figbox` 并置，图注仍写 `图 N:`——这是 HTML 的排版自由，不镜像回 Beamer。
- 图注固定在图下方，格式 `图 N: 说明`；说明写「先看什么、再看什么、结论落在哪」。
- 单文件约束下优先**内联 SVG 重画**（画法见 `references/layouts.md`）；确需位图就 base64 内嵌，
  不要 `<img src="…">` 外链，更不要把论文截图整张贴上来。
- 一页多图 = 多个 `.s-figure` 页，不是挤在一页。

## 6. 主表

- 表头蓝底白字（`\theadrow` + `\thc`），数据行隔行浅灰（`\altrow`），
  最优值加 `.best` 变橙色（等价 `\shl`）。
- **建议 ≤ 5 列 × 6 行**；超了优先拆表或改为「主表 + 分析帧」（超出只提醒，`--strict` 报错）。
- 数字列加 `.num` 保证等宽；口径必须写在表里（同数据同预算），别让观众猜。
- 表下**建议**有 `.s-callout` 写结论（含关键数字）；没有结论的表等于没讲。

## 7. Q&A 与附录

- Q&A：橙色衬线 `Q & A` + 一行开放式问题/致谢 + 复述「汇报人 · 地点 · 日期」（姓名与单位自行填写，模板里是 `〈姓名〉` / `〈单位 / 会议室〉` 占位）；无页脚。
- 附录分隔页：`Appendix` + `备用幻灯片 / Backup` + 橙线；无页脚。
- 附录帧：标题以 `附录 A —— …` / `附录 B —— …` / `附录 C —— …` / `附录 H —— …` 开头，不编号但保留页脚。
- **必做**：附录 C（Oral 信号）与附录 H（历史视角），页型与模板一致；
  附录 A（数据集/标注细节）、附录 B（效率/补充实验）可选。模板第 27/28 页已经备好。
- 附录帧底部用 `<p class="s-note">Ref: …</p>` 放引用小字，对应 Beamer 的 `\fontsize{6}{7}` 参考行。

## 8. 从 Beamer `main.tex` 迁移到 HTML

0. **先取内容源**：优先 `paper_src/` 里的 `.tex`（见 SKILL.md「输入：论文 LaTeX 优先」）；
   只有拿不到 TeX 才用 PDF / MinerU。
1. **数帧**：每个 `\begin{frame}` 一页；`[plain]` 帧先标成「无页脚页型」。
2. **数节**：每个 `\section` 之前补一页 `.s-part`（Beamer 自动生成，HTML 没有自动机制）。
3. **逐帧判页型**：纯文字 → `.s-frame` + `.s-list`；`\begin{block}` → `.s-block`；
   `tabular` → `.s-table`；`\includegraphics` → `.s-figure`；`\titlepage` → `.s-title`；
   `Q&A` 帧 → `.s-qa`。
4. **抄元信息**：`\setsource` → `.s-source`，`\setdomains` → `.s-domains`，`\titlemetaline`
   三件套 → `.s-title-meta`。`\creditline` 不迁移——模板不预置平台/频道落款；
   自己的组要落款就手动加 `.s-credit`。
5. **抄帧号**：`\begin{frame}{2.1 …}` 的编号直接写进 `.s-no`。
6. **落图**：PDF 里的图重画成 SVG（优先），或裁图后 base64 内嵌。
7. **校对**：`node scripts/check-structure.mjs deck.html` 查页序与帧号；`shoot.mjs` 查版面。

## 9. 不复刻的部分（别追求像素级一致）

| Beamer 有 | HTML 这里怎么处理 |
|---|---|
| 校徽 logo | 可选：把 SVG 内联进 `.s-title` 的汇报人行下方；没有就不放 |
| Latin Modern / 宋体混排 | 用系统 CJK 无衬线栈；结构与字号节奏对齐即可 |
| Madrid 的阴影与圆角细节 | 用 `--ste-shadow` 近似，不逐像素复刻 |
| 数学公式 | 简单符号用 Unicode/`<var>`；复杂公式重画成 SVG |
| 无动画 | 这里用 `data-anim` 做克制入场——这是有意的增量，不是偏离 |
| `\vfill` 撑满 | CSS flex 自动分配；不要手写固定高度 |

## 10. 验收清单

- [ ] `node scripts/shoot.mjs deck.html` 全绿（无溢出、无 <12px、无空页、无丢图）
- [ ] `node scripts/check-structure.mjs deck.html` 全绿（页序、帧号、页脚、密度）
- [ ] 交付前再加 `--final`，确认没有残留 `〈…〉` 占位
- [ ] 每页一个论点，标题句本身就是结论
- [ ] 图页没有和文字混排；一页只有一个 callout
- [ ] 需要和 Beamer 版并行时，两边页数、节序、帧号一致

## 11. 皮肤：结构不变，视觉可切

结构（页序、`§.N`、页脚信息位、plain 页型规则、图页/表页密度）与皮肤完全解耦。
换肤只改一处：`<html data-theme="...">`。

| 皮肤 | `data-theme` | 视觉 | 适合 |
|---|---|---|---|
| **融合（默认）** | `sustech-minimal` | 暖白纸 `#f7f4ec`、ink 文字、hairline 分隔、12px 等宽小字标签、无圆角/无阴影/无填充色块 | 组会、汇报、答辩；投在大屏上不刺眼，像排过的稿 |
| 完整复刻 | `sustech` | 白底、整幅蓝标题条、色块 block、三段蓝页脚 | 需要和 Beamer 版逐页视觉一致 |

### 融合皮肤保留了哪些南科大元素

- **机构蓝 `#2c5f7c`**：帧号 `§ 2.1`、栏目名（核心作者 / 评测协议…）、论文来源行、领域标签边框与文字、Part 编号、页码。
- **强调橙 `#c9631f`**（Beamer `#e67e22` 的纸面安全版）：列表方块、关键词、大数字、结论左侧 3px 线、Part 规则线、图注 `图 N:`。
- **标题页字段顺序**：来源（斜体）→ 领域标签 → 汇报人 · 地点 · 日期，全部保留；不预置任何平台落款。
- **结构记号**：Part 分隔页、`§.N` 帧号、页脚三段信息位、Q&A 与附录的排版节奏。

### 融合皮肤主动去掉的东西

| 去掉 | 换成 | 原因 |
|---|---|---|
| 整幅蓝标题条 | 40px ink 标题 + 12px 等宽帧号 + 底边 hairline | 色条在投影上抢注意力 |
| 色块 block + 阴影 + 圆角 | 栏目名 + ink 顶线 + 正文 | 编辑风的「栏目」比「卡片」更安静 |
| 橙标题条 callout | 左侧 3px 橙线 + 橙字小标签 | 结论要像批注，不像组件 |
| 蓝底填充表头 | 等宽蓝表头 + ink 下边线 | 让数字而不是色块做主角 |
| 三段蓝页脚 | hairline + 等宽小字（页码仍是蓝色） | 页脚退到背景，页码保持可读 |

### 怎么改

- 想整模块换回复刻观感：把 `<html>` 的 `data-theme` 改成 `sustech`（不要局部混搭）。
- 想微调融合皮肤：改模板 `<style>` 里 `html[data-theme="sustech-minimal"]` 的 token
  （`--paper` / `--ink` / `--line` / `--ste-blue` / `--ste-orange`），不要去改页型结构和 `--stage-w/h`。
- 结构机检 `check-structure.mjs` 与皮肤无关，换肤后照跑；`shoot.mjs` 两套皮肤都要过。

## 12. 内容模板（每节写什么）

页序解决「放哪」，本节解决「写什么」。每一项都是论文分享 deck 的最低信息量；
右列编号与 Beamer 版 `main.tex` 的 6.x 小节对齐，没有 Beamer 版时忽略那一列即可。

| 节 | 必写 | 对应 |
|---|---|---|
| 作者介绍 | 一作与通讯的**中文名、职位、实验室、代表作、本文角色**；callout 写研究脉络 | 6.3 |
| 研究背景与动机 | 问题一句话 + 方法名 + 关键特性 + 3 个关键数字（`.s-metrics`）；概览图独占一页 | 6.4 |
| 相关工作 | 所属领域 2~3 个 + 与基线/最相关工作的关系 + callout 关键差异 | 6.5 |
| 方法 | 总览（组件 2~3 + 数据流）与核心设计（3~4 要素）分两帧；框图独占一页；callout 要点 | 6.6 |
| 实验设计 | 任务/数据 + 评测协议（指标、次数、同数据同预算）+ 基线；任务图独占一页 | 6.7 |
| 实验结果 | 主表（≤5 列 × 6 行，最优值 `.best`）+ 分析 3~4 条 + callout 结论；结果图独占一页 | 6.8 |
| 局限性 | 3~4 条真实局限 + callout 作者展望 | 6.10 |
| 要点总结 | 3 条 takeaway（编号）+ callout 一句话带走 | 6.9 |
| 参考文献 | 本文在第一条并标「（本文）」+ 3~5 个关键 baseline | 6.11 |

### 目录右栏（`.s-toc`）

- **核心观察** 3~5 条，尽量每条带一个数字；
- **附录亮点** 3~5 条，指向 A / C / H；
- **一句话概括** 一句，不是摘要的缩写。

### 必做附录

| 页 | 必写 | 对应 |
|---|---|---|
| 附录 C —— Oral 信号 | 2~3 个创新模式 + 每个模式的**量化证据** + callout 关键因素 + `Ref:` 行 | 6.16 |
| 附录 H —— 历史视角 | 3 段时间线（origin → scaling → downstream）+ 3 条「为何对下游重要」+ callout 历史定位 + `Ref:` 行 | 6.15 |

附录 A（数据集/标注细节）、附录 B（效率/补充实验）按论文情况增补，不强制。

### 内容红线

- 每个数字都要能指回论文表格/实验或用户给的原始数据；拿不准写「待确认」。
- 论文截图不直接贴：重画成内联 SVG；确需位图就 base64 内嵌。
- 一帧一个论点；一帧放不下就是两帧，不许压字号或并排双栏。
