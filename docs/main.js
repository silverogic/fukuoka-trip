import { PLACES, PLACE_IMAGES, DAY_COLORS, RATINGS_WORKER, CATS, DAYS, WMO, WMO_ICON, MAX_DAYS, STATIONS, ROUTES, CHECK_ITEMS, PHRASES, RESTAURANTS, FOOD_GENRES, GENRE_IMAGES, SOUVENIRS, SOUVENIR_IMAGES, SOUVENIR_SPOTS, SUBWAY_TIMETABLE, SUBWAY_LINES_GEO, RAIL_LINES_GEO, PLAN_PRESETS, HOTELS, HOTEL_AREAS, HOTEL_TYPES, } from './data.js';
import { escapeHtml, BOOKMARK_COLOR, bookmarkIcon, bookmarkPinIcon, subwayLinesIn, lineBadges, stationLineText, lineDots, fmtTime, metaLine, scrollSelectedChip, haversineKm, cacheGet, cacheSet, toast, priceMin, isOpenNow, starsHtml, decodeTimes, jstNow, subwayDayType, fmtMins, shareLink, copyShare, maskAuthor, rememberLogin, setRememberLogin, authStorage, clearStoredAuthSession, } from './utils.js';
import { state, SUPABASE_URL, SUPABASE_KEY } from './state.js';
function resolvePlanEntry(id) {
    if (id.startsWith('food:')) {
        const name = id.slice(5);
        const r = RESTAURANTS.find(x => x.name === name);
        if (!r)
            return null;
        const minP = priceMin(r.price);
        return { id, kind: 'food', name: r.name, area: r.area, mins: 60, cost: minP < 99999 ? minP : 1500, lat: r.coords?.[0], lng: r.coords?.[1] };
    }
    const p = PLACES.find(x => x.id === id);
    if (!p)
        return null;
    return { id: p.id, kind: 'place', name: p.name, area: p.area, mins: p.mins, cost: p.cost, lat: p.lat, lng: p.lng };
}
function isValidPlanId(id) { return resolvePlanEntry(id) !== null; }
function loadPlan() {
    try {
        const params = new URLSearchParams(location.search);
        const fromUrl = params.get('plan');
        if (fromUrl) {
            const ids = fromUrl.split('.').map(s => s ? s.split(',').map(x => { try {
                return decodeURIComponent(x);
            }
            catch {
                return x;
            } }) : []);
            state.plan = ids.slice(0, MAX_DAYS).map(day => day.filter((id) => isValidPlanId(id)));
            if (!state.plan.length)
                state.plan = Array.from({ length: DAYS }, () => []);
            const sharedSouvenir = params.get('daySouvenir');
            if (sharedSouvenir) {
                state.daySouvenir = sharedSouvenir.split('|').slice(0, MAX_DAYS);
                const validSouvenir = state.daySouvenir.filter(n => n && SOUVENIRS.some(s => s.name === n));
                if (validSouvenir.length)
                    state.favSouvenirs = [...new Set([...state.favSouvenirs, ...validSouvenir])];
            }
            return;
        }
        const saved = JSON.parse(localStorage.getItem('fukuoka-plan') || 'null');
        if (Array.isArray(saved) && saved.length)
            state.plan = saved.slice(0, MAX_DAYS).map((day) => (Array.isArray(day) ? day : []).filter((id) => isValidPlanId(id)));
    }
    catch (e) { }
}
function savePlan() {
    try {
        localStorage.setItem('fukuoka-plan', JSON.stringify(state.plan));
    }
    catch (e) { }
    scheduleUserSync();
}
function saveDaySouvenir() {
    cacheSet('daySouvenir', state.daySouvenir, 90 * 24 * 60 * 60 * 1000);
    scheduleUserSync();
}
// 삭제 되돌리기: 삭제 직전 스냅샷을 5초간 보관하고, 누르면 복원 후 다시 저장·동기화한다.
// (삭제가 이미 계정에 전파됐어도 복원 저장이 그 위를 덮어 되돌려진다)
function showUndoToast(msg, restore) {
    toast(msg, {
        actionLabel: '되돌리기',
        duration: 5000,
        onAction: () => { restore(); toast('되돌렸어요.'); },
    });
}
// 일정 구간 이동 대략치: 직선거리 × 1.3 우회 ÷ 대중교통 평균 28km/h (교통 탭과 같은 계산)
function planLeg(a, b) {
    if (typeof a.lat !== 'number' || typeof a.lng !== 'number' || typeof b.lat !== 'number' || typeof b.lng !== 'number')
        return null;
    const km = haversineKm({ name: '', lat: a.lat, lng: a.lng, query: '' }, { name: '', lat: b.lat, lng: b.lng, query: '' });
    return { km, mins: Math.max(3, Math.round((km * 1.3 / 28) * 60)) };
}
function planLegText(leg) {
    const dist = leg.km < 1 ? `약 ${Math.round(leg.km * 1000)}m` : `약 ${leg.km.toFixed(1)}km`;
    return `↓ ${dist} · 대중교통 약 ${fmtTime(leg.mins)} (대략치)`;
}
// 관광·맛집·호텔 공통 정렬 칩 (기본순/평점/리뷰 + 선택적 추가 항목)
function renderSortChips(el, current, attr, onChange, extra = []) {
    if (!el)
        return;
    const sorts = [['default', '기본순'], ['rating', '우리 평점 높은순'], ['reviews', '리뷰 많은순'], ...extra];
    el.innerHTML = sorts.map(([v, label]) => `<button class="chip ${v === current ? 'on' : ''}" data-${attr}="${v}">${label}</button>`).join('');
    el.querySelectorAll(`[data-${attr}]`).forEach(b => b.onclick = () => onChange(b.getAttribute(`data-${attr}`)));
}
function renderFilters() {
    const filtersEl = document.getElementById('filters');
    filtersEl.innerHTML = CATS.map(c => `<button class="chip ${c === state.activeCat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('');
    filtersEl.querySelectorAll('.chip').forEach(b => b.onclick = () => { state.activeCat = b.dataset.cat; renderFilters(); renderCatalog(); renderMarkers(); });
}
function visiblePlaces() {
    const q = state.searchText.trim().toLowerCase();
    return PLACES.filter(p => (state.activeCat === '전체' || p.cat === state.activeCat)
        && (!q || (p.name + p.cat + p.area + p.desc).toLowerCase().includes(q)));
}
function renderCatalog() {
    renderSortChips(document.getElementById('placeSort'), state.activePlaceSort, 'place-sort', v => {
        state.activePlaceSort = v;
        renderCatalog();
    }, state.myPos ? [['near_me', '내 위치 가까운순']] : []);
    const planDayOf = new Map();
    state.plan.forEach((ids, d) => ids.forEach(id => planDayOf.set(id, d)));
    const list = visiblePlaces().sort((a, b) => {
        if (state.activePlaceSort === 'default')
            return 0;
        if (state.activePlaceSort === 'near_me' && state.myPos)
            return myDistKm(a.lat, a.lng) - myDistKm(b.lat, b.lng);
        const sa = state.reviewStats.place.get(a.id), sb = state.reviewStats.place.get(b.id);
        if (state.activePlaceSort === 'rating')
            return ((sb?.avg ?? 0) - (sa?.avg ?? 0)) || ((sb?.count ?? 0) - (sa?.count ?? 0));
        return ((sb?.count ?? 0) - (sa?.count ?? 0)) || ((sb?.avg ?? 0) - (sa?.avg ?? 0));
    });
    const catalogCountEl = document.getElementById('catalogCount');
    if (catalogCountEl)
        catalogCountEl.textContent = `${list.length}곳`;
    if (!list.length) {
        document.getElementById('catalog').innerHTML = `<div class="info-card" style="color:var(--muted)">조건에 맞는 관광지가 없어요. 검색어나 분류를 바꿔보세요.<br><button class="chip" id="catalogReset" type="button" style="margin-top:10px">필터 초기화</button></div>`;
        document.getElementById('catalogReset').onclick = () => {
            state.searchText = '';
            const input = document.getElementById('search');
            if (input)
                input.value = '';
            state.activeCat = '전체';
            renderFilters();
            renderCatalog();
            renderMarkers();
        };
        return;
    }
    document.getElementById('catalog').innerHTML = list
        .map(p => {
        const inDay = planDayOf.get(p.id);
        const isFav = state.favPlaces.includes(p.id);
        return `
    <article class="card" data-place-card="${p.id}">
      <div class="place-img" style="position:relative;height:140px;border-radius:14px 14px 0 0;overflow:hidden;background:linear-gradient(135deg,#0068b7,#38bdf8);display:flex;align-items:center;justify-content:center;font-size:36px" aria-hidden="true">📍${PLACE_IMAGES[p.id] ? `<img src="${PLACE_IMAGES[p.id]}" alt="${escapeHtml(p.name)} 실제 사진" loading="lazy" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:140px;object-fit:cover;display:block">` : ''}</div>
      <div class="row"><h3 style="flex:1">${p.name}</h3><button class="icon-btn" data-fav-place="${p.id}" aria-label="북마크하기" aria-pressed="${isFav}" style="font-size:20px;color:${isFav ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(isFav)}</button></div>
      ${metaLine([p.cat, p.area, '약 ' + fmtTime(p.mins), p.cost ? '¥' + p.cost.toLocaleString() + '~' : '무료', myDistText(p.lat, p.lng), lodgingDist(p.lat, p.lng)])}
      <div data-place-review="${p.id}" style="font-size:13px;color:var(--muted)">${ourReviewHtml(p.id, 'place')}</div>
      <p class="desc">${p.desc}</p>
      <button class="chip" data-place-review-btn="${p.id}" style="align-self:flex-start">우리 리뷰 보기·쓰기</button>
      <div class="row">
        <select id="day-${p.id}" aria-label="날짜 선택">
          ${state.plan.map((_, i) => `<option value="${i}" ${inDay === i ? 'selected' : ''}>${i + 1}일차</option>`).join('')}
        </select>
        <button class="add ${inDay !== undefined ? 'added' : ''}" data-add="${p.id}">${inDay !== undefined ? `${inDay + 1}일차 담김 ✓` : '일정에 추가'}</button>
      </div>
      <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.query)}">지도에서 보기 ↗</a>
    </article>`;
    }).join('');
    document.querySelectorAll('[data-place-review-btn]').forEach(b => b.onclick = () => {
        const p = PLACES.find(x => x.id === b.dataset.placeReviewBtn);
        if (p)
            openPlaceModal(p);
    });
    document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
        const id = b.dataset.add;
        const day = Number(document.getElementById('day-' + id).value);
        const curDay = state.plan.findIndex(ids => ids.includes(id));
        if (curDay === -1) {
            state.plan[day].push(id);
            toast(`${day + 1}일차에 추가했어요.`);
        }
        else if (curDay === day) {
            state.plan[curDay] = state.plan[curDay].filter(x => x !== id);
            toast(`${curDay + 1}일차에서 뺐어요.`);
        }
        else {
            state.plan[curDay] = state.plan[curDay].filter(x => x !== id);
            state.plan[day].push(id);
            toast(`${day + 1}일차로 옮겼어요.`);
        }
        savePlan();
        renderCatalog();
        renderPlanner();
    });
}
function renderPlanPresets() {
    const el = document.getElementById('planPresets');
    if (!el)
        return;
    el.innerHTML = PLAN_PRESETS.map(pr => `<button class="chip" type="button" data-preset="${pr.id}" title="${escapeHtml(pr.desc)}">✨ ${escapeHtml(pr.label)}</button>`).join('');
    el.querySelectorAll('[data-preset]').forEach(btn => btn.onclick = () => {
        const preset = PLAN_PRESETS.find(p => p.id === btn.dataset.preset);
        if (!preset)
            return;
        const hasAny = state.plan.some(day => day.length > 0);
        if (hasAny && !confirm(`현재 일정을 "${preset.label}" 추천 코스로 바꿀까요?`))
            return;
        state.plan = preset.plan.map(day => day.filter(id => isValidPlanId(id)));
        state.daySouvenir = [];
        saveDaySouvenir();
        savePlan();
        renderCatalog();
        renderFood();
        renderPlanner();
        toast(`"${preset.label}" 추천 코스를 불러왔어요.`);
    });
}
function renderPlanner() {
    renderPlanPresets();
    document.getElementById('planner').innerHTML = state.plan.map((ids, d) => {
        const dayEntries = ids.map(resolvePlanEntry).filter((x) => !!x);
        const dayMins = dayEntries.reduce((s, p) => s + p.mins, 0);
        const dayLegs = dayEntries.slice(1).map((entry, i) => planLeg(dayEntries[i], entry));
        const dayTravelMins = dayLegs.reduce((s, leg) => s + (leg?.mins ?? 0), 0);
        const dayCost = dayEntries.reduce((s, p) => s + p.cost, 0);
        const daySub = dayEntries.length
            ? `<small style="color:var(--muted);font-weight:500">${dayEntries.length}곳 · 약 ${fmtTime(dayMins + dayTravelMins)}${dayTravelMins ? ` (이동 약 ${fmtTime(dayTravelMins)} 포함)` : ''}${dayCost ? ' · ¥' + dayCost.toLocaleString() + '~' : ''}</small>`
            : '';
        return `
    <div class="day"><h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span class="day-dot" style="background:${DAY_COLORS[d % DAY_COLORS.length]}"></span><span style="flex:1">${d + 1}일차 ${daySub}</span>${state.plan.length > 1 ? `<button class="icon-btn" data-remove-day="${d}" aria-label="${d + 1}일차 제거" title="이 날 제거">🗑</button>` : ''}</h4>
      <div class="plan-item"><span style="color:var(--muted)">🎁 기념품</span>
        <select data-day-souvenir="${d}" style="flex:1;background:#0d1626;color:var(--text);border:1px solid var(--line);border-radius:6px;padding:6px">
          <option value="">북마크한 기념품 선택</option>
          ${state.favSouvenirs.map(n => `<option value="${escapeHtml(n)}" ${state.daySouvenir[d] === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
        </select></div>
      ${dayEntries.length ? dayEntries.map((entry, i) => `
        ${i > 0 && dayLegs[i - 1] ? `<div class="plan-leg">${planLegText(dayLegs[i - 1])}</div>` : ''}
        <div class="plan-item"><span>${entry.kind === 'food' ? '🍽️ ' : ''}${escapeHtml(entry.name)} <small style="color:var(--muted)">${escapeHtml(entry.area)} · ${fmtTime(entry.mins)}</small></span>
          ${state.plan.length > 1 ? `<select data-move-day="${d}:${i}" aria-label="일차 이동" style="padding:4px 6px;font-size:12px">${state.plan.map((_, td) => `<option value="${td}" ${td === d ? 'selected' : ''}>${td + 1}일차</option>`).join('')}</select>` : ''}
          <button class="icon-btn" data-move="${d}:${i}:-1" aria-label="위로">↑</button>
          <button class="icon-btn" data-move="${d}:${i}:1" aria-label="아래로">↓</button>
          <button class="icon-btn" data-remove="${d}:${i}" aria-label="삭제">✕</button></div>`).join('') : '<div class="empty">아직 비어 있어요. 관광·맛집 탭에서 골라 추가하거나 위 추천 코스를 불러와보세요.</div>'}
    </div>`;
    }).join('') + (state.plan.length < MAX_DAYS ? `<button class="chip" id="addDayBtn" type="button" style="width:100%;margin-top:12px;padding:12px">+ 하루 추가 (${state.plan.length - 1}박 ${state.plan.length}일 → ${state.plan.length}박 ${state.plan.length + 1}일)</button>` : `<div class="empty" style="margin-top:12px">최대 ${MAX_DAYS}일까지 만들 수 있어요.</div>`);
    const addDayBtn = document.getElementById('addDayBtn');
    if (addDayBtn)
        addDayBtn.onclick = () => { state.plan.push([]); savePlan(); renderCatalog(); renderFood(); renderPlanner(); toast(`${state.plan.length}일차를 추가했어요.`); };
    document.querySelectorAll('[data-remove-day]').forEach(b => b.onclick = () => {
        const d = Number(b.dataset.removeDay);
        if (state.plan.length <= 1)
            return;
        if (state.plan[d].length && !confirm(`${d + 1}일차 일정 ${state.plan[d].length}곳을 함께 지울까요?`))
            return;
        state.plan.splice(d, 1);
        state.daySouvenir.splice(d, 1);
        saveDaySouvenir();
        savePlan();
        renderCatalog();
        renderFood();
        renderPlanner();
        toast(`${d + 1}일차를 제거했어요.`);
    });
    document.querySelectorAll('[data-day-souvenir]').forEach(sel => sel.onchange = () => {
        state.daySouvenir[Number(sel.dataset.daySouvenir)] = sel.value;
        saveDaySouvenir();
        toast('일정에 기념품을 연결했어요.');
    });
    document.querySelectorAll('[data-move-day]').forEach(sel => sel.onchange = () => {
        const [fromDay, idx] = sel.dataset.moveDay.split(':').map(Number);
        const toDay = Number(sel.value);
        if (fromDay === toDay || toDay < 0 || toDay >= state.plan.length)
            return;
        const [moved] = state.plan[fromDay].splice(idx, 1);
        if (moved)
            state.plan[toDay].push(moved);
        savePlan();
        renderCatalog();
        renderFood();
        renderPlanner();
        toast(`${toDay + 1}일차로 옮겼어요.`);
    });
    document.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => {
        const [d, i] = b.dataset.remove.split(':').map(Number);
        const removed = resolvePlanEntry(state.plan[d][i] || '');
        const snapshot = state.plan.map(day => [...day]);
        state.plan[d].splice(i, 1);
        savePlan();
        renderCatalog();
        renderFood();
        renderPlanner();
        showUndoToast(`"${removed?.name || '일정'}"을(를) 일정에서 뺐어요.`, () => {
            state.plan = snapshot;
            savePlan();
            renderCatalog();
            renderFood();
            renderPlanner();
        });
    });
    document.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
        const [d, i, dir] = b.dataset.move.split(':').map(Number);
        const j = i + dir;
        if (j < 0 || j >= state.plan[d].length)
            return;
        [state.plan[d][i], state.plan[d][j]] = [state.plan[d][j], state.plan[d][i]];
        savePlan();
        renderPlanner();
    });
    const all = state.plan.flat().map(resolvePlanEntry).filter((x) => !!x);
    const totalMins = all.reduce((s, p) => s + p.mins, 0);
    // 이동 시간은 같은 일차 안 구간만 합산 (일차 사이 이동은 제외)
    let totalTravelMins = 0, skippedLegs = 0;
    state.plan.forEach(ids => {
        const entries = ids.map(resolvePlanEntry).filter((x) => !!x);
        entries.slice(1).forEach((entry, i) => {
            const leg = planLeg(entries[i], entry);
            if (leg)
                totalTravelMins += leg.mins;
            else
                skippedLegs++;
        });
    });
    const totalCost = all.reduce((s, p) => s + p.cost, 0);
    const areas = [...new Set(all.map(p => p.area))];
    document.getElementById('summary').innerHTML = all.length
        ? `총 <b>${all.length}곳</b> · 예상 소요 <b>${fmtTime(totalMins + totalTravelMins)}</b> ${totalTravelMins ? `(이동 약 ${fmtTime(totalTravelMins)} 포함, 대략치${skippedLegs ? ' · 좌표 없는 구간 제외' : ''})` : '(이동 시간 제외)'}<br>
       예상 비용 <b>¥${totalCost.toLocaleString()}~</b> (1인, 교통·숙박 제외)<br>
       동선 권역: ${areas.join(' · ')}${areas.length > 2 ? '<br><span style="color:var(--warn)">권역이 넓어요. 같은 권역끼리 하루에 묶으면 이동이 줄어요.</span>' : ''}`
        : '관광지·맛집을 추가하면 총 소요 시간과 예상 비용을 계산해줘요.';
    const planBar = document.getElementById('planBar');
    if (planBar) {
        planBar.hidden = all.length === 0;
        planBar.innerHTML = all.length
            ? `<span style="flex:1">내 일정 <b>총 ${all.length}곳</b> · 예상 ¥${totalCost.toLocaleString()}~</span><span>보기 ›</span>`
            : '';
        planBar.onclick = () => window.showTab?.('plan');
    }
    if (document.getElementById('routeLineToggle')?.checked)
        drawRouteLines();
}
document.getElementById('shareBtn').onclick = async () => {
    const u = new URL(`${location.origin}${location.pathname}`);
    u.searchParams.set('plan', state.plan.map(ids => ids.map(id => encodeURIComponent(id)).join(',')).join('.'));
    if (state.daySouvenir.some(Boolean))
        u.searchParams.set('daySouvenir', Array.from({ length: state.plan.length }, (_, i) => state.daySouvenir[i] || '').join('|'));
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
        state.plan = Array.from({ length: DAYS }, () => []);
        state.daySouvenir = [];
        saveDaySouvenir();
        savePlan();
        renderCatalog();
        renderFood();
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
        const dowKo = ['일', '월', '화', '수', '목', '금', '토'];
        const rows = await Promise.all(cities.map(async ([name, lat, lon]) => {
            const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=5`);
            const d = await r.json();
            const curCode = Number(d.current.weather_code);
            const curIcon = WMO_ICON[curCode] || '🌤️';
            const curText = WMO[curCode] || '';
            const dates = d.daily.time || [];
            const dayCards = dates.slice(0, 5).map((dt, i) => {
                const dc = Number(d.daily.weather_code?.[i] ?? curCode);
                const ico = WMO_ICON[dc] || '🌤️';
                const label = i === 0 ? '오늘' : dowKo[new Date(dt + 'T12:00:00Z').getUTCDay()];
                const tmin = Math.round(d.daily.temperature_2m_min[i]);
                const tmax = Math.round(d.daily.temperature_2m_max[i]);
                const pop = d.daily.precipitation_probability_max?.[i] ?? 0;
                return `<div class="wx-day"><div style="color:var(--muted)">${label}</div><span class="wx-d-ico" aria-label="${WMO[dc] || ''}">${ico}</span><div><b>${tmax}°</b>/${tmin}°</div><div style="color:#7dd3fc">${pop}%</div></div>`;
            }).join('');
            return `<div class="wx-cur"><span class="wx-ico" aria-hidden="true">${curIcon}</span><div><b>${name} ${d.current.temperature_2m}°C</b> <span style="color:var(--muted)">(체감 ${d.current.apparent_temperature}°C · ${curText})</span></div></div><div class="wx-days">${dayCards}</div>`;
        }));
        const weatherHtml = rows.join('<hr style="border-color:var(--line);margin:12px 0">') + '<div style="color:var(--muted);font-size:12px;margin-top:8px">Open-Meteo 5일 예보 · ' + new Date().toLocaleTimeString('ko-KR') + ' 기준</div>';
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
        state.jpyRate = d.rates.KRW;
        cacheSet('jpyRate', state.jpyRate, 60 * 60 * 1000);
        const fxHtml = `100엔 = <b>${krw100.toLocaleString(undefined, { maximumFractionDigits: 1 })}원</b><br>1,000엔 = ${Math.round(d.rates.KRW * 1000).toLocaleString()}원 · 10,000엔 = ${Math.round(d.rates.KRW * 10000).toLocaleString()}원<br><small style="color:var(--muted)">기준 ${d.time_last_update_utc}</small>`;
        document.getElementById('fx').innerHTML = fxHtml;
        cacheSet('fx', fxHtml, 60 * 60 * 1000);
    }
    catch (e) {
        document.getElementById('fx').textContent = '환율을 불러오지 못했어요.';
    }
}
function loadOfmStyle() {
    if (!state.ofmStylePromise) {
        state.ofmStylePromise = fetch('https://tiles.openfreemap.org/styles/liberty')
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
    return state.ofmStylePromise;
}
// ---- 내 위치 (현재 위치 표시·따라가기) ----
// 위치는 지도 표시에만 쓰고 서버로 보내거나 저장하지 않는다.
function myLocIcon() {
    return L.divIcon({
        className: 'my-loc-icon',
        html: '<span class="my-loc-pulse"></span><span class="my-loc-dot"></span>',
        iconSize: [18, 18], iconAnchor: [9, 9],
    });
}
function drawMyLocation(m) {
    if (!state.myPos)
        return;
    const latlng = [state.myPos.lat, state.myPos.lng];
    if (!m._myLocCircle) {
        m._myLocCircle = L.circle(latlng, {
            radius: state.myPos.accuracy, color: '#2563eb', weight: 1,
            fillColor: '#3b82f6', fillOpacity: 0.15, interactive: false,
        }).addTo(m);
        m._myLocMarker = L.marker(latlng, { icon: myLocIcon(), interactive: false, zIndexOffset: 1000 }).addTo(m);
    }
    else {
        m._myLocCircle.setLatLng(latlng);
        m._myLocCircle.setRadius(state.myPos.accuracy);
        m._myLocMarker.setLatLng(latlng);
    }
}
function clearMyLocation(m) {
    try {
        m._myLocCircle?.remove();
    }
    catch (e) { }
    try {
        m._myLocMarker?.remove();
    }
    catch (e) { }
    m._myLocCircle = null;
    m._myLocMarker = null;
}
function syncMyLocButtons() {
    for (const m of state.myLocMaps) {
        const btn = m._myLocBtn;
        if (!btn)
            continue;
        const active = state.myWatchId !== null && state.myFollowMap === m;
        btn.classList.toggle('on', active && state.myFollowing);
        btn.classList.toggle('paused', active && !state.myFollowing);
        btn.setAttribute('aria-pressed', String(active));
        btn.title = active
            ? (state.myFollowing ? '내 위치 따라가기 끄기' : '내 위치로 이동 (다시 누르면 따라가기 끄기)')
            : '내 위치 표시';
        btn.setAttribute('aria-label', btn.title);
    }
}
function stopMyLocation() {
    if (state.myWatchId !== null && navigator.geolocation)
        navigator.geolocation.clearWatch(state.myWatchId);
    state.myWatchId = null;
    state.myPos = null;
    state.myFollowMap = null;
    state.myFollowing = false;
    state.myLocMaps.forEach(clearMyLocation);
    syncMyLocButtons();
}
function myDistKm(lat, lng) {
    return state.myPos ? haversineKm({ name: '', lat: state.myPos.lat, lng: state.myPos.lng, query: '' }, { name: '', lat, lng, query: '' }) : 999;
}
function myDistText(lat, lng) {
    if (!state.myPos)
        return '';
    const km = myDistKm(lat, lng);
    if (km > 50)
        return '';
    return `내 위치 ${km < 1 ? Math.round(km * 1000) + 'm' : km.toFixed(1) + 'km'}`;
}
function onMyPos(pos) {
    const first = !state.myPos;
    state.myPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy || 0 };
    state.myLocMaps.forEach(drawMyLocation);
    if (state.myFollowing && state.myFollowMap) {
        const zoom = first ? Math.max(state.myFollowMap.getZoom(), 15) : state.myFollowMap.getZoom();
        state.myFollowMap.setView([state.myPos.lat, state.myPos.lng], zoom);
    }
    if (first) {
        renderCatalog();
        renderFood();
        if (!state.subwayStationTouched)
            selectNearestSubwayStation(true);
    }
}
function onMyPosError(err) {
    if (err.code === err.PERMISSION_DENIED) {
        toast('위치 권한이 꺼져 있어요. 브라우저 설정에서 위치 권한을 허용해주세요.');
        stopMyLocation();
    }
    else if (!state.myPos) {
        toast('현재 위치를 확인하지 못했어요. 잠시 뒤 다시 눌러주세요.');
        stopMyLocation();
    }
    // 이미 위치를 받은 뒤의 일시적 실패는 표시를 유지하고 다음 갱신을 기다린다
}
function toggleMyLocation(m) {
    if (state.myWatchId !== null && state.myFollowMap === m && state.myFollowing) {
        stopMyLocation();
        return;
    }
    if (!navigator.geolocation) {
        toast('이 브라우저에서는 현재 위치를 사용할 수 없어요.');
        return;
    }
    if (window.isSecureContext === false) {
        toast('현재 위치는 HTTPS 접속에서만 사용할 수 있어요.');
        return;
    }
    state.myFollowMap = m;
    state.myFollowing = true;
    if (state.myPos) {
        drawMyLocation(m);
        m.setView([state.myPos.lat, state.myPos.lng], Math.max(m.getZoom(), 15));
    }
    else {
        toast('현재 위치를 확인하고 있어요…');
    }
    if (state.myWatchId === null) {
        state.myWatchId = navigator.geolocation.watchPosition(onMyPos, onMyPosError, {
            enableHighAccuracy: true, maximumAge: 5000, timeout: 15000,
        });
    }
    syncMyLocButtons();
}
function addMyLocationControl(m) {
    state.myLocMaps.push(m);
    const control = L.control({ position: 'bottomright' });
    control.onAdd = () => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'my-loc-btn';
        btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
        btn.title = '내 위치 표시';
        btn.setAttribute('aria-label', '내 위치 표시');
        btn.setAttribute('aria-pressed', 'false');
        L.DomEvent.disableClickPropagation(btn);
        L.DomEvent.disableScrollPropagation(btn);
        btn.addEventListener('click', () => toggleMyLocation(m));
        m._myLocBtn = btn;
        return btn;
    };
    control.addTo(m);
    // 따라가기 중 사용자가 지도를 드래그하면 따라가기만 멈추고 위치 표시는 유지
    m.on('dragstart', () => {
        if (state.myFollowMap === m && state.myFollowing) {
            state.myFollowing = false;
            syncMyLocButtons();
        }
    });
    if (state.myPos)
        drawMyLocation(m);
    syncMyLocButtons();
}
function createMap(id, center, zoom) {
    if (typeof L === 'undefined' || !document.getElementById(id))
        return null;
    const m = L.map(id).setView(center, zoom);
    addMyLocationControl(m);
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
            const gl = L.maplibreGL({ style, pane: 'tilePane', attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>' });
            gl.addTo(m);
            const glMap = gl.getMaplibreMap && gl.getMaplibreMap();
            const syncGl = () => { try {
                glMap?.resize?.();
                gl._update?.();
            }
            catch (e) { } };
            m.on('resize moveend zoomend', syncGl);
            setTimeout(() => { try {
                m.invalidateSize(false);
            }
            catch (e) { } syncGl(); }, 80);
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
    if (state.map)
        return;
    state.map = createMap('map', [33.62, 130.55], 9);
    if (!state.map)
        return;
    renderMarkers();
    addAirportMarker(state.map);
}
function renderMarkers() {
    if (!state.map)
        return;
    state.markers.forEach(m => m.remove());
    state.markerById = {};
    state.markers = visiblePlaces().filter(p => p.lat).map(p => {
        const isFavP = state.favPlaces.includes(p.id);
        const favIcon = isFavP ? bookmarkPinIcon() : undefined;
        const m = L.marker([p.lat, p.lng], favIcon ? { icon: favIcon } : {}).addTo(state.map)
            .bindPopup(`<b>${p.name}</b><br>${p.area} · 약 ${fmtTime(p.mins)}<br><button onclick="addFromMap('${p.id}')" style="margin-top:6px;padding:6px 10px;border:0;border-radius:6px;background:#6366f1;color:#fff;cursor:pointer">1일차에 추가</button>`);
        state.markerById[p.id] = m;
        return m;
    });
}
window.addFromMap = (id) => {
    if (!state.plan.flat().includes(id))
        state.plan[0].push(id);
    savePlan();
    renderCatalog();
    renderPlanner();
};
document.getElementById('search').addEventListener('input', (e) => {
    state.searchText = e.target.value;
    renderCatalog();
    renderMarkers();
});
function getTransportSpots() {
    const base = [
        ...(state.lodging ? [{ name: '내 숙소 (' + state.lodging.name + ')', lat: state.lodging.lat, lng: state.lodging.lng, query: state.lodging.name }] : []),
        ...STATIONS,
        ...PLACES.map(p => ({ name: p.name, lat: p.lat, lng: p.lng, query: p.query })),
    ];
    const seen = new Set(base.map(s => s.name.replace(/역$/, '')));
    for (const line of SUBWAY_LINES_GEO) {
        for (const st of line.stations) {
            if (seen.has(st.name))
                continue;
            seen.add(st.name);
            base.push({ name: `${st.name}역`, lat: st.lat, lng: st.lng, query: `${st.jp}駅` });
        }
    }
    return base;
}
function initTransport() {
    const spots = getTransportSpots();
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
        const curSpots = getTransportSpots();
        cacheSet('route', { from: fromSel.value, to: toSel.value, mode: modeSel.value }, 30 * 24 * 60 * 60 * 1000);
        const from = curSpots[Number(fromSel.value)];
        const to = curSpots[Number(toSel.value)];
        if (!from || !to)
            return;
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
    window.setRouteSpot = (name, which) => {
        const curSpots = getTransportSpots();
        const norm = name.replace(/역$/, '');
        const idx = curSpots.findIndex(s => s.name === name || s.name.replace(/역$/, '') === norm);
        if (idx < 0)
            return;
        if (which === 'from')
            fromSel.value = String(idx);
        else
            toSel.value = String(idx);
        modeSel.value = 'transit';
        search();
        drawTransportRoute();
        toast(`${curSpots[idx].name}을(를) ${which === 'from' ? '출발지' : '도착지'}로 설정했어요.`);
    };
    document.getElementById('routeBtn').addEventListener('click', () => { search(); drawTransportRoute(); });
    document.getElementById('swapBtn').addEventListener('click', () => {
        [fromSel.value, toSel.value] = [toSel.value, fromSel.value];
        search();
        drawTransportRoute();
    });
    [fromSel, toSel, modeSel].forEach(el => el.addEventListener('change', () => { search(); drawTransportRoute(); }));
    // 자주 쓰는 구간 바로가기 칩
    const quick = document.getElementById('quickRoutes');
    if (quick) {
        const pairs = [['후쿠오카공항', '하카타역'], ['하카타역', '텐진역'], ['텐진역', '다자이후역'], ['하카타역', '다자이후역'], ['하카타역', '유후인역'], ['하카타역', '벳푸역'], ['하카타역', '모지코역'], ['하카타역', '신시모노세키역']];
        quick.innerHTML = pairs.map(([a, b], i) => `<button class="chip" data-quick="${i}">${a.replace('역', '')} → ${b.replace('역', '')}</button>`).join('');
        quick.querySelectorAll('[data-quick]').forEach(btn => btn.onclick = () => {
            const [a, b] = pairs[Number(btn.dataset.quick)];
            const curSpots = getTransportSpots();
            const ai = curSpots.findIndex(x => x.name === a), bi = curSpots.findIndex(x => x.name === b);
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
                setTimeout(() => { initTransportMap(); state.transportMap?.invalidateSize(); drawTransportRoute(); updateTrainMarkers(); }, 50);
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
                state.transportMap?.invalidateSize();
                state.transportMap?.fitBounds([[33.550, 130.315], [33.635, 130.455]], { padding: [24, 24], maxZoom: 12 });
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
// ---- 지도 접기 (모바일) ----
function mapWrapVisible(id) {
    const wrap = document.getElementById(id);
    return !!wrap && getComputedStyle(wrap).display !== 'none';
}
function initMapToggles() {
    const configs = [
        ['placesMapToggle', 'placesMapWrap', () => { initMap(); state.map?.invalidateSize(); renderMarkers(); }],
        ['foodMapToggle', 'foodMapWrap', () => { initFoodMap(); state.foodMap?.invalidateSize(); renderFoodMarkers(); }],
        ['souvenirMapToggle', 'souvenirMapWrap', () => { initSouvenirMap(); state.souvenirMap?.invalidateSize(); }],
        ['hotelMapToggle', 'hotelMapWrap', () => { initHotelMap(); state.hotelMap?.invalidateSize(); renderHotelMarkers(); }],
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
    const validTabs = ['places', 'plan', 'transport', 'food', 'hotel', 'souvenir', 'budget', 'etc'];
    function show(tab) {
        if (!validTabs.includes(tab))
            tab = 'places'; // 제거된 행사·편의점 탭 등 저장값 폴백
        document.getElementById('tab-places').hidden = tab !== 'places';
        document.getElementById('tab-plan').hidden = tab !== 'plan';
        document.getElementById('tab-transport').hidden = tab !== 'transport';
        document.getElementById('tab-hotel').hidden = tab !== 'hotel';
        document.getElementById('tab-food').hidden = tab !== 'food';
        document.getElementById('tab-etc').hidden = tab !== 'etc';
        document.getElementById('tab-souvenir').hidden = tab !== 'souvenir';
        document.getElementById('tab-budget').hidden = tab !== 'budget';
        if (tab === 'souvenir')
            setTimeout(() => { if (mapWrapVisible('souvenirMapWrap')) {
                initSouvenirMap();
                state.souvenirMap?.invalidateSize();
            } }, 60);
        buttons.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
        scrollSelectedChip(document.getElementById('mainNav'));
        const activeBtn = [...buttons].find(b => b.dataset.tab === tab);
        try {
            activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
        catch (e) { }
        cacheSet('tab', tab, 30 * 24 * 60 * 60 * 1000);
        if (tab === 'places')
            setTimeout(() => { if (mapWrapVisible('placesMapWrap')) {
                initMap();
                state.map?.invalidateSize();
            } }, 50);
        if (tab === 'food')
            setTimeout(() => { if (mapWrapVisible('foodMapWrap')) {
                initFoodMap();
                state.foodMap?.invalidateSize();
            } }, 50);
        if (tab === 'hotel')
            setTimeout(() => { if (mapWrapVisible('hotelMapWrap')) {
                initHotelMap();
                state.hotelMap?.invalidateSize();
                renderHotelMarkers();
            } }, 50);
        if (tab === 'transport')
            setTimeout(() => {
                const wrap = document.getElementById('transportMapWrap');
                if (wrap && getComputedStyle(wrap).display !== 'none') {
                    initTransportMap();
                    state.transportMap?.invalidateSize();
                    drawTransportRoute();
                    updateTrainMarkers();
                }
            }, 50);
        window.scrollTo({ top: 0 });
    }
    buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
    window.showTab = show;
    show(cacheGet('tab') || 'places');
}
function drawRouteLines() {
    if (!state.map)
        return;
    state.routeLines.forEach(l => l.remove());
    state.routeLines = [];
    state.plan.forEach((ids, d) => {
        const pts = ids
            .map(resolvePlanEntry)
            .filter((e) => !!e && typeof e.lat === 'number' && typeof e.lng === 'number')
            .map(e => [e.lat, e.lng]);
        if (pts.length < 2)
            return;
        state.routeLines.push(L.polyline(pts, { color: DAY_COLORS[d % DAY_COLORS.length], weight: 4, opacity: 0.85, dashArray: '6 6' }).addTo(state.map));
        pts.forEach((pt, i) => {
            state.routeLines.push(L.marker(pt, { icon: L.divIcon({ className: '', html: `<div style="background:${DAY_COLORS[d % DAY_COLORS.length]};color:#fff;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;border:2px solid #fff">${i + 1}</div>`, iconSize: [24, 24] }) }).addTo(state.map));
        });
    });
}
document.getElementById('routeLineToggle')?.addEventListener('change', (e) => {
    const on = e.target.checked;
    cacheSet('routeLine', on, 30 * 24 * 60 * 60 * 1000);
    if (on)
        drawRouteLines();
    else {
        state.routeLines.forEach(l => l.remove());
        state.routeLines = [];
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
    const rate = state.jpyRate || cacheGet('jpyRate') || 0;
    out.textContent = rate ? `¥${v.toLocaleString()} ≈ ${Math.round(v * rate).toLocaleString()}원` : '환율을 불러오는 중이에요.';
});
function renderChecklist() {
    const saved = state.checklist;
    const el = document.getElementById('checklist');
    if (!el)
        return;
    const defaultHtml = CHECK_ITEMS.map((item, i) => `
    <label style="display:flex;gap:10px;align-items:center;padding:7px 0;cursor:pointer;${saved[i] ? 'opacity:.55;text-decoration:line-through' : ''}">
      <input type="checkbox" data-check="${i}" ${saved[i] ? 'checked' : ''}> ${item}
    </label>`).join('');
    const customHtml = state.customChecklist.map((c, i) => `
    <div style="display:flex;gap:8px;align-items:center;padding:4px 0">
      <label style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer;${c.done ? 'opacity:.55;text-decoration:line-through' : ''}">
        <input type="checkbox" data-custom-check="${i}" ${c.done ? 'checked' : ''}> ${escapeHtml(c.text)}
      </label>
      <button class="icon-btn" type="button" data-custom-check-del="${i}" aria-label="항목 삭제" style="min-width:32px;min-height:32px">✕</button>
    </div>`).join('');
    el.innerHTML = defaultHtml + customHtml + `
    <div class="row" style="margin-top:10px">
      <input id="customCheckInput" type="text" placeholder="직접 항목 추가 (예: 유후인노모리 예약번호)" style="flex:1;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:#0d1626;color:var(--text)">
      <button class="add" id="customCheckAddBtn" type="button" style="flex:0 0 auto;padding:0 16px">추가</button>
    </div>`;
    el.querySelectorAll('[data-check]').forEach(cb => cb.addEventListener('change', () => {
        state.checklist[Number(cb.dataset.check)] = cb.checked;
        cacheSet('checklist', state.checklist, 90 * 24 * 60 * 60 * 1000);
        scheduleUserSync();
        renderChecklist();
    }));
    el.querySelectorAll('[data-custom-check]').forEach(cb => cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.customCheck);
        if (state.customChecklist[idx])
            state.customChecklist[idx].done = cb.checked;
        cacheSet('customChecklist', state.customChecklist, 90 * 24 * 60 * 60 * 1000);
        renderChecklist();
    }));
    el.querySelectorAll('[data-custom-check-del]').forEach(btn => btn.onclick = () => {
        state.customChecklist.splice(Number(btn.dataset.customCheckDel), 1);
        cacheSet('customChecklist', state.customChecklist, 90 * 24 * 60 * 60 * 1000);
        renderChecklist();
    });
    const addCustom = () => {
        const input = document.getElementById('customCheckInput');
        const text = input?.value.trim() || '';
        if (!text)
            return;
        state.customChecklist.push({ text, done: false });
        cacheSet('customChecklist', state.customChecklist, 90 * 24 * 60 * 60 * 1000);
        renderChecklist();
    };
    document.getElementById('customCheckAddBtn')?.addEventListener('click', addCustom);
    document.getElementById('customCheckInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addCustom();
        }
    });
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
function visibleRestaurants() {
    const q = state.foodQuery.trim().toLowerCase();
    return RESTAURANTS.filter(r => (state.activeGenre === '전체' || r.genre === state.activeGenre) &&
        (!state.foodFavOnly || state.favRestaurants.includes(r.name)) &&
        (!state.foodOpenOnly || isOpenNow(r.hours)) &&
        (!state.foodValueOnly || priceMin(r.price) <= 2000) &&
        (!q || [r.name, r.area, r.genre, r.desc, ...(r.menu?.map(m => m[0]) ?? [])].join(' ').toLowerCase().includes(q)));
}
function renderFood() {
    const filters = document.getElementById('foodFilters');
    const list = document.getElementById('foodList');
    if (!filters || !list)
        return;
    filters.innerHTML = FOOD_GENRES.map(g => `<button class="chip ${g === state.activeGenre ? 'on' : ''}" data-genre="${g}">${g}</button>`).join('');
    filters.onclick = (e) => {
        const btn = e.target.closest('[data-genre]');
        if (!btn)
            return;
        state.activeGenre = btn.dataset.genre;
        renderFood();
        renderFoodMarkers();
    };
    scrollSelectedChip(filters);
    const effectiveSort = state.foodSortTouched ? state.activeFoodSort : (state.lodging ? 'near' : 'default');
    renderSortChips(document.getElementById('foodSort'), effectiveSort, 'sort', v => {
        state.activeFoodSort = v;
        state.foodSortTouched = true;
        renderFood();
    }, [
        ...(state.lodging ? [['near', '숙소에서 가까운순']] : []),
        ...(state.myPos ? [['near_me', '내 위치 가까운순']] : []),
    ]);
    const togglesEl = document.getElementById('foodToggles');
    if (togglesEl) {
        togglesEl.innerHTML = `
      <button class="chip ${state.foodFavOnly ? 'on' : ''}" data-toggle="fav">북마크만 보기</button>
      <button class="chip ${state.foodOpenOnly ? 'on' : ''}" data-toggle="open">지금 영업 중</button>
      <button class="chip ${state.foodValueOnly ? 'on' : ''}" data-toggle="value">가성비 ¥2,000 이하</button>`;
        togglesEl.onclick = (e) => {
            const btn = e.target.closest('[data-toggle]');
            if (!btn)
                return;
            if (btn.dataset.toggle === 'fav')
                state.foodFavOnly = !state.foodFavOnly;
            else if (btn.dataset.toggle === 'value')
                state.foodValueOnly = !state.foodValueOnly;
            else
                state.foodOpenOnly = !state.foodOpenOnly;
            renderFood();
        };
    }
    const filterSummary = document.querySelector('#foodFilterDetails > summary');
    if (filterSummary) {
        const activeFilters = [
            state.foodFavOnly,
            state.foodOpenOnly,
            state.foodValueOnly,
            state.foodSortTouched && state.activeFoodSort !== 'default',
        ].filter(Boolean).length;
        filterSummary.textContent = activeFilters ? `정렬 · 필터 (${activeFilters}개 적용)` : '정렬 · 필터';
    }
    const searchEl = document.getElementById('foodSearch');
    if (searchEl && !searchEl.dataset.wired) {
        searchEl.dataset.wired = '1';
        searchEl.addEventListener('input', () => { state.foodQuery = searchEl.value; renderFood(); renderFoodMarkers(); });
    }
    const resetBtn = document.getElementById('foodReset');
    if (resetBtn && !resetBtn.dataset.wired) {
        resetBtn.dataset.wired = '1';
        resetBtn.onclick = () => {
            state.activeGenre = '전체';
            state.foodQuery = '';
            state.foodFavOnly = false;
            state.foodOpenOnly = false;
            state.foodValueOnly = false;
            state.activeFoodSort = 'default';
            state.foodSortTouched = false;
            const input = document.getElementById('foodSearch');
            if (input)
                input.value = '';
            renderFood();
            renderFoodMarkers();
        };
    }
    list.onclick = (e) => {
        const target = e.target;
        const btn = target.closest('[data-fav]');
        if (btn) {
            toggleFav(btn.dataset.fav);
            return;
        }
        const addBtn = target.closest('[data-add-food]');
        if (addBtn) {
            const name = addBtn.dataset.addFood;
            const planId = `food:${name}`;
            const row = addBtn.closest('.row');
            const sel = row?.querySelector('select');
            const day = Number(sel?.value ?? 0);
            const curDay = state.plan.findIndex(ids => ids.includes(planId));
            if (curDay === -1) {
                state.plan[day].push(planId);
                toast(`${day + 1}일차 일정에 "${name}"을(를) 추가했어요.`);
            }
            else if (curDay === day) {
                state.plan[curDay] = state.plan[curDay].filter(x => x !== planId);
                toast(`${curDay + 1}일차 일정에서 뺐어요.`);
            }
            else {
                state.plan[curDay] = state.plan[curDay].filter(x => x !== planId);
                state.plan[day].push(planId);
                toast(`${day + 1}일차로 옮겼어요.`);
            }
            savePlan();
            renderFood();
            renderPlanner();
            return;
        }
        if (target.closest('select, a'))
            return;
        const revBtn = target.closest('[data-review]');
        if (revBtn) {
            const r = RESTAURANTS.find(x => x.name === revBtn.dataset.review);
            if (r)
                openFoodModal(r);
            return;
        }
        if (window.innerWidth <= 640) {
            const card = target.closest('[data-food-card]');
            const r = card && RESTAURANTS.find(x => x.name === card.dataset.foodCard);
            if (r)
                openFoodModal(r);
        }
    };
    const foodPlanDay = new Map();
    state.plan.forEach((ids, d) => ids.forEach(id => { if (id.startsWith('food:'))
        foodPlanDay.set(id.slice(5), d); }));
    const sorted = visibleRestaurants().sort((a, b) => {
        if (effectiveSort === 'rating' || effectiveSort === 'reviews') {
            const sa = state.reviewStats.restaurant.get(a.name), sb = state.reviewStats.restaurant.get(b.name);
            if (effectiveSort === 'rating')
                return ((sb?.avg ?? 0) - (sa?.avg ?? 0)) || ((sb?.count ?? 0) - (sa?.count ?? 0));
            return ((sb?.count ?? 0) - (sa?.count ?? 0)) || ((sb?.avg ?? 0) - (sa?.avg ?? 0));
        }
        if (effectiveSort === 'near_me' && state.myPos) {
            const da = a.coords ? myDistKm(a.coords[0], a.coords[1]) : 999;
            const db = b.coords ? myDistKm(b.coords[0], b.coords[1]) : 999;
            return da - db;
        }
        if (effectiveSort === 'near' && state.lodging) {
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
        .map(r => {
        const inDay = foodPlanDay.get(r.name);
        return `
      <article class="card" data-food-card="${r.name}" style="padding:0;overflow:hidden">
        <img src="${r.image || GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}" alt="${r.name}" loading="lazy" onerror="this.onerror=null;this.src='${GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}'" style="width:100%;height:150px;object-fit:cover;display:block">
        <div style="padding:14px;display:flex;flex-direction:column;gap:7px">
        <div class="row"><h3 style="flex:1">${r.name}</h3><button class="icon-btn" data-fav="${r.name}" aria-label="북마크하기" aria-pressed="${state.favRestaurants.includes(r.name)}" style="font-size:20px;color:${state.favRestaurants.includes(r.name) ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(state.favRestaurants.includes(r.name))}</button></div>
        ${metaLine([r.genre, r.area, r.price, r.coords ? myDistText(r.coords[0], r.coords[1]) : '', r.coords ? lodgingDist(r.coords[0], r.coords[1]) : ''])}
        <div data-our-review="${escapeHtml(r.name)}" style="font-size:13px;color:var(--muted)">${ourReviewHtml(r.name)}</div>
        <p class="desc">${r.desc}</p>
        ${r.wait ? `<div class="wait">⏱ ${r.wait}</div>` : ''}
        ${r.menuImage ? `<figure style="margin:0"><img src="${r.menuImage}" alt="${r.name} 대표 메뉴" loading="lazy" onerror="this.closest('figure').remove()" style="width:100%;height:120px;object-fit:cover;border-radius:10px;display:block"><figcaption style="font-size:11px;color:var(--muted);margin-top:3px">대표 메뉴 실제 사진</figcaption></figure>` : ''}
        ${r.menu ? `<div style="font-size:13px;line-height:1.8">${r.menu.map(([m, p]) => `<div style="display:flex;justify-content:space-between"><span>${m}</span><b>${p}</b></div>`).join('')}</div>` : ''}
        <button class="chip" data-review="${escapeHtml(r.name)}" style="align-self:flex-start">우리 리뷰 보기·쓰기</button>
        <div class="row">
          <select aria-label="일정 날짜 선택">
            ${state.plan.map((_, i) => `<option value="${i}" ${inDay === i ? 'selected' : ''}>${i + 1}일차</option>`).join('')}
          </select>
          <button class="add ${inDay !== undefined ? 'added' : ''}" data-add-food="${escapeHtml(r.name)}">${inDay !== undefined ? `${inDay + 1}일차 담김 ✓` : '일정에 추가'}</button>
        </div>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.query)}">지도·리뷰 ↗</a> <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1${state.lodging ? `&origin=${state.lodging.lat},${state.lodging.lng}` : ''}&destination=${encodeURIComponent(r.query)}&travelmode=transit">${state.lodging ? '숙소에서 길찾기' : '길찾기'} ↗</a> <a class="map" target="_blank" rel="noreferrer" href="https://tabelog.com/fukuoka/rstLst/?vs=1&sk=${encodeURIComponent(r.query)}">타베로그 리뷰 ↗</a>
        </div>
      </article>`;
    }).join('')
        : '<div style="color:var(--muted);padding:20px 4px">조건에 맞는 식당이 없어요. 검색어나 필터를 바꿔보세요.</div>';
    renderFoodMarkers();
}
// ---- 맛집 지도 ----
function initFoodMap() {
    if (state.foodMap)
        return;
    state.foodMap = createMap('foodMap', [33.590, 130.408], 13);
    if (!state.foodMap)
        return;
    renderFoodMarkers();
    addAirportMarker(state.foodMap);
}
function renderFoodMarkers() {
    if (!state.foodMap)
        return;
    state.foodMarkers.forEach(m => m.remove());
    state.foodMarkerByName = {};
    state.foodMarkers = visibleRestaurants()
        .filter(r => r.coords)
        .map(r => {
        const isFav = state.favRestaurants.includes(r.name);
        const icon = isFav ? bookmarkPinIcon() : undefined;
        const m = L.marker(r.coords, icon ? { icon } : {}).addTo(state.foodMap)
            .bindPopup(`<b>${r.name}</b>${isFav ? ' 북마크' : ''}<br>${r.genre} · ${r.area} · ${r.price}<br>${r.hours}`);
        state.foodMarkerByName[r.name] = m;
        return m;
    });
}
// ---- 교통 지도 ----
function stationPopupActions(name) {
    const esc = escapeHtml(name).replace(/'/g, '&#39;');
    const norm = name.replace(/역$/, '');
    const hasTT = SUBWAY_TIMETABLE.some(s => s.name.replace(/\s*\(.*\)$/, '') === norm);
    return `<div class="popup-actions"><button type="button" onclick="setRouteSpot('${esc}','from')">출발지로</button><button type="button" onclick="setRouteSpot('${esc}','to')">도착지로</button>${hasTT ? `<button type="button" class="sec" onclick="showSubwayStation('${esc}')">다음 열차</button>` : ''}</div>`;
}
function renderRailLayerToggles() {
    const el = document.getElementById('railLayerToggles');
    if (!el)
        return;
    const defs = [['subway', '지하철'], ['jr', 'JR'], ['shinkansen', '신칸센'], ['nishitetsu', '니시테츠']];
    el.innerHTML = defs.map(([k, label]) => `<button class="chip ${state.railLayersOn[k] ? 'on' : ''}" data-rail-layer="${k}" type="button">${label}</button>`).join('');
    el.querySelectorAll('[data-rail-layer]').forEach(btn => btn.onclick = () => {
        const k = btn.dataset.railLayer;
        state.railLayersOn[k] = !state.railLayersOn[k];
        const layers = state.railLayerGroups[k] || [];
        layers.forEach(l => {
            if (state.railLayersOn[k])
                l.addTo(state.transportMap);
            else
                l.remove();
        });
        renderRailLayerToggles();
    });
}
function initTransportMap() {
    if (state.transportMap)
        return;
    state.transportMap = createMap('transportMap', [33.590, 130.405], 12);
    if (!state.transportMap)
        return;
    state.railLayerGroups = { subway: [], jr: [], shinkansen: [], nishitetsu: [] };
    const stationLines = {
        '후쿠오카공항': '공항선', '하카타역': '공항선 나나쿠마선 산요 신칸센 가고시마 본선', '텐진역': '공항선',
        '나카스카와바타역': '공항선 하코자키선',
        '요시즈카역': '가고시마 본선', '가시이역': '가고시마 본선', '아카마역': '가고시마 본선',
        '오리오역': '가고시마 본선', '구로사키역': '가고시마 본선',
        '고쿠라역': '산요 신칸센 가고시마 본선', '모지역': '가고시마 본선', '모지코역': '가고시마 본선',
        '신시모노세키역': '산요 신칸센',
    };
    // JR 가고시마 본선 · 산요 신칸센 · 니시테츠 다자이후선 실제 철도 축 선로
    RAIL_LINES_GEO.forEach(line => {
        const halo = L.polyline(line.path, { color: '#ffffff', weight: 7, opacity: 0.65, lineCap: 'round', lineJoin: 'round' });
        const stroke = L.polyline(line.path, { color: line.color, weight: 4.5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' })
            .bindPopup(`<b>${line.name}</b><br>${lineBadges(line.name) || ''}<br>${line.stops.join(' · ')}`);
        state.railLayerGroups[line.key].push(halo, stroke);
        if (state.railLayersOn[line.key]) {
            halo.addTo(state.transportMap);
            stroke.addTo(state.transportMap);
        }
    });
    // 지하철 3개 노선 실제 선로 (흰색 외곽선 + 공식 라인 컬러) 및 전 역(36개) 표시
    const drawnStations = new Map();
    SUBWAY_LINES_GEO.forEach(line => {
        const halo = L.polyline(line.path, { color: '#ffffff', weight: 8, opacity: 0.72, lineCap: 'round', lineJoin: 'round' });
        const stroke = L.polyline(line.path, { color: line.color, weight: 5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' })
            .bindPopup(`<b>${line.name}</b> (${line.stations.length}개 역)<br>${lineBadges(line.name)}<br>${line.stations[0].name} ↔ ${line.stations[line.stations.length - 1].name}`);
        state.railLayerGroups.subway.push(halo, stroke);
        if (state.railLayersOn.subway) {
            halo.addTo(state.transportMap);
            stroke.addTo(state.transportMap);
        }
        line.stations.forEach(st => {
            const prev = drawnStations.get(st.name);
            if (prev) {
                prev.code.push(st.code);
                prev.lines.push(line.name);
            }
            else {
                drawnStations.set(st.name, { code: [st.code], lines: [line.name], jp: st.jp, lat: st.lat, lng: st.lng, color: line.color });
            }
        });
    });
    drawnStations.forEach((st, name) => {
        const isTransfer = st.lines.length > 1;
        const dot = L.circleMarker([st.lat, st.lng], {
            radius: isTransfer ? 6.5 : 4.5,
            color: st.color,
            weight: isTransfer ? 3 : 2.5,
            fillColor: '#ffffff',
            fillOpacity: 1,
        })
            .bindPopup(`<b>${st.code.join(' · ')} ${name}</b> (${st.jp})<br>${lineBadges(st.lines.join(' '))}${stationPopupActions(name)}`);
        state.railLayerGroups.subway.push(dot);
        if (state.railLayersOn.subway)
            dot.addTo(state.transportMap);
    });
    STATIONS.forEach(st => {
        const lines = stationLines[st.name];
        const bg = lines ? subwayLinesIn(lines)[0].color : '#38bdf8';
        const fg = lines ? '#fff' : '#04263b';
        L.marker([st.lat, st.lng], { icon: L.divIcon({ className: '', html: `<div style="background:${bg};color:${fg};border-radius:5px;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)">역</div>`, iconSize: [22, 22], iconAnchor: [11, 11] }) })
            .addTo(state.transportMap).bindPopup(`<b>${st.name}</b>${lines ? '<br>' + lineBadges(lines) : ''}${stationPopupActions(st.name)}`);
    });
    renderRailLayerToggles();
    drawTransportRoute();
    startTrainEstimate();
}
function nearestPathIndex(path, lat, lng) {
    let best = 0, bestDist = Infinity;
    for (let i = 0; i < path.length; i++) {
        const d = (path[i][0] - lat) ** 2 + (path[i][1] - lng) ** 2;
        if (d < bestDist) {
            bestDist = d;
            best = i;
        }
    }
    return best;
}
function sliceLinePath(line, fromName, toName) {
    const s1 = line.stations.find(s => s.name === fromName);
    const s2 = line.stations.find(s => s.name === toName);
    if (!s1 || !s2)
        return null;
    const i1 = nearestPathIndex(line.path, s1.lat, s1.lng);
    const i2 = nearestPathIndex(line.path, s2.lat, s2.lng);
    return i1 <= i2 ? line.path.slice(i1, i2 + 1) : line.path.slice(i2, i1 + 1).reverse();
}
function pointAlongPath(coords, ratio) {
    if (coords.length < 2)
        return coords[0];
    const clamped = Math.max(0, Math.min(1, ratio));
    const segLens = [];
    let total = 0;
    for (let i = 1; i < coords.length; i++) {
        const len = Math.hypot(coords[i][0] - coords[i - 1][0], coords[i][1] - coords[i - 1][1]);
        segLens.push(len);
        total += len;
    }
    if (total === 0)
        return coords[0];
    let target = total * clamped;
    for (let i = 0; i < segLens.length; i++) {
        if (target <= segLens[i] || i === segLens.length - 1) {
            const t = segLens[i] ? target / segLens[i] : 0;
            return [
                coords[i][0] + (coords[i + 1][0] - coords[i][0]) * t,
                coords[i][1] + (coords[i + 1][1] - coords[i][1]) * t,
            ];
        }
        target -= segLens[i];
    }
    return coords[coords.length - 1];
}
function matchSubwayStation(spot) {
    const norm = spot.name.replace(/역$/, '').replace(/\s*\(.*\)$/, '').trim();
    const byName = [];
    for (const line of SUBWAY_LINES_GEO) {
        const hit = line.stations.find(s => s.name === norm);
        if (hit)
            byName.push({ line, stationName: hit.name });
    }
    if (byName.length)
        return byName;
    // 이름이 역명이 아닌 관광지/숙소라도 지하철역 반경 450m 이내면 연결
    let bestDist = 0.45;
    let bestName = '';
    for (const line of SUBWAY_LINES_GEO) {
        for (const st of line.stations) {
            const d = haversineKm(spot, { name: st.name, lat: st.lat, lng: st.lng, query: '' });
            if (d < bestDist) {
                bestDist = d;
                bestName = st.name;
            }
        }
    }
    if (!bestName)
        return [];
    return SUBWAY_LINES_GEO
        .filter(line => line.stations.some(s => s.name === bestName))
        .map(line => ({ line, stationName: bestName }));
}
function findSubwayRoutePath(from, to) {
    const fromHits = matchSubwayStation(from);
    const toHits = matchSubwayStation(to);
    if (!fromHits.length || !toHits.length)
        return null;
    // 1) 같은 노선 직통
    for (const a of fromHits) {
        const b = toHits.find(x => x.line.name === a.line.name);
        if (b && a.stationName !== b.stationName) {
            const coords = sliceLinePath(a.line, a.stationName, b.stationName);
            if (coords && coords.length > 1)
                return { coords, color: a.line.color };
        }
    }
    // 2) 1회 환승 (하카타: 공항선↔나나쿠마선, 나카스카와바타: 공항선↔하코자키선)
    for (const a of fromHits) {
        for (const b of toHits) {
            if (a.line.name === b.line.name)
                continue;
            const transfer = a.line.stations.find(s => b.line.stations.some(t => t.name === s.name));
            if (!transfer)
                continue;
            const p1 = sliceLinePath(a.line, a.stationName, transfer.name);
            const p2 = sliceLinePath(b.line, transfer.name, b.stationName);
            if (p1 && p2)
                return { coords: [...p1, ...p2.slice(1)], color: '#38bdf8' };
        }
    }
    return null;
}
function drawTransportRoute() {
    if (!state.transportMap)
        return;
    const fromSel = document.getElementById('fromSel');
    const toSel = document.getElementById('toSel');
    const modeSel = document.getElementById('modeSel');
    if (!fromSel || !toSel)
        return;
    const spots = getTransportSpots();
    const from = spots[Number(fromSel.value)];
    const to = spots[Number(toSel.value)];
    if (!from || !to)
        return;
    if (state.transportLine)
        state.transportLine.remove();
    state.transportMarkers.forEach(m => m.remove());
    state.transportMarkers = [
        L.marker([from.lat, from.lng]).addTo(state.transportMap).bindPopup(`출발: <b>${escapeHtml(from.name)}</b>`),
        L.marker([to.lat, to.lng]).addTo(state.transportMap).bindPopup(`도착: <b>${escapeHtml(to.name)}</b>`),
    ];
    const subwayRoute = (!modeSel || modeSel.value === 'transit') ? findSubwayRoutePath(from, to) : null;
    if (subwayRoute) {
        state.transportLine = L.polyline(subwayRoute.coords, { color: subwayRoute.color, weight: 8, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(state.transportMap);
    }
    else {
        state.transportLine = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], { color: '#6366f1', weight: 4, dashArray: '6 6' }).addTo(state.transportMap);
    }
    state.transportMap.invalidateSize(false);
    state.transportMap.fitBounds(state.transportLine.getBounds(), { padding: [44, 44], maxZoom: 13 });
}
// ---- 운행 중 열차 추정 위치 (시간표 기준, 실시간 위치 아님) ----
// 실시간 열차 위치 공개 API가 없어, 지하철 시간표 오픈데이터로 현재 JST 시각에
// 역 사이를 달리고 있을 열차를 계산해 실제 선로 경로 위로 보간한다. 공항선·나나쿠마선만 표시하고
// 하코자키선(시간표 역이 나카스카와바타 1곳뿐)과 JR·신칸센은 제외한다.
const TRAIN_STATION_COORDS = Object.fromEntries(SUBWAY_LINES_GEO.flatMap(line => line.stations.map(st => [st.name, [st.lat, st.lng]])));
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
    if (!state.transportMap)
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
    state.trainMarkers.forEach(m => m.remove());
    state.trainMarkers = [];
    for (const seg of TRAIN_SEGMENTS) {
        const fromName = seg.from.replace(/\s*\(.*\)$/, '');
        const toName = seg.to.replace(/\s*\(.*\)$/, '');
        const fromCoord = TRAIN_STATION_COORDS[fromName];
        const toCoord = TRAIN_STATION_COORDS[toName];
        if (!fromCoord || !toCoord)
            continue;
        const lineGeo = SUBWAY_LINES_GEO.find(l => l.name === seg.line);
        const segPath = lineGeo ? sliceLinePath(lineGeo, fromName, toName) : null;
        const travel = segmentTravelMins(seg, dayType);
        for (const dep of trainStationTimes(seg.from, seg.fromMatch, dayType)) {
            if (dep > nowFloat || nowFloat >= dep + travel)
                continue;
            const p = (nowFloat - dep) / travel;
            const [lat, lng] = segPath && segPath.length > 1
                ? pointAlongPath(segPath, p)
                : [fromCoord[0] + (toCoord[0] - fromCoord[0]) * p, fromCoord[1] + (toCoord[1] - fromCoord[1]) * p];
            state.trainMarkers.push(L.marker([lat, lng], { icon: trainIcon(seg.color), zIndexOffset: 500 })
                .addTo(state.transportMap)
                .bindPopup(`<b>🚇 ${seg.line} ${seg.dest}</b><br>${fromName} → ${toName} 구간<br>${fmtMins(dep)} ${fromName} 출발<br><span style="color:#666">시간표 기준 추정 위치예요 (실시간 아님)</span>`));
        }
    }
    const note = document.getElementById('trainEstimateNote');
    if (note)
        note.textContent = state.trainMarkers.length
            ? `🚇 열차 ${state.trainMarkers.length}대는 시간표 기준 추정 위치예요 (실시간 위치 아님). 지하철 공항선·나나쿠마선만 표시해요.`
            : '🚇 지금은 시간표상 운행 중인 지하철이 없어요. 열차 위치는 시간표 기준 추정으로 표시돼요.';
}
function startTrainEstimate() {
    updateTrainMarkers();
    if (state.trainTimer)
        return;
    state.trainTimer = setInterval(updateTrainMarkers, 15000);
}
// ---- 숙소 위치 ----
function distKm(lat, lng) {
    return state.lodging ? haversineKm({ name: '', lat: state.lodging.lat, lng: state.lodging.lng, query: '' }, { name: '', lat, lng, query: '' }) : 999;
}
function lodgingDist(lat, lng) {
    if (!state.lodging)
        return '';
    const km = distKm(lat, lng);
    return `<span style="color:var(--good)">숙소 ${km < 1 ? Math.round(km * 1000) + 'm' : km.toFixed(1) + 'km'}</span>`;
}
function setLodging(l) {
    state.lodging = l;
    cacheSet('lodging', l, 90 * 24 * 60 * 60 * 1000);
    scheduleUserSync();
    document.getElementById('lodgingStatus').innerHTML = `저장됨: <b style="color:var(--text)">${escapeHtml(l.name)}</b> — 맛집·관광 카드에 거리가 표시되고, 교통 출발지로 선택할 수 있어요.`;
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
    state.lodging = null;
    try {
        localStorage.removeItem('fukuoka-cache:lodging');
    }
    catch { /* 무시 */ }
    scheduleUserSync();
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
    if (!state.favRestaurants.length) {
        el.innerHTML = '';
        return;
    }
    el.innerHTML = `<div class="info-card"><h3>갈 식당 리스트 (${state.favRestaurants.length}곳)</h3>` +
        state.favRestaurants.map(name => {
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
    const removing = state.favRestaurants.includes(name);
    const snapshot = [...state.favRestaurants];
    if (removing)
        state.favRestaurants = state.favRestaurants.filter(n => n !== name);
    else {
        state.favRestaurants.push(name);
        toast(`${name} 북마크했어요.`);
    }
    cacheSet('favRestaurants', state.favRestaurants, 90 * 24 * 60 * 60 * 1000);
    scheduleUserSync();
    renderFood();
    renderFavList();
    renderFoodMarkers();
    renderPlanner();
    if (removing)
        showUndoToast(`${name} 북마크를 해제했어요.`, () => {
            state.favRestaurants = snapshot;
            cacheSet('favRestaurants', state.favRestaurants, 90 * 24 * 60 * 60 * 1000);
            scheduleUserSync();
            renderFood();
            renderFavList();
            renderFoodMarkers();
            renderPlanner();
            syncModalFavBtn('foodModalFav', true);
        });
}
// 모달이 열린 채 북마크를 되돌리면 모달 버튼 아이콘도 맞춰준다
function syncModalFavBtn(id, isFav) {
    const btn = document.getElementById(id);
    if (!btn)
        return;
    btn.setAttribute('aria-pressed', String(isFav));
    btn.style.color = isFav ? BOOKMARK_COLOR : 'var(--muted)';
    btn.innerHTML = bookmarkIcon(isFav);
}
// ---- 호텔 목록 (OpenStreetMap Overpass, 실제 위치 기반) ----
async function loadHotels() {
    const el = document.getElementById('hotelNearby');
    if (!el)
        return;
    el.innerHTML = '<div style="color:var(--muted);font-size:13px">주변 호텔 불러오는 중…</div>';
    const center = state.lodging || { lat: 33.590, lng: 130.420 };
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
                const isMine = state.lodging && state.lodging.name === h.name;
                return `<article class="card">
          <h3>${escapeHtml(h.name)}${h.nameEn && h.nameEn !== h.name ? ` <span style="color:var(--muted);font-size:13px">(${escapeHtml(h.nameEn)})</span>` : ''}</h3>
          ${metaLine(['주변 호텔', h.stars ? '★' + escapeHtml(h.stars) : '', isMine ? '<span style="color:var(--good)">내 숙소로 설정됨</span>' : lodgingDist(h.lat, h.lng)])}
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
            loadHotels();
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
        highlightMarker(state.markerById[card.dataset.placeCard], true);
});
document.getElementById('catalog')?.addEventListener('mouseout', (e) => {
    const card = e.target.closest('[data-place-card]');
    if (card)
        highlightMarker(state.markerById[card.dataset.placeCard], false);
});
document.getElementById('foodList')?.addEventListener('mouseover', (e) => {
    const card = e.target.closest('[data-food-card]');
    if (card)
        highlightMarker(state.foodMarkerByName[card.dataset.foodCard], true);
});
document.getElementById('foodList')?.addEventListener('mouseout', (e) => {
    const card = e.target.closest('[data-food-card]');
    if (card)
        highlightMarker(state.foodMarkerByName[card.dataset.foodCard], false);
});
// ---- 장소 북마크하기 ----
function toggleFavPlace(id) {
    const removing = state.favPlaces.includes(id);
    const snapshot = [...state.favPlaces];
    const placeName = PLACES.find(x => x.id === id)?.name || '장소';
    if (removing)
        state.favPlaces = state.favPlaces.filter(x => x !== id);
    else {
        state.favPlaces.push(id);
        toast(`${placeName} 북마크했어요.`);
    }
    cacheSet('favPlaces', state.favPlaces, 90 * 24 * 60 * 60 * 1000);
    scheduleUserSync();
    renderCatalog();
    renderMarkers();
    if (removing)
        showUndoToast(`${placeName} 북마크를 해제했어요.`, () => {
            state.favPlaces = snapshot;
            cacheSet('favPlaces', state.favPlaces, 90 * 24 * 60 * 60 * 1000);
            scheduleUserSync();
            renderCatalog();
            renderMarkers();
        });
}
document.getElementById('catalog')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-place]');
    if (btn)
        toggleFavPlace(btn.dataset.favPlace);
});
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
function drawLodgingMarkers() {
    state.lodgingMarkers.forEach(m => m.remove());
    state.lodgingMarkers = [];
    if (!state.lodging || typeof L === 'undefined')
        return;
    const icon = L.divIcon({ className: '', html: '<div style="background:#f97316;color:#fff;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.5)">⌂</div>', iconSize: [36, 36], iconAnchor: [18, 18] });
    [state.map, state.foodMap, state.hotelMap].forEach(m => {
        if (m)
            state.lodgingMarkers.push(L.marker([state.lodging.lat, state.lodging.lng], { icon, zIndexOffset: 950 }).addTo(m)
                .bindPopup(`<b>내 숙소</b><br>${escapeHtml(state.lodging.name)}`));
    });
}
// ---- 호텔 탭 ----
function visibleHotels() {
    const q = state.hotelSearchText.trim().toLowerCase();
    return HOTELS.filter(h => (state.activeHotelArea === '전체' || h.area === state.activeHotelArea)
        && (state.activeHotelType === '전체 유형' || h.type === state.activeHotelType)
        && (!q || (h.name + h.area + h.tier + h.type + h.desc).toLowerCase().includes(q)));
}
function renderHotels() {
    const filtersEl = document.getElementById('hotelFilters');
    if (filtersEl) {
        filtersEl.innerHTML = HOTEL_AREAS.map(a => `<button class="chip ${a === state.activeHotelArea ? 'on' : ''}" data-hotel-area="${a}">${a}</button>`).join('')
            + `<button class="chip ${state.activeHotelArea === '북마크' ? 'on' : ''}" data-hotel-area="북마크">북마크만 보기</button>`;
        filtersEl.innerHTML += '<span aria-hidden="true" style="flex:0 0 auto;align-self:center;color:var(--line)">|</span>' + HOTEL_TYPES.map(t => `<button class="chip ${t === state.activeHotelType ? 'on' : ''}" data-hotel-type="${t}">${t}</button>`).join('');
        filtersEl.querySelectorAll('[data-hotel-area]').forEach(b => b.onclick = () => {
            state.activeHotelArea = b.dataset.hotelArea;
            renderHotels();
            renderHotelMarkers();
        });
        filtersEl.querySelectorAll('[data-hotel-type]').forEach(b => b.onclick = () => {
            state.activeHotelType = b.dataset.hotelType;
            renderHotels();
            renderHotelMarkers();
        });
        scrollSelectedChip(filtersEl);
    }
    renderSortChips(document.getElementById('hotelSort'), state.activeHotelSort, 'hotel-sort', v => {
        state.activeHotelSort = v;
        renderHotels();
    });
    const fav = document.getElementById('hotelFav');
    if (fav)
        fav.innerHTML = state.favHotels.length
            ? `<div class="info-card" style="margin-bottom:14px"><h3>북마크한 호텔 (${state.favHotels.length}곳)</h3>${state.favHotels.map(id => { const h = HOTELS.find(x => x.id === id); return h ? `<div style="padding:4px 0;display:flex;align-items:center;gap:6px;color:${BOOKMARK_COLOR}">${bookmarkIcon(true, 14)}<span style="color:var(--text)">${escapeHtml(h.name)}</span> <span style="color:var(--muted)">${h.area}</span></div>` : ''; }).join('')}</div>`
            : '';
    const el = document.getElementById('hotelCards');
    if (!el)
        return;
    const list = (state.activeHotelArea === '북마크' ? visibleHotels().filter(h => state.favHotels.includes(h.id)) : visibleHotels())
        .sort((a, b) => {
        if (state.activeHotelSort === 'default')
            return 0;
        const sa = state.reviewStats.hotel.get(a.id), sb = state.reviewStats.hotel.get(b.id);
        if (state.activeHotelSort === 'rating')
            return ((sb?.avg ?? 0) - (sa?.avg ?? 0)) || ((sb?.count ?? 0) - (sa?.count ?? 0));
        return ((sb?.count ?? 0) - (sa?.count ?? 0)) || ((sb?.avg ?? 0) - (sa?.avg ?? 0));
    });
    const hotelCountEl = document.getElementById('hotelCount');
    if (hotelCountEl)
        hotelCountEl.textContent = `${list.length}곳`;
    if (!list.length) {
        el.innerHTML = `<div class="info-card" style="color:var(--muted)">조건에 맞는 호텔이 없어요. 검색어나 지역을 바꿔보세요.<br><button class="chip" id="hotelReset" type="button" style="margin-top:10px">필터 초기화</button></div>`;
        const reset = document.getElementById('hotelReset');
        if (reset)
            reset.onclick = () => {
                state.hotelSearchText = '';
                state.activeHotelArea = '전체';
                state.activeHotelType = '전체 유형';
                const input = document.getElementById('hotelSearch');
                if (input)
                    input.value = '';
                renderHotels();
                renderHotelMarkers();
            };
        return;
    }
    el.innerHTML = list.map(h => {
        const isFav = state.favHotels.includes(h.id);
        const isMine = state.lodging && state.lodging.name === h.name;
        return `
    <article class="card" data-hotel-card="${h.id}" style="padding:0;overflow:hidden">
      <div style="position:relative;height:150px;background:linear-gradient(135deg,#0068b7,#38bdf8);display:flex;align-items:center;justify-content:center;font-size:40px" aria-hidden="true">🏨${h.image ? `<img src="${h.image}" alt="${escapeHtml(h.name)} 실제 사진" loading="lazy" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:150px;object-fit:cover;display:block">` : ''}</div>
      <div style="padding:14px;display:flex;flex-direction:column;gap:7px">
      <div class="row"><h3 style="flex:1">${h.name}</h3><button class="icon-btn" data-fav-hotel="${h.id}" aria-label="북마크하기" aria-pressed="${isFav}" style="font-size:20px;color:${isFav ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(isFav)}</button></div>
      ${metaLine([h.type, h.area, h.tier, isMine ? '<span style="color:var(--good)">내 숙소로 설정됨</span>' : lodgingDist(h.lat, h.lng)])}
      <div data-hotel-review="${h.id}" style="font-size:13px;color:var(--muted)">${ourReviewHtml(h.id, 'hotel')}</div>
      <p>${h.desc}</p>
      <button class="chip" data-hotel-review-btn="${h.id}" style="align-self:flex-start">우리 리뷰 보기·쓰기</button>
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
    if (state.hotelMap)
        return;
    state.hotelMap = createMap('hotelMap', [33.591, 130.410], 13);
    if (!state.hotelMap)
        return;
    addAirportMarker(state.hotelMap);
    renderHotelMarkers();
    drawLodgingMarkers();
}
function renderHotelMarkers() {
    if (!state.hotelMap || typeof L === 'undefined')
        return;
    state.hotelMarkers.forEach(m => m.remove());
    state.hotelMarkers = visibleHotels().map(h => {
        const isFav = state.favHotels.includes(h.id);
        const icon = isFav ? bookmarkPinIcon() : undefined;
        return L.marker([h.lat, h.lng], icon ? { icon } : {}).addTo(state.hotelMap)
            .bindPopup(`<b>${escapeHtml(h.name)}</b><br>${h.type} · ${h.area} · ${h.tier}`);
    });
}
function toggleFavHotel(id) {
    const removing = state.favHotels.includes(id);
    const snapshot = [...state.favHotels];
    const hotelName = HOTELS.find(h => h.id === id)?.name || '호텔';
    if (removing)
        state.favHotels = state.favHotels.filter(x => x !== id);
    else {
        state.favHotels.push(id);
        toast(`${hotelName} 북마크했어요.`);
    }
    cacheSet('favHotels', state.favHotels, 90 * 24 * 60 * 60 * 1000);
    scheduleUserSync();
    renderHotels();
    renderHotelMarkers();
    if (removing)
        showUndoToast(`${hotelName} 북마크를 해제했어요.`, () => {
            state.favHotels = snapshot;
            cacheSet('favHotels', state.favHotels, 90 * 24 * 60 * 60 * 1000);
            scheduleUserSync();
            renderHotels();
            renderHotelMarkers();
            syncModalFavBtn('hotelModalFav', true);
        });
}
document.getElementById('hotelCards')?.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav-hotel]');
    if (favBtn) {
        toggleFavHotel(favBtn.dataset.favHotel);
        return;
    }
    const revBtn = e.target.closest('[data-hotel-review-btn]');
    if (revBtn) {
        const h = HOTELS.find(x => x.id === revBtn.dataset.hotelReviewBtn);
        if (h)
            openHotelModal(h);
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
    state.hotelSearchText = e.target.value;
    renderHotels();
    renderHotelMarkers();
});
document.getElementById('hotelNearbyBtn')?.addEventListener('click', () => loadHotels());
function renderSouvenirs() {
    const el = document.getElementById('souvenirList');
    if (!el)
        return;
    el.innerHTML = SOUVENIRS.map(s => `
    <article class="card" style="padding:0;overflow:hidden">
      ${SOUVENIR_IMAGES[s.name] ? `<img src="${SOUVENIR_IMAGES[s.name]}" alt="${s.name}" style="width:100%;height:150px;object-fit:cover" loading="lazy" onerror="this.remove()">` : ''}
      <div style="padding:16px">
      <div class="row"><h3 style="flex:1">${s.name}</h3><button class="icon-btn" data-fav-souvenir="${s.name}" aria-label="북마크하기" style="font-size:20px;color:${state.favSouvenirs.includes(s.name) ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(state.favSouvenirs.includes(s.name))}</button></div>
      <p>${s.desc}</p>
      <div class="tags"><span class="tag">${s.price}</span><span class="tag">${s.where}</span></div>
      </div>
    </article>`).join('');
    const fav = document.getElementById('souvenirFav');
    if (fav)
        fav.innerHTML = state.favSouvenirs.length
            ? `<div class="info-card" style="margin-bottom:14px"><h3>쇼핑 리스트 (${state.favSouvenirs.length}개)</h3>${state.favSouvenirs.map(n => `<div style="padding:4px 0;display:flex;align-items:center;gap:6px;color:${BOOKMARK_COLOR}">${bookmarkIcon(true, 14)}<span style="color:var(--text)">${escapeHtml(n)}</span></div>`).join('')}</div>`
            : '';
}
document.getElementById('souvenirList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-souvenir]');
    if (!btn)
        return;
    const name = btn.dataset.favSouvenir;
    const removing = state.favSouvenirs.includes(name);
    const snapshot = [...state.favSouvenirs];
    state.favSouvenirs = removing ? state.favSouvenirs.filter(n => n !== name) : [...state.favSouvenirs, name];
    cacheSet('favSouvenirs', state.favSouvenirs, 90 * 24 * 60 * 60 * 1000);
    scheduleUserSync();
    renderSouvenirs();
    renderPlanner();
    if (removing)
        showUndoToast(`${name} 북마크를 해제했어요.`, () => {
            state.favSouvenirs = snapshot;
            cacheSet('favSouvenirs', state.favSouvenirs, 90 * 24 * 60 * 60 * 1000);
            scheduleUserSync();
            renderSouvenirs();
            renderPlanner();
        });
});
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
function selectNearestSubwayStation(silent = false) {
    if (!state.myPos)
        return;
    const sel = document.getElementById('subwayStation');
    if (!sel)
        return;
    let bestIdx = -1, bestKm = Infinity;
    SUBWAY_TIMETABLE.forEach((st, i) => {
        const base = st.name.replace(/\s*\(.*\)$/, '');
        const coord = TRAIN_STATION_COORDS[base];
        if (!coord)
            return;
        const km = myDistKm(coord[0], coord[1]);
        if (km < bestKm) {
            bestKm = km;
            bestIdx = i;
        }
    });
    if (bestIdx >= 0) {
        sel.value = String(bestIdx);
        renderSubwayNext();
        if (!silent)
            toast(`가장 가까운 ${SUBWAY_TIMETABLE[bestIdx].name}역 시간표를 불러왔어요.`);
    }
}
function initSubwayNext() {
    const sel = document.getElementById('subwayStation');
    if (!sel)
        return;
    sel.innerHTML = SUBWAY_TIMETABLE.map((s, i) => `<option value="${i}">${escapeHtml(s.name)}역 (${escapeHtml(s.line)})</option>`).join('');
    sel.value = String(Math.max(0, SUBWAY_TIMETABLE.findIndex(s => s.name === '하카타')));
    sel.addEventListener('change', () => { state.subwayStationTouched = true; renderSubwayNext(); });
    const chips = document.getElementById('subwayChips');
    if (chips) {
        const main = ['후쿠오카공항', '하카타', '텐진', '나카스카와바타', '오호리공원', '텐진미나미'];
        chips.innerHTML = main.map(name => {
            const i = SUBWAY_TIMETABLE.findIndex(s => s.name === name);
            return i >= 0 ? `<button class="chip" data-station="${i}">${lineDots(stationLineText(name))}${name}</button>` : '';
        }).join('');
        chips.querySelectorAll('[data-station]').forEach(c => c.onclick = () => {
            state.subwayStationTouched = true;
            sel.value = c.dataset.station;
            renderSubwayNext();
        });
    }
    const nearBtn = document.getElementById('subwayNearBtn');
    if (nearBtn) {
        nearBtn.onclick = () => {
            state.subwayStationTouched = false;
            if (state.myPos) {
                selectNearestSubwayStation(false);
                return;
            }
            if (!navigator.geolocation) {
                toast('이 브라우저에서는 현재 위치를 사용할 수 없어요.');
                return;
            }
            toast('현재 위치에서 가까운 역을 찾고 있어요…');
            navigator.geolocation.getCurrentPosition((pos) => {
                state.myPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy || 0 };
                selectNearestSubwayStation(false);
                renderCatalog();
                renderFood();
            }, () => toast('위치 정보를 가져오지 못했어요.'), { enableHighAccuracy: true, timeout: 10000 });
        };
    }
    window.showSubwayStation = (name) => {
        const norm = name.replace(/역$/, '');
        const idx = SUBWAY_TIMETABLE.findIndex(s => s.name.replace(/\s*\(.*\)$/, '') === norm);
        if (idx < 0)
            return;
        state.subwayStationTouched = true;
        sel.value = String(idx);
        renderSubwayNext();
        document.getElementById('subwayNext')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast(`${SUBWAY_TIMETABLE[idx].name}역 다음 열차를 표시했어요.`);
    };
    renderSubwayNext();
    setInterval(renderSubwayNext, 30000);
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
        const before = state.favRestaurants.length;
        state.favRestaurants = normalizeFavNames([...state.favRestaurants, ...names]);
        if (state.favRestaurants.length !== before) {
            cacheSet('favRestaurants', state.favRestaurants, 90 * 24 * 60 * 60 * 1000);
            scheduleUserSync();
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
        state.favPlaces = [...new Set([...state.favPlaces, ...ids])];
        cacheSet('favPlaces', state.favPlaces, 90 * 24 * 60 * 60 * 1000);
        scheduleUserSync();
        renderCatalog();
        renderMarkers();
        changed = true;
    }
    const favS = p.get('favSouvenirs');
    if (favS) {
        const names = decodeURIComponent(favS).split('|').filter(Boolean);
        state.favSouvenirs = [...new Set([...state.favSouvenirs, ...names])];
        cacheSet('favSouvenirs', state.favSouvenirs, 90 * 24 * 60 * 60 * 1000);
        scheduleUserSync();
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
    if (!state.lodging) {
        toast('먼저 숙소를 저장해주세요.');
        return;
    }
    copyShare(shareLink({ lodging: encodeURIComponent(JSON.stringify([state.lodging.name, state.lodging.lat, state.lodging.lng])) }));
});
document.getElementById('shareFavBtn')?.addEventListener('click', () => {
    if (!state.favRestaurants.length && !state.favPlaces.length && !state.favSouvenirs.length) {
        toast('북마크한 항목이 없어요.');
        return;
    }
    copyShare(shareLink({
        fav: encodeURIComponent(state.favRestaurants.join('|')),
        favPlaces: encodeURIComponent(state.favPlaces.join('|')),
        favSouvenirs: encodeURIComponent(state.favSouvenirs.join('|')),
    }));
});
// ---- 기념품 지도·공유 ----
function initSouvenirMap() {
    if (state.souvenirMap)
        return;
    state.souvenirMap = createMap('souvenirMap', [33.590, 130.415], 13);
    if (!state.souvenirMap)
        return;
    SOUVENIR_SPOTS.forEach(([name, lat, lng]) => {
        const icon = L.divIcon({ className: '', html: '<div style="background:#38bdf8;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid #fff">🎁</div>', iconSize: [30, 30] });
        L.marker([lat, lng], { icon }).addTo(state.souvenirMap).bindPopup(`<b>${name}</b><br>기념품 쇼핑 스팟`);
    });
    addAirportMarker(state.souvenirMap);
    drawLodgingMarkers();
}
document.getElementById('shareSouvenirBtn')?.addEventListener('click', () => {
    if (!state.favSouvenirs.length) {
        toast('북마크한 기념품이 없어요.');
        return;
    }
    copyShare(shareLink({ favSouvenirs: encodeURIComponent(state.favSouvenirs.join('|')) }));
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
// ---- 예산 탭 ----
function krwText(yen) {
    return state.jpyRate ? ` · 약 ${Math.round(yen * state.jpyRate).toLocaleString()}원` : '';
}
function saveBudgetLocal() {
    cacheSet('budgetItems', state.budgetItems, 90 * 24 * 60 * 60 * 1000);
    cacheSet('budgetCap', state.budgetCap, 90 * 24 * 60 * 60 * 1000);
}
function budgetNoteText() {
    if (!state.sbUser)
        return '로그인하면 예산이 계정에 저장돼 다른 기기에서도 이어서 볼 수 있어요. 지금은 이 기기에만 저장돼요.';
    if (state.budgetSyncReady === false)
        return '계정 저장을 준비 중이에요. 지금 입력한 내용은 이 기기에 저장돼요.';
    if (state.budgetSyncNote)
        return state.budgetSyncNote;
    return '로그인 계정에 저장 중이에요. 다른 기기에서 로그인하면 같은 예산이 보여요.';
}
async function pushBudgetToServer() {
    if (!state.sbClient || !state.sbUser)
        return;
    try {
        const { error } = await state.sbClient.from('budgets').upsert({ user_id: state.sbUser.id, total_budget: state.budgetCap, items: state.budgetItems, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (error)
            throw error;
        state.budgetSyncReady = true;
        state.budgetSyncNote = '계정에 저장했어요 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    }
    catch (e) {
        state.budgetSyncReady = false;
    }
    renderBudget();
}
function scheduleBudgetSync() {
    saveBudgetLocal();
    if (!state.sbUser)
        return;
    if (state.budgetSyncTimer)
        clearTimeout(state.budgetSyncTimer);
    state.budgetSyncTimer = setTimeout(() => { pushBudgetToServer(); }, 600);
}
async function syncBudgetFromServer() {
    if (!state.sbClient || !state.sbUser)
        return;
    try {
        const { data, error } = await state.sbClient.from('budgets')
            .select('total_budget,items').eq('user_id', state.sbUser.id).maybeSingle();
        if (error)
            throw error;
        state.budgetSyncReady = true;
        const serverItems = Array.isArray(data?.items) ? data.items : [];
        const serverCap = Number(data?.total_budget) || 0;
        if (!data) {
            // 서버에 아직 없음: 로컬 내용을 계정으로 올림 (유실 방지)
            state.budgetSyncNote = (state.budgetItems.length || state.budgetCap) ? '이 기기의 예산을 계정에 저장했어요.' : '';
            await pushBudgetToServer();
            return;
        }
        if (serverItems.length || serverCap) {
            // 둘 다 있으면 병합: 항목은 날짜+이름+금액 중복 제거, 총예산은 서버 값 우선(없으면 로컬)
            const key = (i) => `${i.date || ''}|${i.name}|${i.amount}`;
            const seen = new Set(serverItems.map(key));
            const merged = [...serverItems, ...state.budgetItems.filter(i => !seen.has(key(i)))];
            const added = merged.length - serverItems.length;
            state.budgetItems = merged;
            state.budgetCap = serverCap || state.budgetCap;
            state.budgetSyncNote = added > 0
                ? `계정 예산을 불러오고, 이 기기에만 있던 항목 ${added}개를 합쳤어요.`
                : '계정에 저장된 예산을 불러왔어요.';
            saveBudgetLocal();
            if (added > 0 || (!serverCap && state.budgetCap))
                await pushBudgetToServer();
        }
        else if (state.budgetItems.length || state.budgetCap) {
            state.budgetSyncNote = '이 기기의 예산을 계정에 저장했어요.';
            await pushBudgetToServer();
            return;
        }
    }
    catch (e) {
        state.budgetSyncReady = false; // 테이블 생성 전 등 — 로컬 저장으로 계속 동작
    }
    renderBudget();
}
function currentUserData() {
    return {
        plan: state.plan.map(day => [...day]),
        daySouvenir: [...state.daySouvenir],
        favRestaurants: [...state.favRestaurants],
        favPlaces: [...state.favPlaces],
        favHotels: [...state.favHotels],
        favSouvenirs: [...state.favSouvenirs],
        lodging: state.lodging ? { ...state.lodging } : null,
        checklist: [...state.checklist],
    };
}
function sanitizeUserData(raw) {
    const strArr = (v) => Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string'))] : [];
    const seenPlan = new Set();
    const plan = (Array.isArray(raw?.plan) ? raw.plan : []).slice(0, MAX_DAYS).map((day) => (Array.isArray(day) ? day : []).filter((id) => {
        if (typeof id !== 'string' || seenPlan.has(id) || !isValidPlanId(id))
            return false;
        seenPlan.add(id);
        return true;
    }));
    const lodging = raw?.lodging && typeof raw.lodging.name === 'string'
        && Number.isFinite(Number(raw.lodging.lat)) && Number.isFinite(Number(raw.lodging.lng))
        ? { name: raw.lodging.name, lat: Number(raw.lodging.lat), lng: Number(raw.lodging.lng) } : null;
    return {
        plan,
        daySouvenir: (Array.isArray(raw?.daySouvenir) ? raw.daySouvenir : []).slice(0, MAX_DAYS)
            .map((n) => typeof n === 'string' && SOUVENIRS.some(sv => sv.name === n) ? n : ''),
        favRestaurants: normalizeFavNames(strArr(raw?.favRestaurants)),
        favPlaces: strArr(raw?.favPlaces).filter(id => PLACES.some(p => p.id === id)),
        favHotels: strArr(raw?.favHotels).filter(id => HOTELS.some(h => h.id === id)),
        favSouvenirs: strArr(raw?.favSouvenirs),
        lodging,
        checklist: (Array.isArray(raw?.checklist) ? raw.checklist : []).slice(0, CHECK_ITEMS.length).map(Boolean),
    };
}
function userDataIsEmpty(d) {
    return !d.plan.some(day => day.length) && !d.daySouvenir.some(Boolean)
        && !d.favRestaurants.length && !d.favPlaces.length && !d.favHotels.length
        && !d.favSouvenirs.length && !d.lodging && !d.checklist.some(Boolean);
}
function mergeUserData(server, local, localWinsSingles) {
    const union = (a, b) => [...a, ...b.filter(x => !a.includes(x))];
    const days = Math.max(server.plan.length, local.plan.length, DAYS);
    const seen = new Set();
    const plan = [];
    let added = 0;
    for (let d = 0; d < Math.min(days, MAX_DAYS); d++) {
        const day = [];
        for (const id of [...(server.plan[d] || []), ...(local.plan[d] || [])]) {
            if (seen.has(id))
                continue;
            seen.add(id);
            day.push(id);
            if (!(server.plan[d] || []).includes(id) && !server.plan.flat().includes(id))
                added++;
        }
        plan.push(day);
    }
    const favRestaurants = union(server.favRestaurants, local.favRestaurants);
    const favPlaces = union(server.favPlaces, local.favPlaces);
    const favHotels = union(server.favHotels, local.favHotels);
    const favSouvenirs = union(server.favSouvenirs, local.favSouvenirs);
    added += (favRestaurants.length - server.favRestaurants.length)
        + (favPlaces.length - server.favPlaces.length)
        + (favHotels.length - server.favHotels.length)
        + (favSouvenirs.length - server.favSouvenirs.length);
    const daySouvenir = Array.from({ length: plan.length }, (_, d) => localWinsSingles ? (local.daySouvenir[d] || server.daySouvenir[d] || '')
        : (server.daySouvenir[d] || local.daySouvenir[d] || ''));
    const checklist = Array.from({ length: CHECK_ITEMS.length }, (_, i) => !!(server.checklist[i] || local.checklist[i]));
    const lodging = localWinsSingles ? (local.lodging || server.lodging) : (server.lodging || local.lodging);
    return { merged: { plan, daySouvenir, favRestaurants, favPlaces, favHotels, favSouvenirs, lodging, checklist }, added };
}
function persistUserDataLocal() {
    const ttl = 90 * 24 * 60 * 60 * 1000;
    try {
        localStorage.setItem('fukuoka-plan', JSON.stringify(state.plan));
    }
    catch (e) { }
    cacheSet('daySouvenir', state.daySouvenir, ttl);
    cacheSet('favRestaurants', state.favRestaurants, ttl);
    cacheSet('favPlaces', state.favPlaces, ttl);
    cacheSet('favHotels', state.favHotels, ttl);
    cacheSet('favSouvenirs', state.favSouvenirs, ttl);
    cacheSet('checklist', state.checklist, ttl);
    if (state.lodging)
        cacheSet('lodging', state.lodging, ttl);
    else
        try {
            localStorage.removeItem('fukuoka-cache:lodging');
        }
        catch { /* 무시 */ }
}
function applyUserData(d) {
    const lodgingChanged = JSON.stringify(state.lodging) !== JSON.stringify(d.lodging);
    state.plan = d.plan.length ? d.plan : Array.from({ length: DAYS }, () => []);
    state.daySouvenir = d.daySouvenir;
    state.favRestaurants = d.favRestaurants;
    state.favPlaces = d.favPlaces;
    state.favHotels = d.favHotels;
    state.favSouvenirs = d.favSouvenirs;
    state.lodging = d.lodging;
    state.checklist = d.checklist;
    persistUserDataLocal();
    const statusEl = document.getElementById('lodgingStatus');
    if (statusEl)
        statusEl.innerHTML = state.lodging
            ? `저장됨: <b style="color:var(--text)">${escapeHtml(state.lodging.name)}</b> — 맛집·관광 카드에 거리가 표시되고, 교통 출발지로 선택할 수 있어요.`
            : '아직 설정된 숙소가 없어요.';
    renderCatalog();
    renderPlanner();
    renderMarkers();
    renderFood();
    renderFavList();
    renderFoodMarkers();
    renderHotels();
    renderHotelMarkers();
    renderSouvenirs();
    renderChecklist();
    drawLodgingMarkers();
    if (lodgingChanged)
        initTransport();
}
function userSyncNoteText() {
    if (!state.sbUser)
        return '로그인하면 일정·북마크·내 숙소·체크리스트가 계정에 저장돼 다른 기기에서도 이어서 볼 수 있어요. 지금은 이 기기에만 저장돼요.';
    if (state.userSyncReady === false)
        return '계정 저장을 준비 중이에요. 지금 입력한 내용은 이 기기에 저장돼요.';
    if (state.userSyncNote)
        return state.userSyncNote;
    return '로그인 계정에 저장 중이에요. 다른 기기에서 로그인하면 같은 일정·북마크가 보여요.';
}
function renderUserSyncNotes() {
    document.querySelectorAll('.user-sync-note').forEach(el => { el.textContent = userSyncNoteText(); });
}
async function pushUserDataToServer() {
    if (!state.sbClient || !state.sbUser)
        return;
    const userId = state.sbUser.id;
    const run = async () => {
        if (!state.sbUser || state.sbUser.id !== userId)
            return;
        try {
            const { error } = await state.sbClient.from('user_data').upsert({ user_id: userId, data: currentUserData(), updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
            if (error)
                throw error;
            state.userSyncReady = true;
            state.userSyncNote = '계정에 저장했어요 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        }
        catch (e) {
            state.userSyncReady = false; // 테이블 생성 전 등 — 로컬 저장으로 계속 동작
        }
        renderUserSyncNotes();
    };
    // 연속 변경 시 마지막 상태가 이기도록 순서대로 실행
    state.userSyncPushChain = (state.userSyncPushChain || Promise.resolve()).then(run, run);
    await state.userSyncPushChain;
}
function scheduleUserSync() {
    if (!state.sbUser)
        return; // 로그아웃 상태는 기존 localStorage 동작 유지
    if (state.userSyncLoading) {
        state.userSyncDirty = true;
        return;
    }
    if (state.userSyncTimer)
        clearTimeout(state.userSyncTimer);
    state.userSyncTimer = setTimeout(() => { pushUserDataToServer(); }, 600);
}
async function syncUserDataFromServer() {
    if (!state.sbClient || !state.sbUser)
        return;
    const userId = state.sbUser.id;
    if (state.userSyncUserId === userId && state.userSyncPromise)
        return state.userSyncPromise;
    if (state.userSyncUserId === userId && state.userSyncReady === true)
        return;
    state.userSyncUserId = userId;
    if (state.userSyncTimer) {
        clearTimeout(state.userSyncTimer);
        state.userSyncTimer = null;
    }
    state.userSyncLoading = true;
    state.userSyncDirty = false;
    const run = (async () => {
        try {
            const { data, error } = await state.sbClient.from('user_data')
                .select('data').eq('user_id', userId).maybeSingle();
            if (error)
                throw error;
            if (!state.sbUser || state.sbUser.id !== userId)
                return;
            state.userSyncReady = true;
            const local = sanitizeUserData(currentUserData());
            const server = data ? sanitizeUserData(data.data) : null;
            if (!server || userDataIsEmpty(server)) {
                // 서버에 아직 없음(또는 비어 있음): 이 기기 내용을 계정으로 올림 (유실 방지)
                state.userSyncNote = userDataIsEmpty(local) ? '' : '이 기기의 일정·북마크를 계정에 저장했어요.';
                state.userSyncLoading = false;
                renderUserSyncNotes();
                await pushUserDataToServer();
                return;
            }
            const { merged, added } = mergeUserData(server, local, state.userSyncDirty);
            const changed = JSON.stringify(merged) !== JSON.stringify(server);
            state.userSyncNote = added > 0
                ? `계정 내용을 불러오고, 이 기기에만 있던 항목 ${added}개를 합쳤어요.`
                : '계정에 저장된 일정·북마크를 불러왔어요.';
            applyUserData(merged);
            state.userSyncLoading = false;
            renderUserSyncNotes();
            if (changed || state.userSyncDirty)
                await pushUserDataToServer();
        }
        catch (e) {
            state.userSyncReady = false; // 테이블 생성 전 등 — 로컬 저장으로 계속 동작
            renderUserSyncNotes();
        }
        finally {
            state.userSyncLoading = false;
            state.userSyncDirty = false;
            state.userSyncPromise = null;
        }
    })();
    state.userSyncPromise = run;
    return run;
}
// 예산 날짜 기본값은 일본 시간 오늘. 앱을 열어 둔 채 날짜가 바뀌면
// 자동 채운 기본 날짜만 새 날짜로 갱신하고, 직접 고른 날짜는 건드리지 않는다.
function refreshBudgetDateDefault() {
    const dateInput = document.getElementById('budgetDate');
    if (!dateInput)
        return;
    const today = jstNow().dateStr;
    if (!dateInput.value || dateInput.value === state.budgetDateDefault) {
        dateInput.value = today;
        state.budgetDateDefault = today;
    }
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
        capInput.value = state.budgetCap ? String(state.budgetCap) : '';
    if (capKrw)
        capKrw.textContent = state.budgetCap ? krwText(state.budgetCap).replace(' · ', '') : '';
    if (dateInput)
        refreshBudgetDateDefault();
    const sum = state.budgetItems.reduce((a, b) => a + b.amount, 0);
    if (state.budgetCap > 0) {
        const remain = state.budgetCap - sum;
        const pct = Math.min(100, Math.round((sum / state.budgetCap) * 100));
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
    if (!state.budgetItems.length) {
        list.innerHTML = '<div style="color:var(--muted)">아직 항목이 없어요. 날짜별 지출을 추가해보세요.</div>';
    }
    else {
        const byDate = new Map();
        state.budgetItems.forEach((item, idx) => {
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
        const idx = Number(btn.dataset.budgetDel);
        const removed = state.budgetItems[idx];
        const snapshot = state.budgetItems.map(item => ({ ...item }));
        state.budgetItems.splice(idx, 1);
        state.budgetEditIdx = null;
        scheduleBudgetSync();
        renderBudget();
        showUndoToast(`"${removed?.name || '항목'}"을(를) 삭제했어요.`, () => {
            state.budgetItems = snapshot;
            scheduleBudgetSync();
            renderBudget();
        });
    });
    list.querySelectorAll('[data-budget-edit]').forEach(btn => btn.onclick = () => {
        const idx = Number(btn.dataset.budgetEdit);
        const item = state.budgetItems[idx];
        if (!item)
            return;
        state.budgetEditIdx = idx;
        state.budgetDateDefault = null; // 항목 날짜는 직접 고른 값처럼 유지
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
document.getElementById('budgetDate')?.addEventListener('change', () => {
    state.budgetDateDefault = null; // 직접 고른 날짜는 날짜가 바뀌어도 유지
});
document.addEventListener('visibilitychange', () => {
    if (!document.hidden)
        refreshBudgetDateDefault();
});
setInterval(refreshBudgetDateDefault, 60000);
document.getElementById('budgetCap')?.addEventListener('input', (e) => {
    state.budgetCap = Number(e.target.value) || 0;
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
    if (state.budgetEditIdx !== null && state.budgetItems[state.budgetEditIdx]) {
        state.budgetItems[state.budgetEditIdx] = { name, amount, date: date || undefined };
        state.budgetEditIdx = null;
        const addBtn = document.getElementById('budgetAddBtn');
        if (addBtn)
            addBtn.textContent = '추가';
        toast('항목을 수정했어요.');
    }
    else {
        state.budgetItems.push({ name, amount, date: date || undefined });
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
    state.lodging = cacheGet('lodging');
    state.favRestaurants = normalizeFavNames(cacheGet('favRestaurants') || []);
    state.favPlaces = (cacheGet('favPlaces') || []).filter(id => PLACES.some(p => p.id === id));
    state.favHotels = (cacheGet('favHotels') || []).filter(id => HOTELS.some(h => h.id === id));
    state.daySouvenir = cacheGet('daySouvenir') || [];
    state.checklist = (cacheGet('checklist') || []).map(Boolean);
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
    renderUserSyncNotes();
    drawLodgingMarkers();
    if (state.lodging) {
        const el = document.getElementById('lodgingStatus');
        if (el)
            el.innerHTML = `저장됨: <b style="color:var(--text)">${escapeHtml(state.lodging.name)}</b> — 맛집·관광 카드에 거리가 표시돼요.`;
    }
    // 저장된 토글·선택 복원
    if (cacheGet('routeLine')) {
        const t = document.getElementById('routeLineToggle');
        if (t) {
            t.checked = true;
            setTimeout(drawRouteLines, 800);
        }
    }
    // 맨 위로 버튼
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
function openDetailModal(opts) {
    const modal = document.getElementById('foodModal');
    const sheet = document.getElementById('foodModalSheet');
    if (!modal || !sheet)
        return;
    const closeModal = () => {
        modal.classList.remove('open');
        document.body.style.overflow = '';
        if (state.foodModalEscHandler) {
            document.removeEventListener('keydown', state.foodModalEscHandler);
            state.foodModalEscHandler = null;
        }
    };
    const isFav = opts.fav?.isFav() ?? false;
    sheet.innerHTML = `
      <div class="row">
        <h3 style="flex:1">${opts.titleHtml}</h3>
        ${opts.fav ? `<button class="icon-btn" id="${opts.idPrefix}ModalFav" aria-label="북마크하기" aria-pressed="${isFav}" style="font-size:22px;color:${isFav ? BOOKMARK_COLOR : 'var(--muted)'}">${bookmarkIcon(isFav)}</button>` : ''}
        <button class="icon-btn" id="${opts.idPrefix}ModalClose" aria-label="닫기">✕</button>
      </div>
      ${opts.bodyHtml}
      <div id="reviewSection" style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"></div>`;
    document.getElementById(`${opts.idPrefix}ModalClose`).onclick = closeModal;
    renderReviewSection(opts.reviewTarget);
    if (opts.fav) {
        const favBtn = document.getElementById(`${opts.idPrefix}ModalFav`);
        favBtn.onclick = () => {
            opts.fav.onToggle();
            const nextFav = opts.fav.isFav();
            favBtn.setAttribute('aria-pressed', String(nextFav));
            favBtn.style.color = nextFav ? BOOKMARK_COLOR : 'var(--muted)';
            favBtn.innerHTML = bookmarkIcon(nextFav);
        };
    }
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (state.foodModalEscHandler)
        document.removeEventListener('keydown', state.foodModalEscHandler);
    state.foodModalEscHandler = (e) => { if (e.key === 'Escape')
        closeModal(); };
    document.addEventListener('keydown', state.foodModalEscHandler);
    modal.onclick = (e) => { if (e.target === modal)
        closeModal(); };
}
function openFoodModal(r) {
    openDetailModal({
        idPrefix: 'food',
        titleHtml: r.name,
        fav: { isFav: () => state.favRestaurants.includes(r.name), onToggle: () => toggleFav(r.name) },
        reviewTarget: { type: 'restaurant', id: r.name, name: r.name },
        bodyHtml: `
      <img src="${r.image || GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}" alt="${r.name}" style="width:100%;height:200px;object-fit:cover;border-radius:12px;margin:10px 0" onerror="this.onerror=null;this.src='${GENRE_IMAGES[r.genre] || GENRE_IMAGES['라멘']}'">
      ${metaLine([r.genre, r.area, r.price, r.hours, r.coords ? lodgingDist(r.coords[0], r.coords[1]) : ''])}
      <div data-our-review="${escapeHtml(r.name)}" style="font-size:14px;color:var(--muted);margin-top:8px">${ourReviewHtml(r.name)}</div>
      <p class="desc">${r.desc}</p>
      ${r.wait ? `<div class="wait">⏱ ${r.wait}</div>` : ''}
      ${r.menu ? `<div style="font-size:14px;line-height:1.9;margin-top:8px">${r.menu.map(([m, p]) => `<div style="display:flex;justify-content:space-between"><span>${m}</span><b>${p}</b></div>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:12px">
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.query)}">지도·리뷰 ↗</a>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1${state.lodging ? `&origin=${state.lodging.lat},${state.lodging.lng}` : ''}&destination=${encodeURIComponent(r.query)}&travelmode=transit">${state.lodging ? '숙소에서 길찾기' : '길찾기'} ↗</a>
        <a class="map" target="_blank" rel="noreferrer" href="https://tabelog.com/fukuoka/rstLst/?vs=1&sk=${encodeURIComponent(r.query)}">타베로그 리뷰 ↗</a>
      </div>`,
    });
}
function openHotelModal(h) {
    openDetailModal({
        idPrefix: 'hotel',
        titleHtml: escapeHtml(h.name),
        fav: {
            isFav: () => state.favHotels.includes(h.id),
            onToggle: () => toggleFavHotel(h.id),
        },
        reviewTarget: { type: 'hotel', id: h.id, name: h.name },
        bodyHtml: `
      ${h.image ? `<img src="${h.image}" alt="${escapeHtml(h.name)} 실제 사진" style="width:100%;height:200px;object-fit:cover;border-radius:12px;margin:10px 0" onerror="this.remove()">` : ''}
      ${metaLine([h.type, h.area, h.tier, lodgingDist(h.lat, h.lng)])}
      <div data-hotel-review="${h.id}" style="font-size:14px;color:var(--muted);margin-top:8px">${ourReviewHtml(h.id, 'hotel')}</div>
      <p class="desc">${h.desc}</p>
      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:12px">
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.query)}">지도·예약 ↗</a>
        <a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(h.query)}&travelmode=transit">길찾기 ↗</a>
      </div>`,
    });
}
function openPlaceModal(p) {
    openDetailModal({
        idPrefix: 'place',
        titleHtml: escapeHtml(p.name),
        reviewTarget: { type: 'place', id: p.id, name: p.name },
        bodyHtml: `
    ${PLACE_IMAGES[p.id] ? `<img src="${PLACE_IMAGES[p.id]}" alt="${escapeHtml(p.name)} 실제 사진" style="width:100%;height:200px;object-fit:cover;border-radius:12px;margin:10px 0" onerror="this.remove()">` : ''}
    ${metaLine([p.cat, p.area, '약 ' + fmtTime(p.mins), p.cost ? '¥' + p.cost.toLocaleString() + '~' : '무료', lodgingDist(p.lat, p.lng)])}
    <div data-place-review="${p.id}" style="font-size:14px;color:var(--muted);margin-top:8px">${ourReviewHtml(p.id, 'place')}</div>
    <p class="desc">${p.desc}</p>
    <div class="row" style="margin-top:12px"><a class="map" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.query)}">지도에서 보기 ↗</a></div>`,
    });
}
// ---- Supabase 자체 리뷰·회원 ----
function ourReviewHtml(id, type = 'restaurant') {
    const st = state.reviewStats[type].get(id);
    if (st && st.count > 0) {
        return `${starsHtml(st.avg)} <b style="color:var(--text)">${st.avg.toFixed(1)}</b> <span>우리 리뷰 ${st.count}개</span>`;
    }
    const ready = state.reviewsReady[type];
    if (ready === false)
        return '우리 리뷰 준비 중이에요';
    return '아직 리뷰가 없어요 · 첫 리뷰를 남겨주세요';
}
function refreshOurReviewLines() {
    document.querySelectorAll('[data-our-review]').forEach(el => {
        el.innerHTML = ourReviewHtml(el.dataset.ourReview);
    });
    document.querySelectorAll('[data-hotel-review]').forEach(el => {
        el.innerHTML = ourReviewHtml(el.dataset.hotelReview, 'hotel');
    });
    document.querySelectorAll('[data-place-review]').forEach(el => {
        el.innerHTML = ourReviewHtml(el.dataset.placeReview, 'place');
    });
}
async function loadReviewStats() {
    if (!state.sbClient)
        return;
    try {
        let { data, error } = await state.sbClient.from('reviews').select('restaurant_id,rating,target_type,author_mask');
        if (error) {
            // author_mask/관광 리뷰 SQL 실행 전: 관광 리뷰는 준비 중으로 표시
            state.reviewsReady.place = false;
            const mid = await state.sbClient.from('reviews').select('restaurant_id,rating,target_type');
            if (mid.error) {
                // target_type 컬럼 추가 전: 맛집 리뷰만 동작하고 호텔 리뷰는 준비 중으로 표시
                const fallback = await state.sbClient.from('reviews').select('restaurant_id,rating');
                if (fallback.error)
                    throw fallback.error;
                data = (fallback.data || []).map((row) => ({ ...row, target_type: 'restaurant' }));
                state.reviewsReady.hotel = false;
            }
            else {
                data = mid.data;
                state.reviewsReady.hotel = true;
            }
        }
        else {
            state.reviewsReady.hotel = true;
            state.reviewsReady.place = true;
        }
        state.reviewsReady.restaurant = true;
        Object.keys(state.reviewStats).forEach(t => state.reviewStats[t].clear());
        for (const row of data || []) {
            const stats = state.reviewStats[((row.target_type === 'hotel' || row.target_type === 'place') ? row.target_type : 'restaurant')];
            const cur = stats.get(row.restaurant_id) || { avg: 0, count: 0 };
            cur.avg = (cur.avg * cur.count + Number(row.rating)) / (cur.count + 1);
            cur.count += 1;
            stats.set(row.restaurant_id, cur);
        }
    }
    catch (e) {
        // 테이블 생성 전 등 — 사이트는 그대로 동작
        Object.keys(state.reviewsReady).forEach(t => { state.reviewsReady[t] = false; });
    }
    refreshOurReviewLines();
    if (state.activeFoodSort === 'rating' || state.activeFoodSort === 'reviews')
        renderFood();
    if (state.activeHotelSort === 'rating' || state.activeHotelSort === 'reviews')
        renderHotels();
    if (state.activePlaceSort === 'rating' || state.activePlaceSort === 'reviews')
        renderCatalog();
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
            : '처음이신가요? 이메일과 비밀번호만으로 바로 가입할 수 있어요. 가입하면 맛집·호텔 리뷰와 예산 저장을 쓸 수 있어요.'}</div>
    <form id="authForm" novalidate>
      <label class="auth-label" for="authEmail">이메일</label>
      <input id="authEmail" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="${escapeHtml(keepEmail)}">
      <label class="auth-label" for="authPassword">비밀번호</label>
      <div class="auth-pw-wrap">
        <input id="authPassword" type="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" placeholder="${isLogin ? '비밀번호' : '6자 이상 입력해주세요'}">
        <button type="button" id="authPwToggle" aria-label="비밀번호 보기">보기</button>
      </div>
      ${isLogin ? '' : '<div style="color:var(--muted);font-size:12px;margin:-4px 0 10px">비밀번호는 6자 이상이어야 해요.</div>'}
      <label for="authRemember" style="display:flex;align-items:center;gap:8px;margin:4px 0 12px;font-size:14px;cursor:pointer;min-height:40px">
        <input id="authRemember" type="checkbox" ${rememberLogin() ? 'checked' : ''} style="width:18px;height:18px;flex:0 0 auto">
        <span>로그인 유지</span>
        <span style="color:var(--muted);font-size:12px">해제하면 브라우저를 닫을 때 로그아웃돼요</span>
      </label>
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
        if (state.currentReviewTarget && document.getElementById('reviewSection')) {
            renderReviewSection(state.currentReviewTarget);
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
            if (busy || !state.sbClient)
                return;
            busy = true;
            btn.disabled = true;
            btn.textContent = '보내는 중…';
            try {
                const { error } = await state.sbClient.auth.resend({ type: 'signup', email });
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
            if (!state.sbClient) {
                showMsg('연결 중이에요. 잠시 뒤 다시 시도해주세요.', 'info');
                return;
            }
            setRememberLogin(document.getElementById('authRemember')?.checked !== false);
            busy = true;
            const submit = document.getElementById('authSubmit');
            submit.disabled = true;
            submit.textContent = mode === 'login' ? '로그인 중…' : '가입 중…';
            showMsg('');
            try {
                if (mode === 'login') {
                    const { data, error } = await state.sbClient.auth.signInWithPassword({ email, password });
                    if (error) {
                        showMsg(authErrorKo(error, 'login'));
                        return;
                    }
                    state.sbUser = data.user;
                    afterLogin('로그인했어요 👋');
                }
                else {
                    const { data, error } = await state.sbClient.auth.signUp({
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
                        state.sbUser = data.user;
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
    if (state.authRestoring && !state.sbUser) {
        top.innerHTML = `<button disabled aria-busy="true" style="opacity:.65">확인 중…</button>`;
        return;
    }
    if (state.sbUser) {
        const email = state.sbUser.email || '회원';
        top.innerHTML = `<span class="auth-email" title="${escapeHtml(email)}">👋 ${escapeHtml(email)}</span><button id="authLogout">로그아웃</button>`;
        document.getElementById('authLogout').onclick = async () => {
            try {
                await state.sbClient?.auth.signOut();
            }
            catch (e) { }
            clearStoredAuthSession();
            state.sbUser = null;
            state.budgetSyncNote = '';
            state.userSyncNote = '';
            state.userSyncReady = null;
            state.userSyncUserId = null;
            if (state.userSyncTimer) {
                clearTimeout(state.userSyncTimer);
                state.userSyncTimer = null;
            }
            renderBudget();
            renderUserSyncNotes();
            renderAuthTop();
            if (state.currentReviewTarget && document.getElementById('reviewSection')) {
                renderReviewSection(state.currentReviewTarget);
            }
            toast('로그아웃했어요');
        };
        return;
    }
    top.innerHTML = `<button id="authOpen">로그인</button>`;
    document.getElementById('authOpen').onclick = () => openAuthModal('login');
}
async function renderReviewSection(target) {
    state.currentReviewTarget = target;
    const box = document.getElementById('reviewSection');
    if (!box)
        return;
    box.innerHTML = '<h4 style="margin:0 0 8px">우리 리뷰</h4><div style="color:var(--muted);font-size:13px">불러오는 중…</div>';
    const ready = state.reviewsReady[target.type];
    if (!state.sbClient || ready === false) {
        box.innerHTML = '<h4 style="margin:0 0 8px">우리 리뷰</h4><div style="color:var(--muted);font-size:13px">리뷰 기능을 준비 중이에요. 조금만 기다려주세요.</div>';
        return;
    }
    let rows = [];
    try {
        let { data, error } = await state.sbClient.from('reviews')
            .select('id,user_id,rating,comment,created_at,author_mask')
            .eq('restaurant_id', target.id)
            .eq('target_type', target.type)
            .order('created_at', { ascending: false });
        if (error) {
            // author_mask 컬럼 추가 전: 작성자는 회원***로 표시
            const fallback = await state.sbClient.from('reviews')
                .select('id,user_id,rating,comment,created_at')
                .eq('restaurant_id', target.id)
                .eq('target_type', target.type)
                .order('created_at', { ascending: false });
            if (fallback.error)
                throw fallback.error;
            data = fallback.data;
        }
        rows = data || [];
    }
    catch (e) {
        state.reviewsReady[target.type] = false;
        refreshOurReviewLines();
        box.innerHTML = '<h4 style="margin:0 0 8px">우리 리뷰</h4><div style="color:var(--muted);font-size:13px">리뷰 기능을 준비 중이에요. 조금만 기다려주세요.</div>';
        return;
    }
    const mine = state.sbUser ? rows.find(x => x.user_id === state.sbUser.id) : null;
    const listHtml = rows.length ? rows.map(x => `
    <div style="border-top:1px solid var(--line);padding:9px 0;font-size:14px">
      ${starsHtml(Number(x.rating))} <b>${Number(x.rating).toFixed(1)}</b>
      <span style="color:var(--muted);font-size:12px" data-review-author>${escapeHtml(x.author_mask || '회원***')} · ${new Date(x.created_at).toLocaleDateString('ko-KR')}${state.sbUser && x.user_id === state.sbUser.id ? ' · 내 리뷰' : ''}</span>
      ${state.sbUser && x.user_id === state.sbUser.id ? `<button class="icon-btn" data-review-del="${x.id}" aria-label="내 리뷰 삭제" style="float:right">🗑</button>` : ''}
      <div style="margin-top:3px">${escapeHtml(x.comment || '')}</div>
    </div>`).join('')
        : '<div style="color:var(--muted);font-size:13px">아직 리뷰가 없어요. 첫 리뷰를 남겨보세요.</div>';
    const formHtml = state.sbUser ? `
    <div style="margin-top:12px">
      <div class="row" role="radiogroup" aria-label="별점 (0.5점 단위)" id="reviewStars" style="align-items:center;gap:10px">
        <span id="reviewStarPicker" style="display:inline-flex"></span>
        <b id="reviewStarValue" style="font-size:16px"></b>
        <span style="color:var(--muted);font-size:12px">별의 왼쪽을 누르면 0.5점 단위로 골라요</span>
      </div>
      <div class="row" style="margin-top:6px">
        <input id="reviewComment" type="text" maxlength="200" placeholder="${target.type === 'hotel' ? '한줄평 (예: 방이 깨끗하고 대욕장이 좋았어요)' : target.type === 'place' ? '한줄평 (예: 전망이 좋고 사진 찍기 좋아요)' : '한줄평 (예: 국물이 진하고 교자가 맛있어요)'}" aria-label="한줄평" value="${escapeHtml(mine?.comment || '')}" style="flex:1;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0d1626;color:var(--text)">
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
            const { error } = await state.sbClient.from('reviews').delete().eq('id', btn.dataset.reviewDel);
            if (error) {
                toast('삭제 실패: ' + error.message);
                return;
            }
            toast('리뷰를 삭제했어요');
            await loadReviewStats();
            renderReviewSection(target);
        };
    });
    if (state.sbUser) {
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
            const { error } = await state.sbClient.from('reviews').upsert({ restaurant_id: target.id, target_type: target.type, user_id: state.sbUser.id, rating: picked, comment, author_mask: maskAuthor(state.sbUser.email) }, { onConflict: 'target_type,restaurant_id,user_id' });
            if (error) {
                if (msgEl)
                    msgEl.textContent = /target_type|author_mask|column|schema|check/i.test(String(error.message || ''))
                        ? '리뷰 저장을 준비 중이에요. 잠시 뒤 다시 시도해주세요.'
                        : /rating|check|integer|numeric/i.test(String(error.message || ''))
                            ? '0.5점 단위 저장을 준비 중이에요. 정수 별점으로 다시 시도해주세요.'
                            : '등록 실패: ' + error.message;
                return;
            }
            toast('리뷰를 등록했어요');
            await loadReviewStats();
            renderReviewSection(target);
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
        state.sbClient = mod.createClient(SUPABASE_URL, SUPABASE_KEY, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true,
                storage: authStorage,
            },
        });
        state.sbClient.auth.onAuthStateChange((_event, session) => {
            const prevId = state.sbUser?.id;
            state.sbUser = session?.user || null;
            state.authRestoring = false;
            renderAuthTop();
            if (state.sbUser && state.sbUser.id !== prevId) {
                syncBudgetFromServer();
                syncUserDataFromServer();
            }
            // 토큰 만료·갱신 실패로 세션이 사라져도 조용히 로그아웃 상태로 전환
            if (!state.sbUser) {
                state.budgetSyncNote = '';
                state.userSyncNote = '';
                state.userSyncReady = null;
                state.userSyncUserId = null;
                if (state.userSyncTimer) {
                    clearTimeout(state.userSyncTimer);
                    state.userSyncTimer = null;
                }
                renderBudget();
                renderUserSyncNotes();
            }
        });
        const { data, error } = await state.sbClient.auth.getSession();
        if (error)
            clearStoredAuthSession();
        state.sbUser = error ? null : (data?.session?.user || null);
        state.authRestoring = false;
        renderAuthTop();
        if (state.sbUser) {
            syncBudgetFromServer();
            syncUserDataFromServer();
        }
        await loadReviewStats();
    }
    catch (e) {
        state.authRestoring = false;
        renderAuthTop();
        state.reviewsReady.restaurant = false;
        refreshOurReviewLines();
    }
}
