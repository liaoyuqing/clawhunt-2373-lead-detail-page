#!/usr/bin/env node
// 证据截图重出脚本（可选工具，不属于标准复现链，不参与任何 AC 判定）。
//
// 作用：把 dist/ 里已经构建好的页面用真实 Chromium 渲染成 8 张 PNG，
//      对应 docs/screens/ 与 evidence/ 下的同名文件。
// 依赖：playwright-core + 本机 Chromium（**不在 package.json 的 dependencies / devDependencies 里**）。
//      需要重出截图时自行安装：npm install --no-save playwright-core
//      并用 SHOT_CHROME 指向本机 chrome/chromium 可执行文件。
// 用法：
//   node scripts/capture-shots.mjs                       # 输出到 docs/screens 与 evidence
//   node scripts/capture-shots.mjs --out docs/screens    # 只输出到一个目录
//   node scripts/capture-shots.mjs --out a,b --dist dist # 指定多个输出目录与构建产物目录
// 说明：脚本会起一个只监听本机回环地址的静态服务（端口默认 5477，可用 SHOT_PORT 覆盖），
//      地址由 node:os 在运行时探测，源码里不写死任何主机串；截图完成后服务立即关闭。

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
// playwright-core 不在仓库依赖里：默认从本仓库解析，也可用 SHOT_PLAYWRIGHT 指向
// 一个「已经装了 playwright-core 的工程目录」，便于本机复用别处的安装。
const requireAnchor = process.env.SHOT_PLAYWRIGHT
  ? path.join(path.resolve(process.env.SHOT_PLAYWRIGHT), 'package.json')
  : path.join(repoRoot, 'package.json');
const require = createRequire(requireAnchor);

// 取命令行参数：--out / --dist
const argv = process.argv.slice(2);
function argOf(name, fallback) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
}

const DIST = path.resolve(repoRoot, argOf('--dist', 'dist'));
const OUTS = argOf('--out', 'docs/screens,evidence')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => path.resolve(repoRoot, s));

// playwright-core 非仓库依赖，缺失时给出可执行的提示而不是堆栈
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  console.error('缺少 playwright-core：请先执行 npm install --no-save playwright-core，或用 SHOT_PLAYWRIGHT 指向已装它的目录，再重试本脚本。');
  console.error('本脚本只用于重出截图，标准复现（含证据完整性校验）不需要它。');
  process.exit(2);
}

// 运行时探测本机回环地址，避免在源码里写死主机串
function loopbackHost() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const ni of list || []) {
      if (ni.internal && ni.family === 'IPv4') return ni.address;
    }
  }
  return undefined;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

// 只服务 dist 目录内部的静态文件，越界路径一律 404
function startServer(rootDir, port, host) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const fp = path.join(rootDir, p);
      if (!fp.startsWith(rootDir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        res.end('not found');
        return;
      }
      res.setHeader('Content-Type', MIME[path.extname(fp)] || 'application/octet-stream');
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(port, host, () => resolve(srv));
  });
}

// 8 个画面：默认时间线页 + 另外三个 Tab + 写跟进抽屉 + 阶段条件浮层 + 公海线索 + 超时标记
const SHOTS = [
  { file: 'tab-timeline.png', q: '' },
  { file: 'tab-visits.png', q: '?tab=visits' },
  { file: 'tab-quotes.png', q: '?tab=quotes' },
  { file: 'tab-owner-log.png', q: '?tab=owner-log' },
  { file: 'follow-drawer.png', q: '?drawer=1' },
  { file: 'stage-check.png', q: '?stage=4' },
  { file: 'public-pool.png', q: '?lead=L-2026-0112' },
  { file: 'overdue-badge.png', q: '?lead=L-2026-0099' },
];

async function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.error('未找到构建产物 ' + path.join(DIST, 'index.html') + '，请先执行 npm run build。');
    process.exit(2);
  }
  const chrome = process.env.SHOT_CHROME;
  if (!chrome) {
    console.error('未设置 SHOT_CHROME：请把它指向本机 chrome / chromium 可执行文件后重试。');
    process.exit(2);
  }
  for (const d of OUTS) fs.mkdirSync(d, { recursive: true });

  const port = Number(process.env.SHOT_PORT || 5477);
  const host = process.env.SHOT_HOST || loopbackHost();
  const srv = await startServer(DIST, port, host);
  const base = 'http://' + (host || '') + ':' + port + '/';
  const browser = await chromium.launch({ executablePath: chrome, headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  const results = [];

  for (const shot of SHOTS) {
    await page.goto(base + shot.q, { waitUntil: 'networkidle' });
    // 阶段条件浮层要等 stage-check 的异步结果返回后再截
    if (shot.q.includes('stage=')) {
      await page.waitForSelector('[data-testid="stage-popover-4"]', { timeout: 5000 }).catch(() => {});
    }
    // 写跟进抽屉：先真实输入 4 个字，让「不足 10 字」提示与字数计数器同时入画
    if (shot.q.includes('drawer=1')) {
      await page.waitForSelector('[data-testid="follow-drawer"] textarea', { timeout: 5000 });
      await page.fill('[data-testid="follow-drawer"] textarea', '电话沟通');
      await page.waitForSelector('[data-testid="ineffective-hint"]', { timeout: 5000 });
    }
    await page.waitForTimeout(600);
    const buf = await page.screenshot({ fullPage: true });
    for (const dir of OUTS) fs.writeFileSync(path.join(dir, shot.file), buf);
    results.push({ file: shot.file, bytes: buf.length });
  }

  await browser.close();
  srv.close();
  console.log(JSON.stringify({ ok: true, out: OUTS, shots: results }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
