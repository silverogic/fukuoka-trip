// 공통 유틸·저장소 접근 (main.ts에서 분리, 동작 변경 없음)
import { JP_HOLIDAYS, SUBWAY_TIMETABLE } from './data.js';
import type { Spot } from './data.js';

declare const L: any;

// 로그인 유지: 체크하면 localStorage(재방문에도 유지), 해제하면 sessionStorage(브라우저 종료 시 로그아웃)
export const REMEMBER_LOGIN_KEY = 'fukuoka-remember-login';

export function rememberLogin(): boolean {
  try { return localStorage.getItem(REMEMBER_LOGIN_KEY) !== '0'; } catch (e) { return true; }
}

export function setRememberLogin(v: boolean): void {
  try { localStorage.setItem(REMEMBER_LOGIN_KEY, v ? '1' : '0'); } catch (e) {}
}

export const authStorage = {
  getItem(key: string): string | null {
    try { return (rememberLogin() ? localStorage : sessionStorage).getItem(key); } catch (e) { return null; }
  },
  setItem(key: string, value: string): void {
    try {
      const primary = rememberLogin() ? localStorage : sessionStorage;
      const other = rememberLogin() ? sessionStorage : localStorage;
      primary.setItem(key, value);
      other.removeItem(key); // 반대쪽에 남은 옛 세션이 되살아나지 않게
    } catch (e) {}
  },
  removeItem(key: string): void {
    try { localStorage.removeItem(key); sessionStorage.removeItem(key); } catch (e) {}
  },
};

export function clearStoredAuthSession(): void {
  try {
    for (const store of [localStorage, sessionStorage]) {
      Object.keys(store).filter(k => k.startsWith('sb-') && k.endsWith('-auth-token'))
        .forEach(k => store.removeItem(k));
    }
  } catch (e) {}
}

export function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (ch) => (
    ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;'
  ));
}

// ---- 북마크 아이콘 (선택=채움, 미선택=외곽선) ----
export const BOOKMARK_COLOR = '#38bdf8';

export function bookmarkIcon(filled: boolean, size = 20): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/></svg>`;
}

export function bookmarkPinIcon(): any {
  return L.divIcon({ className: '', html: '<div style="background:#0068b7;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.5)"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/></svg></div>', iconSize: [30, 30] });
}

// ---- 노선 색 (공식 라인컬러) ----
// 공항선 주황 / 하코자키선 파랑 / 나나쿠마선 초록 / 산요 신칸센 남색(JR 서일본 블루 계열, 하코자키선과 구분) /
// 가고시마 본선 빨강(JR큐슈 라인컬러, 모지코~하카타 구간 노선 기호 JA).
// 색만으로 구분하지 않게 노선명 텍스트를 함께 쓴다.
export const SUBWAY_LINES = [
  { key: '공항선', jp: '空港線', symbol: 'K', color: '#f68b1e' },
  { key: '하코자키선', jp: '箱崎線', symbol: 'H', color: '#0075c2' },
  { key: '나나쿠마선', jp: '七隈線', symbol: 'N', color: '#009944' },
  { key: '산요 신칸센', jp: '山陽新幹線', symbol: '新', color: '#0b3d91' },
  { key: '가고시마 본선', jp: '鹿児島本線', symbol: 'JA', color: '#e60012' },
] as const;

export function subwayLinesIn(text: string): typeof SUBWAY_LINES[number][] {
  // "공항·하코자키선"처럼 줄여 쓴 표기와 "신칸센" 단독 표기도 잡는다
  return SUBWAY_LINES.filter(l =>
    text.includes(l.key) || text.includes(l.jp) ||
    (l.key === '공항선' && /공항[·・]/.test(text)) ||
    (l.key === '산요 신칸센' && /신칸센|新幹線/.test(text)));
}

export function lineBadge(l: typeof SUBWAY_LINES[number]): string {
  return `<span style="display:inline-flex;align-items:center;gap:5px;background:${l.color};color:#fff;border-radius:999px;padding:2px 9px 2px 3px;font-size:12px;font-weight:700;vertical-align:middle"><span style="background:#fff;color:${l.color};border-radius:50%;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;font-size:${l.symbol.length > 1 ? 8 : 11}px;font-weight:800">${l.symbol}</span>${l.key}</span>`;
}

export function lineBadges(text: string): string {
  return subwayLinesIn(text).map(lineBadge).join(' ');
}

export function stationLineText(stationName: string): string {
  // 하카타처럼 노선별로 항목이 나뉜 환승역은 모든 노선을 모은다
  const base = stationName.replace(/\s*\(.*\)$/, '');
  const lines = SUBWAY_TIMETABLE
    .filter(s => s.name.replace(/\s*\(.*\)$/, '') === base)
    .map(s => s.line);
  return [...new Set(lines)].join(' ');
}

export function lineDots(text: string): string {
  return subwayLinesIn(text).map(l =>
    `<span title="${l.key}" aria-label="${l.key}" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${l.color};margin-right:3px;vertical-align:middle"></span>`).join('');
}

export function fmtTime(mins: number): string {
  const h = Math.floor(mins/60), m = mins%60;
  return h ? (m ? `${h}시간 ${m}분` : `${h}시간`) : `${m}분`;
}

// 카드 메타 한 줄 텍스트 (태그 상자 대신 점 구분)
export function metaLine(parts: (string | false | undefined)[]): string {
  const items = parts.filter(Boolean) as string[];
  return items.length ? `<div class="meta-line">${items.join(' · ')}</div>` : '';
}

// 가로 스크롤 칩에서 선택 칩이 보이게 (페이지 세로 스크롤은 건드리지 않음)
export function scrollSelectedChip(container: HTMLElement | null): void {
  const on = container?.querySelector<HTMLElement>('.chip.on');
  if (!container || !on) return;
  container.scrollLeft = on.offsetLeft - (container.clientWidth - on.offsetWidth) / 2;
}

// ---- 교통편 검색 ----
export function haversineKm(a: Spot, b: Spot): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ---- localStorage 캐시 & UX ----
export function cacheGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem('fukuoka-cache:' + key);
    if (!raw) return null;
    const { at, ttl, data } = JSON.parse(raw);
    if (Date.now() - at > ttl) return null;
    return data as T;
  } catch { return null; }
}

export function cacheSet(key: string, data: unknown, ttlMs: number): void {
  try { localStorage.setItem('fukuoka-cache:' + key, JSON.stringify({ at: Date.now(), ttl: ttlMs, data })); } catch {}
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
// actionLabel/onAction을 주면 토스트에 버튼(예: 되돌리기)이 붙고, 그만큼 오래 떠 있는다.
export function toast(msg: string, opts?: { actionLabel?: string; onAction?: () => void; duration?: number }): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = '';
  const span = document.createElement('span');
  span.textContent = msg;
  el.appendChild(span);
  if (opts?.actionLabel && opts.onAction) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = opts.actionLabel;
    btn.onclick = () => {
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      el.classList.remove('show');
      opts.onAction!();
    };
    el.appendChild(btn);
  }
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.remove('show'); toastTimer = null; }, opts?.duration ?? 2200);
}

export function priceMin(price: string): number { const m = price.replace(/,/g, '').match(/\d+/); return m ? Number(m[0]) : 99999; }

// 영업시간 문자열로 지금 영업 중인지 판정 (후쿠오카 현지 JST 기준, 자정 넘김·요일 표기 대응)
export function isOpenNow(hours: string): boolean {
  if (hours.includes('24시간')) return true;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const day = weekdayMap[parts.find(p => p.type === 'weekday')?.value ?? ''] ?? new Date().getDay();
  const hour = Number(parts.find(p => p.type === 'hour')?.value ?? '0') % 24;
  const minute = Number(parts.find(p => p.type === 'minute')?.value ?? '0');
  const mins = hour * 60 + minute;
  const dayIdx: Record<string, number> = { '일': 0, '월': 1, '화': 2, '수': 3, '목': 4, '금': 5, '토': 6 };
  for (const seg of hours.split('·')) {
    const closed = seg.match(/\(([일월화수목금토]) 휴무\)/);
    if (closed && dayIdx[closed[1]] === day) continue;
    if (seg.includes('평일') && (day === 0 || day === 6)) continue;
    if (seg.includes('주말') && day !== 0 && day !== 6) continue;
    const range = seg.match(/([일월화수목금토])~([일월화수목금토])/);
    if (range) {
      const a = dayIdx[range[1]], b = dayIdx[range[2]];
      const inRange = a <= b ? (day >= a && day <= b) : (day >= a || day <= b);
      if (!inRange) continue;
    } else {
      const single = seg.trim().match(/^([일월화수목금토])\s/);
      if (single && dayIdx[single[1]] !== day) continue;
    }
    const m = seg.match(/(\d{1,2}):(\d{2})~(\d{1,2}):(\d{2})/);
    if (m) {
      const start = Number(m[1]) * 60 + Number(m[2]);
      let end = Number(m[3]) * 60 + Number(m[4]);
      if (end <= start) end += 24 * 60;
      if ((mins >= start && mins < end) || (mins + 24 * 60 >= start && mins + 24 * 60 < end)) return true;
    } else if (seg.includes('심야')) {
      const m2 = seg.match(/(\d{1,2}):(\d{2})~심야/);
      if (m2 && mins >= Number(m2[1]) * 60 + Number(m2[2])) return true;
    }
  }
  return false;
}

// 5점 만점 별 표시 (0.5 단위 반개 별 포함, 평균값은 비율만큼 채움)
export function starsHtml(value: number, size = 15): string {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return `<span role="img" aria-label="${value.toFixed(1)}점" style="position:relative;display:inline-block;font-size:${size}px;line-height:1;letter-spacing:2px;color:var(--muted)"><span>★★★★★</span><span style="position:absolute;left:0;top:0;overflow:hidden;width:${pct}%;color:#38bdf8;white-space:nowrap">★★★★★</span></span>`;
}

// ---- 지하철 다음 열차 (시간표 오픈데이터, JST 기준) ----
export function decodeTimes(enc: string): number[] {
  const [first, rest] = enc.split(':');
  const times = [Number(first)];
  let cur = Number(first);
  for (const ch of rest || '') { cur += ch.charCodeAt(0) - 35; times.push(cur); }
  return times;
}

export function jstNow(): { dateStr: string; dow: number; mins: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find(p => p.type === t)?.value || '';
  const dowMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    dateStr: `${get('year')}-${get('month')}-${get('day')}`,
    dow: dowMap[get('weekday')] ?? 1,
    mins: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export function subwayDayType(dateStr: string, dow: number): 'weekday' | 'friday' | 'saturday' | 'holiday' {
  const md = dateStr.slice(5);
  // 연말연시(12/30~1/3)는 휴일 다이어로 운행
  if (md >= '12-30' || md <= '01-03') return 'holiday';
  if (dow === 0 || JP_HOLIDAYS.has(dateStr)) return 'holiday';
  if (dow === 6) return 'saturday';
  if (dow === 5) return 'friday';
  return 'weekday';
}

export function fmtMins(m: number): string {
  const h = Math.floor(m / 60) % 24, mm = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

// ---- 공유 링크 (숙소·북마크 합치기) ----
export function shareLink(params: Record<string, string>): string {
  const u = new URL(location.href);
  u.search = '';
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  return u.toString();
}

export async function copyShare(text: string): Promise<void> {
  try { await navigator.clipboard.writeText(text); toast('복사되었습니다. 링크를 보내주세요.'); }
  catch { prompt('공유 링크를 복사하세요', text); }
}

// 리뷰 작성자 마스킹: 이메일 골뱅이 앞 첫 글자만 남기고 뒤는 *** (예: v***)
export function maskAuthor(email: string | null | undefined): string {
  const local = String(email || '').split('@')[0].trim();
  if (!local) return '회원***';
  return local[0] + '***';
}
