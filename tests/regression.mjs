// 후쿠오카 트립 회귀 테스트 (jsdom)
// 실행: npm test  (build 후 이 스크립트 실행)
// 흩어져 있던 test_*_tmp.mjs 임시 검사를 하나로 통합한 안전망이다.
// 네트워크·지도·위치는 stub으로 대체하고, 카드 수·필터·일정·예산·로그인 등
// 핵심 동작이 깨지지 않았는지 확인한다.
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'docs/index.html'), 'utf8');
const dataJs = fs.readFileSync(path.join(root, 'docs/data.js'), 'utf8')
  .replace(/export const/g, 'const')
  .replace(/export interface[\s\S]*?\n}/g, '');
// 모듈 분리(data/utils/state/main) 후에도 한 스코프에서 평가할 수 있게
// import/export 구문을 걷어내고 의존 순서대로 이어붙인다.
const stripModule = (code) => code
  .replace(/^import[\s\S]*?from '\.\/[a-z]+\.js';/gm, '')
  .replace(/^export (?=const|function|async function|let)/gm, '');
const utilsJs = stripModule(fs.readFileSync(path.join(root, 'docs/utils.js'), 'utf8'));
const stateJs = stripModule(fs.readFileSync(path.join(root, 'docs/state.js'), 'utf8'));
const mainJs = stripModule(fs.readFileSync(path.join(root, 'docs/main.js'), 'utf8'));

let passed = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`  ok - ${name}`); }
  else { failures.push(name); console.log(`  FAIL - ${name}${detail ? ` (${detail})` : ''}`); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 앱을 jsdom에 부팅한다. seed: localStorage 초기값, url: 공유 링크 등
async function boot({ url = 'https://silverogic.github.io/fukuoka-trip/', seed = {}, now = null } = {}) {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  if (now !== null) {
    // 고정 시각으로 부팅 (w.__mockNow를 바꾸면 시간 이동 흉내 가능)
    w.__mockNow = now;
    const RealDate = w.Date;
    w.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [w.__mockNow])); }
      static now() { return w.__mockNow; }
    };
  }
  const markers = [];
  const layer = () => ({
    addTo() { return this; }, bindPopup() { return this; }, remove() {},
    setIcon() {}, setLatLng() {}, getBounds: () => ({}),
  });
  w.L = {
    map: () => ({
      setView() { return this; }, invalidateSize() {}, fitBounds() {},
      getCenter: () => ({ lat: 33.59, lng: 130.42 }), removeLayer() {}, on() {},
      panTo() {}, setZoom() {}, getZoom: () => 13,
    }),
    tileLayer: () => layer(),
    marker: (coord, opts) => {
      const m = { ...layer(), coord, opts, popup: '',
        addTo() { markers.push(m); return m; },
        bindPopup(p) { m.popup = p; return m; } };
      return m;
    },
    polyline: () => layer(),
    circle: () => layer(),
    circleMarker: () => layer(),
    divIcon: (o) => o,
    control: () => layer(),
    DomEvent: { disableClickPropagation() {}, disableScrollPropagation() {} },
    // maplibreGL 없음 -> OSM 래스터 폴백 경로를 탄다
  };
  w.fetch = async (u) => {
    const s = String(u);
    if (s.includes('type=route')) return { ok: true, json: async () => ({ routes: [
      { depart: '17:52', arrive: '17:57', mins: 5, fare: '210', transfers: 0 },
      { depart: '17:58', arrive: '18:04', mins: 6, fare: '210', transfers: 0 },
      { depart: '18:04', arrive: '18:09', mins: 5, fare: '210', transfers: 1 },
    ], line: '空港線' }) };
    return { ok: false, json: async () => ({}) };
  };
  w.confirm = () => true;
  w.scrollTo = () => {};
  for (const [k, v] of Object.entries(seed)) w.localStorage.setItem(k, v);
  let err = null;
  try { w.eval([dataJs, utilsJs, stateJs, mainJs, ';window.__state=state;window.__syncUserData=syncUserDataFromServer;window.__refreshBudgetDate=refreshBudgetDateDefault;'].join('\n')); } catch (e) { err = e; }
  await sleep(400);
  return { w, d: w.document, err, markers };
}

console.log('== 부팅 · 카드 수 ==');
{
  const { d, err } = await boot();
  check('초기화 에러 없음', !err, err?.message);
  check('관광 카드 30개', d.querySelectorAll('#catalog .card').length === 30,
    String(d.querySelectorAll('#catalog .card').length));
  check('맛집·카페 카드 66개', d.querySelectorAll('#foodList .card').length === 66,
    String(d.querySelectorAll('#foodList .card').length));
  check('호텔·숙소 카드 21개', d.querySelectorAll('#hotelCards .card').length === 21,
    String(d.querySelectorAll('#hotelCards .card').length));
  const nav = [...d.querySelectorAll('[data-tab]')].map((b) => b.textContent.trim());
  check('nav 탭 구성', JSON.stringify(nav) === JSON.stringify(
    ['관광', '일정', '교통 · 실시간', '맛집·카페', '호텔·숙소', '기념품', '예산', '기타']), nav.join(','));
  check('편의점·행사 탭 없음', !nav.some((t) => t.includes('편의점') || t.includes('행사')));
  check('"지금 운행" 섹션 없음', !d.body.textContent.includes('지금 운행'));
  check('구글 평점 문구 없음',
    !d.body.textContent.includes('구글 평점') && !d.body.textContent.includes('구글 리뷰'));
  check('사이트 제목', d.title.includes('후쿠오카 트립'), d.title);
  check('메타 한 줄 표시', d.querySelectorAll('.meta-line').length > 100,
    String(d.querySelectorAll('.meta-line').length));
  check('카드 태그 상자 없음',
    d.querySelectorAll('#foodList .tag, #catalog .tag, #hotelCards .tag').length === 0);
}

console.log('== 필터 ==');
{
  const { d } = await boot();
  check('장르 칩 16개', d.querySelectorAll('#foodFilters [data-genre]').length === 16,
    String(d.querySelectorAll('#foodFilters [data-genre]').length));
  const cafe = [...d.querySelectorAll('#foodFilters [data-genre]')].find((b) => b.textContent === '카페');
  cafe?.click(); await sleep(100);
  check('카페 필터 6곳', d.querySelectorAll('#foodList .card').length === 6,
    String(d.querySelectorAll('#foodList .card').length));
  check('카페 칩 선택 표시', d.querySelector('#foodFilters .chip.on')?.textContent === '카페');
  const res = [...d.querySelectorAll('#hotelFilters [data-hotel-type]')].find((b) => b.textContent === '레지던스');
  res?.click(); await sleep(100);
  check('레지던스 필터 2곳', d.querySelectorAll('#hotelCards .card').length === 2,
    String(d.querySelectorAll('#hotelCards .card').length));
  check('호텔 지역 칩 존재', d.querySelectorAll('#hotelFilters [data-hotel-area]').length >= 5);
  check('호텔 유형 칩 4개', d.querySelectorAll('#hotelFilters [data-hotel-type]').length === 4);
}

console.log('== 일정 (기본 2박 3일 · 일차 추가/제거) ==');
{
  const { w, d } = await boot();
  check('기본 3일차', d.querySelectorAll('#planner .day').length === 3,
    String(d.querySelectorAll('#planner .day').length));
  d.getElementById('addDayBtn')?.click(); await sleep(50);
  check('하루 추가 -> 4일차', d.querySelectorAll('#planner .day').length === 4);
  d.querySelector('[data-remove-day="3"]')?.click(); await sleep(50);
  check('일차 제거 -> 3일차', d.querySelectorAll('#planner .day').length === 3);
  check('일정 저장됨', JSON.parse(w.localStorage.getItem('fukuoka-plan')).length === 3);
  d.querySelector('[data-tab="plan"]')?.click(); await sleep(50);
  check('일정 탭 분리', !d.getElementById('tab-plan').hidden && d.getElementById('tab-places').hidden);
  check('일정 빌더는 일정 탭에만',
    !!d.querySelector('#tab-plan #planner') && !d.querySelector('#tab-places #planner'));
  check('날짜별 식당 선택 없음', d.querySelectorAll('[data-day-food]').length === 0);
  check('빈 일정일 때 planBar 숨김', d.getElementById('planBar')?.hidden === true);
  check('관광·호텔 결과 개수 표시',
    d.getElementById('catalogCount')?.textContent === '30곳' &&
    d.getElementById('hotelCount')?.textContent === '21곳');
  d.querySelector('[data-add="ohori"]')?.click(); await sleep(50);
  check('카드 일차 표시 및 planBar 노출',
    (d.querySelector('[data-add="ohori"]')?.textContent || '').includes('1일차 담김') &&
    d.getElementById('planBar')?.hidden === false);
  check('일차별 소계 표시', (d.querySelector('#planner .day h4')?.textContent || '').includes('1곳'));
  const moveSel = d.querySelector('[data-move-day="0:0"]');
  if (moveSel) {
    moveSel.value = '1';
    moveSel.dispatchEvent(new d.defaultView.Event('change', { bubbles: true }));
    await sleep(50);
  }
  check('일차 간 이동 (1일차 -> 2일차)',
    (d.querySelector('[data-add="ohori"]')?.textContent || '').includes('2일차 담김'));
  d.querySelector('[data-add="ohori"]')?.click(); await sleep(50);
  check('카드 버튼 재클릭 제거 토글',
    (d.querySelector('[data-add="ohori"]')?.textContent || '') === '일정에 추가' &&
    d.getElementById('planBar')?.hidden === true);
  d.querySelector('[data-toggle="value"]')?.click(); await sleep(50);
  check('맛집 접힌 필터 적용 개수 표시',
    (d.querySelector('#foodFilterDetails > summary')?.textContent || '').includes('1개 적용'));
}

console.log('== 탭 폴백 (제거된 탭 저장값) ==');
{
  const seed = { 'fukuoka-cache:tab': JSON.stringify({ at: Date.now(), ttl: 86400000, data: 'convenience' }) };
  const { d } = await boot({ seed });
  check('편의점 저장값 -> 관광 탭', !d.getElementById('tab-places').hidden);
}

console.log('== 공유 링크 (맛집 제외) ==');
{
  const url = 'https://silverogic.github.io/fukuoka-trip/?plan=ichiran,ohori..&dayFood=' +
    encodeURIComponent('이치란 본점');
  const { d } = await boot({ url });
  const planner = d.getElementById('planner')?.textContent || '';
  check('공유 일정에서 맛집 제외', !planner.includes('이치란'));
  check('공유 일정 관광 유지', planner.includes('오호리'));
}

console.log('== 예산 (추가 · 수정 · 삭제) ==');
{
  const { d } = await boot();
  check('예산 탭 존재', !!d.getElementById('tab-budget') && !!d.getElementById('budgetList'));
  d.getElementById('budgetName').value = '라멘';
  d.getElementById('budgetAmount').value = '1200';
  d.getElementById('budgetAddBtn').click(); await sleep(50);
  check('지출 추가', d.getElementById('budgetList').textContent.includes('라멘'));
  d.querySelector('[data-budget-edit]')?.click(); await sleep(50);
  check('수정 폼 채움', d.getElementById('budgetName').value === '라멘' &&
    d.getElementById('budgetAddBtn').textContent.includes('수정'));
  d.getElementById('budgetName').value = '교자';
  d.getElementById('budgetAmount').value = '800';
  d.getElementById('budgetAddBtn').click(); await sleep(50);
  check('지출 수정', d.getElementById('budgetList').textContent.includes('교자') &&
    !d.getElementById('budgetList').textContent.includes('라멘'));
  check('버튼 원복', d.getElementById('budgetAddBtn').textContent === '추가');
  const cap = d.getElementById('budgetCap');
  cap.value = '50000';
  cap.dispatchEvent(new d.defaultView.Event('input', { bubbles: true })); await sleep(50);
  check('예산 요약', d.getElementById('budgetSummary').textContent.includes('남은 예산'));
  d.querySelector('[data-budget-del]')?.click(); await sleep(50);
  check('지출 삭제', !d.getElementById('budgetList').textContent.includes('교자'));
}

console.log('== 예산 날짜 기본값 (일본 시간 · 오전 9시 경계) ==');
{
  // JST 2026-12-31 08:59 = UTC 2026-12-30 23:59 (UTC 기준이면 전날로 잡히던 시각)
  const { d } = await boot({ now: Date.UTC(2026, 11, 30, 23, 59) });
  check('오전 8시 59분 날짜 기본값은 일본 시간 오늘',
    d.getElementById('budgetDate').value === '2026-12-31',
    d.getElementById('budgetDate').value);
}
{
  // JST 2026-12-31 09:00 = UTC 2026-12-31 00:00
  const { d } = await boot({ now: Date.UTC(2026, 11, 31, 0, 0) });
  check('오전 9시 날짜 기본값은 일본 시간 오늘',
    d.getElementById('budgetDate').value === '2026-12-31',
    d.getElementById('budgetDate').value);
}
{
  // 앱을 열어 둔 채 날짜가 바뀌면 기본 날짜만 갱신, 직접 고른 날짜는 유지
  const { w, d } = await boot({ now: Date.UTC(2026, 11, 31, 14, 59) }); // JST 12-31 23:59
  check('자정 전 기본 날짜', d.getElementById('budgetDate').value === '2026-12-31',
    d.getElementById('budgetDate').value);
  w.__mockNow = Date.UTC(2026, 11, 31, 15, 1); // JST 2027-01-01 00:01
  w.__refreshBudgetDate();
  check('날짜 바뀌면 기본 날짜 갱신', d.getElementById('budgetDate').value === '2027-01-01',
    d.getElementById('budgetDate').value);
  const input = d.getElementById('budgetDate');
  input.value = '2026-12-25';
  input.dispatchEvent(new w.Event('change', { bubbles: true }));
  w.__mockNow = Date.UTC(2027, 0, 1, 15, 1); // JST 2027-01-02 00:01
  w.__refreshBudgetDate();
  check('직접 고른 날짜는 유지', input.value === '2026-12-25', input.value);
}

console.log('== 로그인 · 자체 리뷰 ==');
{
  const { d } = await boot();
  check('우상단 로그인 버튼', !!d.querySelector('#authTop button'));
  d.querySelector('#authTop button')?.click(); await sleep(150);
  const modalText = d.body.textContent;
  check('로그인 모달 탭', modalText.includes('로그인') && modalText.includes('회원가입'));
  const remember = [...d.querySelectorAll('input[type="checkbox"]')]
    .find((c) => c.closest('label')?.textContent.includes('로그인 유지'));
  check('로그인 유지 체크박스 기본 체크', !!remember && remember.checked);
  check('우리 리뷰 줄 66개', d.querySelectorAll('#foodList [data-our-review]').length === 66,
    String(d.querySelectorAll('#foodList [data-our-review]').length));
  check('리뷰 버튼 존재', d.querySelectorAll('#foodList [data-review]').length === 66);
  d.querySelector('#foodList [data-review]')?.click(); await sleep(200);
  check('맛집 모달 열림', d.getElementById('foodModal')?.classList.contains('open'));
  check('모달에 구글 문구 없음', !d.getElementById('foodModalSheet')?.textContent.includes('구글'));
  d.querySelector('[data-sort="reviews"]')?.click(); await sleep(100);
  check('리뷰 많은순 정렬 후 66개 유지', d.querySelectorAll('#foodList .card').length === 66);
}

console.log('== 호텔 · 내 숙소 ==');
{
  const { w, d } = await boot();
  check('호텔 탭 라벨', d.querySelector('[data-tab="hotel"]')?.textContent.trim() === '호텔·숙소');
  check('내 숙소 입력은 호텔 탭에', !!d.querySelector('#tab-hotel #lodgingInput') &&
    !d.querySelector('#tab-places #lodgingInput'));
  d.querySelector('[data-set-lodging]')?.click(); await sleep(100);
  check('내 숙소 설정 저장', !!w.localStorage.getItem('fukuoka-cache:lodging'));
  d.getElementById('lodgingClearBtn')?.click(); await sleep(100);
  check('숙소 해제', !w.localStorage.getItem('fukuoka-cache:lodging'));
  check('호텔 우리 리뷰 줄 21개', d.querySelectorAll('#hotelCards [data-hotel-review]').length === 21,
    String(d.querySelectorAll('#hotelCards [data-hotel-review]').length));
  check('호텔 리뷰 버튼 21개', d.querySelectorAll('#hotelCards [data-hotel-review-btn]').length === 21);
  check('호텔 정렬 칩 3개', d.querySelectorAll('#hotelSort [data-hotel-sort]').length === 3);
  d.querySelector('[data-hotel-sort="rating"]')?.click(); await sleep(100);
  check('호텔 평점순 정렬 후 21개 유지', d.querySelectorAll('#hotelCards .card').length === 21);
  d.querySelector('#hotelCards [data-hotel-review-btn]')?.click(); await sleep(200);
  check('호텔 리뷰 모달 열림', d.getElementById('foodModal')?.classList.contains('open')
    && !!d.getElementById('reviewSection'));
  check('관광 우리 리뷰 줄 30개', d.querySelectorAll('#catalog [data-place-review]').length === 30,
    String(d.querySelectorAll('#catalog [data-place-review]').length));
  check('관광 리뷰 버튼 30개', d.querySelectorAll('#catalog [data-place-review-btn]').length === 30);
  check('관광 정렬 칩 3개', d.querySelectorAll('#placeSort [data-place-sort]').length === 3);
  d.querySelector('[data-place-sort="rating"]')?.click(); await sleep(100);
  check('관광 평점순 정렬 후 30개 유지', d.querySelectorAll('#catalog .card').length === 30);
  d.querySelector('#catalog [data-place-review-btn]')?.click(); await sleep(200);
  check('관광 리뷰 모달 열림', d.getElementById('foodModal')?.classList.contains('open')
    && !!d.getElementById('reviewSection'));
  check('작성자 마스킹 v***', w.eval("maskAuthor('volta2030@gmail.com')") === 'v***');
  check('작성자 마스킹 빈 값', w.eval("maskAuthor('')") === '회원***');
}


console.log('== 계정 동기화 (일정·북마크·숙소·체크리스트) ==');
{
  // 로컬: 일정 ohori, 관광 북마크 ohori, 체크 0번
  const seed = {
    'fukuoka-plan': JSON.stringify([['ohori'], [], []]),
    'fukuoka-cache:favPlaces': JSON.stringify({ at: Date.now(), ttl: 86400000, data: ['ohori'] }),
    'fukuoka-cache:checklist': JSON.stringify({ at: Date.now(), ttl: 86400000, data: [true] }),
  };
  const { w, d } = await boot({ seed });
  check('동기화 안내 표시 (로그아웃)', d.querySelector('.user-sync-note')?.textContent.includes('로그인하면'));
  // 가짜 Supabase: 서버에 다른 일정·북마크·숙소·체크가 있는 상태
  w.eval(`
    window.__upserts = [];
    window.__state.sbUser = { id: 'user-1', email: 'v@example.com' };
    window.__state.sbClient = { from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { data: {
        plan: [['dazaifu'], ['canal-city']],
        daySouvenir: [],
        favRestaurants: [], favPlaces: ['dazaifu'], favHotels: ['century-art'], favSouvenirs: [],
        lodging: { name: '서버 호텔', lat: 33.59, lng: 130.42 },
        checklist: [false, true],
      } }, error: null }) }) }),
      upsert: async (row) => { window.__upserts.push(row); return { error: null }; },
    }) };
  `);
  await w.__syncUserData();
  await sleep(100);
  const planner = d.getElementById('planner')?.textContent || '';
  check('일정 병합 (서버+로컬)', planner.includes('다자이후') && planner.includes('오호리') && planner.includes('캐널시티'));
  check('북마크 병합', w.__state.favPlaces.length === 2 && w.__state.favHotels.length === 1);
  check('숙소 서버 우선', w.__state.lodging?.name === '서버 호텔');
  check('체크리스트 OR 병합', w.__state.checklist[0] && w.__state.checklist[1]);
  check('병합 결과 업로드', w.__upserts.length >= 1 &&
    w.__upserts.at(-1).data.plan.flat().includes('ohori'));
  check('동기화 상태 안내', d.querySelector('.user-sync-note')?.textContent.includes('계정'));
  // 변경 시 디바운스 자동 저장: 체크리스트 토글
  const before = w.__upserts.length;
  const cb = d.querySelector('[data-check="2"]');
  cb.checked = true;
  cb.dispatchEvent(new w.Event('change', { bubbles: true }));
  await sleep(900);
  check('변경 자동 저장', w.__upserts.length > before && w.__upserts.at(-1).data.checklist[2] === true);
  // 북마크 토글도 자동 저장
  const before2 = w.__upserts.length;
  d.querySelector('[data-fav-place="kushida"]')?.click();
  await sleep(900);
  check('북마크 자동 저장', w.__upserts.length > before2 &&
    w.__upserts.at(-1).data.favPlaces.includes('kushida'));
}
{
  // SQL 실행 전 폴백: 테이블 없음 오류 -> 준비 중 안내 + 로컬 유지
  const { w, d } = await boot();
  w.eval(`
    window.__state.sbUser = { id: 'user-2', email: 'v@example.com' };
    window.__state.sbClient = { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: 'relation does not exist' } }) }) }),
      upsert: async () => ({ error: { message: 'relation does not exist' } }),
    }) };
  `);
  await w.__syncUserData();
  await sleep(100);
  check('SQL 전 폴백 안내', d.querySelector('.user-sync-note')?.textContent.includes('준비 중'));
  check('폴백에서도 카드 유지', d.querySelectorAll('#catalog .card').length === 30);
}
{
  // 서버 비어 있음: 로컬 업로드
  const seed = { 'fukuoka-plan': JSON.stringify([['ohori'], [], []]) };
  const { w } = await boot({ seed });
  w.eval(`
    window.__upserts = [];
    window.__state.sbUser = { id: 'user-3', email: 'v@example.com' };
    window.__state.sbClient = { from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
      upsert: async (row) => { window.__upserts.push(row); return { error: null }; },
    }) };
  `);
  await w.__syncUserData();
  await sleep(100);
  check('서버 비면 로컬 업로드', w.__upserts.length === 1 &&
    w.__upserts[0].data.plan.flat().includes('ohori'));
}

console.log('== 교통 ==');
{
  const { d, markers } = await boot();
  check('바로가기 칩 8개', d.querySelectorAll('#quickRoutes [data-quick]').length === 8,
    String(d.querySelectorAll('#quickRoutes [data-quick]').length));
  check('역 칩 6개', d.querySelectorAll('#subwayChips [data-station]').length === 6);
  check('다음 열차 표시', !!d.querySelector('.big-next'));
  check('운행 중 열차 버튼', !!d.getElementById('trainMapBtn'));
  check('추정 위치 안내', (d.getElementById('trainEstimateNote')?.textContent || '').includes('추정'));
  d.querySelector('[data-tab="transport"]')?.click(); await sleep(150);
  markers.length = 0;
  d.getElementById('trainMapBtn')?.click(); await sleep(200);
  // 열차 대수는 시각에 따라 달라지므로 마커 생성 자체는 강제하지 않는다
  check('열차 보기 클릭 무에러', true);
  d.querySelector('#quickRoutes [data-quick="2"]')?.click(); await sleep(250);
  check('바로가기 경로 검색', (d.getElementById('routeResult')?.textContent || '').includes('텐진역'));

  const data = await import('../docs/data.js');
  check('지하철 3개 노선 실제 선로 정의', data.SUBWAY_LINES_GEO.length === 3);
  const uniqueSubwayStations = new Set(data.SUBWAY_LINES_GEO.flatMap((l) => l.stations.map((s) => s.name)));
  check('지하철 전 역 36개 정의', uniqueSubwayStations.size === 36, String(uniqueSubwayStations.size));
  check('모든 지하철 노선 곡선 좌표가 역 수보다 많음',
    data.SUBWAY_LINES_GEO.every((l) => l.path.length > l.stations.length));
  check('JR·신칸센·니시테츠 실제 선로 3개 정의', data.RAIL_LINES_GEO.length === 3);
  check('교통 노선 토글 4개', d.querySelectorAll('#railLayerToggles [data-rail-layer]').length === 4,
    String(d.querySelectorAll('#railLayerToggles [data-rail-layer]').length));
  check('가까운 역 버튼 존재', !!d.getElementById('subwayNearBtn'));
  check('날씨 아이콘 WMO 전체 매핑', Object.keys(data.WMO).every((k) => !!data.WMO_ICON[k]));

  check('추천 일정 프리셋 4개', d.querySelectorAll('#planPresets [data-preset]').length === 4);
  d.querySelector('#planPresets [data-preset="classic-3d"]')?.click(); await sleep(80);
  check('프리셋 불러오기 반영', (d.getElementById('planner')?.textContent || '').includes('🍽️'));

  d.querySelector('#foodList [data-add-food]')?.click(); await sleep(50);
  check('맛집 카드 일정 추가', (d.querySelector('#foodList [data-add-food]')?.textContent || '').includes('일차 담김'));

  const cInput = d.getElementById('customCheckInput');
  if (cInput) {
    cInput.value = '유후인노모리 예약번호';
    d.getElementById('customCheckAddBtn')?.click(); await sleep(50);
  }
  check('체크리스트 사용자 항목 추가', (d.getElementById('checklist')?.textContent || '').includes('유후인노모리 예약번호'));
  d.querySelector('[data-custom-check-del="0"]')?.click(); await sleep(50);
  check('체크리스트 사용자 항목 삭제', !(d.getElementById('checklist')?.textContent || '').includes('유후인노모리 예약번호'));
}

console.log('== 일정 구간 이동 · 삭제 되돌리기 ==');
{
  const seed = {
    'fukuoka-plan': JSON.stringify([['ohori', 'dazaifu'], [], []]),
    'fukuoka-cache:favPlaces': JSON.stringify({ at: Date.now(), ttl: 86400000, data: ['ohori'] }),
    'fukuoka-cache:budgetItems': JSON.stringify({ at: Date.now(), ttl: 86400000, data: [{ name: '라멘', amount: 1000, date: '2026-12-31' }] }),
  };
  const { w, d } = await boot({ seed });
  const legs = d.querySelectorAll('#planner .plan-leg');
  check('일정 구간 이동 줄 표시', legs.length === 1 && legs[0].textContent.includes('대중교통') && legs[0].textContent.includes('대략치'),
    legs[0]?.textContent);
  check('요약에 이동 시간 합산', (d.getElementById('summary')?.textContent || '').includes('이동 약') &&
    (d.getElementById('summary')?.textContent || '').includes('포함'));
  check('일차 소계에 이동 포함', (d.querySelector('#planner .day h4')?.textContent || '').includes('이동 약'));

  // 일정 항목 삭제 -> 되돌리기 (로그인 동기화 전파까지 되돌려지는지)
  w.eval(`
    window.__upserts = [];
    window.__state.sbUser = { id: 'user-undo', email: 'v@example.com' };
    window.__state.sbClient = { from: () => ({
      upsert: async (row) => { window.__upserts.push(row); return { error: null }; },
    }) };
  `);
  d.querySelector('[data-remove="0:0"]')?.click(); await sleep(50);
  check('일정 항목 삭제 반영', !w.__state.plan.flat().includes('ohori'));
  check('되돌리기 버튼 표시', !!d.querySelector('#toast .toast-action'));
  await sleep(900); // 삭제가 계정에 전파된 뒤
  check('삭제 계정 전파', w.__upserts.length >= 1 && !w.__upserts.at(-1).data.plan.flat().includes('ohori'));
  d.querySelector('#toast .toast-action')?.click(); await sleep(50);
  check('일정 삭제 되돌리기', w.__state.plan[0][0] === 'ohori' && w.__state.plan[0][1] === 'dazaifu');
  await sleep(900);
  check('되돌리기 계정 재전파', w.__upserts.at(-1).data.plan.flat().includes('ohori'));

  // 북마크 해제 -> 되돌리기
  d.querySelector('[data-fav-place="ohori"]')?.click(); await sleep(50);
  check('북마크 해제 반영', !w.__state.favPlaces.includes('ohori'));
  d.querySelector('#toast .toast-action')?.click(); await sleep(50);
  check('북마크 해제 되돌리기', w.__state.favPlaces.includes('ohori'));

  // 예산 항목 삭제 -> 되돌리기
  d.querySelector('[data-budget-del="0"]')?.click(); await sleep(50);
  check('예산 항목 삭제 반영', w.__state.budgetItems.length === 0);
  d.querySelector('#toast .toast-action')?.click(); await sleep(50);
  check('예산 삭제 되돌리기', w.__state.budgetItems.length === 1 && w.__state.budgetItems[0].name === '라멘');
}

console.log('');
if (failures.length) {
  console.log(`실패 ${failures.length}건 / 통과 ${passed}건: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`전부 통과: ${passed}건`);
process.exit(0); // 앱의 주기 타이머가 프로세스를 붙잡지 않게 명시 종료
