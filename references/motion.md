# 动效层：GSAP 内联方案

模板把 `gsap.min.js` + `SplitText` + `DrawSVGPlugin` + `CustomEase` 直接内联在 `<script>` 里
（GSAP 合计约 91KB，整份 deck 约 157KB）。好处是投影现场拔网线也不影响，且不存在 CDN 被墙的风险。

## 时间轴怎么建的

每页一条 `gsap.timeline({ paused: true })`，**首次翻到该页时才构建**（懒构建），之后缓存复用。
`go(n)` 时对目标页 `tl.restart()`，离开时 `tl.pause()`。

```
翻页 → go(n) → enter(slide)
              ├─ STATIC（截图/审计/reduced-motion）→ 直接给终态，不构建时间轴
              ├─ ?t=0.35 → 构建后 tl.pause(0.35)，冻结在指定时刻
              └─ 正常 → tl.restart()
```

## 六个动词的实现

| 动词 | 用的 GSAP 能力 | 关键参数 |
|---|---|---|
| `rise` | `fromTo` | y:14→0, 0.46s |
| `split` | `SplitText.create(el,{type:'chars,lines',mask:'lines'})` + `fromTo(chars,{yPercent:110})` | stagger 0.018, 0.62s, power4.out |
| `stagger` | `fromTo(el.children,…)` | `data-each` 0.07, `data-from` |
| `draw` | `DrawSVGPlugin` + `.pop` + `.draw-label` | 1.05s, power2.inOut |
| `count` | proxy 对象 + `onUpdate` 写 textContent | 0.9s, power2.out |
| `wipe` | `clipPath: inset()` | 0.7s, power3.inOut |

## 四个必须知道的坑

**1. 用 `fromTo`，不要用 `from`。**
CSS 里 `html.js [data-anim]{opacity:0}` 是防首帧闪烁的。如果写 `tl.from(el,{opacity:0})`，
GSAP 读取"当前值"作为终点，而当前值就是 0 —— 补间 0→0，元素永远不出现。
症状：截图全空白，但 DOM 里有 inline style。必须 `fromTo(el,{opacity:0},{opacity:1})`。

**2. SplitText 必须带 `lines`。**
只写 `{type:'chars', mask:'lines'}` 不会生成行遮罩容器，字符下移 110% 会溢到下一行上。
正确：`{type:'chars,lines', mask:'lines'}`，DOM 里会多出 `overflow:clip` 的行包裹。

**3. SplitText 会改变换行。**
拆字后每字符变成 inline-block，断行规则与纯文本不同。用 `type:'chars,lines'` 会按原行切分并保留断行；
定稿前务必用 `--at 3` 抓终帧，和 `?render` 的静态图对比，确认断行没变。

**4. DrawSVG 只对描边有意义。**
对实心 `<rect>`/`<circle>` 用 `drawSVG` 是在描它的轮廓，看起来像在"画框"。
实心块要用 `.pop`（scale + back.out），只有线、路径、轴线用 `.draw`。

## 加一个新动词

在 `build()` 的 `if/else` 链里加分支即可，约定：

```js
} else if (kind === 'shake') {
  tl.fromTo(el, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' }, at + 0.05);
}
```

规则：必须用 `fromTo`、必须给 `duration`、必须落在 `at + …` 上（保持整页节奏可控）。
新动词要同步写进 SKILL.md 的动词表，否则下一个会话的模型不知道它存在。

## 检查动效的三个动作

```bash
node scripts/shoot.mjs deck.html              # 终帧：有没有元素始终不出现
node scripts/shoot.mjs deck.html --at 0.25    # 早帧：遮罩/错位/溢出
node scripts/shoot.mjs deck.html --at 0.60    # 中帧：节奏是否同时挤在一起
```

终帧和 `?render` 静态图应当视觉一致（允许抗锯齿差异）。若不一致，多半是 `from` 与 `fromTo` 混用，
或 SplitText 改变了换行。

## 性能红线

- 只动 `transform` / `opacity` / `clip-path`。动 `width`、`top`、`box-shadow` 会触发重排，
  投影机（尤其 4K 输出到 1080p 的笔记本）会掉帧。
- 同页同时运动的元素不超过 ~20 个；SplitText 拆 40 个字符没问题，拆 200 个字符会卡。
- 不要在时间轴里做 `filter: blur()` 动画 —— 大面积模糊在集显上很贵。
