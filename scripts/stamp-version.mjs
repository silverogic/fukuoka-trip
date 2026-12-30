// 빌드 산출물(docs/*.js, docs/index.html)의 콘텐츠 해시를 계산해
// docs/index.html의 importmap/main.js 쿼리와 docs/sw.js의 CACHE 이름을 자동 갱신한다.
// 사용법:
//   node scripts/stamp-version.mjs          # 버전 자동 갱신
//   node scripts/stamp-version.mjs --check  # 최신 상태 여부만 검증 (CI용)
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'docs');
const checkOnly = process.argv.includes('--check');

const JS_FILES = ['data.js', 'utils.js', 'state.js', 'main.js'];

function hashFiles(relPaths) {
  const hash = crypto.createHash('sha256');
  for (const rel of relPaths) {
    const content = fs.readFileSync(path.join(docsDir, rel));
    hash.update(rel);
    hash.update('\0');
    hash.update(content);
    hash.update('\0');
  }
  return hash.digest('hex').slice(0, 10);
}

// 1. 컴파일된 JS 모듈 해시 -> docs/index.html 쿼리(?v=...) 갱신
const jsHash = hashFiles(JS_FILES);
const indexPath = path.join(docsDir, 'index.html');
const indexBefore = fs.readFileSync(indexPath, 'utf8');

let indexAfter = indexBefore;
for (const file of JS_FILES) {
  const re = new RegExp(`(\\./${file.replace('.', '\\.')}\\?v=)[^"'\\s>]+`, 'g');
  indexAfter = indexAfter.replace(re, `$1${jsHash}`);
}

const stale = [];
if (indexAfter !== indexBefore) {
  if (checkOnly) stale.push('docs/index.html');
  else fs.writeFileSync(indexPath, indexAfter, 'utf8');
}

// 2. 갱신된 index.html + manifest.json + JS 모듈 해시 -> docs/sw.js CACHE 갱신
const appHashObj = crypto.createHash('sha256');
appHashObj.update('index.html\0');
appHashObj.update(indexAfter);
appHashObj.update('\0');
for (const rel of ['manifest.json', ...JS_FILES]) {
  appHashObj.update(rel + '\0');
  appHashObj.update(fs.readFileSync(path.join(docsDir, rel)));
  appHashObj.update('\0');
}
const appHash = appHashObj.digest('hex').slice(0, 10);

const swPath = path.join(docsDir, 'sw.js');
const swBefore = fs.readFileSync(swPath, 'utf8');
const swAfter = swBefore.replace(
  /const CACHE = 'fukuoka-trip-[^']+';/,
  `const CACHE = 'fukuoka-trip-${appHash}';`
);

if (swAfter !== swBefore) {
  if (checkOnly) stale.push('docs/sw.js');
  else fs.writeFileSync(swPath, swAfter, 'utf8');
}

if (checkOnly) {
  if (stale.length) {
    console.error(`캐시 버전이 최신이 아닙니다: ${stale.join(', ')} (npm run build 실행 필요)`);
    process.exit(1);
  }
  console.log(`캐시 버전 최신 확인 완료 (js=${jsHash}, sw=${appHash})`);
} else {
  console.log(`캐시 버전 갱신 완료 (js=${jsHash}, sw=${appHash})`);
}
