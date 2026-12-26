# 후쿠오카 여행 정보

후쿠오카 관광지·맛집·카페·근교 정보를 골라 나만의 일정을 조합하는 공용 여행 플래너입니다.

- 장소 카탈로그: 분류 필터, 권역·소요 시간·예상 비용 표시, 지도 링크
- 일정 빌더: 1~4일차에 장소 추가, 순서 조정, 총 소요 시간·예산 계산
- 공유 링크: 일정이 URL에 인코딩되어 그대로 공유 가능
- 교통·실용 정보: 공항 이동, 지하철, 다자이후·유후인 가는 법, 숙소 권역

빌드 없는 정적 HTML 한 파일(`index.html`)로 동작합니다. GitHub Pages로 배포하세요.

## 개발

TypeScript로 작성되어 있습니다. 정적 데이터(장소·식당·기념품 등)는 `src/data.ts`, 로직은 `src/main.ts`에 있고 빌드 결과는 `docs/`에 생성됩니다. 배포 버전을 올릴 때는 `docs/index.html`의 `main.js`와 importmap `data.js` 쿼리를 같이 올려주세요.

```bash
npm install
npm run build      # src/main.ts -> docs/main.js
npm run typecheck  # 타입 검사만
```

GitHub Pages는 main 브랜치의 `/docs` 폴더를 배포하도록 설정하세요.
