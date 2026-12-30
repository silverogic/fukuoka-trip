# 후쿠오카 트립

후쿠오카 관광지·맛집·카페·근교 정보를 골라 나만의 일정을 조합하는 공용 여행 플래너입니다.

- 장소 카탈로그: 분류 필터, 권역·소요 시간·예상 비용 표시, 지도 링크
- 일정 빌더: 1~4일차에 장소 추가, 순서 조정, 총 소요 시간·예산 계산
- 공유 링크: 일정이 URL에 인코딩되어 그대로 공유 가능
- 교통·실용 정보: 공항 이동, 지하철, 다자이후·유후인 가는 법, 숙소 권역

## 개발

TypeScript로 작성되어 있습니다. 정적 데이터(장소·식당·기념품 등)는 `src/data.ts`, 전역 상태는 `src/state.ts`, 유틸은 `src/utils.ts`, 메인 로직은 `src/main.ts`에 있고 빌드 결과는 `docs/`에 생성됩니다.

`npm run build`를 실행하면 `tsc` 컴파일 후 `scripts/stamp-version.mjs`가 콘텐츠 해시를 계산해 `docs/index.html`의 `importmap`/`main.js` 쿼리와 `docs/sw.js`의 `CACHE` 이름을 자동으로 갱신합니다.

```bash
npm install
npm run build           # tsc 컴파일 + 캐시 버스팅 버전 자동 갱신
npm run check:version   # 캐시 버전 최신 여부만 검증
npm run check:images    # 외부 이미지 핫링크 응답 점검
npm run update:holidays # 일본 공식 공휴일(JP_HOLIDAYS) 갱신
npm run check:subway    # 후쿠오카 지하철 시간표 오픈데이터 변경 감지
npm run typecheck       # 타입 검사만
npm test                # build + jsdom 회귀·데이터 무결성 테스트 (tests/regression.mjs)
```

## 자동화 (GitHub Actions)

- **CI** (`.github/workflows/ci.yml`): `main` 푸시 및 PR 시 타입체크, 회귀·데이터 무결성 테스트, `docs/` 빌드 최신 여부를 자동 검증합니다.
- **GitHub Pages** (`.github/workflows/pages.yml`): Settings → Pages → Source를 **GitHub Actions**로 전환하면 `main` 푸시 시 자동 빌드·배포됩니다. (기존 `/docs` 브랜치 배포 모드에서도 CI 오류 없이 안전하게 대기합니다.)
- **Cloudflare Worker** (`.github/workflows/deploy-worker.yml`): `workers/ratings/**` 변경 시 자동 배포합니다. (`CLOUDFLARE_API_TOKEN`, 필요 시 `CLOUDFLARE_ACCOUNT_ID` 시크릿 필요)
- **Supabase 스키마** (`.github/workflows/supabase-schema.yml`): `supabase/schema.sql` 변경 시 자동 적용합니다. (`SUPABASE_DB_URL` 시크릿 필요)
- **외부 이미지 점검** (`.github/workflows/check-images.yml`): 매주 월요일 `data.ts`의 모든 외부 이미지 핫링크를 검사하고 깨진 링크가 있으면 이슈로 리포트합니다.
- **일본 공휴일 갱신** (`.github/workflows/update-holidays.yml`): 매년 1월 2일 공식 공휴일 데이터를 반영해 PR을 자동 생성합니다.
- **지하철 시간표 감지** (`.github/workflows/check-subway.yml`): 매월 1일 후쿠오카시 교통국 오픈데이터 페이지 변경을 감지해 이슈로 알립니다.


