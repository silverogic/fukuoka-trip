// docs/data.js의 모든 외부 이미지 핫링크(PLACE_IMAGES, RESTAURANTS, GENRE_IMAGES, SOUVENIR_IMAGES)
// 응답 상태를 점검한다.
// 사용법:
//   node scripts/check-images.mjs [--json report.json] [--no-fail]
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataUrl = pathToFileURL(path.join(root, 'docs/data.js')).href;
const data = await import(dataUrl);

const args = process.argv.slice(2);
const noFail = args.includes('--no-fail');
const jsonIdx = args.indexOf('--json');
const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null;

const entries = [];
for (const [id, url] of Object.entries(data.PLACE_IMAGES || {})) {
  entries.push({ source: `PLACE_IMAGES.${id}`, url });
}
for (const r of data.RESTAURANTS || []) {
  if (r.image) entries.push({ source: `RESTAURANTS[${r.name}].image`, url: r.image });
  if (r.menuImage) entries.push({ source: `RESTAURANTS[${r.name}].menuImage`, url: r.menuImage });
}
for (const [genre, url] of Object.entries(data.GENRE_IMAGES || {})) {
  entries.push({ source: `GENRE_IMAGES.${genre}`, url });
}
for (const [name, url] of Object.entries(data.SOUVENIR_IMAGES || {})) {
  entries.push({ source: `SOUVENIR_IMAGES.${name}`, url });
}

// URL 기준으로 중복 제거하되 출처 목록은 모두 보존
const byUrl = new Map();
for (const e of entries) {
  if (!e.url || !/^https?:\/\//.test(e.url)) continue;
  if (!byUrl.has(e.url)) byUrl.set(e.url, []);
  byUrl.get(e.url).push(e.source);
}

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; fukuoka-trip-linkcheck/1.0)',
  'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
};

async function probe(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { method, headers: HEADERS, redirect: 'follow', signal: controller.signal });
    // GET일 경우 본문 다운로드 최소화
    if (method === 'GET' && res.body) res.body.cancel().catch(() => {});
    return { ok: res.ok, status: res.status, contentType: res.headers.get('content-type') || '' };
  } catch (err) {
    return { ok: false, status: 0, error: err?.name === 'AbortError' ? 'timeout' : String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

async function checkUrl(url) {
  let res = await probe(url, 'HEAD');
  if (!res.ok && (res.status === 0 || res.status === 400 || res.status === 403 || res.status === 405 || res.status === 501)) {
    res = await probe(url, 'GET');
  }
  return res;
}

const urls = [...byUrl.keys()];
const broken = [];
let checked = 0;
const CONCURRENCY = 6;

async function worker(queue) {
  while (queue.length) {
    const url = queue.shift();
    const res = await checkUrl(url);
    checked++;
    if (!res.ok) {
      broken.push({
        url,
        sources: byUrl.get(url),
        status: res.status,
        error: res.error || `HTTP ${res.status}`,
      });
    }
  }
}

const queue = [...urls];
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker(queue)));

const report = {
  checkedAt: new Date().toISOString(),
  totalUrls: urls.length,
  brokenCount: broken.length,
  broken,
};

if (jsonOut) {
  fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2), 'utf8');
}

console.log(`이미지 링크 점검 완료: 총 ${urls.length}개 중 정상 ${urls.length - broken.length}개, 실패 ${broken.length}개`);
for (const b of broken) {
  console.log(`  FAIL [${b.error}] ${b.sources.join(', ')} -> ${b.url}`);
}

if (broken.length > 0 && !noFail) {
  process.exit(1);
}
