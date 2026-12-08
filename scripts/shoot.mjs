#!/usr/bin/env node
/**
 * shoot.mjs — 把一份 deck.html 逐页截图，并跑一次机检。
 *
 *   node scripts/shoot.mjs deck.html
 *   node scripts/shoot.mjs deck.html --out shots --only 1,3,5
 *   CHROME_PATH=/path/to/chrome node scripts/shoot.mjs deck.html
 *
 * 零依赖：只用 node 内置模块 + 本机 Chrome 的 headless 截图。
 * 退出码：0 全部通过；1 机检发现问题；2 环境/参数错误。
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith('--'));
const flag = (name, fallback = null) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};

if (!file) {
  console.error('用法: node scripts/shoot.mjs <deck.html> [--out shots] [--only 1,3] [--at 0.3] [--width 1280] [--height 720]');
  process.exit(2);
}
const deckPath = resolve(file);
if (!existsSync(deckPath)) { console.error(`找不到文件: ${deckPath}`); process.exit(2); }

const W = Number(flag('width', 1280));
const H = Number(flag('height', 720));
const outDir = resolve(flag('out', join(dirname(deckPath), 'shots')));
const only = (flag('only', '') || '').split(',').map((s) => Number(s.trim())).filter(Boolean);
const at = flag('at', null);            // 冻结在动画的第 N 秒再截图

const CANDIDATES = [
  process.env.CHROME_PATH,
  'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'chrome',
].filter(Boolean);
const chrome = CANDIDATES.find((bin) => {
  if (bin.includes('/')) return existsSync(bin);
  return spawnSync('sh', ['-c', `command -v ${bin}`], { encoding: 'utf8' }).status === 0;
});
if (!chrome) {
  console.error('找不到 Chrome/Chromium。装一个，或用 CHROME_PATH=... 指定浏览器路径。');
  process.exit(2);
}

const profile = mkdtempSync(join(tmpdir(), 'deck-shot-'));
const url = (q) => `${pathToFileURL(deckPath).href}${q}`;

function run(args, timeout = 60_000) {
  const r = spawnSync(chrome, args, { encoding: 'utf8', timeout, maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw r.error;
  return r;
}

const baseArgs = [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--force-device-scale-factor=1', `--user-data-dir=${profile}`,
  `--window-size=${W},${H}`,
];

// ---- 1. 审计：一次性拿到页数 + 版面问题 ----
let report = { total: 0, bad: 0, slides: [] };
{
  const r = run([...baseArgs, '--virtual-time-budget=4000', '--dump-dom', url('?audit')]);
  const html = r.stdout || '';
  const m = html.match(/<pre id="audit">([\s\S]*?)<\/pre>/);
  if (m) {
    try {
      report = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
    } catch { /* 保持空报告 */ }
  } else {
    console.warn('⚠ 未能从页面拿到审计结果（deck 脚本没跑起来？）');
  }
}

const total = report.total || 0;
if (!total) { console.error('审计没有返回页数，放弃截图。'); rmSync(profile, { recursive: true, force: true }); process.exit(2); }

// ---- 2. 逐页截图 ----
mkdirSync(outDir, { recursive: true });
const targets = only.length ? only.filter((n) => n >= 1 && n <= total) : Array.from({ length: total }, (_, i) => i + 1);
for (const n of targets) {
  const suffix = at === null ? 'render' : `t=${at}`;
  const out = join(outDir, at === null ? `slide-${String(n).padStart(2, '0')}.png` : `slide-${String(n).padStart(2, '0')}-t${at}.png`);
  const r = run([...baseArgs, '--virtual-time-budget=3000', `--screenshot=${out}`, url(`?slide=${n}&${suffix}`)]);
  if (!existsSync(out)) {
    console.error(`✗ 第 ${n} 页截图失败: ${(r.stderr || '').split('\n')[0]}`);
  }
}

// ---- 3. 报告 ----
const bySlide = new Map(report.slides.map((s) => [s.slide, s.issues]));
console.log(`\n${basename(deckPath)} · ${total} 页 · ${W}×${H} · 截图在 ${outDir}\n`);
for (const n of targets) {
  const issues = bySlide.get(n) || [];
  const mark = issues.length ? '✗' : '✓';
  const detail = issues.length ? '  ' + issues.map((i) => `${i.type}${i.el ? ':' + i.el : ''}`).join(', ') : '';
  console.log(`${mark} 第 ${String(n).padStart(2, '0')} 页${detail}`);
}
if (report.bad) {
  console.log('\n机检发现的问题：');
  for (const s of report.slides) {
    for (const i of s.issues) {
      const extra = i.text ? `  「${i.text}」` : i.src ? `  ${i.src}` : '';
      console.log(`  · 第 ${s.slide} 页 ${i.type}${i.el ? ' <' + i.el + '>' : ''}${extra}`);
    }
  }
  console.log('\n修完再跑一次；退出码非零。');
  rmSync(profile, { recursive: true, force: true });
  process.exit(1);
}
rmSync(profile, { recursive: true, force: true });
console.log('\n全部通过。人眼再看一遍三秒测试：每页能不能一眼读出结论。');
