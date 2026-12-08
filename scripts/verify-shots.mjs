#!/usr/bin/env node
// 离线证据完整性校验：只读文件、只算字节数与 SHA-256。
// 不联网、不启浏览器、不需要任何第三方依赖，可在干净 clone 里直接运行。
// 用法：node scripts/verify-shots.mjs [--manifest <路径>]
// 退出码：0 = 全部一致；1 = 存在 MISSING / BYTES / SHA256 差异。

import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');

// 允许用 --manifest 指定清单，默认取仓库内 docs/checks/shots-manifest.json
const argv = process.argv.slice(2);
const mi = argv.indexOf('--manifest');
const manifestPath = mi >= 0 && argv[mi + 1]
  ? resolve(process.cwd(), argv[mi + 1])
  : join(repoRoot, 'docs', 'checks', 'shots-manifest.json');

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

let entries;
try {
  entries = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch (err) {
  console.error(`MANIFEST ${manifestPath}: ${err.message}`);
  process.exit(1);
}
if (!Array.isArray(entries) || entries.length === 0) {
  console.error(`MANIFEST ${manifestPath}: 清单为空或格式不是数组`);
  process.exit(1);
}

let bad = 0;
for (const item of entries) {
  const file = item && item.file;
  if (!file) {
    console.error('MANIFEST 条目缺少 file 字段');
    bad += 1;
    continue;
  }
  const abs = join(repoRoot, file);
  let stat;
  try {
    stat = statSync(abs);
  } catch {
    console.error(`MISSING ${file}`);
    bad += 1;
    continue;
  }
  // 先比字节数，省去大文件的哈希计算
  if (stat.size !== item.bytes) {
    console.error(`BYTES   ${file} 期望 ${item.bytes} 实际 ${stat.size}`);
    bad += 1;
    continue;
  }
  const actual = sha256(readFileSync(abs));
  if (actual !== item.sha256) {
    console.error(`SHA256  ${file} 期望 ${item.sha256} 实际 ${actual}`);
    bad += 1;
  }
}

if (bad > 0) {
  console.error(`${bad}/${entries.length} evidence files failed verification`);
  process.exit(1);
}
// 数字取清单长度，新增截图后无需改脚本
console.log(`${entries.length}/${entries.length} evidence files verified`);
process.exit(0);
