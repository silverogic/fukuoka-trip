// 일본 공식 공휴일(holidays-jp API / 내각부 CSV 폴백)을 받아
// src/data.ts의 JP_HOLIDAYS를 올해~내년 기준으로 자동 갱신한다.
// 사용법:
//   node scripts/update-holidays.mjs [--years 2026,2027]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataTsPath = path.join(root, 'src/data.ts');

const args = process.argv.slice(2);
const yearsIdx = args.indexOf('--years');
const nowYear = new Date().getUTCFullYear();
const targetYears = new Set(
  yearsIdx >= 0 && args[yearsIdx + 1]
    ? args[yearsIdx + 1].split(',').map((y) => y.trim())
    : [String(nowYear), String(nowYear + 1)]
);

async function fetchHolidays() {
  // 1차: holidays-jp JSON API (내각부 공식 공휴일 미러)
  try {
    const res = await fetch('https://holidays-jp.github.io/api/v1/date.json', {
      headers: { 'User-Agent': 'fukuoka-trip/1.0' },
    });
    if (res.ok) {
      const json = await res.json();
      return Object.keys(json).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
    }
  } catch {}

  // 2차 폴백: 일본 내각부 공식 CSV (YYYY/M/D,명칭)
  const res = await fetch('https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv', {
    headers: { 'User-Agent': 'fukuoka-trip/1.0' },
  });
  if (!res.ok) throw new Error(`공휴일 데이터 조회 실패: HTTP ${res.status}`);
  const text = await res.text();
  const dates = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2}),/);
    if (m) {
      dates.push(`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`);
    }
  }
  return dates;
}

const allDates = await fetchHolidays();
const filtered = [...new Set(allDates)]
  .filter((d) => targetYears.has(d.slice(0, 4)))
  .sort();

if (filtered.length === 0) {
  console.error(`대상 연도(${[...targetYears].join(', ')}) 공휴일 데이터를 찾지 못했습니다.`);
  process.exit(1);
}

const before = fs.readFileSync(dataTsPath, 'utf8');
const pattern = /export const JP_HOLIDAYS = new Set\("[^"]*"\.split\(" "\)\);/;
if (!pattern.test(before)) {
  console.error('src/data.ts에서 JP_HOLIDAYS 정의를 찾지 못했습니다.');
  process.exit(1);
}

const replacement = `export const JP_HOLIDAYS = new Set("${filtered.join(' ')}".split(" "));`;
const after = before.replace(pattern, replacement);

if (after === before) {
  console.log(`JP_HOLIDAYS 변경 없음 (${[...targetYears].join(', ')}년, ${filtered.length}일)`);
} else {
  fs.writeFileSync(dataTsPath, after, 'utf8');
  console.log(`JP_HOLIDAYS 갱신 완료 (${[...targetYears].join(', ')}년, ${filtered.length}일)`);
}
