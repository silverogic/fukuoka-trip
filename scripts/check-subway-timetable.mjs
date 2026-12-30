// 후쿠오카시 교통국 지하철 시간표 오픈데이터 페이지의 파일 링크 변경을 감지한다.
// 또한 src/utils.ts의 decodeTimes와 짝을 이루는 encodeTimes 유틸을 제공한다.
// 사용법:
//   node scripts/check-subway-timetable.mjs [--update] [--json report.json] [--no-fail]
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const MATERIAL_URL = 'https://subway.city.fukuoka.lg.jp/subway/about/material.php';

// 분(자정 기준 오름차순 배열) -> SUBWAY_TIMETABLE 인코딩 문자열
export function encodeTimes(mins) {
  if (!mins.length) return '';
  let out = `${mins[0]}:`;
  for (let i = 1; i < mins.length; i++) {
    const delta = mins[i] - mins[i - 1];
    if (delta < 0 || delta > 90) {
      throw new Error(`인코딩 불가 간격(${delta}분): ${mins[i - 1]} -> ${mins[i]}`);
    }
    out += String.fromCharCode(delta + 35);
  }
  return out;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const statePath = path.join(root, 'scripts/subway-source.json');

  const args = process.argv.slice(2);
  const doUpdate = args.includes('--update');
  const noFail = args.includes('--no-fail');
  const jsonIdx = args.indexOf('--json');
  const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null;

  const res = await fetch(MATERIAL_URL, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; fukuoka-trip/1.0)' },
  });
  if (!res.ok) {
    console.error(`공식 페이지 조회 실패: HTTP ${res.status}`);
    process.exit(1);
  }
  const html = await res.text();

  // 시간표 관련 엑셀/ZIP/CSV 다운로드 링크 추출
  const links = [];
  const seen = new Set();
  for (const m of html.matchAll(/<a[^>]+href=["']([^"']+\.(?:xlsx?|zip|csv)(?:\?[^"']*)?)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = new URL(m[1], MATERIAL_URL).href;
    if (seen.has(href)) continue;
    seen.add(href);
    const label = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    links.push({ href, label });
  }
  links.sort((a, b) => a.href.localeCompare(b.href));

  const fingerprint = crypto
    .createHash('sha256')
    .update(JSON.stringify(links))
    .digest('hex')
    .slice(0, 16);

  const prev = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : null;
  const changed = !prev || prev.fingerprint !== fingerprint;

  const report = {
    checkedAt: new Date().toISOString(),
    sourceUrl: MATERIAL_URL,
    linkCount: links.length,
    previousFingerprint: prev?.fingerprint || null,
    currentFingerprint: fingerprint,
    changed,
    links,
  };

  if (doUpdate) {
    fs.writeFileSync(statePath, JSON.stringify({
      sourceUrl: MATERIAL_URL,
      updatedAt: report.checkedAt,
      fingerprint,
      links,
    }, null, 2) + '\n', 'utf8');
    console.log(`지하철 오픈데이터 기준선 저장 완료 (${links.length}개 링크, fingerprint=${fingerprint})`);
  } else if (changed) {
    console.log(`지하철 시간표 오픈데이터 변경 감지! (${prev?.fingerprint || '없음'} -> ${fingerprint}, 링크 ${links.length}개)`);
  } else {
    console.log(`지하철 시간표 오픈데이터 변경 없음 (fingerprint=${fingerprint}, 링크 ${links.length}개)`);
  }

  if (jsonOut) {
    fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2), 'utf8');
  }

  if (changed && !doUpdate && !noFail) {
    process.exit(1);
  }
}
