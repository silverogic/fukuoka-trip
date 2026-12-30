import { PLACES, PLACE_IMAGES, FOOD_TIPS, DAY_COLORS, RATINGS_WORKER, CATS, DAYS, WMO, STATIONS, ROUTES, CHECK_ITEMS, PHRASES, RESTAURANTS, FOOD_GENRES, GENRE_IMAGES, SOUVENIRS, SOUVENIR_IMAGES, SOUVENIR_SPOTS, SUBWAY_TIMETABLE, JP_HOLIDAYS, HOTELS, HOTEL_AREAS, HOTEL_TYPES, } from './data.js';
let jpyRate = 0;
let lodging = null;
let favRestaurants = [];
let favPlaces = [];
let souvenirMap = null;
let dayFood = [];
let daySouvenir = [];
let foodMap = null;
let foodMarkers = [];
let transportMap = null;
let transportLine = null;
let transportMarkers = [];
let trainMarkers = [];
let trainTimer = null;
let activeCat = '전체';
let favHotels = [];
let activeHotelArea = '전체';
let activeHotelType = '전체 유형';
let hotelSearchText = '';
let hotelMap = null;
let hotelMarkers = [];
// ---- Supabase 자체 리뷰·회원 ----
const SUPABASE_URL = 'https://gimkdvjkkergxojbnjcq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_W-86CR3DNm7PppFGX4uang_QyJWFy-N'; // publishable(공개용) 키
let sbClient = null;
let sbUser = null;
let reviewsReady = null; // null=확인 중, false=테이블 준비 전/연결 실패
const reviewStats = new Map();
let currentReviewRestaurant = null;
let budgetSyncReady = null; // null=확인 중, false=테이블 준비 전
let budgetSyncNote = '';
let budgetEditIdx = null;
let budgetSyncTimer = null;
let plan = Array.from({ length: DAYS }, () => []);
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => (ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;'));
}
// ---- 북마크 아이콘 (선택=채움, 미선택=외곽선) ----
const BOOKMARK_COLOR = '#38bdf8';
function bookmarkIcon(filled, size = 20) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/></svg>`;
}
function bookmarkPinIcon() {
    return L.divIcon({ className: '', html: '<div style="background:#0068b7;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.5)"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/></svg></div>', iconSize: [30, 30] });
}
// ---- 노선 색 (공식 라인컬러) ----
// 공항선 주황 / 하코자키선 파랑 / 나나쿠마선 초록 / 산요 신칸센 남색(JR 서일본 블루 계열, 하코자키선과 구분) /
// 가고시마 본선 빨강(JR큐슈 라인컬러, 모지코~하카타 구간 노선 기호 JA).
// 색만으로 구분하지 않게 노선명 텍스트를 함께 쓴다.
const SUBWAY_LINES = [
    { key: '공항선', jp: '空港線', symbol: 'K', color: '#f68b1e' },
    { key: '하코자키선', jp: '箱崎線', symbol: 'H', color: '#0075c2' },
    { key: '나나쿠마선', jp: '七隈線', symbol: 'N', color: '#009944' },
    { key: '산요 신칸센', jp: '山陽新幹線', symbol: '新', color: '#0b3d91' },
    { key: '가고시마 본선', jp: '鹿児島本線', symbol: 'JA', color: '#e60012' },
];
function subwayLinesIn(text) {
    // "공항·하코자키선"처럼 줄여 쓴 표기와 "신칸센" 단독 표기도 잡는다
    return SUBWAY_LINES.filter(l => text.includes(l.key) || text.includes(l.jp) ||
        (l.key === '공항선' && /공항[·・]/.test(text)) ||
        (l.key === '산요 신칸센' && /신칸센|新幹線/.test(text)));
}
function lineBadge(l) {
    return `<span style="display:inline-flex;align-items:center;gap:5px;background:${l.color};color:#fff;border-radius:999px;padding:2px 9px 2px 3px;font-size:12px;font-weight:700;vertical-align:middle"><span style="background:#fff;color:${l.color};border-radius:50%;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;font-size:${l.symbol.length > 1 ? 8 : 11}px;font-weight:800">${l.symbol}</span>${l.key}</span>`;
}
function lineBadges(text) {
    return subwayLinesIn(text).map(lineBadge).join(' ');
}
function stationLineText(stationName) {
    // 하카타처럼 노선별로 항목이 나뉜 환승역은 모든 노선을 모은다
    const base = stationName.replace(/\s*\(.*\)$/, '');
    const lines = SUBWAY_TIMETABLE
        .filter(s => s.name.replace(/\s*\(.*\)$/, '') === base)
        .map(s => s.line);
    return [...new Set(lines)].join(' ');
}
function lineDots(text) {
    return subwayLinesIn(text).map(l => `<span title="${l.key}" aria-label="${l.key}" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${l.color};margin-right:3px;vertical-align:middle"></span>`).join('');
}
function loadPlan() {
    try {
        const params = new URLSearchParams(location.search);
        const fromUrl = params.get('plan');
        if (fromUrl) {
            const ids = fromUrl.split('.').map(s => s ? s.split(',') : []);
            plan = Array.from({ length: DAYS }, (_, i) => (ids[i] || []).filter((id) => PLACES.some(p => p.id === id)));
            const sharedFood = params.get('dayFood');
            if (sharedFood) {
                dayFood = sharedFood.split('|').slice(0, DAYS);
                const validFood = dayFood.filter(n => n && RESTAURANTS.some(r => r.name === n));
                if (validFood.length)
                    favRestaurants = normalizeFavNames([...favRestaurants, ...validFood]);
            }
            const sharedSouvenir = params.get('daySouvenir');
            if (sharedSouvenir) {
                daySouvenir = sharedSouvenir.split('|').slice(0, DAYS);
                const validSouvenir = daySouvenir.filter(n => n && SOUVENIRS.some(s => s.name === n));
                if (validSouvenir.length)
                    favSouvenirs = [...new Set([...favSouvenirs, ...validSouvenir])];
            }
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
    const filtersEl = document.getElementById('filters');
    filtersEl.innerHTML = CATS.map(c => `<button class="chip ${c === activeCat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('');
    filtersEl.querySelectorAll('.chip').forEach(b => b.onclick = () => { activeCat = b.dataset.cat; renderFilters(); renderCatalog(); renderMarkers(); });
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
    if (!list.length) {
        document.getElementById('catalog').innerHTML = `<div class="info-card" style="color:var(--muted)">조건에 맞는 장소가 없어요. 검색어나 분류를 바꿔보세요.<br><button class="chip" id="catalogReset" type="button" style="margin-top:10px">필터 초기화</button></div>`;
        document.getElementById('catalogReset').onclick = () => {
            searchText = '';
            const input = document.getElementById('search');
            if (input)
                input.value = '';
            activeCat = '전체';
            renderFilters();
            renderCatalog();
            renderMarkers();
        };
        return;
    }
    document.getElementById('catalog').innerHTML = list
        .map(p => `
    <article class="card" data-place-card="${p.id}">
      <div class="place-img" style="position:relative;height:140px;border-radius:14px 14px 0 0;overflow:hidden;background:linear-gradient(135deg,#0068b7,#38bdf8);display:flex;align-items:center;justify-content:center;font-size:36px" aria-hidden="true">📍${PLACE_IMAGES[p.id] ? `<img src="${PLACE_IMAGES[p.id]}" alt="${escapeHtml(p.name)} 실제 사진" loading="lazy" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:140px;object-fit:cover;display:block">` : ''}</div>
      <div class="row"><h3 style="flex:1">${p.name}</h3><button class="icon-btn" data-fav-place="${p.id}" aria-label="북마크하기" style="font-size:20px;color:${typeof favPlaces !== 'undefined' && favPlaces.includes(p.id) ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(typeof favPlaces !== 'undefined' && favPlaces.includes(p.id))}</button></div>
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
      <div class="plan-item"><span style="color:var(--muted)">🍽 식당</span>
        <select data-day-food="${d}" style="flex:1;background:#0d1626;color:var(--text);border:1px solid var(--line);border-radius:6px;padding:6px">
          <option value="">북마크한 식당 선택</option>
          ${favRestaurants.map(n => `<option value="${escapeHtml(n)}" ${dayFood[d] === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
        </select></div>
      <div class="plan-item"><span style="color:var(--muted)">🎁 기념품</span>
        <select data-day-souvenir="${d}" style="flex:1;background:#0d1626;color:var(--text);border:1px solid var(--line);border-radius:6px;padding:6px">
          <option value="">북마크한 기념품 선택</option>
          ${favSouvenirs.map(n => `<option value="${escapeHtml(n)}" ${daySouvenir[d] === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
        </select></div>
      ${ids.length ? ids.map((id, i) => {
        const p = PLACES.find(x => x.id === id);
        return `<div class="plan-item"><span>${p.name} <small style="color:var(--muted)">${p.area} · ${fmtTime(p.mins)}</small></span>
          <button class="icon-btn" data-move="${d}:${i}:-1" aria-label="위로">↑</button>
          <button class="icon-btn" data-move="${d}:${i}:1" aria-label="아래로">↓</button>
          <button class="icon-btn" data-remove="${d}:${i}" aria-label="삭제">✕</button></div>`;
    }).join('') : '<div class="empty">아직 비어 있어요. 왼쪽에서 장소를 골라 추가해보세요.</div>'}
    </div>`).join('');
    document.querySelectorAll('[data-day-food]').forEach(sel => sel.onchange = () => {
        dayFood[Number(sel.dataset.dayFood)] = sel.value;
        cacheSet('dayFood', dayFood, 90 * 24 * 60 * 60 * 1000);
        toast('일정에 식당을 연결했어요.');
    });
    document.querySelectorAll('[data-day-souvenir]').forEach(sel => sel.onchange = () => {
        daySouvenir[Number(sel.dataset.daySouvenir)] = sel.value;
        cacheSet('daySouvenir', daySouvenir, 90 * 24 * 60 * 60 * 1000);
        toast('일정에 기념품을 연결했어요.');
    });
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
    const planBar = document.getElementById('planBar');
    if (planBar) {
        planBar.innerHTML = all.length
            ? `<span style="flex:1">내 일정 <b>총 ${all.length}곳</b> · 예상 ¥${totalCost.toLocaleString()}~</span><span>보기 ›</span>`
            : `<span style="flex:1">내 일정 <b>아직 비어 있어요</b></span><span>보기 ›</span>`;
        planBar.onclick = () => document.getElementById('plannerAside')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (document.getElementById('routeLineToggle')?.checked)
        drawRouteLines();
}
document.getElementById('shareBtn').onclick = async () => {
    const u = new URL(`${location.origin}${location.pathname}`);
    u.searchParams.set('plan', plan.map(ids => ids.join(',')).join('.'));
    if (dayFood.some(Boolean))
        u.searchParams.set('dayFood', Array.from({ length: DAYS }, (_, i) => dayFood[i] || '').join('|'));
    if (daySouvenir.some(Boolean))
        u.searchParams.set('daySouvenir', Array.from({ length: DAYS }, (_, i) => daySouvenir[i] || '').join('|'));
    const url = u.toString();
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
        dayFood = [];
        daySouvenir = [];
        cacheSet('dayFood', dayFood, 90 * 24 * 60 * 60 * 1000);
        cacheSet('daySouvenir', daySouvenir, 90 * 24 * 60 * 60 * 1000);
        savePlan();
        renderCatalog();
        renderPlanner();
    }
};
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
let map = null;
let markers = [];
let markerById = {};
let foodMarkerByName = {};
// 지도 공통 생성: OpenFreeMap 벡터 타일(MapLibre 브리지) + 한국어 라벨, 실패 시 OSM 래스터 폴백
let ofmStylePromise = null;
function loadOfmStyle() {
    if (!ofmStylePromise) {
        ofmStylePromise = fetch('https://tiles.openfreemap.org/styles/liberty')
            .then(r => { if (!r.ok)
            throw new Error(String(r.status)); return r.json(); })
            .then(style => {
            // 라벨 한국어 우선 (name:ko 있으면 한국어, 없으면 현지명)
            for (const layer of style.layers || []) {
                if (layer.type === 'symbol' && layer.layout && layer.layout['text-field']) {
                    layer.layout['text-field'] = ['coalesce', ['get', 'name:ko'], ['get', 'name']];
                }
            }
            return style;
        })
            .catch(() => null);
    }
    return ofmStylePromise;
}
function createMap(id, center, zoom) {
    if (typeof L === 'undefined' || !document.getElementById(id))
        return null;
    const m = L.map(id).setView(center, zoom);
    const fallback = () => {
        if (m._ofmFallback)
            return;
        m._ofmFallback = true;
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors', maxZoom: 18,
        }).addTo(m);
    };
    if (typeof L.maplibreGL !== 'function') {
        fallback();
        return m;
    }
    loadOfmStyle().then(style => {
        if (!style) {
            fallback();
            return;
        }
        try {
            const gl = L.maplibreGL({ style, attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>' });
            gl.addTo(m);
            const glMap = gl.getMaplibreMap && gl.getMaplibreMap();
            if (glMap && glMap.on)
                glMap.on('error', () => { try {
                    m.removeLayer(gl);
                }
                catch (e) { } fallback(); });
        }
        catch (e) {
            fallback();
        }
    });
    return m;
}
function initMap() {
    if (map)
        return;
    map = createMap('map', [33.62, 130.55], 9);
    if (!map)
        return;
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
        const favIcon = isFavP ? bookmarkPinIcon() : undefined;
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
// ---- 교통편 검색 ----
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
    const options = spots.map((s, i) => `<option value="${i}">${escapeHtml(s.name)}</option>`).join('');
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
        const yUrl = `https://transit.yahoo.co.jp/search/result?from=${encodeURIComponent(from.query)}&to=${encodeURIComponent(to.query)}&shin=1`;
        const info = modeSel.value === 'transit' ? routeInfo(from.name, to.name) : null;
        const infoHtml = info
            ? `<div style="background:#0d1626;border:1px solid var(--line);border-radius:10px;padding:12px;margin:10px 0">
           ${lineBadges(info.line) || `<b>${info.line}</b>`} · 약 ${fmtTime(info.mins)} · <b>¥${info.fare.toLocaleString()}</b> (성인 1인 편도)<br>
           <span style="color:#c4d0e4;white-space:pre-line">${info.steps}</span>
         </div>`
            : '';
        result.innerHTML = `<b>${escapeHtml(from.name)} → ${escapeHtml(to.name)}</b> · 직선거리 약 ${km.toFixed(1)}km · ${modeNames[modeSel.value]} 예상 약 ${fmtTime(estMins)} (대략치)<br>${infoHtml}
      <a class="map" target="_blank" rel="noreferrer" href="${gUrl}">Google 지도에서 실시간 경로·시간표 보기 ↗</a>
      ${modeSel.value === 'transit' ? ` · <a class="map" target="_blank" rel="noreferrer" href="${yUrl}">Yahoo! 노선정보에서 환승 검색 ↗</a>` : ''}`;
        if (modeSel.value === 'transit')
            loadRealRoute(from.query, to.query);
        else {
            const rr = document.getElementById('realRoute');
            if (rr)
                rr.innerHTML = '';
        }
    }
    document.getElementById('routeBtn').addEventListener('click', () => { search(); drawTransportRoute(); });
    document.getElementById('swapBtn').addEventListener('click', () => {
        [fromSel.value, toSel.value] = [toSel.value, fromSel.value];
        search();
    });
    [fromSel, toSel, modeSel].forEach(el => el.addEventListener('change', () => { search(); drawTransportRoute(); }));
    // 자주 쓰는 구간 바로가기 칩
    const quick = document.getElementById('quickRoutes');
    if (quick) {
        const pairs = [['후쿠오카공항', '하카타역'], ['하카타역', '텐진역'], ['텐진역', '다자이후역'], ['하카타역', '다자이후역'], ['하카타역', '유후인역'], ['하카타역', '벳푸역'], ['하카타역', '모지코역'], ['하카타역', '신시모노세키역']];
        quick.innerHTML = pairs.map(([a, b], i) => `<button class="chip" data-quick="${i}">${a.replace('역', '')} → ${b.replace('역', '')}</button>`).join('');
        quick.querySelectorAll('[data-quick]').forEach(btn => btn.onclick = () => {
            const [a, b] = pairs[Number(btn.dataset.quick)];
            const ai = spots.findIndex(x => x.name === a), bi = spots.findIndex(x => x.name === b);
            if (ai < 0 || bi < 0)
                return;
            fromSel.value = String(ai);
            toSel.value = String(bi);
            modeSel.value = 'transit';
            search();
            drawTransportRoute();
        });
    }
    // 모바일 지도 접기/펼치기 (데스크톱은 항상 표시)
    const mapToggle = document.getElementById('mapToggle');
    const mapWrap = document.getElementById('transportMapWrap');
    if (mapToggle && mapWrap) {
        mapToggle.onclick = () => {
            const open = mapWrap.classList.toggle('open');
            mapToggle.textContent = open ? '지도 접기' : '지도 보기';
            mapToggle.setAttribute('aria-expanded', String(open));
            if (open)
                setTimeout(() => { initTransportMap(); transportMap?.invalidateSize(); drawTransportRoute(); updateTrainMarkers(); }, 50);
        };
    }
    // 운행 중 열차 보기: 지도를 열고 지하철 권역으로 이동
    const trainBtn = document.getElementById('trainMapBtn');
    if (trainBtn && mapWrap) {
        trainBtn.onclick = () => {
            if (!mapWrap.classList.contains('open')) {
                mapWrap.classList.add('open');
                if (mapToggle) {
                    mapToggle.textContent = '지도 접기';
                    mapToggle.setAttribute('aria-expanded', 'true');
                }
            }
            setTimeout(() => {
                initTransportMap();
                transportMap?.invalidateSize();
                transportMap?.fitBounds([[33.572, 130.315], [33.602, 130.460]]);
                updateTrainMarkers();
            }, 50);
        };
    }
    search();
}
// ---- 주요 노선 안내 (요금·환승) ----
function routeInfo(fromName, toName) {
    return ROUTES[`${fromName}|${toName}`] || ROUTES[`${toName}|${fromName}`] || null;
}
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
// ---- 지도 접기 (모바일) ----
function mapWrapVisible(id) {
    const wrap = document.getElementById(id);
    return !!wrap && getComputedStyle(wrap).display !== 'none';
}
function initMapToggles() {
    const configs = [
        ['placesMapToggle', 'placesMapWrap', () => { initMap(); map?.invalidateSize(); renderMarkers(); }],
        ['foodMapToggle', 'foodMapWrap', () => { initFoodMap(); foodMap?.invalidateSize(); renderFoodMarkers(); }],
        ['souvenirMapToggle', 'souvenirMapWrap', () => { initSouvenirMap(); souvenirMap?.invalidateSize(); }],
        ['hotelMapToggle', 'hotelMapWrap', () => { initHotelMap(); hotelMap?.invalidateSize(); renderHotelMarkers(); }],
    ];
    configs.forEach(([btnId, wrapId, onOpen]) => {
        const btn = document.getElementById(btnId);
        const wrap = document.getElementById(wrapId);
        if (!btn || !wrap)
            return;
        btn.onclick = () => {
            const open = wrap.classList.toggle('open');
            btn.textContent = open ? '지도 접기' : '지도 보기';
            btn.setAttribute('aria-expanded', String(open));
            if (open)
                setTimeout(onOpen, 50);
        };
    });
}
// ---- 네비게이션 탭 ----
function initTabs() {
    const buttons = document.querySelectorAll('[data-tab]');
    const validTabs = ['places', 'transport', 'food', 'hotel', 'conv', 'souvenir', 'budget', 'etc'];
    function show(tab) {
        if (!validTabs.includes(tab))
            tab = 'places'; // 제거된 행사 탭 등 저장값 폴백
        document.getElementById('tab-places').hidden = tab !== 'places';
        document.getElementById('tab-transport').hidden = tab !== 'transport';
        document.getElementById('tab-conv').hidden = tab !== 'conv';
        const ht = document.getElementById('tab-hotel');
        if (ht)
            ht.hidden = tab !== 'hotel';
        document.getElementById('tab-food').hidden = tab !== 'food';
        document.getElementById('tab-etc').hidden = tab !== 'etc';
        const sv = document.getElementById('tab-souvenir');
        if (sv)
            sv.hidden = tab !== 'souvenir';
        const bg = document.getElementById('tab-budget');
        if (bg)
            bg.hidden = tab !== 'budget';
        if (tab === 'souvenir')
            setTimeout(() => { if (mapWrapVisible('souvenirMapWrap')) {
                initSouvenirMap();
                souvenirMap?.invalidateSize();
            } }, 60);
        buttons.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
        const activeBtn = [...buttons].find(b => b.dataset.tab === tab);
        try {
            activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
        catch (e) { }
        cacheSet('tab', tab, 30 * 24 * 60 * 60 * 1000);
        if (tab === 'places')
            setTimeout(() => { if (mapWrapVisible('placesMapWrap')) {
                initMap();
                map?.invalidateSize();
            } }, 50);
        if (tab === 'food')
            setTimeout(() => { if (mapWrapVisible('foodMapWrap')) {
                initFoodMap();
                foodMap?.invalidateSize();
            } }, 50);
        if (tab === 'conv')
            setTimeout(() => { initConvMap(); convMap?.invalidateSize(); }, 50);
        if (tab === 'hotel')
            setTimeout(() => { if (mapWrapVisible('hotelMapWrap')) {
                initHotelMap();
                hotelMap?.invalidateSize();
                renderHotelMarkers();
            } }, 50);
        if (tab === 'transport')
            setTimeout(() => {
                const wrap = document.getElementById('transportMapWrap');
                if (wrap && getComputedStyle(wrap).display !== 'none') {
                    initTransportMap();
                    transportMap?.invalidateSize();
                    drawTransportRoute();
                    updateTrainMarkers();
                }
            }, 50);
        window.scrollTo({ top: 0 });
    }
    buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
    show(cacheGet('tab') || 'places');
}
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
                .bindPopup(`<b>${b.label}</b> ${escapeHtml(el.tags?.name || '')}${el.tags?.['opening_hours'] ? '<br>' + escapeHtml(el.tags['opening_hours']) : ''}`);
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
        <div class="row"><span style="background:${b.bg};color:${b.fg};border-radius:8px;padding:5px 10px;font-size:12px;font-weight:800">${b.label}</span><h3 style="flex:1">${escapeHtml(it.name)}</h3></div>
        <div class="meta"><span class="tag">약 ${it.dist < 1 ? Math.round(it.dist * 1000) + 'm' : it.dist.toFixed(1) + 'km'}</span>${it.hours ? `<span class="tag">${escapeHtml(it.hours)}</span>` : ''}</div>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${it.lat},${it.lng}">지도에서 보기 ↗</a>
      </article>`;
        }).join('') || '<div class="empty">주변에서 편의점을 찾지 못했어요.</div>';
    }
    catch {
        status.textContent = '편의점 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.';
    }
}
document.getElementById('convSearchBtn')?.addEventListener('click', searchConvenienceTab);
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
function renderPhrases() {
    const phrasesEl = document.getElementById('phrases');
    if (phrasesEl) {
        const groups = [
            ['식당에서', [0, 1, 2, 3, 11, 12, 13]],
            ['길 찾기 · 장소', [4, 5, 15, 16]],
            ['쇼핑에서', [14, 17, 18]],
            ['기본 표현 · 도움', [6, 7, 8, 9, 10, 19, 20, 21]],
        ];
        const card = ([ko, ja, pron]) => `
      <div class="info-card"><div class="row"><b style="color:var(--text);flex:1">${ko}</b><button class="icon-btn speak-btn" data-speak="${ja}" aria-label="일본어 발음 듣기" style="font-size:20px">🔊</button></div><span style="font-size:16px">${ja}</span><br><span style="color:var(--muted)">${pron}</span></div>`;
        phrasesEl.innerHTML = groups.map(([title, idxs], gi) => `
      <details class="acc" ${gi === 0 ? 'open' : ''}><summary>${title} (${idxs.length}개)</summary>
      <div class="acc-body"><div class="info-grid">${idxs.map(i => card(PHRASES[i])).join('')}</div></div></details>`).join('');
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
}
let activeGenre = '전체';
let activeFoodSort = 'default';
let foodSortTouched = false;
let foodQuery = '';
let foodFavOnly = false;
let foodOpenOnly = false;
let foodValueOnly = false;
function priceMin(price) { const m = price.replace(/,/g, '').match(/\d+/); return m ? Number(m[0]) : 99999; }
// 영업시간 문자열로 지금 영업 중인지 판정 (후쿠오카 현지 JST 기준, 자정 넘김·요일 표기 대응)
function isOpenNow(hours) {
    if (hours.includes('24시간'))
        return true;
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Tokyo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(new Date());
    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = weekdayMap[parts.find(p => p.type === 'weekday')?.value ?? ''] ?? new Date().getDay();
    const hour = Number(parts.find(p => p.type === 'hour')?.value ?? '0') % 24;
    const minute = Number(parts.find(p => p.type === 'minute')?.value ?? '0');
    const mins = hour * 60 + minute;
    const dayIdx = { '일': 0, '월': 1, '화': 2, '수': 3, '목': 4, '금': 5, '토': 6 };
    for (const seg of hours.split('·')) {
        const closed = seg.match(/\(([일월화수목금토]) 휴무\)/);
        if (closed && dayIdx[closed[1]] === day)
            continue;
        if (seg.includes('평일') && (day === 0 || day === 6))
            continue;
        if (seg.includes('주말') && day !== 0 && day !== 6)
            continue;
        const range = seg.match(/([일월화수목금토])~([일월화수목금토])/);
        if (range) {
            const a = dayIdx[range[1]], b = dayIdx[range[2]];
            const inRange = a <= b ? (day >= a && day <= b) : (day >= a || day <= b);
            if (!inRange)
                continue;
        }
        else {
            const single = seg.trim().match(/^([일월화수목금토])\s/);
            if (single && dayIdx[single[1]] !== day)
                continue;
        }
        const m = seg.match(/(\d{1,2}):(\d{2})~(\d{1,2}):(\d{2})/);
        if (m) {
            const start = Number(m[1]) * 60 + Number(m[2]);
            let end = Number(m[3]) * 60 + Number(m[4]);
            if (end <= start)
                end += 24 * 60;
            if ((mins >= start && mins < end) || (mins + 24 * 60 >= start && mins + 24 * 60 < end))
                return true;
        }
        else if (seg.includes('심야')) {
            const m2 = seg.match(/(\d{1,2}):(\d{2})~심야/);
            if (m2 && mins >= Number(m2[1]) * 60 + Number(m2[2]))
                return true;
        }
    }
    return false;
}
function visibleRestaurants() {
    const q = foodQuery.trim().toLowerCase();
    return RESTAURANTS.filter(r => (activeGenre === '전체' || r.genre === activeGenre) &&
        (!foodFavOnly || favRestaurants.includes(r.name)) &&
        (!foodOpenOnly || isOpenNow(r.hours)) &&
        (!foodValueOnly || priceMin(r.price) <= 2000) &&
        (!q || [r.name, r.area, r.genre, r.desc, ...(r.menu?.map(m => m[0]) ?? [])].join(' ').toLowerCase().includes(q)));
}
// 5점 만점 별 표시 (0.5 단위 반개 별 포함, 평균값은 비율만큼 채움)
function starsHtml(value, size = 15) {
    const pct = Math.max(0, Math.min(100, (value / 5) * 100));
    return `<span role="img" aria-label="${value.toFixed(1)}점" style="position:relative;display:inline-block;font-size:${size}px;line-height:1;letter-spacing:2px;color:var(--muted)"><span>★★★★★</span><span style="position:absolute;left:0;top:0;overflow:hidden;width:${pct}%;color:#38bdf8;white-space:nowrap">★★★★★</span></span>`;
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
        const sorts = [['default', '기본순'], ['rating', '우리 평점 높은순'], ['reviews', '리뷰 많은순']];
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
    const togglesEl = document.getElementById('foodToggles');
    if (togglesEl) {
        togglesEl.innerHTML = `
      <button class="chip ${foodFavOnly ? 'on' : ''}" data-toggle="fav">북마크만 보기</button>
      <button class="chip ${foodOpenOnly ? 'on' : ''}" data-toggle="open">지금 영업 중</button>
      <button class="chip ${foodValueOnly ? 'on' : ''}" data-toggle="value">가성비 ¥2,000 이하</button>`;
        togglesEl.onclick = (e) => {
            const btn = e.target.closest('[data-toggle]');
            if (!btn)
                return;
            if (btn.dataset.toggle === 'fav')
                foodFavOnly = !foodFavOnly;
            else if (btn.dataset.toggle === 'value')
                foodValueOnly = !foodValueOnly;
            else
                foodOpenOnly = !foodOpenOnly;
            renderFood();
        };
    }
    const searchEl = document.getElementById('foodSearch');
    if (searchEl && !searchEl.dataset.wired) {
        searchEl.dataset.wired = '1';
        searchEl.addEventListener('input', () => { foodQuery = searchEl.value; renderFood(); });
    }
    const resetBtn = document.getElementById('foodReset');
    if (resetBtn && !resetBtn.dataset.wired) {
        resetBtn.dataset.wired = '1';
        resetBtn.onclick = () => {
            activeGenre = '전체';
            foodQuery = '';
            foodFavOnly = false;
            foodOpenOnly = false;
            foodValueOnly = false;
            activeFoodSort = 'default';
            foodSortTouched = false;
            const input = document.getElementById('foodSearch');
            if (input)
                input.value = '';
            renderFood();
            renderFoodMarkers();
        };
    }
    list.onclick = (e) => {
        const btn = e.target.closest('[data-fav]');
        if (btn) {
            toggleFav(btn.dataset.fav);
            return;
        }
        const revBtn = e.target.closest('[data-review]');
        if (revBtn) {
            const r = RESTAURANTS.find(x => x.name === revBtn.dataset.review);
            if (r)
                openFoodModal(r);
            return;
        }
        if (window.innerWidth <= 640) {
            const card = e.target.closest('[data-food-card]');
            const r = card && RESTAURANTS.find(x => x.name === card.dataset.foodCard);
            if (r)
                openFoodModal(r);
        }
    };
    const sorted = visibleRestaurants().sort((a, b) => {
        if (effectiveSort === 'rating' || effectiveSort === 'reviews') {
            const sa = reviewStats.get(a.name), sb = reviewStats.get(b.name);
            if (effectiveSort === 'rating')
                return ((sb?.avg ?? 0) - (sa?.avg ?? 0)) || ((sb?.count ?? 0) - (sa?.count ?? 0));
            return ((sb?.count ?? 0) - (sa?.count ?? 0)) || ((sb?.avg ?? 0) - (sa?.avg ?? 0));
        }
        if (effectiveSort === 'near' && lodging) {
            const da = a.coords ? distKm(a.coords[0], a.coords[1]) : 999;
            const db = b.coords ? distKm(b.coords[0], b.coords[1]) : 999;
            return da - db;
        }
        return 0;
    });
    const countEl = document.getElementById('foodCount');
    if (countEl)
        countEl.textContent = `${sorted.length}곳`;
    list.innerHTML = sorted.length ? sorted
        .map(r => `
      <article class="card" data-food-card="${r.name}" style="padding:0;overflow:hidden">
        <img src="${r.image || GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}" alt="${r.name}" loading="lazy" onerror="this.onerror=null;this.src='${GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}'" style="width:100%;height:150px;object-fit:cover;display:block">
        <div style="padding:14px;display:flex;flex-direction:column;gap:7px">
        <div class="row"><h3 style="flex:1">${r.name}</h3><button class="icon-btn fav-btn" data-fav="${r.name}" aria-label="북마크하기" style="font-size:20px;color:${favRestaurants.includes(r.name) ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(favRestaurants.includes(r.name))}</button></div>
        <div class="meta"><span class="tag">${r.genre}</span><span class="tag">${r.area}</span><span class="tag">${r.price}</span><span class="tag">${r.hours}</span>${r.coords ? lodgingDist(r.coords[0], r.coords[1]) : ''}</div>
        <div data-our-review="${escapeHtml(r.name)}" style="font-size:13px;color:var(--muted)">${ourReviewHtml(r.name)}</div>
        <p class="desc">${r.desc}</p>
        ${r.wait ? `<div class="wait">⏱ ${r.wait}</div>` : ''}
        ${r.menuImage ? `<figure style="margin:0"><img src="${r.menuImage}" alt="${r.name} 대표 메뉴" loading="lazy" onerror="this.closest('figure').remove()" style="width:100%;height:120px;object-fit:cover;border-radius:10px;display:block"><figcaption style="font-size:11px;color:var(--muted);margin-top:3px">대표 메뉴 실제 사진</figcaption></figure>` : ''}
        ${r.menu ? `<div style="font-size:13px;line-height:1.8">${r.menu.map(([m, p]) => `<div style="display:flex;justify-content:space-between"><span>${m}</span><b>${p}</b></div>`).join('')}</div>` : ''}
        <button class="chip" data-review="${escapeHtml(r.name)}" style="align-self:flex-start">우리 리뷰 보기·쓰기</button>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.query)}">지도·리뷰 ↗</a> <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1${lodging ? `&origin=${lodging.lat},${lodging.lng}` : ''}&destination=${encodeURIComponent(r.query)}&travelmode=transit">${lodging ? '숙소에서 길찾기' : '길찾기'} ↗</a> <a class="map" target="_blank" rel="noreferrer" href="https://tabelog.com/fukuoka/rstLst/?vs=1&sk=${encodeURIComponent(r.query)}">타베로그 리뷰 ↗</a>
        </div>
      </article>`).join('')
        : '<div style="color:var(--muted);padding:20px 4px">조건에 맞는 식당이 없어요. 검색어나 필터를 바꿔보세요.</div>';
    renderFoodMarkers();
}
// ---- 맛집 지도 ----
function initFoodMap() {
    if (foodMap)
        return;
    foodMap = createMap('foodMap', [33.590, 130.408], 13);
    if (!foodMap)
        return;
    renderFoodMarkers();
    addAirportMarker(foodMap);
}
function renderFoodMarkers() {
    if (!foodMap)
        return;
    foodMarkers.forEach(m => m.remove());
    foodMarkerByName = {};
    foodMarkers = visibleRestaurants()
        .filter(r => r.coords)
        .map(r => {
        const isFav = favRestaurants.includes(r.name);
        const icon = isFav ? bookmarkPinIcon() : undefined;
        const m = L.marker(r.coords, icon ? { icon } : {}).addTo(foodMap)
            .bindPopup(`<b>${r.name}</b>${isFav ? ' 북마크' : ''}<br>${r.genre} · ${r.area} · ${r.price}<br>${r.hours}`);
        foodMarkerByName[r.name] = m;
        return m;
    });
}
// ---- 교통 지도 ----
function initTransportMap() {
    if (transportMap)
        return;
    transportMap = createMap('transportMap', [33.75, 130.65], 8);
    if (!transportMap)
        return;
    const stationLines = {
        '후쿠오카공항': '공항선', '하카타역': '공항선 나나쿠마선 산요 신칸센 가고시마 본선', '텐진역': '공항선',
        '나카스카와바타역': '공항선 하코자키선',
        '요시즈카역': '가고시마 본선', '가시이역': '가고시마 본선', '아카마역': '가고시마 본선',
        '오리오역': '가고시마 본선', '구로사키역': '가고시마 본선',
        '고쿠라역': '산요 신칸센 가고시마 본선', '모지역': '가고시마 본선', '모지코역': '가고시마 본선',
        '신시모노세키역': '산요 신칸센',
    };
    // 산요 신칸센 노선 (하카타-고쿠라-신시모노세키, 직선 연결)
    const shinkansenStops = ['하카타역', '고쿠라역', '신시모노세키역']
        .map(name => STATIONS.find(st => st.name === name))
        .filter((st) => !!st);
    if (shinkansenStops.length > 1) {
        L.polyline(shinkansenStops.map(st => [st.lat, st.lng]), { color: '#0b3d91', weight: 5, opacity: 0.85 })
            .addTo(transportMap)
            .bindPopup(`<b>산요 신칸센</b><br>${lineBadges('산요 신칸센')}<br>하카타 · 고쿠라 · 신시모노세키`);
    }
    // 가고시마 본선 노선 (하카타-모지코 주요 역, 직선 연결)
    const kagoshimaStops = ['하카타역', '요시즈카역', '가시이역', '아카마역', '오리오역', '구로사키역', '고쿠라역', '모지역', '모지코역']
        .map(name => STATIONS.find(st => st.name === name))
        .filter((st) => !!st);
    if (kagoshimaStops.length > 1) {
        L.polyline(kagoshimaStops.map(st => [st.lat, st.lng]), { color: '#e60012', weight: 5, opacity: 0.85 })
            .addTo(transportMap)
            .bindPopup(`<b>가고시마 본선</b><br>${lineBadges('가고시마 본선')}<br>하카타 · 요시즈카 · 가시이 · 아카마 · 오리오 · 구로사키 · 고쿠라 · 모지 · 모지코`);
    }
    // 지하철 노선 (열차 추정 위치가 이 선 위에 표시됨)
    const subwayPolylines = [
        ['공항선', '#f68b1e', ['후쿠오카공항', '하카타', '나카스카와바타', '텐진', '오호리공원', '니시진', '메이노하마']],
        ['나나쿠마선', '#009944', ['하카타', '텐진미나미', '야쿠인']],
    ];
    subwayPolylines.forEach(([name, color, stops]) => {
        const coords = stops.map(s => TRAIN_STATION_COORDS[s]).filter(Boolean);
        if (coords.length > 1) {
            L.polyline(coords, { color, weight: 5, opacity: 0.85 })
                .addTo(transportMap)
                .bindPopup(`<b>${name}</b><br>${lineBadges(name)}<br>${stops.join(' · ')}`);
        }
    });
    STATIONS.forEach(st => {
        const lines = stationLines[st.name];
        const bg = lines ? subwayLinesIn(lines)[0].color : '#38bdf8';
        const fg = lines ? '#fff' : '#04263b';
        L.marker([st.lat, st.lng], { icon: L.divIcon({ className: '', html: `<div style="background:${bg};color:${fg};border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2px solid #fff">역</div>`, iconSize: [22, 22] }) })
            .addTo(transportMap).bindPopup(`<b>${st.name}</b>${lines ? '<br>' + lineBadges(lines) : ''}`);
    });
    drawTransportRoute();
    startTrainEstimate();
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
        L.marker([from.lat, from.lng]).addTo(transportMap).bindPopup(`출발: <b>${escapeHtml(from.name)}</b>`),
        L.marker([to.lat, to.lng]).addTo(transportMap).bindPopup(`도착: <b>${escapeHtml(to.name)}</b>`),
    ];
    transportLine = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], { color: '#6366f1', weight: 4, dashArray: '6 6' }).addTo(transportMap);
    transportMap.fitBounds(transportLine.getBounds(), { padding: [40, 40] });
}
// ---- 운행 중 열차 추정 위치 (시간표 기준, 실시간 위치 아님) ----
// 실시간 열차 위치 공개 API가 없어, 지하철 시간표 오픈데이터로 현재 JST 시각에
// 역 사이를 달리고 있을 열차를 계산해 위치를 보간한다. 공항선·나나쿠마선만 표시하고
// 하코자키선(시간표 역이 나카스카와바타 1곳뿐)과 JR·신칸센은 제외한다.
const TRAIN_STATION_COORDS = {
    '후쿠오카공항': [33.585, 130.451], '하카타': [33.590, 130.420],
    '나카스카와바타': [33.595, 130.405], '텐진': [33.590, 130.399],
    '오호리공원': [33.590, 130.379], '니시진': [33.584, 130.359],
    '메이노하마': [33.584, 130.325], '텐진미나미': [33.589, 130.403],
    '야쿠인': [33.581, 130.402],
};
const TRAIN_SEGMENTS = [
    // 공항선 메이노하마 방면
    { line: '공항선', color: '#f68b1e', dest: '메이노하마 방면', from: '후쿠오카공항', to: '하카타', fromMatch: '메이노하마', toMatch: '메이노하마', fallbackMins: 6 },
    { line: '공항선', color: '#f68b1e', dest: '메이노하마 방면', from: '하카타', to: '나카스카와바타', fromMatch: '메이노하마', toMatch: '메이노하마', fallbackMins: 4 },
    { line: '공항선', color: '#f68b1e', dest: '메이노하마 방면', from: '나카스카와바타', to: '텐진', fromMatch: '메이노하마', toMatch: '메이노하마', fallbackMins: 2 },
    { line: '공항선', color: '#f68b1e', dest: '메이노하마 방면', from: '텐진', to: '오호리공원', fromMatch: '메이노하마', toMatch: '메이노하마', fallbackMins: 4 },
    { line: '공항선', color: '#f68b1e', dest: '메이노하마 방면', from: '오호리공원', to: '니시진', fromMatch: '메이노하마', toMatch: '메이노하마', fallbackMins: 4 },
    { line: '공항선', color: '#f68b1e', dest: '메이노하마 방면', from: '니시진', to: '메이노하마', fromMatch: '메이노하마', toMatch: null, fallbackMins: 7 },
    // 공항선 후쿠오카공항 방면
    { line: '공항선', color: '#f68b1e', dest: '후쿠오카공항 방면', from: '메이노하마', to: '니시진', fromMatch: '텐진·하카타·공항', toMatch: '텐진·하카타', fallbackMins: 6 },
    { line: '공항선', color: '#f68b1e', dest: '후쿠오카공항 방면', from: '니시진', to: '오호리공원', fromMatch: '텐진·하카타', toMatch: '텐진·하카타', fallbackMins: 3 },
    { line: '공항선', color: '#f68b1e', dest: '후쿠오카공항 방면', from: '오호리공원', to: '텐진', fromMatch: '텐진·하카타', toMatch: '하카타·후쿠오카공항', fallbackMins: 4 },
    { line: '공항선', color: '#f68b1e', dest: '후쿠오카공항 방면', from: '텐진', to: '나카스카와바타', fromMatch: '하카타·후쿠오카공항', toMatch: '하카타·공항', fallbackMins: 2 },
    { line: '공항선', color: '#f68b1e', dest: '후쿠오카공항 방면', from: '나카스카와바타', to: '하카타', fromMatch: '하카타·공항', toMatch: '후쿠오카공항 방면', fallbackMins: 4 },
    { line: '공항선', color: '#f68b1e', dest: '후쿠오카공항 방면', from: '하카타', to: '후쿠오카공항', fromMatch: '후쿠오카공항 방면', toMatch: null, fallbackMins: 6 },
    // 나나쿠마선 하시모토 방면
    { line: '나나쿠마선', color: '#009944', dest: '하시모토 방면', from: '하카타 (나나쿠마선)', to: '텐진미나미', fromMatch: '하시모토', toMatch: '하시모토', fallbackMins: 4 },
    { line: '나나쿠마선', color: '#009944', dest: '하시모토 방면', from: '텐진미나미', to: '야쿠인', fromMatch: '하시모토', toMatch: '하시모토', fallbackMins: 3 },
    // 나나쿠마선 하카타 방면
    { line: '나나쿠마선', color: '#009944', dest: '하카타 방면', from: '야쿠인', to: '텐진미나미', fromMatch: '하카타 방면', toMatch: '하카타 방면', fallbackMins: 3 },
    { line: '나나쿠마선', color: '#009944', dest: '하카타 방면', from: '텐진미나미', to: '하카타 (나나쿠마선)', fromMatch: '하카타 방면', toMatch: null, fallbackMins: 4 },
];
function trainStationTimes(name, match, dayType) {
    const st = SUBWAY_TIMETABLE.find(s => s.name === name);
    const dir = st?.dirs.find(d => d.label.includes(match));
    return dir ? decodeTimes(dir[dayType]) : [];
}
function segmentTravelMins(seg, dayType) {
    if (!seg.toMatch)
        return seg.fallbackMins;
    const fromTimes = trainStationTimes(seg.from, seg.fromMatch, dayType);
    const toTimes = trainStationTimes(seg.to, seg.toMatch, dayType);
    const diffs = [];
    for (const t of fromTimes) {
        const next = toTimes.find(x => x >= t + 1 && x <= t + 20);
        if (next)
            diffs.push(next - t);
    }
    if (!diffs.length)
        return seg.fallbackMins;
    diffs.sort((a, b) => a - b);
    const derived = diffs[Math.floor(diffs.length / 2)] || seg.fallbackMins;
    // 배차 간격이 소요시간보다 짧으면 앞 열차와 매칭돼 과소 추정되므로 하한을 둔다
    return derived < seg.fallbackMins - 1 ? seg.fallbackMins : derived;
}
function trainIcon(color) {
    return L.divIcon({
        className: '',
        html: `<div style="background:${color};border:2px solid #fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.45);font-size:15px;line-height:1" aria-hidden="true">🚇</div>`,
        iconSize: [28, 28], iconAnchor: [14, 14],
    });
}
function updateTrainMarkers() {
    if (!transportMap)
        return;
    const wrap = document.getElementById('transportMapWrap');
    const tab = document.getElementById('tab-transport');
    // 지도 접힘·다른 탭·백그라운드에서는 계산하지 않는다
    if (!wrap || getComputedStyle(wrap).display === 'none' || tab?.hidden || document.hidden)
        return;
    const now = jstNow();
    let effDate = now.dateStr, effDow = now.dow;
    if (now.mins < 180) {
        const prev = new Date(now.dateStr + 'T12:00:00Z');
        prev.setUTCDate(prev.getUTCDate() - 1);
        effDate = prev.toISOString().slice(0, 10);
        effDow = (now.dow + 6) % 7;
    }
    const dayType = subwayDayType(effDate, effDow);
    const nowFloat = (now.mins < 180 ? now.mins + 1440 : now.mins) + new Date().getSeconds() / 60;
    trainMarkers.forEach(m => m.remove());
    trainMarkers = [];
    for (const seg of TRAIN_SEGMENTS) {
        const fromCoord = TRAIN_STATION_COORDS[seg.from.replace(/\s*\(.*\)$/, '')];
        const toCoord = TRAIN_STATION_COORDS[seg.to.replace(/\s*\(.*\)$/, '')];
        if (!fromCoord || !toCoord)
            continue;
        const travel = segmentTravelMins(seg, dayType);
        for (const dep of trainStationTimes(seg.from, seg.fromMatch, dayType)) {
            if (dep > nowFloat || nowFloat >= dep + travel)
                continue;
            const p = (nowFloat - dep) / travel;
            const lat = fromCoord[0] + (toCoord[0] - fromCoord[0]) * p;
            const lng = fromCoord[1] + (toCoord[1] - fromCoord[1]) * p;
            const fromName = seg.from.replace(/\s*\(.*\)$/, '');
            const toName = seg.to.replace(/\s*\(.*\)$/, '');
            trainMarkers.push(L.marker([lat, lng], { icon: trainIcon(seg.color), zIndexOffset: 500 })
                .addTo(transportMap)
                .bindPopup(`<b>🚇 ${seg.line} ${seg.dest}</b><br>${fromName} → ${toName} 구간<br>${fmtMins(dep)} ${fromName} 출발<br><span style="color:#666">시간표 기준 추정 위치예요 (실시간 아님)</span>`));
        }
    }
    const note = document.getElementById('trainEstimateNote');
    if (note)
        note.textContent = trainMarkers.length
            ? `🚇 열차 ${trainMarkers.length}대는 시간표 기준 추정 위치예요 (실시간 위치 아님). 지하철 공항선·나나쿠마선만 표시해요.`
            : '🚇 지금은 시간표상 운행 중인 지하철이 없어요. 열차 위치는 시간표 기준 추정으로 표시돼요.';
}
function startTrainEstimate() {
    updateTrainMarkers();
    if (trainTimer)
        return;
    trainTimer = setInterval(updateTrainMarkers, 15000);
}
// ---- 숙소 위치 ----
function distKm(lat, lng) {
    return lodging ? haversineKm({ name: '', lat: lodging.lat, lng: lodging.lng, query: '' }, { name: '', lat, lng, query: '' }) : 999;
}
function lodgingDist(lat, lng) {
    if (!lodging)
        return '';
    const km = distKm(lat, lng);
    const walk = Math.round(km * 13);
    return `<span class="tag" style="color:var(--good);border-color:var(--good)">숙소에서 ${km < 1 ? Math.round(km * 1000) + 'm' : km.toFixed(1) + 'km'} · 도보 약 ${walk}분</span>`;
}
function setLodging(l) {
    lodging = l;
    cacheSet('lodging', l, 90 * 24 * 60 * 60 * 1000);
    document.getElementById('lodgingStatus').innerHTML = `저장됨: <b style="color:var(--text)">${escapeHtml(l.name)}</b> — 맛집·장소 카드에 거리가 표시되고, 교통 출발지로 선택할 수 있어요.`;
    renderCatalog();
    renderFood();
    renderHotels();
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
document.getElementById('lodgingClearBtn')?.addEventListener('click', () => {
    lodging = null;
    try {
        localStorage.removeItem('fukuoka-cache:lodging');
    }
    catch { /* 무시 */ }
    const el = document.getElementById('lodgingStatus');
    if (el)
        el.textContent = '아직 설정된 숙소가 없어요.';
    renderCatalog();
    renderFood();
    renderHotels();
    initTransport();
    drawLodgingMarkers();
    toast('숙소 설정을 해제했어요.');
});
document.getElementById('lodgingHereBtn')?.addEventListener('click', () => {
    navigator.geolocation?.getCurrentPosition((pos) => setLodging({ name: '현재 위치', lat: pos.coords.latitude, lng: pos.coords.longitude }), () => toast('위치 권한이 필요해요.'));
});
// ---- 식당 북마크하기 ----
function renderFavList() {
    const el = document.getElementById('favList');
    if (!el)
        return;
    if (!favRestaurants.length) {
        el.innerHTML = '';
        return;
    }
    el.innerHTML = `<div class="info-card"><h3>갈 식당 리스트 (${favRestaurants.length}곳)</h3>` +
        favRestaurants.map(name => {
            const r = RESTAURANTS.find(x => x.name === name);
            const dist = r?.coords ? lodgingDist(r.coords[0], r.coords[1]) : '';
            return `<div class="row" style="padding:6px 0"><span style="flex:1"><b>${escapeHtml(name)}</b> <span style="color:var(--muted)">${r ? r.genre + ' · ' + r.area : ''}</span> ${dist}</span><button class="icon-btn" data-unfav="${escapeHtml(name)}" aria-label="북마크 해제">✕</button></div>`;
        }).join('') + '</div>';
    el.querySelectorAll('[data-unfav]').forEach(b => b.onclick = () => toggleFav(b.dataset.unfav));
}
// 구버전 북마크 이름 마이그레이션 (바쿠로 지점 구분)
function normalizeFavNames(names) {
    const renamed = {
        '야키니쿠 바쿠로': '야키니쿠 바쿠로 하카타점',
        '하카타 모츠나베 야마나카': '모츠나베 야마나카',
        '카페 레크 커피': 'REC 커피',
        '함바그 교쿠테이': '극미야',
        '라멘 스테이지': '라멘 스타디움 (캐널시티)',
        '야키니쿠 라이크': '야키니쿠 라이크 텐진점',
        '스테이크 하우스 미야자키': '하카타 미야치쿠',
    };
    const removed = ['스시 코토부키', '스시 아오키', '카페 무지 카페', '하카타 교자 무로', '파르페 무라카미'];
    return [...new Set(names.map(n => renamed[n] ?? n).filter(n => !removed.includes(n)))];
}
function toggleFav(name) {
    if (favRestaurants.includes(name))
        favRestaurants = favRestaurants.filter(n => n !== name);
    else {
        favRestaurants.push(name);
        toast(`${name} 북마크했어요.`);
    }
    cacheSet('favRestaurants', favRestaurants, 90 * 24 * 60 * 60 * 1000);
    renderFood();
    renderFavList();
    renderFoodMarkers();
    renderPlanner();
}
// ---- 호텔 목록 (OpenStreetMap Overpass, 실제 위치 기반) ----
async function loadHotels(targetId = 'hotelList') {
    const el = document.getElementById(targetId);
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
        el.innerHTML = `<div style="font-size:13px;color:var(--muted);margin-bottom:8px">주변 호텔 ${hotels.length}곳 (OpenStreetMap)</div>` +
            '<div class="grid">' +
            hotels.map((h) => {
                const isMine = lodging && lodging.name === h.name;
                return `<article class="card">
          <h3>${escapeHtml(h.name)}${h.nameEn && h.nameEn !== h.name ? ` <span style="color:var(--muted);font-size:13px">(${escapeHtml(h.nameEn)})</span>` : ''}</h3>
          <div class="meta"><span class="tag" style="color:var(--sky);border-color:var(--sky)">주변 호텔</span>${h.stars ? `<span class="tag">★${escapeHtml(h.stars)}</span>` : ''}${isMine ? '<span class="tag" style="color:var(--good);border-color:var(--good)">내 숙소로 설정됨</span>' : lodgingDist(h.lat, h.lng)}</div>
          <div class="row" style="flex-wrap:wrap;gap:8px">
            <button class="add" data-set-nearby="${escapeHtml(h.name)}" data-lat="${h.lat}" data-lng="${h.lng}" style="flex:0 0 auto;padding:8px 14px">${isMine ? '내 숙소로 설정됨' : '내 숙소로 설정'}</button>
            <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name)}">지도·예약 ↗</a>
          </div>
        </article>`;
            }).join('') +
            '</div>';
        el.onclick = (e) => {
            const btn = e.target.closest('[data-set-nearby]');
            if (!btn)
                return;
            setLodging({ name: btn.dataset.setNearby, lat: Number(btn.dataset.lat), lng: Number(btn.dataset.lng) });
            loadHotels(targetId);
        };
    }
    catch {
        el.innerHTML = '<div style="color:var(--muted);font-size:13px">호텔 목록을 불러오지 못했어요. 잠시 후 다시 시도하거나 위 대표 호텔에서 골라주세요.</div>';
    }
}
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
    if (convMap)
        return;
    convMap = createMap('convMap', [33.590, 130.420], 14);
    if (!convMap)
        return;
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
            .bindPopup(`<b>${b.label}</b> ${escapeHtml(it.name)}${it.hours ? '<br>' + escapeHtml(it.hours) : ''}`);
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
// ---- 장소 북마크하기 ----
function toggleFavPlace(id) {
    if (favPlaces.includes(id))
        favPlaces = favPlaces.filter(x => x !== id);
    else {
        favPlaces.push(id);
        const p = PLACES.find(x => x.id === id);
        toast(`${p?.name || '장소'} 북마크했어요.`);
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
    [map, foodMap, convMap, hotelMap].forEach(m => {
        if (m)
            lodgingMarkers.push(L.marker([lodging.lat, lodging.lng], { icon, zIndexOffset: 950 }).addTo(m)
                .bindPopup(`<b>내 숙소</b><br>${escapeHtml(lodging.name)}`));
    });
}
// ---- 호텔 탭 ----
function visibleHotels() {
    const q = hotelSearchText.trim().toLowerCase();
    return HOTELS.filter(h => (activeHotelArea === '전체' || h.area === activeHotelArea)
        && (activeHotelType === '전체 유형' || h.type === activeHotelType)
        && (!q || (h.name + h.area + h.tier + h.type + h.desc).toLowerCase().includes(q)));
}
function renderHotels() {
    const filtersEl = document.getElementById('hotelFilters');
    if (filtersEl) {
        filtersEl.innerHTML = HOTEL_AREAS.map(a => `<button class="chip ${a === activeHotelArea ? 'on' : ''}" data-hotel-area="${a}">${a}</button>`).join('')
            + `<button class="chip ${activeHotelArea === '북마크' ? 'on' : ''}" data-hotel-area="북마크">북마크만 보기</button>`;
        filtersEl.innerHTML += '<div style="flex-basis:100%;height:0"></div>' + HOTEL_TYPES.map(t => `<button class="chip ${t === activeHotelType ? 'on' : ''}" data-hotel-type="${t}">${t}</button>`).join('');
        filtersEl.querySelectorAll('[data-hotel-area]').forEach(b => b.onclick = () => {
            activeHotelArea = b.dataset.hotelArea;
            renderHotels();
            renderHotelMarkers();
        });
        filtersEl.querySelectorAll('[data-hotel-type]').forEach(b => b.onclick = () => {
            activeHotelType = b.dataset.hotelType;
            renderHotels();
            renderHotelMarkers();
        });
    }
    const fav = document.getElementById('hotelFav');
    if (fav)
        fav.innerHTML = favHotels.length
            ? `<div class="info-card" style="margin-bottom:14px"><h3>북마크한 호텔 (${favHotels.length}곳)</h3>${favHotels.map(id => { const h = HOTELS.find(x => x.id === id); return h ? `<div style="padding:4px 0;display:flex;align-items:center;gap:6px;color:${BOOKMARK_COLOR}">${bookmarkIcon(true, 14)}<span style="color:var(--text)">${escapeHtml(h.name)}</span> <span style="color:var(--muted)">${h.area}</span></div>` : ''; }).join('')}</div>`
            : '';
    const el = document.getElementById('hotelCards');
    if (!el)
        return;
    const list = activeHotelArea === '북마크' ? visibleHotels().filter(h => favHotels.includes(h.id)) : visibleHotels();
    if (!list.length) {
        el.innerHTML = `<div class="info-card" style="color:var(--muted)">조건에 맞는 호텔이 없어요. 검색어나 지역을 바꿔보세요.<br><button class="chip" id="hotelReset" type="button" style="margin-top:10px">필터 초기화</button></div>`;
        const reset = document.getElementById('hotelReset');
        if (reset)
            reset.onclick = () => {
                hotelSearchText = '';
                activeHotelArea = '전체';
                activeHotelType = '전체 유형';
                const input = document.getElementById('hotelSearch');
                if (input)
                    input.value = '';
                renderHotels();
                renderHotelMarkers();
            };
        return;
    }
    el.innerHTML = list.map(h => {
        const isFav = favHotels.includes(h.id);
        const isMine = lodging && lodging.name === h.name;
        return `
    <article class="card" data-hotel-card="${h.id}" style="padding:0;overflow:hidden">
      <div style="position:relative;height:150px;background:linear-gradient(135deg,#0068b7,#38bdf8);display:flex;align-items:center;justify-content:center;font-size:40px" aria-hidden="true">🏨${h.image ? `<img src="${h.image}" alt="${escapeHtml(h.name)} 실제 사진" loading="lazy" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:150px;object-fit:cover;display:block">` : ''}</div>
      <div style="padding:14px;display:flex;flex-direction:column;gap:7px">
      <div class="row"><h3 style="flex:1">${h.name}</h3><button class="icon-btn" data-fav-hotel="${h.id}" aria-label="북마크하기" style="font-size:20px;color:${isFav ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(isFav)}</button></div>
      <div class="meta"><span class="tag" style="color:var(--sky);border-color:var(--sky)">${h.type}</span><span class="tag">${h.area}</span><span class="tag">${h.tier}</span>${isMine ? '<span class="tag" style="color:var(--good);border-color:var(--good)">내 숙소로 설정됨</span>' : lodgingDist(h.lat, h.lng)}</div>
      <p>${h.desc}</p>
      <div class="row" style="flex-wrap:wrap;gap:8px">
        <button class="add" data-set-lodging="${h.id}" style="flex:0 0 auto;padding:8px 14px">${isMine ? '내 숙소로 설정됨' : '내 숙소로 설정'}</button>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.query)}">지도·예약 ↗</a>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(h.query)}&travelmode=transit">길찾기 ↗</a>
      </div>
      </div>
    </article>`;
    }).join('');
}
function initHotelMap() {
    if (hotelMap)
        return;
    hotelMap = createMap('hotelMap', [33.591, 130.410], 13);
    if (!hotelMap)
        return;
    addAirportMarker(hotelMap);
    renderHotelMarkers();
    drawLodgingMarkers();
}
function renderHotelMarkers() {
    if (!hotelMap || typeof L === 'undefined')
        return;
    hotelMarkers.forEach(m => m.remove());
    hotelMarkers = visibleHotels().map(h => {
        const isFav = favHotels.includes(h.id);
        const icon = isFav ? bookmarkPinIcon() : undefined;
        return L.marker([h.lat, h.lng], icon ? { icon } : {}).addTo(hotelMap)
            .bindPopup(`<b>${escapeHtml(h.name)}</b><br>${h.type} · ${h.area} · ${h.tier}`);
    });
}
document.getElementById('hotelCards')?.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav-hotel]');
    if (favBtn) {
        const id = favBtn.dataset.favHotel;
        if (favHotels.includes(id))
            favHotels = favHotels.filter(x => x !== id);
        else {
            favHotels.push(id);
            toast(`${HOTELS.find(h => h.id === id)?.name || '호텔'} 북마크했어요.`);
        }
        cacheSet('favHotels', favHotels, 90 * 24 * 60 * 60 * 1000);
        renderHotels();
        renderHotelMarkers();
        return;
    }
    const setBtn = e.target.closest('[data-set-lodging]');
    if (setBtn) {
        const h = HOTELS.find(x => x.id === setBtn.dataset.setLodging);
        if (h)
            setLodging({ name: h.name, lat: h.lat, lng: h.lng });
    }
});
document.getElementById('hotelSearch')?.addEventListener('input', (e) => {
    hotelSearchText = e.target.value;
    renderHotels();
    renderHotelMarkers();
});
document.getElementById('hotelNearbyBtn')?.addEventListener('click', () => loadHotels('hotelNearby'));
// ---- 기념품 탭 ----
let favSouvenirs = cacheGet('favSouvenirs') || [];
function renderSouvenirs() {
    const el = document.getElementById('souvenirList');
    if (!el)
        return;
    el.innerHTML = SOUVENIRS.map(s => `
    <article class="card" style="padding:0;overflow:hidden">
      ${typeof SOUVENIR_IMAGES !== 'undefined' && SOUVENIR_IMAGES[s.name] ? `<img src="${SOUVENIR_IMAGES[s.name]}" alt="${s.name}" style="width:100%;height:150px;object-fit:cover" loading="lazy" onerror="this.remove()">` : ''}
      <div style="padding:16px">
      <div class="row"><h3 style="flex:1">${s.name}</h3><button class="icon-btn" data-fav-souvenir="${s.name}" aria-label="북마크하기" style="font-size:20px;color:${favSouvenirs.includes(s.name) ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(favSouvenirs.includes(s.name))}</button></div>
      <p>${s.desc}</p>
      <div class="tags"><span class="tag">${s.price}</span><span class="tag">${s.where}</span></div>
      </div>
    </article>`).join('');
    const fav = document.getElementById('souvenirFav');
    if (fav)
        fav.innerHTML = favSouvenirs.length
            ? `<div class="info-card" style="margin-bottom:14px"><h3>쇼핑 리스트 (${favSouvenirs.length}개)</h3>${favSouvenirs.map(n => `<div style="padding:4px 0;display:flex;align-items:center;gap:6px;color:${BOOKMARK_COLOR}">${bookmarkIcon(true, 14)}<span style="color:var(--text)">${escapeHtml(n)}</span></div>`).join('')}</div>`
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
    renderPlanner();
});
// ---- 지하철 다음 열차 (시간표 오픈데이터, JST 기준) ----
function decodeTimes(enc) {
    const [first, rest] = enc.split(':');
    const times = [Number(first)];
    let cur = Number(first);
    for (const ch of rest || '') {
        cur += ch.charCodeAt(0) - 35;
        times.push(cur);
    }
    return times;
}
function jstNow() {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
    }).formatToParts(new Date());
    const get = (t) => parts.find(p => p.type === t)?.value || '';
    const dowMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
        dateStr: `${get('year')}-${get('month')}-${get('day')}`,
        dow: dowMap[get('weekday')] ?? 1,
        mins: Number(get('hour')) * 60 + Number(get('minute')),
    };
}
function subwayDayType(dateStr, dow) {
    const md = dateStr.slice(5);
    // 연말연시(12/30~1/3)는 휴일 다이어로 운행
    if (md >= '12-30' || md <= '01-03')
        return 'holiday';
    if (dow === 0 || JP_HOLIDAYS.has(dateStr))
        return 'holiday';
    if (dow === 6)
        return 'saturday';
    if (dow === 5)
        return 'friday';
    return 'weekday';
}
function fmtMins(m) {
    const h = Math.floor(m / 60) % 24, mm = m % 60;
    return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
// 역·방향별 승강장 (2026-12-30 Yahoo!路線情報 실측, 시간표 기준이라 당일 변경될 수 있음)
// 메이노하마는 JR 공용이라 정보가 없어 숨긴다. 나카스카와바타는 방면에 따라 승강장이 갈린다.
const SUBWAY_PLATFORMS = {
    '후쿠오카공항|메이노하마·텐진 방면': '1·2번 승강장',
    '하카타|메이노하마·텐진 방면': '2번 승강장',
    '하카타|후쿠오카공항 방면': '1번 승강장',
    '텐진|메이노하마 방면': '2번 승강장',
    '텐진|하카타·후쿠오카공항 방면': '1번 승강장',
    '나카스카와바타|메이노하마·텐진 방면': '2·4번 승강장',
    '나카스카와바타|하카타·공항 / 가이즈카 방면': '하카타·공항 3번 · 가이즈카 1번 승강장',
    '오호리공원|메이노하마 방면': '2번 승강장',
    '오호리공원|텐진·하카타 방면': '1번 승강장',
    '니시진|메이노하마 방면': '2번 승강장',
    '니시진|텐진·하카타 방면': '1번 승강장',
    '하카타 (나나쿠마선)|텐진미나미·하시모토 방면': '3·4번 승강장',
    '텐진미나미|하시모토 방면': '2번 승강장',
    '텐진미나미|하카타 방면': '1번 승강장',
    '야쿠인|하시모토 방면': '2번 승강장',
    '야쿠인|하카타 방면': '1번 승강장',
};
function renderSubwayNext() {
    const sel = document.getElementById('subwayStation');
    const el = document.getElementById('subwayNext');
    if (!sel || !el)
        return;
    const st = SUBWAY_TIMETABLE[Number(sel.value)] || SUBWAY_TIMETABLE[0];
    const now = jstNow();
    // 새벽 3시 전이면 전날 다이어의 심야 열차(24시 이후 표기)를 먼저 본다
    let effDate = now.dateStr, effDow = now.dow;
    if (now.mins < 180) {
        const prev = new Date(now.dateStr + 'T12:00:00Z');
        prev.setUTCDate(prev.getUTCDate() - 1);
        effDate = prev.toISOString().slice(0, 10);
        effDow = (now.dow + 6) % 7;
    }
    const dayType = subwayDayType(effDate, effDow);
    const dayLabel = { weekday: '평일', friday: '금요일', saturday: '토요일', holiday: '일요일·공휴일' }[dayType];
    const nowMins = now.mins < 180 ? now.mins + 1440 : now.mins;
    el.innerHTML = `<div style="font-weight:700;margin-bottom:4px">${escapeHtml(st.name)}역 ${lineBadges(stationLineText(st.name))}</div>` + st.dirs.map(dir => {
        const times = decodeTimes(dir[dayType]);
        const next = times.filter(t => t >= nowMins).slice(0, 3);
        if (!next.length)
            return `<div style="padding:8px 0"><span style="color:var(--muted)">${escapeHtml(dir.label)}</span><br>오늘 운행이 끝났어요. 첫차 <b>${fmtMins(times[0])}</b></div>`;
        const [first, ...rest] = next;
        const restHtml = rest.length ? `<div style="color:var(--muted);font-size:13px">다음 ${rest.map(t => `${fmtMins(t)} (${t - nowMins}분 후)`).join(' · ')}</div>` : '';
        const platform = SUBWAY_PLATFORMS[`${st.name}|${dir.label}`];
        const platformHtml = platform ? ` <span style="background:var(--accent);color:#fff;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;vertical-align:middle">${escapeHtml(platform)}</span>` : '';
        return `<div style="padding:8px 0"><span style="color:var(--muted);font-size:13px">${escapeHtml(dir.label)}</span>${platformHtml}
      <div class="big-next">${first - nowMins}분 뒤 <small>${fmtMins(first)} 출발</small></div>${restHtml}</div>`;
    }).join('') + `<div style="color:var(--muted);font-size:12px">${dayLabel} 시간표 기준, 승강장은 당일 변경될 수 있어요 · 현재 ${fmtMins(now.mins)} (일본 시간)</div>`;
    // 역 칩 선택 상태 동기화
    document.querySelectorAll('#subwayChips [data-station]').forEach(c => c.classList.toggle('on', Number(c.dataset.station) === Number(sel.value)));
}
function initSubwayNext() {
    const sel = document.getElementById('subwayStation');
    if (!sel)
        return;
    sel.innerHTML = SUBWAY_TIMETABLE.map((s, i) => `<option value="${i}">${escapeHtml(s.name)}역 (${escapeHtml(s.line)})</option>`).join('');
    sel.value = String(Math.max(0, SUBWAY_TIMETABLE.findIndex(s => s.name === '하카타')));
    sel.addEventListener('change', renderSubwayNext);
    const chips = document.getElementById('subwayChips');
    if (chips) {
        const main = ['후쿠오카공항', '하카타', '텐진', '나카스카와바타', '오호리공원', '텐진미나미'];
        chips.innerHTML = main.map(name => {
            const i = SUBWAY_TIMETABLE.findIndex(s => s.name === name);
            return i >= 0 ? `<button class="chip" data-station="${i}">${lineDots(stationLineText(name))}${name}</button>` : '';
        }).join('');
        chips.querySelectorAll('[data-station]').forEach(c => c.onclick = () => {
            sel.value = c.dataset.station;
            renderSubwayNext();
        });
    }
    renderSubwayNext();
    setInterval(renderSubwayNext, 30000);
}
// ---- 공유 링크 (숙소·북마크 합치기) ----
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
        favRestaurants = normalizeFavNames([...favRestaurants, ...names]);
        if (favRestaurants.length !== before) {
            cacheSet('favRestaurants', favRestaurants, 90 * 24 * 60 * 60 * 1000);
            renderFood();
            renderFavList();
            renderFoodMarkers();
            renderPlanner();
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
        renderPlanner();
        changed = true;
    }
    if (changed) {
        toast('공유받은 숙소·북마크을 내 목록에 합쳤어요.');
        history.replaceState(null, '', location.pathname);
    }
}
document.getElementById('shareLodgingBtn')?.addEventListener('click', () => {
    if (!lodging) {
        toast('먼저 숙소를 저장해주세요.');
        return;
    }
    copyShare(shareLink({ lodging: encodeURIComponent(JSON.stringify([lodging.name, lodging.lat, lodging.lng])) }));
});
document.getElementById('shareFavBtn')?.addEventListener('click', () => {
    if (!favRestaurants.length && !favPlaces.length && !favSouvenirs.length) {
        toast('북마크한 항목이 없어요.');
        return;
    }
    copyShare(shareLink({
        fav: encodeURIComponent(favRestaurants.join('|')),
        favPlaces: encodeURIComponent(favPlaces.join('|')),
        favSouvenirs: encodeURIComponent(favSouvenirs.join('|')),
    }));
});
// ---- 기념품 지도·공유 ----
function initSouvenirMap() {
    if (souvenirMap)
        return;
    souvenirMap = createMap('souvenirMap', [33.590, 130.415], 13);
    if (!souvenirMap)
        return;
    SOUVENIR_SPOTS.forEach(([name, lat, lng]) => {
        const icon = L.divIcon({ className: '', html: '<div style="background:#38bdf8;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid #fff">🎁</div>', iconSize: [30, 30] });
        L.marker([lat, lng], { icon }).addTo(souvenirMap).bindPopup(`<b>${name}</b><br>기념품 쇼핑 스팟`);
    });
    addAirportMarker(souvenirMap);
    drawLodgingMarkers();
}
document.querySelector('[data-tab="souvenir"]')?.addEventListener('click', () => {
    setTimeout(() => { if (mapWrapVisible('souvenirMapWrap')) {
        initSouvenirMap();
        souvenirMap?.invalidateSize();
    } }, 50);
});
document.getElementById('shareSouvenirBtn')?.addEventListener('click', () => {
    if (!favSouvenirs.length) {
        toast('북마크한 기념품이 없어요.');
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
        const routeLine = (x) => `<b>${escapeHtml(x.depart)} → ${escapeHtml(x.arrive)}</b> · ${Number(x.mins)}분 · ¥${escapeHtml(x.fare)} · 환승 ${Number(x.transfers)}회${d.line ? ' · ' + (lineBadges(d.line) || escapeHtml(d.line)) : ''}`;
        const platformChip = (p) => p ? ` <span style="background:var(--accent);color:#fff;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700;white-space:nowrap">${escapeHtml(String(p).replace(/・/g, '·'))}번 승강장</span>` : '';
        // 구간별 승강장 (구버전 Worker 응답에는 segments가 없어 요약만 표시된다)
        const segmentsHtml = (x) => Array.isArray(x.segments) && x.segments.length
            ? `<div style="margin-top:8px;display:grid;gap:6px">${x.segments.map((seg) => `
          <div style="font-size:14px;line-height:1.5">${lineBadges(seg.line || '') || `<b>${escapeHtml(seg.line || '')}</b>`}${seg.dest ? ` <span style="color:var(--muted)">${escapeHtml(seg.dest)}</span>` : ''}<br>
          ${escapeHtml(seg.depart || '')} <b>${escapeHtml(seg.from || '')}</b>${platformChip(seg.platformFrom)} → ${escapeHtml(seg.arrive || '')} <b>${escapeHtml(seg.to || '')}</b>${platformChip(seg.platformTo)}</div>`).join('')}
        </div><div style="color:var(--muted);font-size:12px;margin-top:6px">승강장은 시간표 기준, 당일 변경될 수 있어요</div>`
            : '';
        const [first, ...rest] = d.routes;
        el.innerHTML = `<div style="background:#0d1626;border:1px solid var(--accent);border-radius:10px;padding:14px;margin-top:10px">
        <div style="color:var(--muted);font-size:12px">실제 노선 (Yahoo!路線情報) · 가장 빠른 경로</div>
        <div style="font-size:19px;margin-top:4px">${routeLine(first)}</div>
        ${segmentsHtml(first)}
        ${rest.length ? `<details style="margin-top:8px"><summary style="cursor:pointer;color:var(--accent2);font-size:13px">다른 경로 ${rest.length}개 보기</summary>${rest.map((x) => `<div style="padding:6px 0;font-size:14px">${routeLine(x)}${segmentsHtml(x)}</div>`).join('')}</details>` : ''}
      </div>`;
    }
    catch {
        el.innerHTML = '';
    }
}
let budgetItems = cacheGet('budgetItems') || [];
let budgetCap = cacheGet('budgetCap') || 0;
function krwText(yen) {
    return jpyRate ? ` · 약 ${Math.round(yen * jpyRate).toLocaleString()}원` : '';
}
function saveBudgetLocal() {
    cacheSet('budgetItems', budgetItems, 90 * 24 * 60 * 60 * 1000);
    cacheSet('budgetCap', budgetCap, 90 * 24 * 60 * 60 * 1000);
}
function budgetNoteText() {
    if (!sbUser)
        return '로그인하면 예산이 계정에 저장돼 다른 기기에서도 이어서 볼 수 있어요. 지금은 이 기기에만 저장돼요.';
    if (budgetSyncReady === false)
        return '계정 저장을 준비 중이에요. 지금 입력한 내용은 이 기기에 저장돼요.';
    if (budgetSyncNote)
        return budgetSyncNote;
    return '로그인 계정에 저장 중이에요. 다른 기기에서 로그인하면 같은 예산이 보여요.';
}
async function pushBudgetToServer() {
    if (!sbClient || !sbUser)
        return;
    try {
        const { error } = await sbClient.from('budgets').upsert({ user_id: sbUser.id, total_budget: budgetCap, items: budgetItems, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (error)
            throw error;
        budgetSyncReady = true;
        budgetSyncNote = '계정에 저장했어요 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    }
    catch (e) {
        budgetSyncReady = false;
    }
    renderBudget();
}
function scheduleBudgetSync() {
    saveBudgetLocal();
    if (!sbUser)
        return;
    if (budgetSyncTimer)
        clearTimeout(budgetSyncTimer);
    budgetSyncTimer = setTimeout(() => { pushBudgetToServer(); }, 600);
}
async function syncBudgetFromServer() {
    if (!sbClient || !sbUser)
        return;
    try {
        const { data, error } = await sbClient.from('budgets')
            .select('total_budget,items').eq('user_id', sbUser.id).maybeSingle();
        if (error)
            throw error;
        budgetSyncReady = true;
        const serverItems = Array.isArray(data?.items) ? data.items : [];
        const serverCap = Number(data?.total_budget) || 0;
        if (!data) {
            // 서버에 아직 없음: 로컬 내용을 계정으로 올림 (유실 방지)
            budgetSyncNote = (budgetItems.length || budgetCap) ? '이 기기의 예산을 계정에 저장했어요.' : '';
            await pushBudgetToServer();
            return;
        }
        if (serverItems.length || serverCap) {
            // 둘 다 있으면 병합: 항목은 날짜+이름+금액 중복 제거, 총예산은 서버 값 우선(없으면 로컬)
            const key = (i) => `${i.date || ''}|${i.name}|${i.amount}`;
            const seen = new Set(serverItems.map(key));
            const merged = [...serverItems, ...budgetItems.filter(i => !seen.has(key(i)))];
            const added = merged.length - serverItems.length;
            budgetItems = merged;
            budgetCap = serverCap || budgetCap;
            budgetSyncNote = added > 0
                ? `계정 예산을 불러오고, 이 기기에만 있던 항목 ${added}개를 합쳤어요.`
                : '계정에 저장된 예산을 불러왔어요.';
            saveBudgetLocal();
            if (added > 0 || (!serverCap && budgetCap))
                await pushBudgetToServer();
        }
        else if (budgetItems.length || budgetCap) {
            budgetSyncNote = '이 기기의 예산을 계정에 저장했어요.';
            await pushBudgetToServer();
            return;
        }
    }
    catch (e) {
        budgetSyncReady = false; // 테이블 생성 전 등 — 로컬 저장으로 계속 동작
    }
    renderBudget();
}
function renderBudget() {
    const list = document.getElementById('budgetList');
    const total = document.getElementById('budgetTotal');
    const summary = document.getElementById('budgetSummary');
    const capInput = document.getElementById('budgetCap');
    const capKrw = document.getElementById('budgetCapKrw');
    const dateInput = document.getElementById('budgetDate');
    if (!list || !total || !summary)
        return;
    const noteEl = document.getElementById('budgetSyncNote');
    if (noteEl)
        noteEl.textContent = budgetNoteText();
    if (capInput && document.activeElement !== capInput)
        capInput.value = budgetCap ? String(budgetCap) : '';
    if (capKrw)
        capKrw.textContent = budgetCap ? krwText(budgetCap).replace(' · ', '') : '';
    if (dateInput && !dateInput.value)
        dateInput.value = new Date().toISOString().slice(0, 10);
    const sum = budgetItems.reduce((a, b) => a + b.amount, 0);
    if (budgetCap > 0) {
        const remain = budgetCap - sum;
        const pct = Math.min(100, Math.round((sum / budgetCap) * 100));
        summary.innerHTML = `
      <div class="row" style="flex-wrap:wrap">
        <span>사용 <b>¥${sum.toLocaleString()}</b>${krwText(sum)}</span>
        <span style="flex:1"></span>
        <span style="color:${remain < 0 ? '#f87171' : 'var(--good)'};font-weight:700">${remain < 0 ? '예산 초과' : '남은 예산'} ¥${Math.abs(remain).toLocaleString()}${krwText(Math.abs(remain))}</span>
      </div>
      <div style="height:8px;border-radius:999px;background:#0d1626;margin-top:8px;overflow:hidden">
        <div style="height:100%;width:${pct}%;background:${remain < 0 ? '#f87171' : 'linear-gradient(90deg,#0068b7,#38bdf8)'};border-radius:999px"></div>
      </div>
      <div style="color:var(--muted);font-size:12px;margin-top:4px">총 예산의 ${pct}% 사용</div>`;
    }
    else {
        summary.innerHTML = '<div style="color:var(--muted)">총 예산을 입력하면 남은 금액과 사용률이 표시돼요.</div>';
    }
    if (!budgetItems.length) {
        list.innerHTML = '<div style="color:var(--muted)">아직 항목이 없어요. 날짜별 지출을 추가해보세요.</div>';
    }
    else {
        const byDate = new Map();
        budgetItems.forEach((item, idx) => {
            const key = item.date || '날짜 없음';
            if (!byDate.has(key))
                byDate.set(key, []);
            byDate.get(key).push({ item, idx });
        });
        const dates = [...byDate.keys()].sort((a, b) => a === '날짜 없음' ? 1 : b === '날짜 없음' ? -1 : a.localeCompare(b));
        list.innerHTML = dates.map(date => {
            const rows = byDate.get(date);
            const daySum = rows.reduce((a, r) => a + r.item.amount, 0);
            const label = date === '날짜 없음' ? date : (() => {
                const d = new Date(date + 'T00:00:00');
                return `${d.getMonth() + 1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`;
            })();
            return `<div style="margin-top:14px">
        <div class="row" style="border-bottom:1px solid var(--line);padding-bottom:6px">
          <b style="flex:1">${label}</b><span style="color:var(--accent2);font-weight:700">¥${daySum.toLocaleString()}${krwText(daySum)}</span>
        </div>
        ${rows.map(({ item, idx }) => `<div class="row" style="padding:6px 0"><span style="flex:1">${escapeHtml(item.name)}</span><span>¥${item.amount.toLocaleString()}</span><button class="icon-btn" data-budget-edit="${idx}" aria-label="수정">✏️</button><button class="icon-btn" data-budget-del="${idx}" aria-label="삭제">✕</button></div>`).join('')}
      </div>`;
        }).join('');
    }
    total.innerHTML = `전체 합계 ¥${sum.toLocaleString()}${krwText(sum)}`;
    list.querySelectorAll('[data-budget-del]').forEach(btn => btn.onclick = () => {
        budgetItems.splice(Number(btn.dataset.budgetDel), 1);
        budgetEditIdx = null;
        scheduleBudgetSync();
        renderBudget();
    });
    list.querySelectorAll('[data-budget-edit]').forEach(btn => btn.onclick = () => {
        const idx = Number(btn.dataset.budgetEdit);
        const item = budgetItems[idx];
        if (!item)
            return;
        budgetEditIdx = idx;
        document.getElementById('budgetDate').value = item.date || '';
        document.getElementById('budgetName').value = item.name;
        document.getElementById('budgetAmount').value = String(item.amount);
        const addBtn = document.getElementById('budgetAddBtn');
        if (addBtn)
            addBtn.textContent = '수정 저장';
        document.getElementById('budgetName')?.focus();
        toast('위 입력칸에서 고친 뒤 "수정 저장"을 눌러주세요.');
    });
}
document.getElementById('budgetCap')?.addEventListener('input', (e) => {
    budgetCap = Number(e.target.value) || 0;
    scheduleBudgetSync();
    renderBudget();
});
document.getElementById('budgetAddBtn')?.addEventListener('click', () => {
    const date = document.getElementById('budgetDate').value;
    const name = document.getElementById('budgetName').value.trim();
    const amount = Number(document.getElementById('budgetAmount').value);
    if (!name || !amount) {
        toast('항목과 금액을 입력해주세요.');
        return;
    }
    if (budgetEditIdx !== null && budgetItems[budgetEditIdx]) {
        budgetItems[budgetEditIdx] = { name, amount, date: date || undefined };
        budgetEditIdx = null;
        const addBtn = document.getElementById('budgetAddBtn');
        if (addBtn)
            addBtn.textContent = '추가';
        toast('항목을 수정했어요.');
    }
    else {
        budgetItems.push({ name, amount, date: date || undefined });
    }
    scheduleBudgetSync();
    document.getElementById('budgetName').value = '';
    document.getElementById('budgetAmount').value = '';
    renderBudget();
});
// ---- 초기화 ----
// 모든 데이터·함수 선언이 끝난 뒤 여기서 한 번에 실행해요.
// (선언보다 먼저 실행돼 카드가 안 뜨던 초기화 순서 버그 방지)
function init() {
    // 저장된 상태 복원
    lodging = cacheGet('lodging');
    favRestaurants = normalizeFavNames(cacheGet('favRestaurants') || []);
    favPlaces = cacheGet('favPlaces') || [];
    favHotels = (cacheGet('favHotels') || []).filter(id => HOTELS.some(h => h.id === id));
    dayFood = cacheGet('dayFood') || [];
    daySouvenir = cacheGet('daySouvenir') || [];
    loadPlan();
    // 첫 렌더
    renderFilters();
    renderCatalog();
    renderPlanner();
    initMapToggles();
    if (mapWrapVisible('placesMapWrap'))
        initMap();
    initTransport();
    initTabs();
    renderFood();
    renderFavList();
    renderChecklist();
    renderPhrases();
    renderSouvenirs();
    renderHotels();
    renderBudget();
    drawLodgingMarkers();
    if (lodging) {
        const el = document.getElementById('lodgingStatus');
        if (el)
            el.innerHTML = `저장됨: <b style="color:var(--text)">${escapeHtml(lodging.name)}</b> — 맛집·장소 카드에 거리가 표시돼요.`;
    }
    // 저장된 토글·선택 복원
    if (cacheGet('conv')) {
        const toggle = document.getElementById('convToggle');
        if (toggle) {
            toggle.checked = true;
            setTimeout(loadConvenience, 800);
        }
    }
    const savedConvArea = cacheGet('convArea');
    if (savedConvArea) {
        const sel = document.getElementById('convArea');
        if (sel)
            sel.value = savedConvArea;
    }
    if (cacheGet('routeLine')) {
        const t = document.getElementById('routeLineToggle');
        if (t) {
            t.checked = true;
            setTimeout(drawRouteLines, 800);
        }
    }
    // 탭 상태 기억 + 맨 위로 버튼
    document.querySelectorAll('#mainNav .chip').forEach(c => {
        c.addEventListener('click', () => cacheSet('activeTab', c.dataset.tab || 'places', 90 * 24 * 60 * 60 * 1000));
    });
    const savedTab = cacheGet('activeTab');
    if (savedTab)
        document.querySelector(`[data-tab="${savedTab}"]`)?.click();
    const topBtn = document.createElement('button');
    topBtn.textContent = '↑ 맨 위';
    topBtn.style.cssText = 'position:fixed;right:18px;bottom:150px;z-index:60;padding:10px 14px;border-radius:999px;border:1px solid var(--line);background:rgba(15,23,42,.92);color:var(--text);cursor:pointer;display:none';
    topBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.appendChild(topBtn);
    window.addEventListener('scroll', () => { topBtn.style.display = window.scrollY > 600 ? 'block' : 'none'; });
    // PWA 오프라인
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(() => { });
    }
    // 실시간 데이터 (실패해도 정적 값 유지)
    loadRealtime();
    initSubwayNext();
    initSupabase();
    // 공유 링크로 들어온 숙소·북마크 합치기
    importFromUrl();
}
init();
let foodModalEscHandler = null;
function openFoodModal(r) {
    const modal = document.getElementById('foodModal');
    const sheet = document.getElementById('foodModalSheet');
    if (!modal || !sheet)
        return;
    const closeModal = () => {
        modal.classList.remove('open');
        document.body.style.overflow = '';
        if (foodModalEscHandler) {
            document.removeEventListener('keydown', foodModalEscHandler);
            foodModalEscHandler = null;
        }
    };
    const renderSheet = () => {
        const isFav = favRestaurants.includes(r.name);
        sheet.innerHTML = `
      <div class="row">
        <h3 style="flex:1">${r.name}</h3>
        <button class="icon-btn" id="foodModalFav" aria-label="북마크하기" aria-pressed="${isFav}" style="font-size:22px;color:${isFav ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(isFav)}</button>
        <button class="icon-btn" id="foodModalClose" aria-label="닫기">✕</button>
      </div>
      <img src="${r.image || GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}" alt="${r.name}" style="width:100%;height:200px;object-fit:cover;border-radius:12px;margin:10px 0" onerror="this.onerror=null;this.src='${GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}'">
      <div class="meta"><span class="tag">${r.genre}</span><span class="tag">${r.area}</span><span class="tag">${r.price}</span><span class="tag">${r.hours}</span>${r.coords ? lodgingDist(r.coords[0], r.coords[1]) : ''}</div>
      <div data-our-review="${escapeHtml(r.name)}" style="font-size:14px;color:var(--muted);margin-top:8px">${ourReviewHtml(r.name)}</div>
      <p class="desc">${r.desc}</p>
      ${r.wait ? `<div class="wait">⏱ ${r.wait}</div>` : ''}
      ${r.menu ? `<div style="font-size:14px;line-height:1.9;margin-top:8px">${r.menu.map(([m, p]) => `<div style="display:flex;justify-content:space-between"><span>${m}</span><b>${p}</b></div>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:12px">
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.query)}">지도·리뷰 ↗</a>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1${lodging ? `&origin=${lodging.lat},${lodging.lng}` : ''}&destination=${encodeURIComponent(r.query)}&travelmode=transit">${lodging ? '숙소에서 길찾기' : '길찾기'} ↗</a>
        <a class="map" target="_blank" rel="noreferrer" href="https://tabelog.com/fukuoka/rstLst/?vs=1&sk=${encodeURIComponent(r.query)}">타베로그 리뷰 ↗</a>
      </div>
      <div id="reviewSection" style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"></div>`;
        document.getElementById('foodModalClose').onclick = closeModal;
        renderReviewSection(r);
        document.getElementById('foodModalFav').onclick = () => {
            toggleFav(r.name);
            renderSheet();
        };
    };
    renderSheet();
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (foodModalEscHandler)
        document.removeEventListener('keydown', foodModalEscHandler);
    foodModalEscHandler = (e) => { if (e.key === 'Escape')
        closeModal(); };
    document.addEventListener('keydown', foodModalEscHandler);
    modal.onclick = (e) => { if (e.target === modal)
        closeModal(); };
}
// ---- Supabase 자체 리뷰·회원 ----
function ourReviewHtml(name) {
    const st = reviewStats.get(name);
    if (st && st.count > 0) {
        return `${starsHtml(st.avg)} <b style="color:var(--text)">${st.avg.toFixed(1)}</b> <span>우리 리뷰 ${st.count}개</span>`;
    }
    if (reviewsReady === false)
        return '우리 리뷰 준비 중이에요';
    return '아직 리뷰가 없어요 · 첫 리뷰를 남겨주세요';
}
function refreshOurReviewLines() {
    document.querySelectorAll('[data-our-review]').forEach(el => {
        el.innerHTML = ourReviewHtml(el.dataset.ourReview);
    });
}
async function loadReviewStats() {
    if (!sbClient)
        return;
    try {
        const { data, error } = await sbClient.from('reviews').select('restaurant_id,rating');
        if (error)
            throw error;
        reviewsReady = true;
        reviewStats.clear();
        for (const row of data || []) {
            const cur = reviewStats.get(row.restaurant_id) || { avg: 0, count: 0 };
            cur.avg = (cur.avg * cur.count + Number(row.rating)) / (cur.count + 1);
            cur.count += 1;
            reviewStats.set(row.restaurant_id, cur);
        }
    }
    catch (e) {
        reviewsReady = false; // 테이블 생성 전 등 — 사이트는 그대로 동작
    }
    refreshOurReviewLines();
    if (activeFoodSort === 'rating' || activeFoodSort === 'reviews')
        renderFood();
}
function closeAuthModal() {
    document.getElementById('authModal')?.classList.remove('open');
}
// Supabase 영어 오류를 한국어 안내로 번역 (원문 노출 금지)
function authErrorKo(error, mode) {
    const raw = String(error?.message || '').toLowerCase();
    if (raw.includes('invalid login credentials'))
        return '이메일 또는 비밀번호가 맞지 않아요. 처음이시면 아래 "회원가입"으로 먼저 가입해주세요.';
    if (raw.includes('email not confirmed'))
        return '아직 이메일 인증이 안 됐어요. 메일함에서 인증 링크를 누른 뒤 로그인해주세요. 메일이 없으면 스팸함을 확인해주세요.';
    if (raw.includes('already registered') || raw.includes('already exists') || raw.includes('user already'))
        return '이미 가입된 이메일이에요. 위 "로그인" 탭에서 로그인해주세요.';
    if (raw.includes('password should be') || raw.includes('password is too short') || raw.includes('at least 6'))
        return '비밀번호는 6자 이상으로 입력해주세요.';
    if (raw.includes('invalid email') || raw.includes('unable to validate email') || raw.includes('email address') && raw.includes('invalid'))
        return '이메일 형식이 올바르지 않아요. 다시 확인해주세요.';
    if (raw.includes('rate limit') || raw.includes('too many'))
        return '요청이 너무 잦아요. 잠시 뒤 다시 시도해주세요.';
    if (raw.includes('network') || raw.includes('fetch'))
        return '네트워크 연결을 확인하고 다시 시도해주세요.';
    return mode === 'login' ? '로그인하지 못했어요. 잠시 뒤 다시 시도해주세요.' : '가입하지 못했어요. 잠시 뒤 다시 시도해주세요.';
}
function openAuthModal(startMode = 'login') {
    const modal = document.getElementById('authModal');
    const sheet = document.getElementById('authModalSheet');
    if (!modal || !sheet)
        return;
    let mode = startMode === 'signup' ? 'signup' : 'login';
    let busy = false;
    const render = (keepEmail = '') => {
        const isLogin = mode === 'login';
        sheet.innerHTML = `
    <div class="row" style="margin-bottom:12px"><h3 style="margin:0;flex:1;font-size:20px">${isLogin ? '로그인' : '회원가입'}</h3><button class="icon-btn" id="authClose" aria-label="닫기" style="font-size:20px">✕</button></div>
    <div class="auth-tabs" role="tablist" aria-label="로그인 또는 회원가입">
      <button role="tab" id="authTabLogin" aria-selected="${isLogin}" class="${isLogin ? 'on' : ''}">로그인</button>
      <button role="tab" id="authTabSignup" aria-selected="${!isLogin}" class="${!isLogin ? 'on' : ''}">회원가입</button>
    </div>
    <div style="color:var(--muted);font-size:13px;margin:12px 0 14px;line-height:1.6">${isLogin
            ? '이미 가입하신 분은 이메일과 비밀번호로 로그인하세요.'
            : '처음이신가요? 이메일과 비밀번호만으로 바로 가입할 수 있어요. 가입하면 맛집 리뷰와 예산 저장을 쓸 수 있어요.'}</div>
    <form id="authForm" novalidate>
      <label class="auth-label" for="authEmail">이메일</label>
      <input id="authEmail" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="${escapeHtml(keepEmail)}">
      <label class="auth-label" for="authPassword">비밀번호</label>
      <div class="auth-pw-wrap">
        <input id="authPassword" type="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" placeholder="${isLogin ? '비밀번호' : '6자 이상 입력해주세요'}">
        <button type="button" id="authPwToggle" aria-label="비밀번호 보기">보기</button>
      </div>
      ${isLogin ? '' : '<div style="color:var(--muted);font-size:12px;margin:-4px 0 10px">비밀번호는 6자 이상이어야 해요.</div>'}
      <div id="authMsg" class="auth-msg" role="alert" aria-live="polite" hidden></div>
      <button type="submit" class="add auth-submit" id="authSubmit">${isLogin ? '로그인' : '회원가입'}</button>
    </form>
    <div class="auth-switch">${isLogin
            ? '처음이신가요? <button type="button" id="authSwitch">회원가입하기</button>'
            : '이미 회원이신가요? <button type="button" id="authSwitch">로그인하기</button>'}</div>`;
        wire();
    };
    const showMsg = (t, kind = 'error') => {
        const el = document.getElementById('authMsg');
        if (!el)
            return;
        el.textContent = t;
        el.className = 'auth-msg ' + kind;
        el.hidden = !t;
    };
    const afterLogin = (welcome) => {
        closeAuthModal();
        renderAuthTop();
        if (currentReviewRestaurant && document.getElementById('reviewSection')) {
            renderReviewSection(currentReviewRestaurant);
        }
        toast(welcome);
    };
    const showVerifySent = (email) => {
        sheet.innerHTML = `
    <div class="row" style="margin-bottom:6px"><h3 style="margin:0;flex:1;font-size:20px">인증 메일을 보냈어요 📧</h3><button class="icon-btn" id="authClose" aria-label="닫기" style="font-size:20px">✕</button></div>
    <div style="font-size:15px;line-height:1.7;margin:12px 0">
      <b>${escapeHtml(email)}</b> 메일함에서 <b>인증 링크</b>를 눌러주세요.<br>
      링크를 누르면 가입이 완료되고, 그다음부터 로그인할 수 있어요.
    </div>
    <div style="color:var(--muted);font-size:13px;line-height:1.6">메일이 안 보이면 스팸함을 확인해주세요. 몇 분 걸릴 수 있어요.</div>
    <div id="authMsg" class="auth-msg" role="alert" aria-live="polite" hidden></div>
    <button class="add auth-submit" id="authGoLogin" style="margin-top:16px">인증했어요, 로그인하기</button>
    <div class="auth-switch">메일이 안 왔나요? <button type="button" id="authResend">인증 메일 다시 보내기</button></div>`;
        document.getElementById('authClose').onclick = closeAuthModal;
        document.getElementById('authGoLogin').onclick = () => { mode = 'login'; render(email); };
        document.getElementById('authResend').onclick = async (ev) => {
            const btn = ev.currentTarget;
            if (busy || !sbClient)
                return;
            busy = true;
            btn.disabled = true;
            btn.textContent = '보내는 중…';
            try {
                const { error } = await sbClient.auth.resend({ type: 'signup', email });
                showMsg(error ? authErrorKo(error, 'signup') : '인증 메일을 다시 보냈어요. 메일함을 확인해주세요.', error ? 'error' : 'info');
            }
            catch (e) {
                showMsg('인증 메일을 다시 보내지 못했어요. 잠시 뒤 시도해주세요.');
            }
            busy = false;
            btn.disabled = false;
            btn.textContent = '인증 메일 다시 보내기';
        };
    };
    const wire = () => {
        document.getElementById('authClose').onclick = closeAuthModal;
        const emailEl = document.getElementById('authEmail');
        const pwEl = document.getElementById('authPassword');
        document.getElementById('authTabLogin').onclick = () => { if (!busy && mode !== 'login') {
            mode = 'login';
            render(emailEl.value.trim());
        } };
        document.getElementById('authTabSignup').onclick = () => { if (!busy && mode !== 'signup') {
            mode = 'signup';
            render(emailEl.value.trim());
        } };
        document.getElementById('authSwitch').onclick = () => { if (!busy) {
            mode = mode === 'login' ? 'signup' : 'login';
            render(emailEl.value.trim());
        } };
        const toggle = document.getElementById('authPwToggle');
        toggle.onclick = () => {
            const show = pwEl.type === 'password';
            pwEl.type = show ? 'text' : 'password';
            toggle.textContent = show ? '숨기기' : '보기';
            toggle.setAttribute('aria-label', show ? '비밀번호 숨기기' : '비밀번호 보기');
            pwEl.focus();
        };
        document.getElementById('authForm').onsubmit = async (ev) => {
            ev.preventDefault();
            if (busy)
                return;
            const email = emailEl.value.trim();
            const password = pwEl.value;
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMsg('이메일 형식이 올바르지 않아요. 예: you@example.com');
                emailEl.focus();
                return;
            }
            if (!password) {
                showMsg('비밀번호를 입력해주세요.');
                pwEl.focus();
                return;
            }
            if (mode === 'signup' && password.length < 6) {
                showMsg('비밀번호는 6자 이상으로 입력해주세요.');
                pwEl.focus();
                return;
            }
            if (!sbClient) {
                showMsg('연결 중이에요. 잠시 뒤 다시 시도해주세요.', 'info');
                return;
            }
            busy = true;
            const submit = document.getElementById('authSubmit');
            submit.disabled = true;
            submit.textContent = mode === 'login' ? '로그인 중…' : '가입 중…';
            showMsg('');
            try {
                if (mode === 'login') {
                    const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
                    if (error) {
                        showMsg(authErrorKo(error, 'login'));
                        return;
                    }
                    sbUser = data.user;
                    afterLogin('로그인했어요 👋');
                }
                else {
                    const { data, error } = await sbClient.auth.signUp({
                        email, password,
                        options: { emailRedirectTo: window.location.origin + window.location.pathname },
                    });
                    if (error) {
                        showMsg(authErrorKo(error, 'signup'));
                        return;
                    }
                    // 인증 켜진 상태에서 이미 가입된 이메일이면 identities가 비어 돌아옴
                    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
                        showMsg('이미 가입된 이메일이에요. 위 "로그인" 탭에서 로그인해주세요.');
                        return;
                    }
                    if (data.session) {
                        sbUser = data.user;
                        afterLogin('가입을 환영해요 🎉 바로 로그인됐어요');
                    }
                    else {
                        showVerifySent(email);
                    }
                }
            }
            catch (e) {
                showMsg(authErrorKo(e, mode));
            }
            finally {
                busy = false;
                const s = document.getElementById('authSubmit');
                if (s) {
                    s.disabled = false;
                    s.textContent = mode === 'login' ? '로그인' : '회원가입';
                }
            }
        };
    };
    modal.classList.add('open');
    modal.onclick = (e) => { if (e.target === modal)
        closeAuthModal(); };
    render();
    document.getElementById('authEmail')?.focus();
}
function renderAuthTop() {
    const top = document.getElementById('authTop');
    if (!top)
        return;
    if (sbUser) {
        const email = sbUser.email || '회원';
        top.innerHTML = `<span class="auth-email" title="${escapeHtml(email)}">👋 ${escapeHtml(email)}</span><button id="authLogout">로그아웃</button>`;
        document.getElementById('authLogout').onclick = async () => {
            try {
                await sbClient?.auth.signOut();
            }
            catch (e) { }
            sbUser = null;
            renderAuthTop();
            if (currentReviewRestaurant && document.getElementById('reviewSection')) {
                renderReviewSection(currentReviewRestaurant);
            }
            toast('로그아웃했어요');
        };
        return;
    }
    top.innerHTML = `<button id="authOpen">로그인</button>`;
    document.getElementById('authOpen').onclick = () => openAuthModal('login');
}
async function renderReviewSection(r) {
    currentReviewRestaurant = r;
    const box = document.getElementById('reviewSection');
    if (!box)
        return;
    box.innerHTML = '<h4 style="margin:0 0 8px">우리 리뷰</h4><div style="color:var(--muted);font-size:13px">불러오는 중…</div>';
    if (!sbClient || reviewsReady === false) {
        box.innerHTML = '<h4 style="margin:0 0 8px">우리 리뷰</h4><div style="color:var(--muted);font-size:13px">리뷰 기능을 준비 중이에요. 조금만 기다려주세요.</div>';
        return;
    }
    let rows = [];
    try {
        const { data, error } = await sbClient.from('reviews')
            .select('id,user_id,rating,comment,created_at')
            .eq('restaurant_id', r.name)
            .order('created_at', { ascending: false });
        if (error)
            throw error;
        rows = data || [];
    }
    catch (e) {
        reviewsReady = false;
        refreshOurReviewLines();
        box.innerHTML = '<h4 style="margin:0 0 8px">우리 리뷰</h4><div style="color:var(--muted);font-size:13px">리뷰 기능을 준비 중이에요. 조금만 기다려주세요.</div>';
        return;
    }
    const mine = sbUser ? rows.find(x => x.user_id === sbUser.id) : null;
    const listHtml = rows.length ? rows.map(x => `
    <div style="border-top:1px solid var(--line);padding:9px 0;font-size:14px">
      ${starsHtml(Number(x.rating))} <b>${Number(x.rating).toFixed(1)}</b>
      <span style="color:var(--muted);font-size:12px">${new Date(x.created_at).toLocaleDateString('ko-KR')}${sbUser && x.user_id === sbUser.id ? ' · 내 리뷰' : ''}</span>
      ${sbUser && x.user_id === sbUser.id ? `<button class="icon-btn" data-review-del="${x.id}" aria-label="내 리뷰 삭제" style="float:right">🗑</button>` : ''}
      <div style="margin-top:3px">${escapeHtml(x.comment || '')}</div>
    </div>`).join('')
        : '<div style="color:var(--muted);font-size:13px">아직 리뷰가 없어요. 첫 리뷰를 남겨보세요.</div>';
    const formHtml = sbUser ? `
    <div style="margin-top:12px">
      <div class="row" role="radiogroup" aria-label="별점 (0.5점 단위)" id="reviewStars" style="align-items:center;gap:10px">
        <span id="reviewStarPicker" style="display:inline-flex"></span>
        <b id="reviewStarValue" style="font-size:16px"></b>
        <span style="color:var(--muted);font-size:12px">별의 왼쪽을 누르면 0.5점 단위로 골라요</span>
      </div>
      <div class="row" style="margin-top:6px">
        <input id="reviewComment" type="text" maxlength="200" placeholder="한줄평 (예: 국물이 진하고 교자가 맛있어요)" aria-label="한줄평" value="${escapeHtml(mine?.comment || '')}" style="flex:1;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0d1626;color:var(--text)">
        <button class="add" id="reviewSubmit" style="flex:0 0 auto;padding:9px 16px">${mine ? '리뷰 수정' : '리뷰 등록'}</button>
      </div>
      <div id="reviewMsg" style="font-size:12px;color:var(--muted);margin-top:6px"></div>
    </div>`
        : '<div style="margin-top:12px"><button class="add" id="reviewLoginBtn" style="padding:10px 16px">로그인하고 리뷰 쓰기</button><div style="color:var(--muted);font-size:12px;margin-top:6px">우상단 로그인 버튼으로도 로그인할 수 있어요.</div></div>';
    box.innerHTML = `<h4 style="margin:0 0 4px">우리 리뷰 ${rows.length ? rows.length + '개' : ''}</h4>${listHtml}${formHtml}`;
    const reviewLoginBtn = document.getElementById('reviewLoginBtn');
    if (reviewLoginBtn)
        reviewLoginBtn.onclick = () => openAuthModal('login');
    box.querySelectorAll('[data-review-del]').forEach(btn => {
        btn.onclick = async () => {
            const { error } = await sbClient.from('reviews').delete().eq('id', btn.dataset.reviewDel);
            if (error) {
                toast('삭제 실패: ' + error.message);
                return;
            }
            toast('리뷰를 삭제했어요');
            await loadReviewStats();
            renderReviewSection(r);
        };
    });
    if (sbUser) {
        let picked = Number(mine?.rating) || 5;
        const picker = document.getElementById('reviewStarPicker');
        const valueEl = document.getElementById('reviewStarValue');
        const drawPicker = () => {
            picker.innerHTML = [1, 2, 3, 4, 5].map(n => `
        <span style="position:relative;display:inline-block;width:34px;height:40px;font-size:32px;line-height:40px;text-align:center">
          <span style="color:${n <= Math.floor(picked) ? '#38bdf8' : 'var(--muted)'}">★</span>
          ${picked === n - 0.5 ? '<span style="position:absolute;left:0;top:0;width:50%;overflow:hidden;color:#38bdf8">★</span>' : ''}
          <button type="button" data-star="${n - 0.5}" aria-label="${(n - 0.5).toFixed(1)}점" style="position:absolute;left:0;top:0;width:50%;height:100%;background:transparent;border:0;padding:0;cursor:pointer"></button>
          <button type="button" data-star="${n}" aria-label="${n.toFixed(1)}점" style="position:absolute;right:0;top:0;width:50%;height:100%;background:transparent;border:0;padding:0;cursor:pointer"></button>
        </span>`).join('');
            valueEl.textContent = picked.toFixed(1) + '점';
            picker.querySelectorAll('[data-star]').forEach(btn => {
                btn.onclick = () => { picked = Number(btn.dataset.star); drawPicker(); };
            });
        };
        drawPicker();
        document.getElementById('reviewSubmit').onclick = async () => {
            const comment = document.getElementById('reviewComment').value.trim();
            const msgEl = document.getElementById('reviewMsg');
            const { error } = await sbClient.from('reviews').upsert({ restaurant_id: r.name, user_id: sbUser.id, rating: picked, comment }, { onConflict: 'restaurant_id,user_id' });
            if (error) {
                if (msgEl)
                    msgEl.textContent = /rating|check|integer|numeric/i.test(String(error.message || ''))
                        ? '0.5점 단위 저장을 준비 중이에요. 정수 별점으로 다시 시도해주세요.'
                        : '등록 실패: ' + error.message;
                return;
            }
            toast('리뷰를 등록했어요');
            await loadReviewStats();
            renderReviewSection(r);
        };
    }
}
async function initSupabase() {
    renderAuthTop();
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape')
        closeAuthModal(); });
    try {
        // @ts-ignore CDN ESM 동적 로드 (번들러 없음)
        const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
        sbClient = mod.createClient(SUPABASE_URL, SUPABASE_KEY);
        const { data } = await sbClient.auth.getSession();
        sbUser = data?.session?.user || null;
        sbClient.auth.onAuthStateChange((_event, session) => {
            const prevId = sbUser?.id;
            sbUser = session?.user || null;
            renderAuthTop();
            if (sbUser && sbUser.id !== prevId)
                syncBudgetFromServer();
            if (!sbUser) {
                budgetSyncNote = '';
                renderBudget();
            }
        });
        renderAuthTop();
        if (sbUser)
            syncBudgetFromServer();
        await loadReviewStats();
    }
    catch (e) {
        reviewsReady = false;
        refreshOurReviewLines();
    }
}
