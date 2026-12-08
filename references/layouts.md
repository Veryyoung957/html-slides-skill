# 版式配方（直接复制改字）

两套形态，别混用：

| 形态 | 什么时候用 | 页型 | 配色 |
|---|---|---|---|
| **学术（默认）** | 论文分享 / 组会 / 答辩 / 文献汇编 | `.s-*`（见 `sustech-structure.md`） | 融合皮肤 `data-theme="sustech-minimal"`：暖白纸 + 南科大蓝橙点缀；改 `sustech` 可切完整复刻 |
| **通用（编辑风）** | 路演 / 技术分享 / 非学术汇报 | `.cover` / `.cards` / `.papers` / `.split` / `.tbl` / `.section` | 暖白纸 + 锈红 accent |

学术形态的逐页契约（页序、帧号、页脚、字段）在 `references/sustech-structure.md`，
本文件只给可直接抄的代码。学术形态的视觉有两套皮肤（融合默认 / 完整复刻），换肤只改
`<html data-theme="…">`，页型 class 与结构机检都不变。

## A. 学术形态速查

| 你要表达 | 用 | 关键手法 |
|---|---|---|
| 一篇论文的开场 | `.s-title` | 主标题写结论；来源斜体橙；领域中文标签 |
| 全篇导航 | `.s-frame.s-toc` | 左 31% 目录 + 细竖线 + 右三块（核心观察 / 附录亮点 / 一句话概括） |
| 换节 | `.s-part` | `Part N` + 大字标题 + 橙线 + 本节一句话 |
| 一个论点 + 证据 | `.s-frame` + `.s-block` | 一帧建议 2~4 块；竖向默认，可 `.s-grid` / `.s-split` |
| 并列三条 | `.s-frame` + `.s-list` | 橙点 + 橙字关键词 |
| 关键数字 | `.s-frame` + `.s-metrics` | 2~4 个大数字（默认 3），橙、等宽 |
| 主表 | `.s-frame` + `.s-table` | 蓝表头、隔行浅灰、`.best` 橙 |
| 结构图 / 曲线 | `.s-figure` | 默认独占一页；图文并置用 `.s-split` + `.s-figbox`，图注仍 `图 N:` |
| 一页结论 | `.s-callout` | 橙标题条 + 浅橙底；建议 1 个，对照可放 2 个 |
| 收尾 | `.s-qa` + `.s-appendix` | Q & A 衬线大字；附录分隔页 |
| 必做附录 | `.s-frame`（无 `.s-no`） | 附录 C Oral 信号 / 附录 H 历史视角；引用行用 `.s-note` |

```html
<!-- 内容帧最小骨架：复制后改字 -->
<section class="slide s-frame" data-title="2.1 这篇论文在做什么？">
  <header class="s-head"><span class="s-no">2.1</span><h1 class="s-ftitle">这篇论文在做什么？</h1></header>
  <div class="s-main">
    <div class="s-block">
      <h3>核心观察</h3>
      <div><ul class="s-list">
        <li><b>关键词</b>：支撑结论的一条证据。</li>
        <li>第二条证据（数字优先于形容词）。</li>
      </ul></div>
    </div>
    <aside class="s-callout"><h4>结论</h4><p>这页要被记住的那句话。</p></aside>
  </div>
  <div class="s-foot">
    <span class="f-a">一作 et al.（机构缩写）</span>
    <span class="f-t">短标题 论文分享</span>
    <span class="f-tail"><span>YYYY-MM-DD</span><span class="f-p">00 / 00</span></span>
  </div>
</section>
```

## B. 通用形态（编辑风）

通用形态沿用原骨架：`.slide` → `.head` → `.main` →（可选）`.takeaway` → `.foot`。
只改 `.main` 里的东西，不要动舞台和页脚。

### 1. 文献卡（组会汇编主力）

适合 3~5 篇论文逐篇过。每篇强制三段：**它解决什么问题 → 怎么做的 → 结论/代价**。

```html
<div class="main">
  <div class="papers">
    <article class="paper anim">
      <div class="idx">01</div>
      <div>
        <h3>论文标题（中文可意译，英文保留原名）</h3>
        <div class="src">Author et al. · Venue 2026 · arXiv:xxxx</div>
        <p class="say">问题：……　做法：……　结论：<b>关键数字或判断</b>。</p>
      </div>
    </article>
    <!-- 03/04 同理 -->
  </div>
</div>
```

- 一页最多 4 篇；超过 4 篇先做「全景表」再拆页。
- `.say` 控制在 3 行内。写不下 = 没读透，不是版式问题。

### 2. 对比表

列是方法，行是指标。空着的格子就是结论（「它没有这个能力」）。

```html
<div class="main">
  <table class="tbl anim">
    <thead><tr><th>方法</th><th>设定</th><th>指标 ↑</th><th>训练代价</th></tr></thead>
    <tbody>
      <tr><td>基线</td><td>同数据同预算</td><td class="num">41.2</td><td>1×</td></tr>
      <tr><td>Ours</td><td>同数据同预算</td><td class="num">63.8</td><td>2.1×</td></tr>
    </tbody>
  </table>
</div>
```

- 不要超过 6 行 × 5 列；超了拆成两张表。

### 3. 左右分栏（解释 + 图）

左边是「怎么读」，右边是图/表。左边不要放图，右边不要放长段落。
**仅通用形态可用；学术形态禁止双栏（主题要求 block 竖向堆叠）。**

```html
<div class="main">
  <div class="split">
    <div class="col-l">
      <h2>小标题</h2>
      <p class="body" style="margin-top:14px;font-size:15.5px">两句话解释这页要看什么。</p>
      <p class="small" style="margin-top:16px">· 要点一<br>· 要点二</p>
    </div>
    <div class="fig"> …SVG… </div>
  </div>
</div>
```

### 4. 章节页 / 大字页

黑底只放一句话。用来切分段落，也给观众喘息。

```html
<section class="slide section" data-title="章节">
  <div class="head">
    <div class="kicker">03 / 逐篇</div>
    <h2 class="display">接下来三篇<br>都在解决<em>同一个</em>问题</h2>
  </div>
  <div class="meta"><div>一句话副标题</div></div>
  <div class="foot"><span>SECTION</span><span>09 / 14</span></div>
</section>
```

### 5. 引言 / 结论页

大号引用 + 出处，用于开篇问题或收尾判断。

```html
<div class="main">
  <blockquote class="quote">
    一句话判断，不超过 30 字。
    <cite>— 出处 2026</cite>
  </blockquote>
</div>
```

需要时在 `<style>` 里补：

```css
.quote{font-size:34px;line-height:1.5;font-weight:600;max-width:26ch;text-wrap:balance}
.quote cite{display:block;margin-top:18px;font:500 14px/1.5 var(--mono);color:var(--muted);font-style:normal}
```

> 通用形态用 `.foot`（等宽小字 + 上细线），页码手写；学术形态用 `.s-foot`（三段蓝），
> 页码自动。两者别混。

## E. 自由布局（学术形态）

默认竖向堆叠；并列、对照、图文并置时用工具箱，不要写行内 style：

| 想要 | 用 | 注意 |
|---|---|---|
| 左右两栏对照 | `.s-grid.c2` + 两个 `.s-block` | 两栏是同一论点的对照 |
| 三栏指标 / 三条并排 | `.s-grid.c3` | 每栏内容 ≤3 行 |
| 左文右图 | `.s-split.wide-left` + `.s-figbox` | 图注仍 `图 N:`，放图下方 |
| 一行小标签 / 数字 | `.s-row` | 自动换行，别塞超过 6 个 |
| 局部再分组 | `.s-stack` | 只在一栏内部用 |

```html
<div class="s-main">
  <div class="s-split wide-left">
    <div class="s-stack">
      <div class="s-block"><h3>任务 / 数据</h3><div>…</div></div>
      <div class="s-block example"><h3>评测协议</h3><div>…</div></div>
    </div>
    <figure class="s-figbox">
      <svg viewBox="0 0 480 320" role="img" aria-label="任务示意">…</svg>
      <figcaption class="s-figcap"><span class="figno">图 3:</span> 任务示意</figcaption>
    </figure>
  </div>
</div>
```

- 密度是建议值：block ≤4、callout ≤2、指标 2~4、表 ≤6 行；超了 `check-structure.mjs` 只提醒，
  加 `--strict` 才报错。
- 两栏/图文并置只用于 HTML；要和 Beamer 版逐页一致时保持竖向。

## C. 新增版式的规则

允许新增，但必须遵守：

1. 只加 class，不改 `#deck` / `.slide` 的尺寸与内边距；学术页型不要改 `.s-head` 高度。
2. 间距只用 8 的倍数（8/16/24/32/48），不要出现 13px、37px 这种数。
3. 字号只从这套阶梯里选：72 / 42 / 34 / 26 / 20 / 18 / 16 / 14 / 12；
   正文不许 < 16px，页脚/图注最小 12px。
4. 颜色只用 token（`:root` 与 `.s-*` 用的 `--ste-*`），不写新的十六进制色。
5. 学术页型优先复用 `.s-block` / `.s-callout` / `.s-table`，不要另起一套。

## D. 页数与节奏

| 场景 | 页数 | 节奏 |
|---|---|---|
| 单篇论文分享 15 分钟（学术形态） | 24~32 页 | 9 节 + 必做附录 C/H；分隔页本身不算内容 |
| 组会汇编 10 分钟（通用形态） | 8~10 页 | 每页 1 分钟，结论页 2 分钟 |
| 组会汇编 15 分钟（通用形态） | 10~14 页 | 每 3~4 页插一个章节页 |
| 答辩 20 分钟（学术形态） | 26~34 页 | 必须有全景图 + 主表；附录放审稿人可能问的细节 |

学术形态页数多，是因为**分隔页和图页各占一页**——这是 Beamer 主题的节奏，不是注水。
真要压缩，删内容帧，不要删分隔页、不要把图塞回文字页。
