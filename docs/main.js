"use strict";
const PLACES = [
    // id, 이름, 분류, 권역, 소요시간(분), 예산(엔, 1인), 설명, 지도검색어
    ['dazaifu', '다자이후 텐만구', '관광', '근교', 180, 1500, '학문의 신을 모신 신사. 참배길 우메가에모치와 스타벅스 다자이후점이 유명해요.', '太宰府天満宮', 33.521, 130.535],
    ['ohori', '오호리 공원', '관광', '서쪽', 90, 0, '호수를 둘러싼 산책 공원. 후쿠오카 성터·미술관과 함께 돌기 좋아요.', '大濠公園', 33.586, 130.379],
    ['fukuoka-tower', '후쿠오카 타워 & 모모치 해변', '관광', '서쪽', 120, 800, '234m 타워 전망대와 인공 해변. 해 질 무렵이 가장 예뻐요.', '福岡タワー', 33.593, 130.352],
    ['canal-city', '캐널시티 하카타', '쇼핑', '하카타', 120, 0, '운하가 흐르는 복합몰. 분수 쇼와 라멘 스타디움이 있어요.', 'キャナルシティ博多', 33.589, 130.411],
    ['kushida', '구시다 신사 & 하카타 마치야', '관광', '하카타', 60, 200, '하카타 기온 야마카사 축제의 중심 신사. 옛 거리 전시관과 붙어 있어요.', '櫛田神社', 33.593, 130.41],
    ['nakasu-yatai', '나카스 야타이 거리', '맛집', '나카스', 90, 3000, '강변 포장마차 거리. 라멘·꼬치·교자를 밤공기와 함께 즐겨요.', '中洲屋台', 33.594, 130.406],
    ['ichiran', '이치란 본점', '맛집', '나카스', 60, 1200, '돈코츠 라멘의 대표. 본점 건물 자체가 명소예요. 웨이팅 주의.', '一蘭 本社総本店', 33.594, 130.404],
    ['shinshin', '신신 라멘', '맛집', '하카타', 45, 1000, '현지인이 꼽는 하카타 라멘. 하카타역 데이토스 지점이 편해요.', '博多らーめん ShinShin', 33.59, 130.42],
    ['motsunabe', '모츠나베 오오야마', '맛집', '하카타', 90, 3500, '곱창 전골 모츠나베 전문점. 된장 맛이 대표 메뉴예요.', 'もつ鍋おおやま', 33.59, 130.421],
    ['mizutaki', '미즈타키 하나미도리', '맛집', '하카타', 90, 4000, '닭 육수 전골 미즈타키. 담백한 국물 코스로 즐겨요.', '水炊き 華味鳥', 33.592, 130.418],
    ['sushi', '하카타 스시 (효탄스시 등)', '맛집', '텐진', 60, 3000, '신선한 규슈 생선 스시. 텐진 지하상가·솔라리아 주변에 선택지가 많아요.', 'ひょうたん寿司 天神', 33.59, 130.398],
    ['tenjin-underground', '텐진 지하상가', '쇼핑', '텐진', 90, 0, '150개 이상 점포가 이어진 지하 거리. 비 오는 날 쇼핑 코스로 좋아요.', '天神地下街', 33.59, 130.399],
    ['daimyo', '다이묘 거리 카페·빈티지', '카페', '텐진', 90, 1500, '개성 있는 카페와 빈티지숍이 모인 골목. 텐진에서 걸어서 이동해요.', '大名 福岡 カフェ', 33.588, 130.395],
    ['yanagibashi', '야나기바시 시장', '맛집', '하카타', 60, 2000, '하카타의 부엌이라 불리는 재래시장. 해산물 덮밥과 반찬 구경이 재미있어요.', '柳橋連合市場', 33.587, 130.405],
    ['hakata-station', '하카타역 & 아뮤플라자', '쇼핑', '하카타', 90, 0, '기념품·디저트·식당이 모인 역 빌딩. 옥상 정원 츠바메노모리도 있어요.', '博多駅 アミュプラザ', 33.59, 130.42],
    ['marine-world', '마린월드 우미노나카미치', '관광', '동쪽', 240, 2500, '규슈 최대급 수족관. 돌고래 쇼와 해변 공원을 함께 즐겨요.', 'マリンワールド海の中道', 33.663, 130.363],
    ['nanzoin', '난조인 와불상', '관광', '근교', 180, 1000, '세계 최대급 청동 와불. 하카타역에서 JR로 약 25분, 산속 사찰 산책 코스예요.', '南蔵院', 33.632, 130.568],
    ['yufuin', '유후인 당일치기', '근교', '근교', 480, 12000, '온천 마을과 긴린코 호수. 특급 유후인노모리 또는 고속버스로 이동해요.', '由布院', 33.266, 131.36],
    ['beppu', '벳푸 지옥온천 순례', '근교', '근교', 480, 11000, '색색의 온천 지옥을 도는 코스. 유후인과 묶는 일정도 가능해요.', '別府 地獄めぐり', 33.284, 131.491],
    ['itoshima', '이토시마 해안 드라이브', '근교', '서쪽', 360, 6000, '카페와 해변이 이어지는 반도. 렌터카나 버스+자전거 조합이 좋아요.', '糸島', 33.556, 130.195],
    ['paypay-dome', '페이페이돔 & 보스 이조', '관광', '서쪽', 180, 3000, '야구장 투어와 체험 시설. 후쿠오카 타워와 같은 권역이라 묶기 좋아요.', 'みずほPayPayドーム', 33.595, 130.362],
    ['kego-park', '케고공원 & 텐진 산책', '관광', '텐진', 45, 0, '텐진 중심의 작은 공원. 쇼핑 사이 쉬어가기 좋아요.', '警固公園', 33.588, 130.398],
    ['ramen-stadium', '캐널시티 라멘 스타디움', '맛집', '하카타', 60, 1200, '전국 라멘 가게가 모인 푸드코트. 여러 맛을 비교하기 좋아요.', 'ラーメンスタジアム', 33.589, 130.412],
    ['dessert', '하카타 디저트 (아마오우 딸기)', '카페', '하카타', 45, 1500, '후쿠오카 특산 아마오우 딸기 디저트. 겨울~봄 시즌이 제철이에요.', 'あまおう スイーツ 博多', 33.591, 130.419],
    ['karato', '가라토 시장 (시모노세키)', '맛집', '시모노세키', 120, 3000, '복어와 해산물이 유명한 시장. 주말 스시 바자르가 인기예요.', '唐戸市場', 33.957, 130.946],
    ['akama', '아카마 신궁 (시모노세키)', '관광', '시모노세키', 45, 0, '붉은 용궁 같은 문이 인상적인 신사. 가라토 시장과 붙어 있어요.', '赤間神宮', 33.959, 130.949],
    ['kanmon-tunnel', '칸몬 해저터널 도보 횡단', '관광', '시모노세키', 60, 0, '바다 밑을 걸어서 규슈(모지)까지 건너는 터널. 중간에 현 경계 표시가 있어요.', '関門トンネル人道', 33.961, 130.957],
    ['mojiko', '모지코 레트로 (기타큐슈)', '관광', '시모노세키', 150, 2000, '레트로 항구 마을. 야키카레와 바나나 디저트, 전망대가 유명해요.', '門司港レトロ', 33.944, 130.962],
    ['shimonoseki-ferry', '부관훼리 부산↔시모노세키', '근교', '시모노세키', 720, 90000, '밤 배로 이동하는 국제 페리. 연말연시 등 휴항 기간이 있으니 운항 일정을 확인하세요.', '下関港 国際ターミナル', 33.953, 130.925],
    ['kumamoto-castle', '구마모토 성', '관광', '구마모토', 120, 800, '일본 3대 명성 중 하나. 지진 복원 후 천수각 내부 전시가 새로워졌어요.', '熊本城', 32.806, 130.706],
    ['suizenji', '스이젠지 조주엔', '관광', '구마모토', 60, 400, '후지산 축소 조경을 담은 일본 정원. 말차와 함께 쉬기 좋아요.', '水前寺成趣園', 32.791, 130.734],
    ['aso', '아소산 나카다케 화구', '근교', '구마모토', 360, 6000, '세계 최대급 칼데라와 활화산 화구. 가스 규제 시 접근이 제한돼요.', '阿蘇中岳火口', 32.884, 131.104],
    ['kurokawa', '구로카와 온천', '근교', '구마모토', 480, 15000, '노천탕 순례로 유명한 온천 마을. 입탕 수건 패스가 있어요.', '黒川温泉', 33.078, 131.144],
    ['shimotori', '시모토리·가미토리 상점가', '쇼핑', '구마모토', 90, 0, '구마모토 중심 아케이드 상점가. 맛집과 기념품이 모여 있어요.', '下通商店街 熊本', 32.803, 130.708],
    ['kumamoto-ramen', '구마모토 라멘 (고쿠테이 등)', '맛집', '구마모토', 45, 1000, '마늘 기름이 특징인 구마모토 라멘. 말고기 사시미도 지역 명물이에요.', 'こむらさき 熊本', 32.800, 130.705],
].map(([id, name, cat, area, mins, cost, desc, query, lat, lng]) => ({ id, name, cat, area, mins, cost, desc, query, lat, lng }));
// ---- 맛집 웨이팅·예약 정보 ----
const FOOD_TIPS = {
    ichiran: { wait: '주말 점심 웨이팅 30분~1시간. 오픈 직후나 밤 10시 이후가 한산해요.' },
    shinshin: { wait: '점심 피크 웨이팅 15~30분. 하카타역 지점은 회전이 빨라요.' },
    motsunabe: { wait: '저녁 시간대 예약 권장.', reserve: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('もつ鍋おおやま 予約') },
    mizutaki: { wait: '코스 요리는 예약 권장.', reserve: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('華味鳥 予約') },
    sushi: { wait: '오픈 전 줄이 생겨요. 11시 오픈 직후 방문 추천.' },
    'nakasu-yatai': { wait: '금·토 밤이 가장 붐벼요. 현금 준비, 1인 1음료가 기본 매너예요.' },
    'ramen-stadium': { wait: '점심 피크에도 비교적 빨리 앉을 수 있어요.' },
    karato: { wait: '주말 스시 바자르는 오전 일찍 가야 종류가 많아요. 금~일 중심 운영.' },
    'kumamoto-ramen': { wait: '점심 웨이팅 10~20분 수준.' },
};
const DAY_COLORS = ['#6366f1', '#38bdf8', '#34d399', '#fbbf24'];
let jpyRate = 0;
const RATINGS_WORKER = 'https://fukuoka-ratings.silverogic.workers.dev';
let lodging = null;
let favRestaurants = [];
let favPlaces = [];
let souvenirMap = null;
let foodMap = null;
let foodMarkers = [];
let transportMap = null;
let transportLine = null;
let transportMarkers = [];
const CATS = ['전체', '관광', '맛집', '카페', '쇼핑', '근교'];
const DAYS = 4;
let activeCat = '전체';
let plan = Array.from({ length: DAYS }, () => []);
function loadPlan() {
    try {
        const fromUrl = new URLSearchParams(location.search).get('plan');
        if (fromUrl) {
            const ids = fromUrl.split('.').map(s => s ? s.split(',') : []);
            plan = Array.from({ length: DAYS }, (_, i) => (ids[i] || []).filter((id) => PLACES.some(p => p.id === id)));
            return;
        }
        const saved = JSON.parse(localStorage.getItem('fukuoka-plan') || 'null');
        if (Array.isArray(saved))
            plan = Array.from({ length: DAYS }, (_, i) => (saved[i] || []).filter((id) => PLACES.some(p => p.id === id)));
    }
    catch (e) { }
}
function savePlan() {
    try {
        localStorage.setItem('fukuoka-plan', JSON.stringify(plan));
    }
    catch (e) { }
}
function fmtTime(mins) {
    const h = Math.floor(mins / 60), m = mins % 60;
    return h ? (m ? `${h}시간 ${m}분` : `${h}시간`) : `${m}분`;
}
function renderFilters() {
    document.getElementById('filters').innerHTML = CATS.map(c => `<button class="chip ${c === activeCat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('');
    document.querySelectorAll('.chip').forEach(b => b.onclick = () => { activeCat = b.dataset.cat; renderFilters(); renderCatalog(); renderMarkers(); });
}
let searchText = '';
function visiblePlaces() {
    const q = searchText.trim().toLowerCase();
    return PLACES.filter(p => (activeCat === '전체' || p.cat === activeCat)
        && (!q || (p.name + p.cat + p.area + p.desc).toLowerCase().includes(q)));
}
function renderCatalog() {
    const inPlan = new Set(plan.flat());
    const list = visiblePlaces();
    document.getElementById('catalog').innerHTML = (list.length ? list : [])
        .map(p => `
    <article class="card" data-place-card="${p.id}">
      <div class="row"><h3 style="flex:1">${p.name}</h3><button class="icon-btn" data-fav-place="${p.id}" aria-label="찜하기" style="font-size:20px;color:${typeof favPlaces !== 'undefined' && favPlaces.includes(p.id) ? '#f472b6' : 'var(--muted)'}">${typeof favPlaces !== 'undefined' && favPlaces.includes(p.id) ? '♥' : '♡'}</button></div>
      <div class="meta">
        <span class="tag">${p.cat}</span><span class="tag">${p.area}</span>
        <span class="tag">약 ${fmtTime(p.mins)}</span>
        <span class="tag">${p.cost ? '¥' + p.cost.toLocaleString() + '~' : '무료'}</span>${lodgingDist(p.lat, p.lng)}
      </div>
      <p class="desc">${p.desc}</p>
      ${FOOD_TIPS[p.id] ? `<div class="wait">⏱ ${FOOD_TIPS[p.id].wait}${FOOD_TIPS[p.id].reserve ? ` <a class="map" target="_blank" rel="noreferrer" href="${FOOD_TIPS[p.id].reserve}">예약 정보 ↗</a>` : ''}</div>` : ''}
      <div class="row">
        <select id="day-${p.id}" aria-label="날짜 선택">
          ${Array.from({ length: DAYS }, (_, i) => `<option value="${i}">${i + 1}일차</option>`).join('')}
        </select>
        <button class="add ${inPlan.has(p.id) ? 'added' : ''}" data-add="${p.id}">${inPlan.has(p.id) ? '담김 ✓' : '일정에 추가'}</button>
      </div>
      <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.query)}">지도에서 보기 ↗</a>
    </article>`).join('');
    document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
        const id = b.dataset.add;
        const day = Number(document.getElementById('day-' + id).value);
        if (!plan.flat().includes(id)) {
            plan[day].push(id);
            toast(`${day + 1}일차에 추가했어요.`);
        }
        savePlan();
        renderCatalog();
        renderPlanner();
    });
}
function renderPlanner() {
    document.getElementById('planner').innerHTML = plan.map((ids, d) => `
    <div class="day"><h4><span class="day-dot" style="background:${DAY_COLORS[d]}"></span>${d + 1}일차</h4>
      ${ids.length ? ids.map((id, i) => {
        const p = PLACES.find(x => x.id === id);
        return `<div class="plan-item"><span>${p.name} <small style="color:var(--muted)">${p.area} · ${fmtTime(p.mins)}</small></span>
          <button class="icon-btn" data-move="${d}:${i}:-1" aria-label="위로">↑</button>
          <button class="icon-btn" data-move="${d}:${i}:1" aria-label="아래로">↓</button>
          <button class="icon-btn" data-remove="${d}:${i}" aria-label="삭제">✕</button></div>`;
    }).join('') : '<div class="empty">아직 비어 있어요. 왼쪽에서 장소를 골라 추가해보세요.</div>'}
    </div>`).join('');
    document.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => {
        const [d, i] = b.dataset.remove.split(':').map(Number);
        plan[d].splice(i, 1);
        savePlan();
        renderCatalog();
        renderPlanner();
    });
    document.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
        const [d, i, dir] = b.dataset.move.split(':').map(Number);
        const j = i + dir;
        if (j < 0 || j >= plan[d].length)
            return;
        [plan[d][i], plan[d][j]] = [plan[d][j], plan[d][i]];
        savePlan();
        renderPlanner();
    });
    const all = plan.flat().map(id => PLACES.find(p => p.id === id));
    const totalMins = all.reduce((s, p) => s + p.mins, 0);
    const totalCost = all.reduce((s, p) => s + p.cost, 0);
    const areas = [...new Set(all.map(p => p.area))];
    document.getElementById('summary').innerHTML = all.length
        ? `총 <b>${all.length}곳</b> · 예상 소요 <b>${fmtTime(totalMins)}</b> (이동 시간 제외)<br>
       예상 비용 <b>¥${totalCost.toLocaleString()}~</b> (1인, 교통·숙박 제외)<br>
       동선 권역: ${areas.join(' · ')}${areas.length > 2 ? '<br><span style="color:var(--warn)">권역이 넓어요. 같은 권역끼리 하루에 묶으면 이동이 줄어요.</span>' : ''}`
        : '장소를 추가하면 총 소요 시간과 예상 비용을 계산해줘요.';
    if (document.getElementById('routeLineToggle')?.checked)
        drawRouteLines();
}
document.getElementById('shareBtn').onclick = async () => {
    const encoded = plan.map(ids => ids.join(',')).join('.');
    const url = `${location.origin}${location.pathname}?plan=${encoded}`;
    try {
        await navigator.clipboard.writeText(url);
        toast('공유 링크를 복사했어요.');
    }
    catch (e) {
        prompt('아래 링크를 복사하세요.', url);
    }
};
document.getElementById('printBtn').onclick = () => window.print();
document.getElementById('clearBtn').onclick = () => {
    if (confirm('일정을 모두 지울까요?')) {
        plan = Array.from({ length: DAYS }, () => []);
        savePlan();
        renderCatalog();
        renderPlanner();
    }
};
const WMO = { 0: '맑음', 1: '대체로 맑음', 2: '부분적으로 흐림', 3: '흐림', 45: '안개', 48: '안개', 51: '이슬비', 53: '이슬비', 55: '이슬비', 61: '약한 비', 63: '비', 65: '강한 비', 71: '약한 눈', 73: '눈', 75: '강한 눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 95: '뇌우' };
async function loadRealtime() {
    const cachedWeather = cacheGet('weather');
    if (cachedWeather)
        document.getElementById('weather').innerHTML = cachedWeather;
    const cachedFx = cacheGet('fx');
    if (cachedFx)
        document.getElementById('fx').innerHTML = cachedFx;
    const cities = [['후쿠오카', 33.59, 130.42], ['시모노세키', 33.96, 130.94], ['구마모토', 32.80, 130.71]];
    try {
        const rows = await Promise.all(cities.map(async ([name, lat, lon]) => {
            const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=1`);
            const d = await r.json();
            return `${name}: <b>${d.current.temperature_2m}°C</b> (체감 ${d.current.apparent_temperature}°C) ${WMO[d.current.weather_code] || ''}<br>오늘 ${d.daily.temperature_2m_min[0]}~${d.daily.temperature_2m_max[0]}°C · 강수확률 ${d.daily.precipitation_probability_max[0]}%`;
        }));
        const weatherHtml = rows.join('<hr style="border-color:var(--line)">') + '<br><small style="color:var(--muted)">Open-Meteo 실시간 · ' + new Date().toLocaleTimeString('ko-KR') + ' 기준</small>';
        document.getElementById('weather').innerHTML = weatherHtml;
        cacheSet('weather', weatherHtml, 30 * 60 * 1000);
    }
    catch (e) {
        document.getElementById('weather').textContent = '날씨를 불러오지 못했어요.';
    }
    try {
        const r = await fetch('https://open.er-api.com/v6/latest/JPY');
        const d = await r.json();
        const krw100 = d.rates.KRW * 100;
        jpyRate = d.rates.KRW;
        cacheSet('jpyRate', jpyRate, 60 * 60 * 1000);
        const fxHtml = `100엔 = <b>${krw100.toLocaleString(undefined, { maximumFractionDigits: 1 })}원</b><br>1,000엔 = ${Math.round(d.rates.KRW * 1000).toLocaleString()}원 · 10,000엔 = ${Math.round(d.rates.KRW * 10000).toLocaleString()}원<br><small style="color:var(--muted)">기준 ${d.time_last_update_utc}</small>`;
        document.getElementById('fx').innerHTML = fxHtml;
        cacheSet('fx', fxHtml, 60 * 60 * 1000);
    }
    catch (e) {
        document.getElementById('fx').textContent = '환율을 불러오지 못했어요.';
    }
}
loadRealtime();
let map = null;
let markers = [];
let markerById = {};
let foodMarkerByName = {};
function initMap() {
    if (typeof L === 'undefined')
        return;
    map = L.map('map').setView([33.62, 130.55], 9);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors', maxZoom: 18
    }).addTo(map);
    renderMarkers();
    addAirportMarker(map);
}
function renderMarkers() {
    if (!map)
        return;
    markers.forEach(m => m.remove());
    markerById = {};
    markers = visiblePlaces().filter(p => p.lat).map(p => {
        const isFavP = typeof favPlaces !== 'undefined' && favPlaces.includes(p.id);
        const favIcon = isFavP ? L.divIcon({ className: '', html: '<div style="background:#ec4899;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:15px;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.5)">♥</div>', iconSize: [30, 30] }) : undefined;
        const m = L.marker([p.lat, p.lng], favIcon ? { icon: favIcon } : {}).addTo(map)
            .bindPopup(`<b>${p.name}</b><br>${p.area} · 약 ${fmtTime(p.mins)}<br><button onclick="addFromMap('${p.id}')" style="margin-top:6px;padding:6px 10px;border:0;border-radius:6px;background:#6366f1;color:#fff;cursor:pointer">1일차에 추가</button>`);
        markerById[p.id] = m;
        return m;
    });
}
window.addFromMap = (id) => {
    if (!plan.flat().includes(id))
        plan[0].push(id);
    savePlan();
    renderCatalog();
    renderPlanner();
};
document.getElementById('search').addEventListener('input', (e) => {
    searchText = e.target.value;
    renderCatalog();
    renderMarkers();
});
lodging = cacheGet('lodging');
favRestaurants = cacheGet('favRestaurants') || [];
favPlaces = cacheGet('favPlaces') || [];
loadPlan();
renderFilters();
renderCatalog();
renderPlanner();
initMap();
const STATIONS = [
    { name: '후쿠오카공항', lat: 33.585, lng: 130.451, query: '福岡空港' },
    { name: '하카타역', lat: 33.590, lng: 130.420, query: '博多駅' },
    { name: '텐진역', lat: 33.590, lng: 130.399, query: '天神駅 福岡' },
    { name: '나카스카와바타역', lat: 33.595, lng: 130.405, query: '中洲川端駅' },
    { name: '다자이후역', lat: 33.518, lng: 130.534, query: '太宰府駅' },
    { name: '니시테츠후쓰카이치역', lat: 33.497, lng: 130.515, query: '西鉄二日市駅' },
    { name: '고쿠라역', lat: 33.887, lng: 130.883, query: '小倉駅' },
    { name: '모지코역', lat: 33.944, lng: 130.963, query: '門司港駅' },
    { name: '시모노세키역', lat: 33.950, lng: 130.921, query: '下関駅' },
    { name: '유후인역', lat: 33.262, lng: 131.355, query: '由布院駅' },
    { name: '벳푸역', lat: 33.280, lng: 131.501, query: '別府駅' },
    { name: '구마모토역', lat: 32.790, lng: 130.689, query: '熊本駅' },
];
function haversineKm(a, b) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}
function initTransport() {
    const spots = [...(lodging ? [{ name: '내 숙소 (' + lodging.name + ')', lat: lodging.lat, lng: lodging.lng, query: lodging.name }] : []), ...STATIONS, ...PLACES.map(p => ({ name: p.name, lat: p.lat, lng: p.lng, query: p.query }))];
    const fromSel = document.getElementById('fromSel');
    const toSel = document.getElementById('toSel');
    const modeSel = document.getElementById('modeSel');
    const result = document.getElementById('routeResult');
    const options = spots.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
    fromSel.innerHTML = options;
    toSel.innerHTML = options;
    const savedRoute = cacheGet('route');
    fromSel.value = savedRoute?.from ?? '1'; // 하카타역
    toSel.value = savedRoute?.to ?? '0'; // 후쿠오카공항
    if (savedRoute?.mode)
        modeSel.value = savedRoute.mode;
    const speeds = { transit: 28, walking: 4.5, driving: 32 };
    const modeNames = { transit: '대중교통', walking: '도보', driving: '자동차' };
    function search() {
        cacheSet('route', { from: fromSel.value, to: toSel.value, mode: modeSel.value }, 30 * 24 * 60 * 60 * 1000);
        const from = spots[Number(fromSel.value)];
        const to = spots[Number(toSel.value)];
        if (from === to) {
            result.innerHTML = '출발지와 도착지가 같아요.';
            return;
        }
        const km = haversineKm(from, to);
        const estMins = Math.max(3, Math.round((km * 1.3 / speeds[modeSel.value]) * 60));
        const gUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from.query)}&destination=${encodeURIComponent(to.query)}&travelmode=${modeSel.value}`;
        const yUrl = `https://transit.yahoo.co.jp/search/result?from=${encodeURIComponent(from.query)}&to=${encodeURIComponent(to.query)}`;
        const info = modeSel.value === 'transit' ? routeInfo(from.name, to.name) : null;
        const infoHtml = info
            ? `<div style="background:#0d1626;border:1px solid var(--line);border-radius:10px;padding:12px;margin:10px 0">
           <b>${info.line}</b> · 약 ${fmtTime(info.mins)} · <b>¥${info.fare.toLocaleString()}</b> (성인 1인 편도)<br>
           <span style="color:#c4d0e4;white-space:pre-line">${info.steps}</span>
         </div>`
            : '';
        result.innerHTML = `<b>${from.name} → ${to.name}</b> · 직선거리 약 ${km.toFixed(1)}km · ${modeNames[modeSel.value]} 예상 약 ${fmtTime(estMins)} (대략치)<br>${infoHtml}
      <a class="map" target="_blank" rel="noreferrer" href="${gUrl}">Google 지도에서 실시간 경로·시간표 보기 ↗</a>
      ${modeSel.value === 'transit' ? ` · <a class="map" target="_blank" rel="noreferrer" href="${yUrl}">Yahoo! 노선정보에서 환승 검색 ↗</a>` : ''}`;
    }
    document.getElementById('routeBtn').addEventListener('click', () => { search(); drawTransportRoute(); });
    document.getElementById('swapBtn').addEventListener('click', () => {
        [fromSel.value, toSel.value] = [toSel.value, fromSel.value];
        search();
    });
    [fromSel, toSel, modeSel].forEach(el => el.addEventListener('change', () => { search(); drawTransportRoute(); }));
    search();
}
const ROUTES = {
    '후쿠오카공항|하카타역': { line: '지하철 공항선', mins: 5, fare: 260, steps: '국제선 터미널에서 무료 셔틀로 국내선 터미널 이동 → 지하철 공항선 탑승 → 하카타역 하차. IC카드·신용카드 터치 가능.' },
    '하카타역|텐진역': { line: '지하철 공항선', mins: 5, fare: 210, steps: '하카타역에서 메이노하마 방면 공항선 탑승 → 텐진역 하차 (기온·나카스카와바타 경유).' },
    '하카타역|나카스카와바타역': { line: '지하철 공항선', mins: 3, fare: 210, steps: '하카타역에서 공항선 탑승 → 나카스카와바타역 하차. 캐널시티·구시다 신사는 도보권.' },
    '텐진역|다자이후역': { line: '니시테츠 전철', mins: 40, fare: 420, steps: '니시테츠후쿠오카(텐진)역에서 오무타선 탑승 → 니시테츠후쓰카이치역에서 다자이후선 환승 → 다자이후역 하차.' },
    '하카타역|다자이후역': { line: '지하철+니시테츠', mins: 50, fare: 630, steps: '하카타역에서 지하철로 텐진 이동 → 니시테츠후쿠오카(텐진)역에서 오무타선 탑승 → 니시테츠후쓰카이치역 환승 → 다자이후역.' },
    '하카타역|고쿠라역': { line: '신칸센 / 특급 소닉', mins: 15, fare: 2160, steps: '신칸센 자유석 약 15분. 특급 소닉은 약 45분, 요금은 더 저렴해요. 시모노세키·모지코 방면 환승 거점.' },
    '고쿠라역|모지코역': { line: 'JR 가고시마 본선', mins: 13, fare: 280, steps: '고쿠라역에서 JR 가고시마 본선 모지코행 탑승 → 종점 모지코역 하차.' },
    '모지코역|시모노세키역': { line: '칸몬 연락선 / JR', mins: 20, fare: 400, steps: '모지코항에서 칸몬 연락선(페리) 약 5분으로 가라토항 이동이 가장 빨라요. JR로는 고쿠라 환승 후 시모노세키역.' },
    '하카타역|시모노세키역': { line: '신칸센+JR (가장 빠름)', mins: 40, fare: 2600, steps: '하카타역에서 신칸센으로 고쿠라 이동(약 15분) → JR 산요 본선 환승 → 시모노세키역. 가라토 시장은 역에서 버스 약 10분.\n대안 1) 특급 소닉+JR: 하카타→고쿠라 약 45분, 총 약 1시간 10분, 요금 저렴.\n대안 2) 고속버스: 하카타 버스터미널→시모노세키 약 1시간 40분, 환승 없음.\n대안 3) 모지코 경유: 하카타→고쿠라→모지코(JR) 후 칸몬 연락선으로 가라토항, 관광 겸용.' },
    '하카타역|유후인역': { line: 'JR 특급 유후인노모리', mins: 135, fare: 5690, steps: '하카타역에서 특급 유후인노모리(전석 지정석) 탑승 → 유후인역. 성수기에는 JR 큐슈 온라인 예약 필수.' },
    '하카타역|벳푸역': { line: 'JR 특급 소닉', mins: 120, fare: 6380, steps: '하카타역에서 특급 소닉 탑승 → 벳푸역. 지옥온천 순례는 역 앞 버스 이용.' },
    '하카타역|구마모토역': { line: '신칸센 사쿠라·미즈호', mins: 40, fare: 5210, steps: '하카타역에서 규슈 신칸센 탑승 → 구마모토역. 구마모토성은 역에서 노면전차 약 15분.' },
    '구마모토역|벳푸역': { line: 'JR+버스 / 횡단 버스', mins: 240, fare: 4000, steps: '아소 경유 횡단 버스가 편리해요. JR은 오이타 환승이라 시간이 길어요.' },
    '유후인역|벳푸역': { line: '버스 / JR', mins: 60, fare: 1100, steps: '유후인에서 벳푸행 버스 약 1시간이 편리해요. JR은 오이타 환승이라 시간이 더 걸려요.' },
};
function routeInfo(fromName, toName) {
    return ROUTES[`${fromName}|${toName}`] || ROUTES[`${toName}|${fromName}`] || null;
}
initTransport();
// ---- localStorage 캐시 & UX ----
function cacheGet(key) {
    try {
        const raw = localStorage.getItem('fukuoka-cache:' + key);
        if (!raw)
            return null;
        const { at, ttl, data } = JSON.parse(raw);
        if (Date.now() - at > ttl)
            return null;
        return data;
    }
    catch {
        return null;
    }
}
function cacheSet(key, data, ttlMs) {
    try {
        localStorage.setItem('fukuoka-cache:' + key, JSON.stringify({ at: Date.now(), ttl: ttlMs, data }));
    }
    catch { }
}
function toast(msg) {
    const el = document.getElementById('toast');
    if (!el)
        return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
}
// ---- 네비게이션 탭 ----
function initTabs() {
    const buttons = document.querySelectorAll('[data-tab]');
    function show(tab) {
        document.getElementById('tab-places').hidden = tab !== 'places';
        document.getElementById('tab-transport').hidden = tab !== 'transport';
        document.getElementById('tab-conv').hidden = tab !== 'conv';
        document.getElementById('tab-food').hidden = tab !== 'food';
        document.getElementById('tab-etc').hidden = tab !== 'etc';
        const sv = document.getElementById('tab-souvenir');
        if (sv)
            sv.hidden = tab !== 'souvenir';
        const ev = document.getElementById('tab-events');
        if (ev)
            ev.hidden = tab !== 'events';
        const bg = document.getElementById('tab-budget');
        if (bg)
            bg.hidden = tab !== 'budget';
        if (tab === 'souvenir')
            setTimeout(() => { initSouvenirMap(); souvenirMap?.invalidateSize(); }, 60);
        buttons.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
        cacheSet('tab', tab, 30 * 24 * 60 * 60 * 1000);
        if (tab === 'places' && map)
            setTimeout(() => map.invalidateSize(), 50);
        if (tab === 'food')
            setTimeout(() => { initFoodMap(); foodMap?.invalidateSize(); }, 50);
        if (tab === 'conv')
            setTimeout(() => { initConvMap(); convMap?.invalidateSize(); }, 50);
        if (tab === 'transport')
            setTimeout(() => { initTransportMap(); transportMap?.invalidateSize(); drawTransportRoute(); }, 50);
        window.scrollTo({ top: 0 });
    }
    buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
    show(cacheGet('tab') || 'places');
}
initTabs();
// ---- 편의점 레이어 (OpenStreetMap Overpass) ----
let convMarkers = [];
async function loadConvenience() {
    if (!map)
        return;
    convMarkers.forEach(m => m.remove());
    convMarkers = [];
    const center = map.getCenter();
    const query = `[out:json][timeout:15];node["shop"="convenience"](around:3000,${center.lat},${center.lng});out body 200;`;
    try {
        const r = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: 'data=' + encodeURIComponent(query),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        const d = await r.json();
        convMarkers = (d.elements || []).map((el) => {
            const b = convBrand(el.tags?.name || '', el.tags?.brand || '');
            const icon = convLogoIcon(b.label);
            return L.marker([el.lat, el.lon], { icon }).addTo(map)
                .bindPopup(`<b>${b.label}</b> ${el.tags?.name || ''}${el.tags?.['opening_hours'] ? '<br>' + el.tags['opening_hours'] : ''}`);
        });
        toast(`편의점 ${convMarkers.length}곳을 표시했어요.`);
    }
    catch {
        toast('편의점 정보를 불러오지 못했어요.');
    }
}
document.getElementById('convToggle')?.addEventListener('change', (e) => {
    const on = e.target.checked;
    cacheSet('conv', on, 30 * 24 * 60 * 60 * 1000);
    if (on)
        loadConvenience();
    else {
        convMarkers.forEach(m => m.remove());
        convMarkers = [];
    }
});
if (cacheGet('conv')) {
    const toggle = document.getElementById('convToggle');
    if (toggle) {
        toggle.checked = true;
        setTimeout(loadConvenience, 800);
    }
}
// ---- 편의점 탭 ----
async function searchConvenienceTab() {
    const sel = document.getElementById('convArea');
    const status = document.getElementById('convStatus');
    const list = document.getElementById('convList');
    const [lat, lng] = sel.value.split(',').map(Number);
    cacheSet('convArea', sel.value, 30 * 24 * 60 * 60 * 1000);
    status.textContent = '검색 중…';
    const query = `[out:json][timeout:20];node["shop"="convenience"](around:1500,${lat},${lng});out body 100;`;
    try {
        const r = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: 'data=' + encodeURIComponent(query),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        const d = await r.json();
        const items = (d.elements || []).map((el) => ({
            name: el.tags?.name || '편의점',
            brand: el.tags?.brand || '',
            hours: el.tags?.['opening_hours'] || '',
            lat: el.lat, lng: el.lon,
            dist: haversineKm({ name: '', lat, lng, query: '' }, { name: '', lat: el.lat, lng: el.lon, query: '' }),
        })).sort((a, b) => a.dist - b.dist);
        status.textContent = `${items.length}곳을 찾았어요. 가까운 순으로 정렬했어요.`;
        drawConvMarkers(items, lat, lng);
        list.innerHTML = items.map((it) => {
            const b = convBrand(it.name, it.brand);
            return `
      <article class="card">
        <div class="row"><span style="background:${b.bg};color:${b.fg};border-radius:8px;padding:5px 10px;font-size:12px;font-weight:800">${b.label}</span><h3 style="flex:1">${it.name}</h3></div>
        <div class="meta"><span class="tag">약 ${it.dist < 1 ? Math.round(it.dist * 1000) + 'm' : it.dist.toFixed(1) + 'km'}</span>${it.hours ? `<span class="tag">${it.hours}</span>` : ''}</div>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${it.lat},${it.lng}">지도에서 보기 ↗</a>
      </article>`;
        }).join('') || '<div class="empty">주변에서 편의점을 찾지 못했어요.</div>';
    }
    catch {
        status.textContent = '편의점 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.';
    }
}
document.getElementById('convSearchBtn')?.addEventListener('click', searchConvenienceTab);
const savedConvArea = cacheGet('convArea');
if (savedConvArea) {
    const sel = document.getElementById('convArea');
    if (sel)
        sel.value = savedConvArea;
}
// ---- 편의점 브랜드 배지 ----
function convBrand(name, brand) {
    const text = (name + ' ' + brand).toLowerCase();
    if (text.includes('ローソン') || text.includes('lawson'))
        return { label: '로손', bg: '#005bac', fg: '#fff' };
    if (text.includes('セブン') || text.includes('7-eleven') || text.includes('seven'))
        return { label: '세븐일레븐', bg: '#f26522', fg: '#fff' };
    if (text.includes('ファミリーマート') || text.includes('family'))
        return { label: '패밀리마트', bg: '#00a040', fg: '#fff' };
    if (text.includes('ミニストップ') || text.includes('ministop'))
        return { label: '미니스톱', bg: '#ffcf00', fg: '#333' };
    if (text.includes('デイリーヤマザキ') || text.includes('yamazaki'))
        return { label: '야마자키', bg: '#d40000', fg: '#fff' };
    return { label: '편의점', bg: '#34d399', fg: '#06281c' };
}
// ---- 일정 동선 지도 표시 ----
let routeLines = [];
function drawRouteLines() {
    if (!map)
        return;
    routeLines.forEach(l => l.remove());
    routeLines = [];
    plan.forEach((ids, d) => {
        const pts = ids.map(id => PLACES.find(p => p.id === id)).filter(Boolean).map(p => [p.lat, p.lng]);
        if (pts.length < 2)
            return;
        routeLines.push(L.polyline(pts, { color: DAY_COLORS[d], weight: 4, opacity: 0.85, dashArray: '6 6' }).addTo(map));
        pts.forEach((pt, i) => {
            routeLines.push(L.marker(pt, { icon: L.divIcon({ className: '', html: `<div style="background:${DAY_COLORS[d]};color:#fff;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;border:2px solid #fff">${i + 1}</div>`, iconSize: [24, 24] }) }).addTo(map));
        });
    });
}
document.getElementById('routeLineToggle')?.addEventListener('change', (e) => {
    const on = e.target.checked;
    cacheSet('routeLine', on, 30 * 24 * 60 * 60 * 1000);
    if (on)
        drawRouteLines();
    else {
        routeLines.forEach(l => l.remove());
        routeLines = [];
    }
});
if (cacheGet('routeLine')) {
    const t = document.getElementById('routeLineToggle');
    if (t) {
        t.checked = true;
        setTimeout(drawRouteLines, 800);
    }
}
// ---- PWA 오프라인 ----
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
}
// ---- 환율 계산기 ----
document.getElementById('jpyInput')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    const out = document.getElementById('jpyResult');
    if (!v) {
        out.textContent = '';
        return;
    }
    const rate = jpyRate || cacheGet('jpyRate') || 0;
    out.textContent = rate ? `¥${v.toLocaleString()} ≈ ${Math.round(v * rate).toLocaleString()}원` : '환율을 불러오는 중이에요.';
});
// ---- 체크리스트 ----
const CHECK_ITEMS = ['여권', 'Visit Japan Web QR 캡처', 'eSIM 설치·활성화', '항공권 온라인 체크인', '호텔 예약 확인서', '여행자 보험', '보조배터리·충전기', '엔화 현금 (야타이·소규모 식당용)', 'IC카드 또는 교통카드', '상비약', '우산·방풍 겉옷'];
function renderChecklist() {
    const saved = cacheGet('checklist') || [];
    const el = document.getElementById('checklist');
    if (!el)
        return;
    el.innerHTML = CHECK_ITEMS.map((item, i) => `
    <label style="display:flex;gap:10px;align-items:center;padding:7px 0;cursor:pointer;${saved[i] ? 'opacity:.55;text-decoration:line-through' : ''}">
      <input type="checkbox" data-check="${i}" ${saved[i] ? 'checked' : ''}> ${item}
    </label>`).join('');
    el.querySelectorAll('[data-check]').forEach(cb => cb.addEventListener('change', () => {
        const state = cacheGet('checklist') || [];
        state[Number(cb.dataset.check)] = cb.checked;
        cacheSet('checklist', state, 90 * 24 * 60 * 60 * 1000);
        renderChecklist();
    }));
}
renderChecklist();
// ---- 일본어 한마디 ----
const PHRASES = [
    ['주문할게요', '注文をお願いします', '추-몬오 오네가이시마스'],
    ['이걸로 주세요', 'これをください', '코레오 쿠다사이'],
    ['계산해주세요', 'お会計をお願いします', '오카이케-오 오네가이시마스'],
    ['카드 돼요?', 'カードは使えますか', '카-도와 츠카에마스카'],
    ['화장실 어디예요?', 'トイレはどこですか', '토이레와 도코데스카'],
    ['여기 어떻게 가요?', 'ここへはどう行きますか', '코코에와 도- 이키마스카'],
    ['예약했어요', '予約しています', '요야쿠 시테이마스'],
    ['두 명이에요', '2人です', '후타리데스'],
    ['감사합니다', 'ありがとうございます', '아리가토- 고자이마스'],
    ['죄송합니다 / 실례합니다', 'すみません', '스미마센'],
    ['맵지 않게 해주세요', '辛くしないでください', '카라쿠 시나이데 쿠다사이'],
    ['추천 메뉴 뭐예요?', 'おすすめは何ですか', '오스스메와 난데스카'],
    ['포장해주세요', '持ち帰りでお願いします', '모치카에리데 오네가이시마스'],
    ['물 주세요', 'お水をください', '오미즈오 쿠다사이'],
    ['와이파이 비밀번호 알려주세요', 'Wi-Fiのパスワードを教えてください', '와이파이노 파스와-도오 오시에테 쿠다사이'],
    ['사진 찍어주세요', '写真を撮ってください', '샤신오 톳테 쿠다사이'],
    ['역이 어디예요?', '駅はどこですか', '에키와 도코데스카'],
    ['얼마예요?', 'いくらですか', '이쿠라데스카'],
    ['면세 돼요?', '免税できますか', '멘제- 데키마스카'],
    ['봉투 주세요', '袋をください', '후쿠로오 쿠다사이'],
    ['도와주세요', '助けてください', '타스케테 쿠다사이'],
    ['천천히 말해주세요', 'ゆっくり話してください', '윳쿠리 하나시테 쿠다사이'],
];
const phrasesEl = document.getElementById('phrases');
if (phrasesEl) {
    phrasesEl.innerHTML = PHRASES.map(([ko, ja, pron]) => `
    <div class="info-card"><div class="row"><b style="color:var(--text);flex:1">${ko}</b><button class="icon-btn speak-btn" data-speak="${ja}" aria-label="일본어 발음 듣기" style="font-size:20px">🔊</button></div><span style="font-size:16px">${ja}</span><br><span style="color:var(--muted)">${pron}</span></div>`).join('');
    phrasesEl.onclick = (e) => {
        const btn = e.target.closest('[data-speak]');
        if (!btn)
            return;
        const utter = new SpeechSynthesisUtterance(btn.dataset.speak);
        utter.lang = 'ja-JP';
        utter.rate = 0.85;
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
    };
}
const RESTAURANTS = [
    { name: '이치란 본점', genre: '라멘', area: '나카스', price: '¥1,000~1,500', hours: '24시간', desc: '돈코츠 라멘 대표. 맛 집중 카운터가 특징.', query: '一蘭 本社総本店', wait: '주말 점심 30분~1시간' },
    { name: '신신 라멘 하카타역점', genre: '라멘', area: '하카타', price: '¥900~1,300', hours: '11:00~24:00', desc: '현지인이 꼽는 하카타 라멘. 교자도 인기.', query: '博多らーめん ShinShin 博多駅', wait: '점심 15~30분' },
    { name: '잇푸도 다이묘 본점', genre: '라멘', area: '텐진', price: '¥900~1,400', hours: '11:00~23:00', desc: '시로마루·아카마루 두 가지 돈코츠.', query: '一風堂 大名本店' },
    { name: '모츠나베 오오야마', genre: '전골', area: '하카타', price: '¥3,000~4,500', hours: '17:00~23:00', desc: '곱창 전골 된장 맛이 대표. 예약 권장.', query: 'もつ鍋おおやま', wait: '저녁 예약 권장' },
    { name: '모츠나베 야마나카', genre: '전골', area: '하카타', price: '¥3,500~5,000', hours: '17:00~23:00', desc: '현지인 단골 모츠나베 전문점.', query: 'もつ鍋 やま中' },
    { name: '미즈타키 하나미도리', genre: '전골', area: '하카타', price: '¥3,500~5,000', hours: '11:00~23:00', desc: '닭 육수 전골 코스. 담백한 국물.', query: '水炊き 華味鳥' },
    { name: '효탄스시', genre: '스시', area: '텐진', price: '¥2,500~4,000', hours: '11:00~22:00', desc: '가성비 좋은 스시. 오픈 전 줄 주의.', query: 'ひょうたん寿司 天神', wait: '오픈 직후 추천' },
    { name: '스시 사카바 사시스', genre: '스시', area: '텐진', price: '¥2,000~3,500', hours: '11:00~23:00', desc: '스시와 술을 가볍게 즐기는 이자카야형.', query: 'すし酒場 さしす 天神' },
    { name: '우나기 요시즈카', genre: '장어', area: '나카스', price: '¥3,500~6,000', hours: '11:00~21:00', desc: '1873년 창업 장어덮밥 명가.', query: '吉塚うなぎ屋', wait: '주말 웨이팅 길어요' },
    { name: '텐푸라 히라오', genre: '튀김', area: '텐진', price: '¥1,000~1,800', hours: '11:00~21:00', desc: '갓 튀긴 텐푸라를 하나씩 내주는 스타일.', query: '天麩羅処ひらお' },
    { name: '야키니쿠 바쿠로', genre: '고기', area: '하카타', price: '¥5,000~8,000', hours: '17:00~23:00', desc: '규슈 와규 야키니쿠. 예약 권장.', query: '焼肉 バクロ 博多' },
    { name: '나카스 야타이', genre: '야타이', area: '나카스', price: '¥2,500~4,000', hours: '18:00~심야', desc: '강변 포장마차. 라멘·꼬치·교자.', query: '中洲屋台', wait: '금·토 밤 혼잡' },
    { name: '멘타이쥬', genre: '명란', area: '나카스', price: '¥2,000~3,000', hours: '7:00~22:30', desc: '명란젓 덮밥과 츠케멘 세트.', query: '元祖博多めんたい重' },
    { name: '하카타 교자 무로', genre: '교자', area: '하카타', price: '¥1,500~2,500', hours: '17:00~24:00', desc: '한입 교자와 맥주 조합.', query: '博多餃子 室' },
    { name: '카페 델 솔', genre: '카페', area: '텐진', price: '¥1,000~1,800', hours: '10:00~19:00', desc: '라테아트와 팬케이크로 유명한 카페.', query: 'カフェ デル ソル 福岡' },
    { name: 'REC 커피', genre: '카페', area: '텐진', price: '¥600~1,200', hours: '10:00~22:00', desc: '후쿠오카 대표 스페셜티 커피.', query: 'REC COFFEE 天神' },
    { name: '하카타 잇소우', genre: '라멘', area: '하카타', price: '¥900~1,300', hours: '11:00~24:00', desc: '진한 돈코츠 거품 국물이 특징.', query: '博多一双 博多駅東本店', wait: '점심 웨이팅 20~40분' },
    { name: '멘야 카네토라', genre: '라멘', area: '텐진', price: '¥1,000~1,500', hours: '11:00~22:00', desc: '츠케멘 전문. 진한 어패류 육수.', query: '麺や兼虎 天神本店' },
    { name: '스시 야마나카', genre: '스시', area: '나카스', price: '¥10,000~', hours: '17:00~22:00', desc: '고급 오마카세. 예약 필수.', query: '鮨 やま中' },
    { name: '모츠나베 라쿠텐치', genre: '전골', area: '텐진', price: '¥2,500~4,000', hours: '17:00~24:00', desc: '간장 베이스 모츠나베 원조격.', query: 'もつ鍋 楽天地 天神' },
    { name: '하카타 토리카와 다이진', genre: '꼬치', area: '하카타', price: '¥2,000~3,500', hours: '17:00~24:00', desc: '닭껍질 꼬치로 유명한 이자카야.', query: '博多とりかわ大臣' },
    { name: '야키토리 무사시', genre: '꼬치', area: '나카스', price: '¥2,500~4,000', hours: '17:00~23:00', desc: '숯불 야키토리와 사케.', query: '焼き鳥 武蔵 中洲' },
    { name: '우동 타이라', genre: '우동', area: '하카타', price: '¥700~1,100', hours: '11:00~20:00', desc: '부드러운 하카타 우동과 우엉 튀김.', query: 'うどん平 博多' },
    { name: '소바 무라타', genre: '소바', area: '텐진', price: '¥1,200~2,000', hours: '11:00~21:00', desc: '수제 소바와 텐푸라.', query: 'そば むらた 赤坂' },
    { name: '카레 나일', genre: '카레', area: '하카타', price: '¥900~1,400', hours: '11:00~21:00', desc: '하카타역 카레 명가.', query: 'ナイルカレー 博多' },
    { name: '돈카츠 와카바', genre: '돈카츠', area: '텐진', price: '¥1,500~2,500', hours: '11:00~21:00', desc: '저온 조리 돈카츠.', query: 'とんかつ わか葉 天神' },
    { name: '파르페 무라카미', genre: '카페', area: '텐진', price: '¥1,500~2,500', hours: '12:00~22:00', desc: '계절 과일 파르페 전문.', query: 'パフェ 村上 天神' },
    { name: '베이커리 아맘 다코탄', genre: '카페', area: '텐진', price: '¥500~1,200', hours: '10:00~19:00', desc: '줄 서는 인기 베이커리.', query: 'アマムダコタン 福岡', wait: '오픈 전 줄 주의' },
    { name: '스시 사카이', genre: '스시', area: '나카스', price: '¥15,000~', hours: '17:00~22:00', desc: '미슐랭 오마카세. 예약 필수.', query: '鮨 さかい 福岡', wait: '예약 필수' },
    { name: '타츠미 스시', genre: '스시', area: '나카스', price: '¥8,000~12,000', hours: '17:00~23:00', desc: '현지인 단골 고급 스시.', query: 'たつみ寿司 中洲' },
    { name: '스시 코토부키', genre: '스시', area: '텐진', price: '¥3,000~5,000', hours: '11:00~22:00', desc: '합리적 가격의 카운터 스시.', query: '寿司 ことぶき 天神' },
    { name: '우오가시 스시 하카타', genre: '스시', area: '하카타', price: '¥2,000~3,500', hours: '11:00~22:00', desc: '하카타역 회전스시. 신선도 좋음.', query: '魚がし 博多駅' },
    { name: '스시 아오키', genre: '스시', area: '하카타', price: '¥5,000~8,000', hours: '17:00~22:00', desc: '숙성 스시가 특징.', query: '鮨 あおき 博多' },
    { name: '카이센동 히노데', genre: '스시', area: '하카타', price: '¥1,500~2,500', hours: '11:00~21:00', desc: '해산물 덮밥 전문.', query: '海鮮丼 日の出 博多' },
    { name: '하카타 모츠나베 야마나카', genre: '전골', area: '하카타', price: '¥3,000~4,500', hours: '17:00~23:00', desc: '미소 모츠나베 평점 높은 집.', query: '博多もつ鍋 やま中' },
    { name: '라멘 스테이지', genre: '라멘', area: '하카타', price: '¥900~1,300', hours: '11:00~23:00', desc: '하카타역 라멘거리 인기점.', query: 'ラーメンステージ 博多' },
    { name: '스시 후쿠즈시', genre: '스시', area: '하카타', price: '¥4,000~7,000', hours: '11:00~22:00', desc: '가성비 좋은 카운터 스시.', query: '福寿し 博多' },
    { name: '야키니쿠 바쿠로', genre: '고기', area: '텐진', price: '¥5,000~8,000', hours: '17:00~23:00', desc: '와규 야키니쿠 평점 4.4대.', query: '焼肉 バクロ 天神', wait: '예약 권장' },
    { name: '교자 테츠나베', genre: '교자', area: '나카스', price: '¥1,500~2,500', hours: '17:00~24:00', desc: '철판 교자 원조격.', query: '鉄なべ餃子 中洲' },
    { name: '카페 레크 커피', genre: '카페', area: '텐진', price: '¥600~1,200', hours: '10:00~20:00', desc: '스페셜티 커피와 디저트.', query: 'REC COFFEE 天神' },
    { name: '야타이 코킨짱', genre: '야타이', area: '텐진', price: '¥2,000~3,500', hours: '18:00~24:00', desc: '텐진 야타이 인기 포차.', query: '屋台 こきんちゃん 天神' },
    { name: '하카타 라멘 하카타야', genre: '라멘', area: '하카타', price: '¥700~1,000', hours: '11:00~24:00', desc: '저렴한 돈코츠 라멘.', query: '博多ラーメン はかたや' },
    { name: '모츠나베 오오야마', genre: '전골', area: '하카타', price: '¥2,500~4,000', hours: '17:00~23:00', desc: '미소 모츠나베 인기점.', query: 'もつ鍋 おおやま 博多' },
    { name: '스시 토요이치', genre: '스시', area: '하카타', price: '¥2,000~3,500', hours: '11:00~22:00', desc: '베이크드 스시 뷔페 스타일.', query: '寿司 豊一 博多' },
    { name: '야키토리 카와야', genre: '꼬치', area: '텐진', price: '¥2,500~4,000', hours: '17:00~24:00', desc: '닭껍질 꼬치 전문.', query: '焼き鳥 かわ屋 天神' },
    { name: '우동 웨스트', genre: '우동', area: '텐진', price: '¥600~1,000', hours: '24시간', desc: '후쿠오카 로컬 우동 체인.', query: 'うどん ウエスト 天神' },
    { name: '카페 무지 카페', genre: '카페', area: '텐진', price: '¥800~1,500', hours: '10:00~21:00', desc: '무인양품 카페, 건강한 식사.', query: 'MUJI cafe 天神' },
    { name: '돈카츠 하마카츠', genre: '돈카츠', area: '하카타', price: '¥1,500~2,500', hours: '11:00~22:00', desc: '나가사키식 돈카츠.', query: 'とんかつ 浜勝 博多' },
    { name: '교자 야마짱', genre: '교자', area: '나카스', price: '¥1,500~2,500', hours: '17:00~24:00', desc: '한입 교자 전문.', query: '餃子 山ちゃん 中洲' },
    { name: '야키니쿠 토라지 텐진점', genre: '고기', area: '텐진', price: '¥6,000~8,000', hours: '11:00~23:00', desc: '두꺼운 우설이 명물인 고급 야키니쿠. 구글 평점 4.9.', query: '焼肉トラジ 天神店', wait: '예약 권장' },
    { name: '야키니쿠 얏짱 나카스점', genre: '고기', area: '나카스', price: '¥5,000~6,000', hours: '16:00~04:00', desc: '새벽 4시까지 여는 심야 야키니쿠. 상탄시오·상하라미 인기. 구글 평점 4.9.', query: '焼肉やっちゃん 中洲店' },
    { name: '니쿠덴 (NIKUDEN)', genre: '고기', area: '텐진', price: '¥5,000~6,000', hours: '평일 17:00~24:00 · 주말 11:30~24:00', desc: '아카사카 전석 개실 야키니쿠. 규슈산 특선 흑모와규. 구글 평점 4.8.', query: '特選黒毛和牛 個室焼肉 にく田' },
    { name: '하카타 야키니쿠 우시노', genre: '고기', area: '하카타', price: '¥6,000~8,000', hours: '16:00~23:00', desc: '하카타역 도보 3분. 규슈산 흑모와규와 무연 로스터. 구글 평점 4.8.', query: '博多焼肉 牛乃 ushino', wait: '개실은 전날 예약' },
    { name: '와규 잇토 야키니쿠 보우야', genre: '고기', area: '텐진', price: '¥4,000~5,000', hours: '11:00~23:00', desc: '원후쿠오카 빌딩 B1. A5 와규를 한 마리째 사들여 부위별로. 수제 냉면도 명물. 구글 평점 4.7.', query: '和牛一頭焼肉 房家 福岡ワンビル店' },
    { name: '야키니쿠 코코카라 나카스점', genre: '고기', area: '나카스', price: '¥4,000~5,000', hours: '월~토 18:00~05:00 · 일 17:00~23:00', desc: '두꺼운 덴세츠모리를 직원이 구워주는 심야 야키니쿠. 구글 평점 4.7.', query: '焼肉ここから 中洲店' },
    { name: '야키니쿠 규센닌', genre: '고기', area: '하루요시', price: '¥4,000~5,000', hours: '화~일 18:00~23:30 (월 휴무)', desc: 'A4·A5 등급 가고시마 소고기. 센닌모리 코스 가성비 좋음. 구글 평점 4.7.', query: '焼肉 牛仙人 福岡' },
    { name: '니쿠야 니쿠이치 하카타점', genre: '고기', area: '하카타', price: '¥3,000~4,000', hours: '16:00~24:00', desc: '하카타역 근처 가성비 야키니쿠. 특선 7종 모듬이 대표. 구글 평점 4.5.', query: 'にく屋 肉いち 博多', wait: '저녁 웨이팅 주의' },
    { name: '타이겐 본관', genre: '고기', area: '텐진', price: '¥6,000~8,000', hours: '17:00~22:00', desc: '자사 목장 타이겐규 전문. 타베로그 야키니쿠 백명점. 구글 평점 4.6.', query: '泰元 本館 福岡', wait: '예약 권장' },
    { name: '야키니쿠 스도우 하루요시', genre: '고기', area: '하루요시', price: '¥13,200~16,500 코스', hours: '17:00~24:00', desc: '직원이 풀아텐드로 구워주는 코스 전문. 타베로그 브론즈·백명점.', query: '焼肉すどう 春吉', wait: '완전 예약제' },
    { name: '야키니쿠 조조엔', genre: '고기', area: '텐진', price: '¥6,000~10,000', hours: '11:00~22:00', desc: '고급 와규 야키니쿠 체인.', query: '叙々苑 天神' },
    { name: '야키니쿠 라이크', genre: '고기', area: '하카타', price: '¥1,500~2,500', hours: '11:00~23:00', desc: '1인 야키니쿠, 가성비 좋음.', query: '焼肉ライク 博多' },
    { name: '규카츠 모토무라', genre: '고기', area: '텐진', price: '¥1,800~2,800', hours: '11:00~22:00', desc: '규카츠 전문, 돌판에 구워 먹는 스타일.', query: '牛かつ もと村 天神' },
    { name: '스테이크 하우스 미야자키', genre: '고기', area: '나카스', price: '¥8,000~15,000', hours: '17:00~22:00', desc: '미야자키 소고기 철판 스테이크.', query: 'ステーキハウス 宮崎 中洲' },
    { name: '함바그 교쿠테이', genre: '고기', area: '텐진', price: '¥1,500~2,500', hours: '11:00~21:00', desc: '수제 함바그 스테이크.', query: 'ハンバーグ 玉亭 天神' },
    { name: '야키니쿠 후타고', genre: '고기', area: '하카타', price: '¥4,000~7,000', hours: '17:00~24:00', desc: '오사카식 야키니쿠, 직원 구워줌.', query: '焼肉 ふたご 博多' },
];
const FOOD_GENRES = ['전체', ...new Set(RESTAURANTS.map(r => r.genre))];
let activeGenre = '전체';
let activeFoodSort = 'default';
let foodSortTouched = false;
const GENRE_IMAGES = {
    '라멘': 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?w=800&q=80&auto=format&fit=crop',
    '전골': 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=80&auto=format&fit=crop',
    '스시': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80&auto=format&fit=crop',
    '장어': 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&q=80&auto=format&fit=crop',
    '튀김': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80&auto=format&fit=crop',
    '고기': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80&auto=format&fit=crop',
    '야타이': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80&auto=format&fit=crop',
    '명란': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80&auto=format&fit=crop',
    '교자': 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&q=80&auto=format&fit=crop',
    '카페': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80&auto=format&fit=crop',
};
const MENUS = {
    '이치란 본점': [['돈코츠 라멘', '¥980'], ['추가 면 (카에다마)', '¥210'], ['반숙 계란', '¥140'], ['차슈 추가', '¥260'], ['김 2장', '¥140']],
    '신신 라멘 하카타역점': [['하카타 신신 라멘', '¥820'], ['교자 8개', '¥590'], ['볶음밥', '¥750'], ['명란 볶음밥', '¥850'], ['생맥주', '¥550']],
    '잇푸도 다이묘 본점': [['시로마루 모토아지', '¥850'], ['아카마루 신아지', '¥900'], ['교자 5개', '¥450'], ['차슈 덮밥', '¥550']],
    '모츠나베 오오야마': [['모츠나베 된장 (1인)', '¥1,680'], ['말고기 사시미', '¥1,480'], ['마무리 짬뽕면', '¥330'], ['우엉 튀김', '¥580'], ['생맥주', '¥600']],
    '모츠나베 야마나카': [['모츠나베 간장 (1인)', '¥1,760'], ['명란 계란말이', '¥780'], ['곱창 추가', '¥1,200'], ['짬뽕면', '¥350']],
    '미즈타키 하나미도리': [['미즈타키 코스', '¥3,850'], ['닭 가라아게', '¥880'], ['닭죽 마무리', '¥550'], ['명란 계란말이', '¥780']],
    '효탄스시': [['모듬 스시', '¥2,200'], ['연어 3종', '¥660'], ['성게 군함', '¥880'], ['장어 초밥', '¥770'], ['된장국', '¥330']],
    '스시 사카바 사시스': [['참치 3종', '¥990'], ['새우 7종', '¥1,290'], ['연어알 군함', '¥880'], ['하이볼', '¥550']],
    '우나기 요시즈카': [['장어덮밥 (우나쥬)', '¥4,400'], ['장어 계란말이', '¥1,100'], ['장어 간 구이', '¥880'], ['우나기 오차즈케', '¥3,300']],
    '텐푸라 히라오': [['텐푸라 정식', '¥1,050'], ['새우 텐푸라 추가', '¥260'], ['오징어 텐푸라', '¥220'], ['명란 튀김', '¥330']],
    '나카스 야타이': [['라멘', '¥800'], ['꼬치 모듬', '¥1,200'], ['교자', '¥600'], ['오뎅 모듬', '¥900'], ['명란 구이', '¥800']],
    '멘타이쥬': [['명란 덮밥 세트', '¥2,618'], ['명란 츠케멘', '¥1,980'], ['명란 푸딩', '¥550'], ['명란 스프', '¥660']],
    '하카타 교자 무로': [['한입 교자 10개', '¥660'], ['생맥주', '¥550'], ['명란 교자', '¥770'], ['오이 절임', '¥440']],
    '카페 델 솔': [['팬케이크', '¥1,320'], ['카페라테', '¥660'], ['티라미수', '¥770'], ['아이스 라테', '¥715']],
    'REC 커피': [['핸드드립 커피', '¥660'], ['카페라테', '¥605'], ['치즈케이크', '¥605'], ['아이스 아메리카노', '¥550']],
    '하카타 잇소우': [['돈코츠 라멘', '¥900'], ['차슈멘', '¥1,150'], ['교자 5개', '¥450']],
    '멘야 카네토라': [['츠케멘', '¥1,100'], ['매운 츠케멘', '¥1,200']],
    '스시 야마나카': [['오마카세 코스', '¥13,200']],
    '모츠나베 라쿠텐치': [['모츠나베 (1인)', '¥1,450'], ['말고기 사시미', '¥1,280']],
    '하카타 토리카와 다이진': [['닭껍질 꼬치 5개', '¥750'], ['닭날개 구이', '¥660']],
    '야키토리 무사시': [['꼬치 모듬 8개', '¥1,760'], ['츠쿠네', '¥440']],
    '우동 타이라': [['우엉 튀김 우동', '¥750'], ['고기 우동', '¥850']],
    '소바 무라타': [['텐푸라 소바', '¥1,650'], ['자루 소바', '¥990']],
    '카레 나일': [['비프 카레', '¥990'], ['돈카츠 카레', '¥1,290']],
    '돈카츠 와카바': [['로스카츠 정식', '¥1,980'], ['히레카츠 정식', '¥2,180']],
    '파르페 무라카미': [['계절 파르페', '¥2,200'], ['딸기 파르페', '¥2,420']],
    '베이커리 아맘 다코탄': [['명란 바게트', '¥380'], ['크림빵', '¥320']],
    '스시 사카이': [['오마카세 코스', '¥22,000']],
    '타츠미 스시': [['모듬 스시', '¥8,800'], ['사시미 모듬', '¥5,500']],
    '스시 코토부키': [['런치 스시', '¥2,200'], ['특선 모듬', '¥3,850']],
    '우오가시 스시 하카타': [['연어 2개', '¥330'], ['참치 2개', '¥440']],
    '스시 아오키': [['오마카세', '¥11,000']],
    '카이센동 히노데': [['특선 해산물덮밥', '¥2,480'], ['연어 덮밥', '¥1,680']],
    '하카타 모츠나베 야마나카': [['미소 모츠나베', '¥1,980']],
    '라멘 스테이지': [['돈코츠 라멘', '¥950']],
    '스시 후쿠즈시': [['런치 모듬', '¥2,750']],
    '카페 레크 커피': [['라테', '¥650'], ['치즈케이크', '¥550']],
    '야타이 코킨짱': [['라멘', '¥900'], ['교자', '¥600']],
    '야키니쿠 토라지 텐진점': [['두꺼운 우설 T컷', '¥1,980'], ['특선 두꺼운 하라미', '¥3,850'], ['겐소 토라지 모리', '¥7,480']],
    '야키니쿠 얏짱 나카스점': [['상탄시오', '¥3,278'], ['상하라미', '¥3,278'], ['상바라', '¥3,168']],
    '니쿠덴 (NIKUDEN)': [['필식 5종 모듬 (1인)', '¥2,508'], ['희소부위 극상 코스', '¥6,000']],
    '하카타 야키니쿠 우시노': [['USHINO 코스', '¥8,250']],
    '와규 잇토 야키니쿠 보우야': [['엔 코스 (9품)', '¥5,000'], ['유메 엄선 코스 (11품)', '¥7,000'], ['잇토 모리', '¥5,478~']],
    '야키니쿠 코코카라 나카스점': [['덴세츠모리', '¥6,578'], ['덴세츠 코스', '¥5,000~'], ['항아리 BBQ 데카하라미', '¥2,728']],
    '야키니쿠 규센닌': [['센닌모리 코스', '¥4,980~'], ['극센닌모리 코스', '¥6,980~']],
    '니쿠야 니쿠이치 하카타점': [['특선 7종 모듬 (2~3인)', '¥4,708'], ['특선 7종 코스', '¥6,050']],
    '타이겐 본관': [['타이겐 코스 (11품)', '¥6,050'], ['특선 코스 (11품)', '¥7,700']],
    '야키니쿠 스도우 하루요시': [['상 야키니쿠 코스', '¥13,200'], ['특상 야키니쿠 코스', '¥16,500'], ['탄 스테이크 옵션', '¥3,300']],
};
const SHOP_IMAGES = {
    '이치란 본점': 'https://cdn.japan-travel-note.com/images/00280/01.jpg',
    '신신 라멘 하카타역점': 'https://ramenblog.info/wp-content/uploads/2022/05/bb366cad8e9a7ea11832160f3daa4795-18.jpg',
    '잇푸도 다이묘 본점': 'https://prod-staynavi-direct-image.s3.amazonaws.com/ct/gi/ChIJp4jr2YWRQTURlukDn-hRPMc/ChIJp4jr2YWRQTURlukDn-hRPMc_05.jpg',
    '모츠나베 오오야마': 'https://tblg.k-img.com/restaurant/images/Rvw/106473/320x320_square_106473582.jpg',
    '모츠나베 야마나카': 'https://www.crossroadfukuoka.jp/storage/special_feature_paragraphs/9389/responsive_images/WVO3yBdYuRrr2EWjilrAdDxWo29YYbf0UdYYvzo9__1714_1143.jpg',
    '미즈타키 하나미도리': 'https://ubusunasanami.com/wp-content/uploads/2025/05/%E6%B0%B4%E7%82%8A%E3%81%8D_01-1024x683.jpg',
    '효탄스시': 'https://tenjinsite.jp/img_common/fukae/hyotan/01.jpg',
    '스시 사카바 사시스': 'https://arne.media/uploads/2022/01/sashisu.jpg',
    '우나기 요시즈카': 'https://stat.ameba.jp/user_images/20210626/09/922taro/ab/a1/j/o1078144014963062227.jpg?caw=800',
    '텐푸라 히라오': 'https://1goten.jp/wp-content/uploads/DSC02824.jpg',
    '야키니쿠 바쿠로': 'https://rimage.gnst.jp/rest/img/fsgv5ke80000/s_0n5q.jpg?t=1785818905',
    '나카스 야타이': 'https://tabihime.com/media/2026/07/nakasu-yatai-960x640.webp',
    '멘타이쥬': 'https://img.tabiiro.jp/plans.tabiiro.jp/plans/images/spots/1648610130-53.spot_01_021548829534%402x.jpg',
    '하카타 교자 무로': 'https://www.gurumy.info/wp-content/uploads/2019/03/ceb432b0ea25090e3093bb8eb53ffbee.jpg',
    '카페 델 솔': 'https://www.nishitetsu.jp/nishitetsu_news/wp-content/uploads/2026/02/2_sol.jpg',
    'REC 커피': 'https://rec-coffee.com/cdn/shop/files/DSC05014_7620e4c6-2bfa-4f0e-b2ba-cd1c0a0113cd.jpg',
    '하카타 잇소우': 'https://umaga.net/wp-content/uploads/2022/02/210716_04-15-e1644287276259-1200x904.jpg',
    '멘야 카네토라': 'https://www.kanetora.co.jp/wp-content/uploads/250623_img003_sp.jpg',
    '스시 야마나카': 'https://www.fukuoka-navi.jp/wp-content/uploads/2024/02/ef60ddc1a664827280d7b44d774ab568.jpg',
    '모츠나베 라쿠텐치': 'https://trvimg.r10s.jp/share/image_up/182017/origin/0f26f8d4109f1e497f4f42efb5ce6abe59d0773f.47.9.26.3.jpg?fit=inside%7C2850:1602',
    '하카타 토리카와 다이진': 'https://hamakore.yokohama/uploads/2025/03/yokohama-takashimaya-kyushu-202503-05.jpg',
    '야키토리 무사시': 'https://cdn.myfunnow.com/images/bid_3119/ptid_13007/length%2F3%E9%B9%BD%E7%83%A4%E9%9B%9E%E8%85%BF_e899b9.jpg',
    '우동 타이라': 'https://blog-imgs-91.fc2.com/p/r/o/provisionaldustbox/P1520528_20161227072905b8e.jpg',
    '소바 무라타': 'https://coconocore.com/post_image/IMG_8457.jpg',
    '카레 나일': 'https://www.masumasa.jp/nile/wp-content/uploads/2022/03/menu1.jpg',
    '돈카츠 와카바': 'https://arne.media/uploads/2026/01/DSC05936-675x380.jpg',
    '파르페 무라카미': 'https://mrs.living.cdn.anymanager.io/wp-content/uploads/2025/07/20250630_191943-2.jpg',
    '베이커리 아맘 다코탄': 'https://tabidan.tokyo/wp/wp-content/uploads/2023/04/amam-dacotan21.jpg', '야키니쿠 토라지 텐진점': 'https://miel.tnc.co.jp/wp-content/uploads/DSC09024.jpg',
    '야키니쿠 얏짱 나카스점': 'https://smokingmap.jp/shop-img/9310/1.jpg',
    '니쿠덴 (NIKUDEN)': 'https://rimage.gnst.jp/rest/img/ezhznkac0000/s_0n5r.jpg?t=1660826495&g=670',
    '하카타 야키니쿠 우시노': 'https://fukuoka-guruguru.com/wp-content/uploads/2026/01/ushino1.jpg.webp',
    '와규 잇토 야키니쿠 보우야': 'https://fukuoka-leapup.jp/app/wp-content/uploads/2025/05/bo_6.jpg',
    '야키니쿠 코코카라 나카스점': 'https://smokingmap.jp/shop-img/9350/1.jpg',
    '야키니쿠 규센닌': 'https://gyuusennin.com/wp-content/uploads/2015/12/main03-980x327.png',
    '니쿠야 니쿠이치 하카타점': 'https://blog.yuyansoftware.com.tw/wp-content/uploads/2025/08/PXL_20250131_072553354-a1-1024x576.jpg',
    '타이겐 본관': 'https://www.taigen.jp/shared/img/honkan/reserve-photo.jpg',
    '야키니쿠 스도우 하루요시': 'https://arne.media/uploads/2021/01/1DE26534-0CA9-4004-A5AA-4FB6A3530023-675x675.jpeg',
    '야키니쿠 조조엔': 'https://stat.ameba.jp/user_images/20220923/10/raycoco/ac/f2/j/o0638063815178480191.jpg?caw=800',
    '야키니쿠 라이크': 'https://corp.smaregi.jp/news/press/20221021/like4.jpg',
    '규카츠 모토무라': 'https://hachiku.biz/wp-content/uploads/2017/08/motomura_fku6.jpg',
    '스테이크 하우스 미야자키': 'https://imgfp.hotp.jp/IMGH/45/27/P026094527/P026094527_1024.jpg',
    '야키니쿠 후타고': 'https://ftg-company.com/wp-content/uploads/2026/05/yakinikufutago-81-scaled-e1778648745649.jpg',
};
// 대표 메뉴 실제 사진 (고기 카테고리)
const MENU_IMAGES = {
    '야키니쿠 토라지 텐진점': 'https://fukuokahakata.goguynet.jp/wp-content/uploads/sites/276/2025/02/c5b24a0cde72728e5f9fdb15a2638d50.jpg',
    '야키니쿠 얏짱 나카스점': 'https://ximg.retty.me/crop/s524x524/q80/das/-/retty/img_repo/2l/01/35057095.jpg',
    '니쿠덴 (NIKUDEN)': 'https://cdn.r-corona.jp/prd.rb.r-corona.jp/assets/site_files/tskimbe0/66318046/p5v6.jpg',
    '하카타 야키니쿠 우시노': 'https://fukuoka-guruguru.com/wp-content/uploads/2026/01/ushino4.jpg.webp',
    '와규 잇토 야키니쿠 보우야': 'https://fukuoka-leapup.jp/app/wp-content/uploads/2025/05/bo_107-800x800.jpg',
    '야키니쿠 코코카라 나카스점': 'https://smokingmap.jp/shop-img/9350/3.jpg',
    '야키니쿠 규센닌': 'https://lh5.googleusercontent.com/p/AF1QipMWVy147j9MrU41CfARhNVNnti8VTarrwnrITRC=s1600-w800-k-no',
    '니쿠야 니쿠이치 하카타점': 'https://viablog.okmall.tw/images/product/3118_20191106.jpg',
    '타이겐 본관': 'https://livedoor.blogimg.jp/mantaro_club/imgs/7/9/796c7d37.jpg',
    '야키니쿠 스도우 하루요시': 'https://shonokunblog.com/wp-content/uploads/2025/11/IMG_20251122_121519-1024x771.jpg',
    '야키니쿠 조조엔': 'https://lh3.ggpht.com/p/AF1QipOVjfiTYXG7IDHjsXX6HAIsANfoVRn5qD5s5mU2=s1024',
    '야키니쿠 라이크': 'https://buffalo-food.co.jp/bfs/wp-content/themes/bfs/img/index/prologue-like.png',
    '규카츠 모토무라': 'https://www.fukuoka-navi.jp/wp-content/uploads/2022/09/IMG-6370-600x450.jpg',
    '스테이크 하우스 미야자키': 'https://pds.exblog.jp/pds/1/202012/16/68/d0316868_08364913.jpg',
    '야키니쿠 후타고': 'https://cdn.r-corona.jp/prd.rb.r-corona.jp/assets/site_files/5dex3gsv/77923290/8df0_.png',
};
const FOOD_COORDS = {
    '이치란 본점': [33.594, 130.404], '신신 라멘 하카타역점': [33.590, 130.420],
    '잇푸도 다이묘 본점': [33.588, 130.395], '모츠나베 오오야마': [33.590, 130.421],
    '모츠나베 야마나카': [33.585, 130.418], '미즈타키 하나미도리': [33.592, 130.418],
    '효탄스시': [33.590, 130.398], '스시 사카바 사시스': [33.589, 130.399],
    '우나기 요시즈카': [33.593, 130.405], '텐푸라 히라오': [33.587, 130.397],
    '야키니쿠 바쿠로': [33.591, 130.416], '나카스 야타이': [33.594, 130.406],
    '멘타이쥬': [33.595, 130.403], '하카타 교자 무로': [33.589, 130.419],
    '카페 델 솔': [33.588, 130.396], 'REC 커피': [33.590, 130.400],
    '하카타 잇소우': [33.589, 130.423], '멘야 카네토라': [33.590, 130.397],
    '스시 야마나카': [33.594, 130.404], '모츠나베 라쿠텐치': [33.590, 130.400],
    '하카타 토리카와 다이진': [33.590, 130.419], '야키토리 무사시': [33.593, 130.406],
    '우동 타이라': [33.588, 130.422], '소바 무라타': [33.586, 130.393],
    '카레 나일': [33.590, 130.420], '돈카츠 와카바': [33.589, 130.398],
    '파르페 무라카미': [33.590, 130.399], '베이커리 아맘 다코탄': [33.588, 130.394],
    '스시 사카이': [33.593, 130.405], '타츠미 스시': [33.594, 130.403],
    '스시 코토부키': [33.590, 130.398], '우오가시 스시 하카타': [33.590, 130.420],
    '스시 아오키': [33.589, 130.418], '카이센동 히노데': [33.591, 130.421],
    '하카타 모츠나베 야마나카': [33.590, 130.417],
    '라멘 스테이지': [33.590, 130.420], '스시 후쿠즈시': [33.589, 130.419],
    '카페 레크 커피': [33.590, 130.400],
    '야타이 코킨짱': [33.591, 130.399],
    '스시 토요이치': [33.591, 130.419], '야키토리 카와야': [33.590, 130.398],
    '우동 웨스트': [33.589, 130.399], '카페 무지 카페': [33.591, 130.400],
    '돈카츠 하마카츠': [33.590, 130.420], '교자 야마짱': [33.594, 130.404],
    '야키니쿠 토라지 텐진점': [33.591, 130.398], '야키니쿠 얏짱 나카스점': [33.593, 130.408],
    '니쿠덴 (NIKUDEN)': [33.589, 130.389], '하카타 야키니쿠 우시노': [33.591, 130.425],
    '와규 잇토 야키니쿠 보우야': [33.591, 130.399], '야키니쿠 코코카라 나카스점': [33.592, 130.407],
    '야키니쿠 규센닌': [33.587, 130.404], '니쿠야 니쿠이치 하카타점': [33.588, 130.423],
    '타이겐 본관': [33.589, 130.391], '야키니쿠 스도우 하루요시': [33.588, 130.402],
    '야키니쿠 조조엔': [33.590, 130.398], '야키니쿠 라이크': [33.590, 130.420],
    '규카츠 모토무라': [33.589, 130.397], '스테이크 하우스 미야자키': [33.593, 130.405],
    '함바그 교쿠테이': [33.590, 130.399], '야키니쿠 후타고': [33.589, 130.418],
};
// ---- 식당 평점·리뷰 요약 (공개 평점 기준 근사치) ----
const RATINGS = {
    '이치란 본점': [4.2, '구글 리뷰 13,733개'],
    '신신 라멘 하카타역점': [4.3, '구글 리뷰 8,180개'],
    '하카타 잇소우': [4.0, '구글 리뷰 7,431개'],
    '멘야 카네토라': [4.3, '구글 리뷰 3,498개'],
    '스시 사카이': [4.7, '구글 리뷰 444개'],
    '스시 야마나카': [4.2, '구글 리뷰 899개'],
    '멘타이쥬': [4.0, '구글 리뷰 6,250개'],
    '우나기 요시즈카': [4.4, '구글 리뷰 9,606개'],
    '텐푸라 히라오': [4.4, '구글 리뷰 7,139개'],
    '야키니쿠 바쿠로': [4.3, '구글 리뷰 438개'],
    '모츠나베 라쿠텐치': [4.7, '구글 리뷰 22,739개'],
    '하카타 모츠나베 야마나카': [4.1, '구글 리뷰 1,484개'],
    '베이커리 아맘 다코탄': [4.0, '구글 리뷰 1,410개'],
    '카페 레크 커피': [4.4, '구글 리뷰 854개'],
    '타츠미 스시': [4.2, '구글 리뷰 1,004개'],
    '하카타 토리카와 다이진': [3.9, '구글 리뷰 1,172개'],
    '우동 타이라': [4.4, '구글 리뷰 2,828개'],
    '야타이 코킨짱': [4.3, '구글 리뷰 373개'],
    '야키니쿠 토라지 텐진점': [4.9, '구글 리뷰 1,802개'],
    '야키니쿠 얏짱 나카스점': [4.9, '구글 리뷰 1,208개'],
    '니쿠덴 (NIKUDEN)': [4.8, '구글 리뷰 1,132개'],
    '하카타 야키니쿠 우시노': [4.8, '구글 리뷰 586개'],
    '와규 잇토 야키니쿠 보우야': [4.7, '구글 리뷰 4,219개'],
    '야키니쿠 코코카라 나카스점': [4.7, '구글 리뷰 1,742개'],
    '야키니쿠 규센닌': [4.7, '구글 리뷰 1,363개'],
    '니쿠야 니쿠이치 하카타점': [4.5, '구글 리뷰 2,604개'],
    '타이겐 본관': [4.6, '구글 리뷰 520개'],
    '야키니쿠 스도우 하루요시': [4.4, '구글 리뷰 572개 · 타베로그 3.94'],
};
function ratingHtml(name) {
    const r = RATINGS[name];
    if (!r)
        return '<div style="font-size:13px;color:var(--muted)">★ 평점 정보 준비 중</div>';
    const stars = '★'.repeat(Math.round(r[0])) + '☆'.repeat(5 - Math.round(r[0]));
    return `<div style="font-size:13px"><span style="color:#fbbf24">${stars}</span> <b>${r[0].toFixed(1)}</b> <span style="color:var(--muted)">“${r[1]}”</span></div>`;
}
function renderFood() {
    const filters = document.getElementById('foodFilters');
    const list = document.getElementById('foodList');
    if (!filters || !list)
        return;
    filters.innerHTML = FOOD_GENRES.map(g => `<button class="chip ${g === activeGenre ? 'on' : ''}" data-genre="${g}">${g}</button>`).join('');
    filters.onclick = (e) => {
        const btn = e.target.closest('[data-genre]');
        if (!btn)
            return;
        activeGenre = btn.dataset.genre;
        renderFood();
        renderFoodMarkers();
    };
    const sortEl = document.getElementById('foodSort');
    const effectiveSort = foodSortTouched ? activeFoodSort : (lodging ? 'near' : 'default');
    if (sortEl) {
        const sorts = [['default', '기본순'], ['rating', '평점 높은순']];
        if (lodging)
            sorts.push(['near', '숙소에서 가까운순']);
        sortEl.innerHTML = sorts.map(([v, label]) => `<button class="chip ${v === effectiveSort ? 'on' : ''}" data-sort="${v}">${label}</button>`).join('');
        sortEl.onclick = (e) => {
            const btn = e.target.closest('[data-sort]');
            if (!btn)
                return;
            activeFoodSort = btn.dataset.sort;
            foodSortTouched = true;
            renderFood();
        };
    }
    list.onclick = (e) => {
        const btn = e.target.closest('[data-fav]');
        if (btn)
            toggleFav(btn.dataset.fav);
    };
    const sorted = [...RESTAURANTS].sort((a, b) => {
        if (effectiveSort === 'rating')
            return (RATINGS[b.name]?.[0] ?? 0) - (RATINGS[a.name]?.[0] ?? 0);
        if (effectiveSort === 'near' && lodging) {
            const da = FOOD_COORDS[a.name] ? haversineKm({ name: '', lat: lodging.lat, lng: lodging.lng, query: '' }, { name: '', lat: FOOD_COORDS[a.name][0], lng: FOOD_COORDS[a.name][1], query: '' }) : 999;
            const db = FOOD_COORDS[b.name] ? haversineKm({ name: '', lat: lodging.lat, lng: lodging.lng, query: '' }, { name: '', lat: FOOD_COORDS[b.name][0], lng: FOOD_COORDS[b.name][1], query: '' }) : 999;
            return da - db;
        }
        return 0;
    });
    list.innerHTML = sorted
        .filter(r => activeGenre === '전체' || r.genre === activeGenre)
        .map(r => `
      <article class="card" data-food-card="${r.name}" style="padding:0;overflow:hidden">
        <img src="${SHOP_IMAGES[r.name] || GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}" alt="${r.genre}" loading="lazy" style="width:100%;height:150px;object-fit:cover;display:block">
        <div style="padding:14px;display:flex;flex-direction:column;gap:7px">
        <div class="row"><h3 style="flex:1">${r.name}</h3><button class="icon-btn fav-btn" data-fav="${r.name}" aria-label="찜하기" style="font-size:20px;color:${favRestaurants.includes(r.name) ? '#f472b6' : 'var(--muted)'}">${favRestaurants.includes(r.name) ? '♥' : '♡'}</button></div>
        <div class="meta"><span class="tag">${r.genre}</span><span class="tag">${r.area}</span><span class="tag">${r.price}</span><span class="tag">${r.hours}</span>${FOOD_COORDS[r.name] ? lodgingDist(FOOD_COORDS[r.name][0], FOOD_COORDS[r.name][1]) : ''}</div>
        ${ratingHtml(r.name)}
        <p class="desc">${r.desc}</p>
        ${r.wait ? `<div class="wait">⏱ ${r.wait}</div>` : ''}
        ${MENU_IMAGES[r.name] ? `<figure style="margin:0"><img src="${MENU_IMAGES[r.name]}" alt="${r.name} 대표 메뉴" loading="lazy" style="width:100%;height:120px;object-fit:cover;border-radius:10px;display:block"><figcaption style="font-size:11px;color:var(--muted);margin-top:3px">대표 메뉴 실제 사진</figcaption></figure>` : ''}
        ${MENUS[r.name] ? `<div style="font-size:13px;line-height:1.8">${MENUS[r.name].map(([m, p]) => `<div style="display:flex;justify-content:space-between"><span>${m}</span><b>${p}</b></div>`).join('')}</div>` : ''}
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.query)}">지도·리뷰 ↗</a> <a class="map" target="_blank" rel="noreferrer" href="https://tabelog.com/fukuoka/rstLst/?vs=1&sk=${encodeURIComponent(r.query)}">타베로그 리뷰 ↗</a>
        </div>
      </article>`).join('');
}
renderFood();
// ---- 맛집 지도 ----
function initFoodMap() {
    if (typeof L === 'undefined' || foodMap)
        return;
    const el = document.getElementById('foodMap');
    if (!el)
        return;
    foodMap = L.map('foodMap').setView([33.590, 130.408], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors', maxZoom: 18,
    }).addTo(foodMap);
    renderFoodMarkers();
    addAirportMarker(foodMap);
}
function renderFoodMarkers() {
    if (!foodMap)
        return;
    foodMarkers.forEach(m => m.remove());
    foodMarkerByName = {};
    foodMarkers = RESTAURANTS
        .filter(r => activeGenre === '전체' || r.genre === activeGenre)
        .filter(r => FOOD_COORDS[r.name])
        .map(r => {
        const isFav = favRestaurants.includes(r.name);
        const icon = isFav ? L.divIcon({ className: '', html: '<div style="background:#ec4899;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:15px;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.5)">♥</div>', iconSize: [30, 30] }) : undefined;
        const m = L.marker(FOOD_COORDS[r.name], icon ? { icon } : {}).addTo(foodMap)
            .bindPopup(`<b>${r.name}</b>${isFav ? ' ♥ 갈 예정' : ''}<br>${r.genre} · ${r.area} · ${r.price}<br>${r.hours}`);
        foodMarkerByName[r.name] = m;
        return m;
    });
}
// ---- 교통 지도 ----
function initTransportMap() {
    if (typeof L === 'undefined' || transportMap)
        return;
    const el = document.getElementById('transportMap');
    if (!el)
        return;
    transportMap = L.map('transportMap').setView([33.75, 130.65], 8);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors', maxZoom: 18,
    }).addTo(transportMap);
    STATIONS.forEach(st => {
        L.marker([st.lat, st.lng], { icon: L.divIcon({ className: '', html: '<div style="background:#38bdf8;color:#04263b;border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2px solid #fff">역</div>', iconSize: [22, 22] }) })
            .addTo(transportMap).bindPopup(`<b>${st.name}</b>`);
    });
    drawTransportRoute();
}
function drawTransportRoute() {
    if (!transportMap)
        return;
    const fromSel = document.getElementById('fromSel');
    const toSel = document.getElementById('toSel');
    if (!fromSel || !toSel)
        return;
    const spots = [...(lodging ? [{ name: '내 숙소 (' + lodging.name + ')', lat: lodging.lat, lng: lodging.lng, query: lodging.name }] : []), ...STATIONS, ...PLACES.map(p => ({ name: p.name, lat: p.lat, lng: p.lng, query: p.query }))];
    const from = spots[Number(fromSel.value)];
    const to = spots[Number(toSel.value)];
    if (!from || !to)
        return;
    if (transportLine)
        transportLine.remove();
    transportMarkers.forEach(m => m.remove());
    transportMarkers = [
        L.marker([from.lat, from.lng]).addTo(transportMap).bindPopup(`출발: <b>${from.name}</b>`),
        L.marker([to.lat, to.lng]).addTo(transportMap).bindPopup(`도착: <b>${to.name}</b>`),
    ];
    transportLine = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], { color: '#6366f1', weight: 4, dashArray: '6 6' }).addTo(transportMap);
    transportMap.fitBounds(transportLine.getBounds(), { padding: [40, 40] });
}
// ---- 식당 메뉴·이미지 ----
// ---- 식당 실제 사진 ----
// ---- 숙소 위치 ----
function lodgingDist(lat, lng) {
    if (!lodging)
        return '';
    const km = haversineKm({ name: '', lat: lodging.lat, lng: lodging.lng, query: '' }, { name: '', lat, lng, query: '' });
    const walk = Math.round(km * 13);
    return `<span class="tag" style="color:var(--good);border-color:var(--good)">숙소에서 ${km < 1 ? Math.round(km * 1000) + 'm' : km.toFixed(1) + 'km'} · 도보 약 ${walk}분</span>`;
}
function setLodging(l) {
    lodging = l;
    cacheSet('lodging', l, 90 * 24 * 60 * 60 * 1000);
    document.getElementById('lodgingStatus').innerHTML = `저장됨: <b style="color:var(--text)">${l.name}</b> — 맛집·장소 카드에 거리가 표시되고, 교통 출발지로 선택할 수 있어요.`;
    renderCatalog();
    renderFood();
    initTransport();
    drawLodgingMarkers();
    toast('숙소 위치를 저장했어요.');
}
async function searchLodging() {
    const q = document.getElementById('lodgingInput').value.trim();
    if (!q)
        return;
    const status = document.getElementById('lodgingStatus');
    status.textContent = '검색 중…';
    try {
        const r = await fetch(`${RATINGS_WORKER}?type=geocode&q=${encodeURIComponent(q + ' 후쿠오카')}`);
        const d = await r.json();
        if (!d.results?.length) {
            status.textContent = '찾지 못했어요. 호텔 이름이나 주소를 더 정확히 입력해주세요.';
            return;
        }
        setLodging({ name: q, lat: d.results[0].lat, lng: d.results[0].lng });
    }
    catch {
        status.textContent = '검색에 실패했어요. 잠시 후 다시 시도해주세요.';
    }
}
document.getElementById('lodgingSearchBtn')?.addEventListener('click', searchLodging);
document.getElementById('lodgingInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter')
        searchLodging();
});
document.getElementById('lodgingHereBtn')?.addEventListener('click', () => {
    navigator.geolocation?.getCurrentPosition((pos) => setLodging({ name: '현재 위치', lat: pos.coords.latitude, lng: pos.coords.longitude }), () => toast('위치 권한이 필요해요.'));
});
if (lodging) {
    const el = document.getElementById('lodgingStatus');
    if (el)
        el.innerHTML = `저장됨: <b style="color:var(--text)">${lodging.name}</b> — 맛집·장소 카드에 거리가 표시돼요.`;
}
// ---- 식당 찜하기 ----
function renderFavList() {
    const el = document.getElementById('favList');
    if (!el)
        return;
    if (!favRestaurants.length) {
        el.innerHTML = '<div class="info-card" style="color:var(--muted)">카드의 ♡를 누르면 갈 식당 리스트가 여기에 모여요.</div>';
        return;
    }
    el.innerHTML = `<div class="info-card"><h3>갈 식당 리스트 (${favRestaurants.length}곳)</h3>` +
        favRestaurants.map(name => {
            const r = RESTAURANTS.find(x => x.name === name);
            const dist = r && FOOD_COORDS[name] ? lodgingDist(FOOD_COORDS[name][0], FOOD_COORDS[name][1]) : '';
            return `<div class="row" style="padding:6px 0"><span style="flex:1"><b>${name}</b> <span style="color:var(--muted)">${r ? r.genre + ' · ' + r.area : ''}</span> ${dist}</span><button class="icon-btn" data-unfav="${name}" aria-label="찜 해제">✕</button></div>`;
        }).join('') + '</div>';
    el.querySelectorAll('[data-unfav]').forEach(b => b.onclick = () => toggleFav(b.dataset.unfav));
}
function toggleFav(name) {
    if (favRestaurants.includes(name))
        favRestaurants = favRestaurants.filter(n => n !== name);
    else {
        favRestaurants.push(name);
        toast(`${name} 찜했어요.`);
    }
    cacheSet('favRestaurants', favRestaurants, 90 * 24 * 60 * 60 * 1000);
    renderFood();
    renderFavList();
    renderFoodMarkers();
}
renderFavList();
// ---- 호텔 목록 (OpenStreetMap Overpass, 실제 위치 기반) ----
async function loadHotels() {
    const el = document.getElementById('hotelList');
    if (!el)
        return;
    el.innerHTML = '<div style="color:var(--muted);font-size:13px">주변 호텔 불러오는 중…</div>';
    const center = lodging || { lat: 33.590, lng: 130.420 };
    try {
        let d;
        try {
            const r = await fetch(`${RATINGS_WORKER}?type=overpass&kind=hotel&lat=${center.lat}&lng=${center.lng}`);
            if (!r.ok)
                throw new Error('worker');
            d = await r.json();
        }
        catch {
            const query = `[out:json][timeout:20];node["tourism"="hotel"](around:2000,${center.lat},${center.lng});out body 60;`;
            const r2 = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(query), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
            d = await r2.json();
        }
        const hotels = (d.elements || [])
            .filter((e) => e.tags?.name)
            .map((e) => ({ name: e.tags.name, nameEn: e.tags['name:en'] || '', lat: e.lat, lng: e.lon, stars: e.tags.stars || '' }))
            .slice(0, 30);
        el.innerHTML = `<div style="font-size:13px;color:var(--muted);margin-bottom:8px">주변 호텔 ${hotels.length}곳 — 누르면 숙소로 저장돼요</div>` +
            '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
            hotels.map((h) => `<button class="chip hotel-chip" data-hotel="${h.name}" data-lat="${h.lat}" data-lng="${h.lng}">${h.name}${h.nameEn && h.nameEn !== h.name ? ` <span style="color:var(--muted)">(${h.nameEn})</span>` : ''}${h.stars ? ' ★' + h.stars : ''}</button>`).join('') +
            '</div>';
        el.onclick = (e) => {
            const btn = e.target.closest('[data-hotel]');
            if (!btn)
                return;
            setLodging({ name: btn.dataset.hotel, lat: Number(btn.dataset.lat), lng: Number(btn.dataset.lng) });
            loadHotels();
        };
    }
    catch {
        el.innerHTML = '<div style="color:var(--muted);font-size:13px">호텔 목록을 불러오지 못했어요.</div>';
    }
}
loadHotels();
// ---- 카드 호버 시 지도 핀 강조 ----
const RED_PIN = () => L.divIcon({ className: '', html: '<div style="background:#ef4444;color:#fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.5)"><span style="transform:rotate(45deg);font-size:13px">★</span></div>', iconSize: [28, 28], iconAnchor: [14, 28] });
function highlightMarker(marker, on) {
    if (!marker)
        return;
    if (on) {
        if (!marker._origIcon)
            marker._origIcon = marker.options.icon;
        marker.setIcon(RED_PIN());
        marker.setZIndexOffset(1000);
    }
    else if (marker._origIcon) {
        marker.setIcon(marker._origIcon);
        marker.setZIndexOffset(0);
    }
}
document.getElementById('catalog')?.addEventListener('mouseover', (e) => {
    const card = e.target.closest('[data-place-card]');
    if (card)
        highlightMarker(markerById[card.dataset.placeCard], true);
});
document.getElementById('catalog')?.addEventListener('mouseout', (e) => {
    const card = e.target.closest('[data-place-card]');
    if (card)
        highlightMarker(markerById[card.dataset.placeCard], false);
});
document.getElementById('foodList')?.addEventListener('mouseover', (e) => {
    const card = e.target.closest('[data-food-card]');
    if (card)
        highlightMarker(foodMarkerByName[card.dataset.foodCard], true);
});
document.getElementById('foodList')?.addEventListener('mouseout', (e) => {
    const card = e.target.closest('[data-food-card]');
    if (card)
        highlightMarker(foodMarkerByName[card.dataset.foodCard], false);
});
// ---- 편의점 지도 ----
let convMap = null;
let convMapMarkers = [];
function initConvMap() {
    if (typeof L === 'undefined' || convMap)
        return;
    const el = document.getElementById('convMap');
    if (!el)
        return;
    convMap = L.map('convMap').setView([33.590, 130.420], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors', maxZoom: 18,
    }).addTo(convMap);
}
function drawConvMarkers(items, centerLat, centerLng) {
    initConvMap();
    if (!convMap)
        return;
    convMapMarkers.forEach(m => m.remove());
    convMapMarkers = items.map((it) => {
        const b = convBrand(it.name, it.brand);
        const icon = convLogoIcon(b.label);
        return L.marker([it.lat, it.lng], { icon }).addTo(convMap)
            .bindPopup(`<b>${b.label}</b> ${it.name}${it.hours ? '<br>' + it.hours : ''}`);
    });
    convMap.setView([centerLat, centerLng], 14);
    setTimeout(() => convMap.invalidateSize(), 50);
}
// ---- 편의점 로고 아이콘 ----
function convLogoIcon(label) {
    const domains = {
        '세븐일레븐': 'sej.co.jp',
        '로손': 'lawson.co.jp',
        '패밀리마트': 'family.co.jp',
        '미니스톱': 'ministop.co.jp',
        '야마자키': 'yamazakipan.co.jp',
    };
    const domain = domains[label];
    const html = domain
        ? `<div style="background:#fff;border-radius:8px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"><img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" style="width:26px;height:26px" alt="${label}"></div>`
        : '<div style="background:#34d399;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;color:#06281c;font-weight:800;font-size:11px;border:2px solid #fff">편</div>';
    return L.divIcon({ className: '', html, iconSize: [32, 32], iconAnchor: [16, 16] });
}
// ---- 장소 찜하기 ----
function toggleFavPlace(id) {
    if (favPlaces.includes(id))
        favPlaces = favPlaces.filter(x => x !== id);
    else {
        favPlaces.push(id);
        const p = PLACES.find(x => x.id === id);
        toast(`${p?.name || '장소'} 찜했어요.`);
    }
    cacheSet('favPlaces', favPlaces, 90 * 24 * 60 * 60 * 1000);
    renderCatalog();
    renderMarkers();
}
document.getElementById('catalog')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-place]');
    if (btn)
        toggleFavPlace(btn.dataset.favPlace);
});
// ---- UX: 탭 상태 기억 + 맨 위로 ----
const savedTab = cacheGet('activeTab');
if (savedTab)
    document.querySelector(`[data-tab="${savedTab}"]`)?.click();
document.querySelectorAll('#mainNav .chip').forEach(c => {
    c.addEventListener('click', () => cacheSet('activeTab', c.dataset.tab || 'places', 90 * 24 * 60 * 60 * 1000));
});
const topBtn = document.createElement('button');
topBtn.textContent = '↑ 맨 위';
topBtn.style.cssText = 'position:fixed;right:18px;bottom:92px;z-index:60;padding:10px 14px;border-radius:999px;border:1px solid var(--line);background:rgba(15,23,42,.92);color:var(--text);cursor:pointer;display:none';
topBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
document.body.appendChild(topBtn);
window.addEventListener('scroll', () => { topBtn.style.display = window.scrollY > 600 ? 'block' : 'none'; });
// ---- 공항 기준점 마커 ----
function airportIcon() {
    return L.divIcon({ className: '', html: '<div style="background:#f59e0b;color:#fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px;border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.5)">✈</div>', iconSize: [36, 36], iconAnchor: [18, 18] });
}
function addAirportMarker(m) {
    if (!m || typeof L === 'undefined' || m._airportAdded)
        return;
    m._airportAdded = true;
    L.marker([33.5859, 130.4507], { icon: airportIcon(), zIndexOffset: 900 }).addTo(m)
        .bindPopup('<b>후쿠오카공항</b><br>기준점 · 하카타역 지하철 약 5분');
}
// ---- 숙소 마커 ----
let lodgingMarkers = [];
function drawLodgingMarkers() {
    lodgingMarkers.forEach(m => m.remove());
    lodgingMarkers = [];
    if (!lodging || typeof L === 'undefined')
        return;
    const icon = L.divIcon({ className: '', html: '<div style="background:#f97316;color:#fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.5)">⌂</div>', iconSize: [36, 36], iconAnchor: [18, 18] });
    [map, foodMap, convMap].forEach(m => {
        if (m)
            lodgingMarkers.push(L.marker([lodging.lat, lodging.lng], { icon, zIndexOffset: 950 }).addTo(m)
                .bindPopup(`<b>내 숙소</b><br>${lodging.name}`));
    });
}
drawLodgingMarkers();
// ---- 기념품 탭 ----
const SOUVENIRS = [
    { name: '멘타이코 (명란젓)', price: '¥1,500~3,000', where: '하카타역·공항 면세', desc: '후쿠오카 대표 명물. 매운맛 단계 선택 가능, 냉장 보관이라 보냉백과 함께 구매 추천. 공항 면세점에서도 구매 가능.' },
    { name: '하카타 토리몬', price: '¥1,080~ (6개)', where: '하카타역·공항', desc: '흰 앙금과 버터 풍미의 만주. 개별 포장이라 회사 선물로 좋고 상온 보관 가능.' },
    { name: '멘베이', price: '¥540~', where: '하카타역·편의점', desc: '명란 맛 센베이 과자. 얇고 바삭해서 가볍고, 맛 종류가 다양함.' },
    { name: '이치란 라멘 밀키트', price: '¥2,000~ (5식)', where: '이치란 매장·돈키호테', desc: '이치란 특제 소스 포함. 집에서 매장 맛 재현 가능, 2식·5식 구성.' },
    { name: '하카타 라멘 세트', price: '¥1,000~2,000', where: '공항·하카타역', desc: '다양한 가게 맛 비교 세트.' },
    { name: '유자 코스쇼', price: '¥500~800', where: '슈퍼·공항', desc: '유자 후추 양념. 고기·국물 요리에.' },
    { name: '아마오우 딸기 과자', price: '¥800~1,500', where: '하카타역·공항', desc: '후쿠오카산 아마오우 딸기 디저트.' },
    { name: '하카타 오리 (직물) 소품', price: '¥1,000~5,000', where: '하카타 전통공예관', desc: '전통 직물 지갑·파우치.' },
    { name: '돈키호테 간식 모음', price: '¥100~1,000', where: '돈키호테 텐진·나카스', desc: '킷캣 말차, 포키 등 일본 과자.' },
    { name: '일본 약·생활용품', price: '¥500~3,000', where: '드럭스토어', desc: '동전파스, 휴족시간, 안약 등.' },
    { name: '하카타 아마오우 딸기 모찌', price: '¥1,200~', where: '하카타역', desc: '생딸기 모찌. 당일 섭취 권장.' },
    { name: '멘타이 마요네즈', price: '¥600~', where: '슈퍼·공항', desc: '명란 마요. 밥·빵에 활용.' },
    { name: '큐슈 쇼추 미니병', price: '¥1,000~2,500', where: '공항 면세', desc: '고구마·보리 소주 선물용.' },
    { name: '하카타 인형', price: '¥2,000~10,000', where: '하카타 전통공예관', desc: '전통 도자기 인형.' },
    { name: '와사비·유자 과자', price: '¥400~800', where: '돈키호테', desc: '가볍게 나눠주기 좋은 과자.' },
    { name: '로이스 초콜릿 (공항 면세)', price: '¥800~1,200', where: '후쿠오카공항 면세점', desc: '생초콜릿으로 유명. 냉장 보관, 보냉백 추천.' },
    { name: '하카타 아마오우 초콜릿', price: '¥900~1,500', where: '하카타역·공항', desc: '아마오우 딸기 초콜릿. 후쿠오카 한정 선물로 인기.' },
    { name: '멘타이 초콜릿', price: '¥700~1,000', where: '하카타역 기념품 거리', desc: '명란과 초콜릿의 단짠 조합. 호불호 갈리는 재미있는 선물.' },
    { name: '유자 초콜릿', price: '¥800~1,200', where: '텐진 백화점·공항', desc: '큐슈 유자 향 초콜릿. 상큼한 맛.' },
];
let favSouvenirs = cacheGet('favSouvenirs') || [];
const SOUVENIR_IMAGES = {
    '멘타이코 (명란젓)': 'https://img.furusato-tax.jp/cdn-cgi/image/width=520,height=323/img/x/product/details/20200722/sd2_545a96fc69443631f7f6144e0fe1abb3c3d52e27.jpg',
    '하카타 토리몬': 'https://prtimes.jp/i/31382/678/resize/d31382-678-665834-3.jpg',
    '멘베이': 'https://www.fukutaro-shop.com/Contents/Feature/menbei_top001.jpg',
    '이치란 라멘 밀키트': 'https://cdn.tsplus.asahi.co.jp/wp-content/uploads/2025/12/%E4%B8%80%E8%98%AD.jpg',
    '하카타 라멘 세트': 'https://shop.r10s.jp/f402061-tagawashi/cabinet/product/t024/af013_03.jpg',
    '유자 코스쇼': 'https://image.minne.com/minne/mobile_app_product/600x600cq85/951e665abd08876dd5b29ca4d240e2ac22fdd463.jpeg/productimages/98166485/w1600xh1600/d457194a0ff7477303fe23eb9566f628dcb50884.jpeg?1597566103',
    '아마오우 딸기 과자': 'https://cdn.macaro-ni.jp/image/summary/137/137704/v39U2t3g0FDawFJsoA1DTcmGAbjGYuPnaWmQlFem.jpg',
    '돈키호테 간식 모음': 'https://www.japankuru.com/gld-kanri/data/uploads/2026/01/Tokyo_Yeasu_CC33-800x533.jpg',
    '멘타이 마요네즈': 'https://img.alicdn.com/i3/2218789468139/O1CN01HZaiHK29zijeIpoRD_!!2218789468139.jpg',
};
function renderSouvenirs() {
    const el = document.getElementById('souvenirList');
    if (!el)
        return;
    el.innerHTML = SOUVENIRS.map(s => `
    <article class="card" style="padding:0;overflow:hidden">
      ${typeof SOUVENIR_IMAGES !== 'undefined' && SOUVENIR_IMAGES[s.name] ? `<img src="${SOUVENIR_IMAGES[s.name]}" alt="${s.name}" style="width:100%;height:150px;object-fit:cover" loading="lazy" onerror="this.remove()">` : ''}
      <div style="padding:16px">
      <div class="row"><h3 style="flex:1">${s.name}</h3><button class="icon-btn" data-fav-souvenir="${s.name}" aria-label="찜하기" style="font-size:20px;color:${favSouvenirs.includes(s.name) ? '#f472b6' : 'var(--muted)'}">${favSouvenirs.includes(s.name) ? '♥' : '♡'}</button></div>
      <p>${s.desc}</p>
      <div class="tags"><span class="tag">${s.price}</span><span class="tag">${s.where}</span></div>
      </div>
    </article>`).join('');
    const fav = document.getElementById('souvenirFav');
    if (fav)
        fav.innerHTML = favSouvenirs.length
            ? `<div class="info-card"><h3>쇼핑 리스트 (${favSouvenirs.length}개)</h3>${favSouvenirs.map(n => `<div style="padding:4px 0">♥ ${n}</div>`).join('')}</div>`
            : '';
}
document.getElementById('souvenirList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-souvenir]');
    if (!btn)
        return;
    const name = btn.dataset.favSouvenir;
    favSouvenirs = favSouvenirs.includes(name) ? favSouvenirs.filter(n => n !== name) : [...favSouvenirs, name];
    cacheSet('favSouvenirs', favSouvenirs, 90 * 24 * 60 * 60 * 1000);
    renderSouvenirs();
});
renderSouvenirs();
// ---- 실시간 평점 (Cloudflare Worker) ----
async function loadLiveRatings() {
    if (!RATINGS_WORKER)
        return;
    for (const r of RESTAURANTS) {
        try {
            const res = await fetch(`${RATINGS_WORKER}?q=${encodeURIComponent(r.query)}`);
            const d = await res.json();
            if (d.rating) {
                RATINGS[r.name] = [d.rating, d.reviews ? `구글 리뷰 ${d.reviews}개` : '구글 평점'];
                renderFood();
            }
        }
        catch { /* 정적 값 유지 */ }
    }
}
loadLiveRatings();
// ---- 열차 운행 정보 (Worker) ----
async function loadTrainStatus() {
    const el = document.getElementById('trainStatus');
    if (!el || !RATINGS_WORKER)
        return;
    try {
        const r = await fetch(`${RATINGS_WORKER}?type=train`);
        const d = await r.json();
        el.innerHTML = d.delayed
            ? '<div class="info-card" style="border-color:#f59e0b">⚠ JR 큐슈 일부 노선에 지연·운휴 정보가 있어요. <a class="map" href="https://www.jrkyushu.co.jp/trains/info/fukuoka.html" target="_blank" rel="noopener">공식 운행 정보 ↗</a></div>'
            : '<div class="info-card" style="border-color:#34d399">✓ JR 큐슈 운행 정보에 큰 지연 공지가 없어요.</div>';
    }
    catch {
        el.innerHTML = '';
    }
}
loadTrainStatus();
// ---- 공유 링크 (숙소·찜 합치기) ----
function shareLink(params) {
    const u = new URL(location.href);
    u.search = '';
    Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
    return u.toString();
}
async function copyShare(text) {
    try {
        await navigator.clipboard.writeText(text);
        toast('복사되었습니다. 링크를 보내주세요.');
    }
    catch {
        prompt('공유 링크를 복사하세요', text);
    }
}
function importFromUrl() {
    const p = new URLSearchParams(location.search);
    let changed = false;
    const lodge = p.get('lodging');
    if (lodge) {
        try {
            const [name, lat, lng] = JSON.parse(decodeURIComponent(lodge));
            if (name && lat && lng) {
                setLodging({ name, lat: Number(lat), lng: Number(lng) });
                changed = true;
            }
        }
        catch { /* 무시 */ }
    }
    const fav = p.get('fav');
    if (fav) {
        const names = decodeURIComponent(fav).split('|').filter(Boolean);
        const before = favRestaurants.length;
        favRestaurants = [...new Set([...favRestaurants, ...names])];
        if (favRestaurants.length !== before) {
            cacheSet('favRestaurants', favRestaurants, 90 * 24 * 60 * 60 * 1000);
            renderFood();
            renderFavList();
            renderFoodMarkers();
            changed = true;
        }
    }
    const favP = p.get('favPlaces');
    if (favP) {
        const ids = decodeURIComponent(favP).split('|').filter(Boolean);
        favPlaces = [...new Set([...favPlaces, ...ids])];
        cacheSet('favPlaces', favPlaces, 90 * 24 * 60 * 60 * 1000);
        renderCatalog();
        renderMarkers();
        changed = true;
    }
    const favS = p.get('favSouvenirs');
    if (favS) {
        const names = decodeURIComponent(favS).split('|').filter(Boolean);
        favSouvenirs = [...new Set([...favSouvenirs, ...names])];
        cacheSet('favSouvenirs', favSouvenirs, 90 * 24 * 60 * 60 * 1000);
        renderSouvenirs();
        changed = true;
    }
    if (changed) {
        toast('공유받은 숙소·찜을 내 목록에 합쳤어요.');
        history.replaceState(null, '', location.pathname);
    }
}
importFromUrl();
document.getElementById('shareLodgingBtn')?.addEventListener('click', () => {
    if (!lodging) {
        toast('먼저 숙소를 저장해주세요.');
        return;
    }
    copyShare(shareLink({ lodging: encodeURIComponent(JSON.stringify([lodging.name, lodging.lat, lodging.lng])) }));
});
document.getElementById('shareFavBtn')?.addEventListener('click', () => {
    if (!favRestaurants.length && !favPlaces.length && !favSouvenirs.length) {
        toast('찜한 항목이 없어요.');
        return;
    }
    copyShare(shareLink({
        fav: encodeURIComponent(favRestaurants.join('|')),
        favPlaces: encodeURIComponent(favPlaces.join('|')),
        favSouvenirs: encodeURIComponent(favSouvenirs.join('|')),
    }));
});
// ---- 기념품 지도·공유 ----
const SOUVENIR_SPOTS = [
    ['하카타역 기념품 거리', 33.590, 130.420],
    ['후쿠오카공항 면세점', 33.586, 130.451],
    ['돈키호테 텐진', 33.590, 130.397],
    ['하카타 전통공예관', 33.592, 130.411],
    ['캐널시티 하카타', 33.589, 130.410],
];
function initSouvenirMap() {
    if (typeof L === 'undefined' || souvenirMap)
        return;
    const el = document.getElementById('souvenirMap');
    if (!el)
        return;
    souvenirMap = L.map('souvenirMap').setView([33.590, 130.415], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors', maxZoom: 18,
    }).addTo(souvenirMap);
    SOUVENIR_SPOTS.forEach(([name, lat, lng]) => {
        const icon = L.divIcon({ className: '', html: '<div style="background:#38bdf8;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid #fff">🎁</div>', iconSize: [30, 30] });
        L.marker([lat, lng], { icon }).addTo(souvenirMap).bindPopup(`<b>${name}</b><br>기념품 쇼핑 스팟`);
    });
    addAirportMarker(souvenirMap);
    drawLodgingMarkers();
}
document.querySelector('[data-tab="souvenir"]')?.addEventListener('click', () => {
    setTimeout(() => { initSouvenirMap(); souvenirMap?.invalidateSize(); }, 50);
});
document.getElementById('shareSouvenirBtn')?.addEventListener('click', () => {
    if (!favSouvenirs.length) {
        toast('찜한 기념품이 없어요.');
        return;
    }
    copyShare(shareLink({ favSouvenirs: encodeURIComponent(favSouvenirs.join('|')) }));
});
// ---- 실제 노선 안내 (Worker + Yahoo!路線情報) ----
async function loadRealRoute(fromName, toName) {
    const el = document.getElementById('realRoute');
    if (!el)
        return;
    el.innerHTML = '<div style="color:var(--muted);font-size:13px;margin-top:10px">실제 노선 조회 중…</div>';
    try {
        const r = await fetch(`${RATINGS_WORKER}?type=route&from=${encodeURIComponent(fromName)}&to=${encodeURIComponent(toName)}`);
        const d = await r.json();
        if (!d.routes?.length) {
            el.innerHTML = '';
            return;
        }
        el.innerHTML = `<div class="info-card" style="margin-top:10px"><h3>실제 노선 (Yahoo!路線情報)</h3>` +
            d.routes.map((x, i) => `<div style="padding:6px 0">루트 ${i + 1}: <b>${x.depart} → ${x.arrive}</b> · ${x.mins}분 · ¥${x.fare} · 환승 ${x.transfers}회${d.line ? ' · ' + d.line : ''}</div>`).join('') +
            '</div>';
    }
    catch {
        el.innerHTML = '';
    }
}
// ---- 행사 탭 ----
const MONTHLY_EVENTS = [
    ['1월', '하카타 십일복 축제 (토오카에비스)', '1월 8~11일, 십일복신사. 상업 번창 기원 축제.'],
    ['2월', '세츠분 축제', '2월 3일경, 쿠시다신사 등. 콩 뿌리기 행사.'],
    ['3월', '벚꽃 시즌', '3월 말~4월 초, 마이즈루공원·니시공원 야간 조명.'],
    ['4월', '후쿠오카 성 벚꽃 축제', '마이즈루공원 일대.'],
    ['5월', '하카타 돈타쿠 항구 축제', '5월 3~4일, 텐진·하카타 거리 퍼레이드. 일본 최대급 축제.'],
    ['6월', '수국 시즌', '하코자키궁 수국원.'],
    ['7월', '하카타 기온 야마카사', '7월 1~15일, 쿠시다신사. 유네스코 무형문화유산.'],
    ['8월', '오호리 불꽃축제', '8월 초, 오호리공원.'],
    ['9월', '호조야 축제', '9월 12~18일, 하코자키궁.'],
    ['10월', '후쿠오카 아시아 파티', '텐진 일대 아시아 문화 행사.'],
    ['11월', '단풍 시즌', '11월 중순~12월 초, 유센테이·아키즈키.'],
    ['12월', '크리스마스 마켓', '12월, 하카타역·텐진 중앙공원. 일루미네이션.'],
];
function renderEvents() {
    const el = document.getElementById('eventsList');
    if (!el)
        return;
    const nowMonth = new Date().getMonth() + 1;
    el.innerHTML = MONTHLY_EVENTS.map(([month, name, desc]) => `
    <article class="card" style="${parseInt(month) === nowMonth ? 'border-color:#38bdf8' : ''}">
      <div class="tags"><span class="tag">${month}${parseInt(month) === nowMonth ? ' · 이번 달' : ''}</span></div>
      <h3>${name}</h3><p>${desc}</p>
    </article>`).join('');
}
renderEvents();
async function loadLiveEvents() {
    try {
        const r = await fetch(`${RATINGS_WORKER}?type=events`);
        const d = await r.json();
        if (!d.events?.length)
            return;
        const el = document.getElementById('eventsList');
        if (el)
            el.innerHTML += d.events.map((t) => `<article class="card"><div class="tags"><span class="tag">실시간</span></div><h3>${t}</h3><p>Fukuoka Now에서 가져온 행사 정보예요.</p></article>`).join('');
    }
    catch { /* 정적 목록 유지 */ }
}
loadLiveEvents();
let budgetItems = cacheGet('budgetItems') || [];
function renderBudget() {
    const list = document.getElementById('budgetList');
    const total = document.getElementById('budgetTotal');
    if (!list || !total)
        return;
    list.innerHTML = budgetItems.length
        ? budgetItems.map((b, i) => `<div class="row" style="padding:6px 0"><span style="flex:1">${b.name}</span><span>¥${b.amount.toLocaleString()}</span><button class="icon-btn" data-budget-del="${i}" aria-label="삭제">✕</button></div>`).join('')
        : '<div style="color:var(--muted)">아직 항목이 없어요. 지출을 추가해보세요.</div>';
    const sum = budgetItems.reduce((a, b) => a + b.amount, 0);
    total.innerHTML = `합계 ¥${sum.toLocaleString()}${jpyRate ? ` · 약 ${(sum * jpyRate).toLocaleString(undefined, { maximumFractionDigits: 0 })}원` : ''}`;
    list.querySelectorAll('[data-budget-del]').forEach(btn => btn.onclick = () => {
        budgetItems.splice(Number(btn.dataset.budgetDel), 1);
        cacheSet('budgetItems', budgetItems, 90 * 24 * 60 * 60 * 1000);
        renderBudget();
    });
}
document.getElementById('budgetAddBtn')?.addEventListener('click', () => {
    const name = document.getElementById('budgetName').value.trim();
    const amount = Number(document.getElementById('budgetAmount').value);
    if (!name || !amount) {
        toast('항목과 금액을 입력해주세요.');
        return;
    }
    budgetItems.push({ name, amount });
    cacheSet('budgetItems', budgetItems, 90 * 24 * 60 * 60 * 1000);
    document.getElementById('budgetName').value = '';
    document.getElementById('budgetAmount').value = '';
    renderBudget();
});
renderBudget();
