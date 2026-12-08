#!/usr/bin/env node
/**
 * check-structure.mjs — 校验 deck.html 是否符合 SUSTech 论文分享页序契约。
 *
 *   node scripts/check-structure.mjs deck.html
 *   node scripts/check-structure.mjs deck.html --final    # 交付前：抓未替换的 〈…〉 占位
 *   node scripts/check-structure.mjs deck.html --strict   # 密度建议按硬错误处理（默认只提醒）
 *
 * 只读 HTML，不需要浏览器；负责 shoot.mjs 管不到的“结构”问题：
 *   页序（标题页 → 目录 → Part 分隔页 + 内容帧 → Q&A → 附录）
 *   帧号连续性（Part N → N.1 / N.2 …；附录帧不编号）
 *   页脚有无（内容帧/目录有，分隔页/图页/Q&A/附录分隔页没有）
 *   密度建议（block ≤4、callout ≤2、表格 ≤6 行、指标 2~4 个）
 *     —— 默认只提示不拦截，给版面留自由度；加 --strict 才按错误处理
 *
 * 退出码：0 通过；1 有结构问题；2 参数/文件错误。
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith('--'));
const FINAL = argv.includes('--final');
const STRICT = argv.includes('--strict');
if (!file) {
  console.error('用法: node scripts/check-structure.mjs <deck.html> [--final]');
  process.exit(2);
}
const deckPath = resolve(file);
if (!existsSync(deckPath)) { console.error(`找不到文件: ${deckPath}`); process.exit(2); }
const html = readFileSync(deckPath, 'utf8');

// ---- 切页：顶层 <section class="slide ..."> ----
const marks = [...html.matchAll(/<section class="slide([^"]*)"/g)];
if (!marks.length) { console.error('没有找到 <section class="slide …">'); process.exit(2); }

const slides = marks.map((m, i) => {
  const start = m.index;
  const end = i + 1 < marks.length ? marks[i + 1].index : html.length;
  const chunk = html.slice(start, end);
  const cls = m[1].trim().split(/\s+/).filter(Boolean);
  return { no: i + 1, cls, html: chunk, text: chunk.replace(/<[^>]+>/g, ' ') };
});

const has = (s, cls) => s.cls.includes(cls);
const pick = (s, re) => { const m = s.html.match(re); return m ? m[1].trim() : null; };
const count = (s, re) => (s.html.match(re) || []).length;

const kind = (s) => {
  if (has(s, 's-title')) return '标题页';
  if (has(s, 's-toc')) return '目录';
  if (has(s, 's-part')) return '分隔页';
  if (has(s, 's-figure')) return '图页';
  if (has(s, 's-qa')) return 'Q&A';
  if (has(s, 's-appendix')) return '附录分隔页';
  if (has(s, 's-frame')) return '内容帧';
  return '未分类';
};

const errors = [];
const warns = [];
const fail = (s, msg) => errors.push(`第 ${String(s.no).padStart(2, ' ')} 页（${kind(s)}）：${msg}`);
const warn = (s, msg) => warns.push(`第 ${String(s.no).padStart(2, ' ')} 页（${kind(s)}）：${msg}`);
// 密度建议：默认提醒，--strict 下升级为错误
const soft = STRICT ? fail : warn;

// ---- 1. 页序 ----
if (kind(slides[0]) !== '标题页') fail(slides[0], '第一页必须是 .s-title（对应 \\titlepage）');
if (slides[1] && kind(slides[1]) !== '目录') fail(slides[1], '第二页必须是 .s-frame.s-toc（对应目录帧）');

const partIdx = slides.map((s, i) => (kind(s) === '分隔页' ? i : -1)).filter((i) => i >= 0);
// Part 编号应从 1 连续（Beamer \section 自动编号；HTML 手写容易跳号）
{
  const nums = partIdx.map((i) => {
    const m = slides[i].html.match(/class="s-part-no"[^>]*>\s*Part\s*(\d+)/i);
    return m ? Number(m[1]) : null;
  });
  nums.forEach((n, k) => {
    if (n === null) return;
    if (n !== k + 1) warns.push(`第 ${String(partIdx[k]).padStart(2, ' ')} 页：Part 编号是 ${n}，从 1 连续排下来应为 ${k + 1}`);
  });
}
const qaIdx = slides.findIndex((s) => kind(s) === 'Q&A');
const appIdx = slides.findIndex((s) => kind(s) === '附录分隔页');

if (!partIdx.length) errors.push('没有任何 .s-part 分隔页；Beamer 每个 \\section 都会自动生成一页，HTML 必须手写');
if (qaIdx < 0) errors.push('缺少 .s-qa（对应 Q&A plain 帧）');
if (appIdx < 0) errors.push('缺少 .s-appendix（对应 \\appendix 后的分隔 plain 帧）');
if (qaIdx >= 0 && appIdx >= 0 && appIdx < qaIdx) errors.push('附录分隔页出现在 Q&A 之前；正确顺序是 Q&A → 附录');
if (slides.filter((s) => kind(s) === '附录分隔页').length > 1) errors.push('附录分隔页只能有一页');

// 论文分享形态：≥7 节且带附录时，附录 C / H 应存在（论文分享形态的硬要求）
if (partIdx.length >= 7 && appIdx >= 0) {
  for (const tag of ['附录 C', '附录 H']) {
    if (!slides.some((s) => kind(s) === '内容帧' && s.text.includes(tag))) {
      warns.push(`缺「${tag}」附录帧——论文分享形态要求必做（汇编/非论文 deck 可忽略）`);
    }
  }
}

// ---- 2. 页脚 ----
for (const s of slides) {
  const k = kind(s);
  const foot = /class="s-foot"/.test(s.html);
  const needFoot = k === '内容帧' || k === '目录';
  if (needFoot && !foot) fail(s, '缺 .s-foot 页脚（作者 / 短标题 / 日期·页码）');
  if (needFoot && foot) {
    for (const part of ['f-a', 'f-t', 'f-tail', 'f-p']) {
      if (!s.html.includes(`class="${part}"`) && !s.html.includes(`class="${part} `)) {
        fail(s, `页脚缺 .${part}`);
      }
    }
  }
  if (!needFoot && foot) fail(s, `${k}是 Beamer plain 帧，不应有页脚（页码也随之消失）`);
}

// ---- 3. 帧号连续性 ----
let curPart = null;
let frameInPart = 0;
let appendix = false;
for (const s of slides) {
  const k = kind(s);
  const sno = pick(s, /class="s-no"[^>]*>\s*([^<]*?)\s*</);
  if (k === '分隔页') {
    const p = pick(s, /class="s-part-no"[^>]*>\s*Part\s*(\d+)/i);
    if (!p) { fail(s, '缺 .s-part-no（写成 “Part N”）'); curPart = null; appendix = false; continue; }
    curPart = Number(p);
    frameInPart = 0;
    appendix = false;
    continue;
  }
  if (k === '附录分隔页') { appendix = true; curPart = null; continue; }
  if (k !== '内容帧') continue;

  if (appendix) {
    if (sno) fail(s, `附录帧不应编号（读到 “${sno}”）；Beamer 附录帧标题不带 §.N`);
    continue;
  }
  if (curPart === null) {
    if (sno) fail(s, `第一个 .s-part 之前的内容帧不应编号（读到 “${sno}”）`);
    continue;
  }
  frameInPart += 1;
  const want = `${curPart}.${frameInPart}`;
  if (!sno) { fail(s, `缺 .s-no，应为 “${want}”`); continue; }
  if (sno !== want) fail(s, `帧号是 “${sno}”，按页序应为 “${want}”（第 ${curPart} 节第 ${frameInPart} 帧）`);
}

// ---- 4. 密度 ----
for (const s of slides) {
  if (kind(s) !== '内容帧') continue;
  const blocks = count(s, /class="s-block/g);
  const callouts = count(s, /class="s-callout/g);
  const metrics = count(s, /class="s-metric"/g);
  const tbody = pick(s, /<tbody>([\s\S]*?)<\/tbody>/);
  const rows = tbody ? (tbody.match(/<tr/g) || []).length : 0;
  if (blocks > 4) soft(s, `${blocks} 个 block，超过建议上限 4 个——考虑拆帧或用 .s-grid 压紧`);
  if (callouts > 2) soft(s, `${callouts} 个 callout，超过建议上限 2 个`);
  if (metrics > 0 && (metrics < 2 || metrics > 4)) soft(s, `指标 ${metrics} 个；建议 2~4 个`);
  if (rows > 6) soft(s, `主表 ${rows} 行，超过建议上限 6 行——缩行或拆表`);
}

// ---- 5. 目录与分隔页的一致性 ----
const tocEntry = slides.find((s) => kind(s) === '目录');
if (tocEntry && partIdx.length) {
  const tocN = (tocEntry.html.match(/<li><em>\d+<\/em>/g) || []).length;
  if (tocN && tocN !== partIdx.length) {
    warn(tocEntry, `目录列了 ${tocN} 节，但实际只有 ${partIdx.length} 个 Part 分隔页——删节后要同步改目录`);
  }
}

// ---- 6. 交付前：占位符 ----
if (FINAL) {
  for (const s of slides) {
    const n = (s.html.match(/〈[^〉]*〉/g) || []).length;
    if (n) fail(s, `还有 ${n} 处未替换的 〈…〉 占位`);
  }
}

// ---- 报告 ----
const tally = slides.reduce((acc, s) => { const k = kind(s); acc[k] = (acc[k] || 0) + 1; return acc; }, {});
const summary = Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(' / ');
console.log(`\n${basename(deckPath)} · ${slides.length} 页 · ${summary}\n`);

for (const s of slides) {
  const tag = kind(s);
  const sno = pick(s, /class="s-no"[^>]*>\s*([^<]*?)\s*</);
  const title = pick(s, /class="s-ftitle"[^>]*>\s*([^<]*?)\s*</)
    || pick(s, /class="s-part-title"[^>]*>\s*([^<]*?)\s*</)
    || pick(s, /class="s-title-main"[^>]*>\s*([^<]*?)\s*</)
    || '';
  const label = [sno, title].filter(Boolean).join(' ');
  console.log(`  ${String(s.no).padStart(2, '0')} ${tag.padEnd(5, '　')} ${label}`);
}

if (warns.length) {
  console.log('\n提醒：');
  for (const w of warns) console.log(`  · ${w}`);
}
if (errors.length) {
  console.log(`\n结构检查未通过（${errors.length} 项）：`);
  for (const e of errors) console.log(`  ✗ ${e}`);
  console.log('\n修完再跑：node scripts/check-structure.mjs deck.html');
  process.exit(1);
}
console.log(`\n结构检查通过（${slides.length} 页）${FINAL ? '' : '；交付前加 --final 再查一遍占位符'}。`);
process.exit(0);
