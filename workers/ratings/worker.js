// 후쿠오카 여행 정보 프록시
// GET ?q=식당검색어          → 평점 (현재 소스 차단 시 null, 정적 값 폴백)
// GET ?type=status           → JR큐슈·후쿠오카 지하철·니시테츠 운행 상태 (각각 normal/alert/unknown)
// GET ?type=train            → JR 큐슈 운행 정보 페이지 상태 (구버전 호환)
// GET ?type=route&from=&to=  → Yahoo!路線情報 경로 (최대 3건, 구간별 승강장 포함)
// GET ?type=overpass&lat=&lng=&kind=hotel|convenience → 주변 시설 (캐시)

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; fukuoka-trip/1.0)' };

// 각 소스는 실패해도 전체가 죽지 않게 개별 처리하고, 확인이 안 되면 unknown으로 둔다.
// (거짓 "정상 운행" 표시 금지)
async function jrStatus() {
  try {
    const res = await fetch('https://www.jrkyushu.co.jp/trains/info/fukuoka.html', { headers: UA });
    if (!res.ok) return { state: 'unknown', note: `공식 페이지 응답 ${res.status}` };
    const html = await res.text();
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    if (/遅れが出ています|運転を見合わせ|運休しています|遅延が発生/.test(text)) {
      return { state: 'alert', note: '지연·운휴 공지가 있어요' };
    }
    if (/平常通り|通常通り|平常運転/.test(text)) return { state: 'normal', note: '평상 운행 공지' };
    return { state: 'unknown', note: '공식 페이지에서 상태를 확정하지 못했어요' };
  } catch { return { state: 'unknown', note: '공식 페이지에 닿지 못했어요' }; }
}

async function subwayStatus() {
  // 후쿠오카시 지하철 공식 running.json: 공지가 없으면 [], 있으면 title_jp 포함
  try {
    const res = await fetch('https://subway.city.fukuoka.lg.jp/running.json', { headers: UA });
    if (!res.ok) return { state: 'unknown', note: `공식 데이터 응답 ${res.status}` };
    const d = await res.json();
    const title = Array.isArray(d) ? d[0]?.title_jp : d?.title_jp;
    if (title) return { state: 'alert', note: String(title).slice(0, 200) };
    return { state: 'normal', note: '공식 운행 공지 없음 (通常運行)' };
  } catch { return { state: 'unknown', note: '공식 데이터에 닿지 못했어요' }; }
}

async function nishitetsuStatus() {
  // 니시테츠 공식 티커 JS: 이상이 없으면 "異常時に運行状況をご案内します。"
  try {
    const res = await fetch('https://www.nishitetsu.jp/traffic/top_inc.js', { headers: UA });
    if (!res.ok) return { state: 'unknown', note: `공식 데이터 응답 ${res.status}` };
    const js = await res.text();
    const m = js.match(/Trafficlink'\)\.text\('([^']*)'\)/);
    if (!m) return { state: 'unknown', note: '공식 티커 형식이 바뀌었어요' };
    const text = m[1].trim();
    if (!text || text.includes('異常時に')) return { state: 'normal', note: '이상 공지 없음' };
    return { state: 'alert', note: text.slice(0, 200) };
  } catch { return { state: 'unknown', note: '공식 데이터에 닿지 못했어요' }; }
}
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    const type = url.searchParams.get('type');
    const cache = caches.default;
    const cacheKey = new Request(url.toString());
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
    const respond = async (body, ttl = 3600) => {
      const out = new Response(JSON.stringify(body), { headers: { ...cors, 'Cache-Control': `public, max-age=${ttl}` } });
      await cache.put(cacheKey, out.clone());
      return out;
    };
    try {
      if (type === 'status') {
        const [jr, subway, nishitetsu] = await Promise.all([jrStatus(), subwayStatus(), nishitetsuStatus()]);
        return respond({ jr, subway, nishitetsu, fetchedAt: new Date().toISOString() }, 180);
      }
      if (type === 'train') {
        const jr = await jrStatus();
        return respond({ delayed: jr.state === 'alert', state: jr.state, fetchedAt: new Date().toISOString() }, 300);
      }
      if (type === 'overpass') {
        const lat = url.searchParams.get('lat') || '33.590';
        const lng = url.searchParams.get('lng') || '130.420';
        const kind = url.searchParams.get('kind') === 'hotel' ? 'tourism"="hotel' : 'shop"="convenience';
        const query = `[out:json][timeout:20];node["${kind}"](around:2000,${lat},${lng});out body 60;`;
        const res = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: 'data=' + encodeURIComponent(query),
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        const d = await res.json();
        return respond({ elements: d.elements || [] }, 86400);
      }
      if (type === 'events') {
        const res = await fetch('https://www.fukuoka-now.com/en/events/', { headers: { 'User-Agent': 'Mozilla/5.0' } });
        const html = await res.text();
        const titles = [...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)]
          .map((m) => m[1].replace(/<[^>]+>/g, '').trim())
          .filter((t) => t.length > 3)
          .slice(0, 20);
        return respond({ events: titles, source: 'fukuoka-now' }, 21600);
      }
      if (type === 'route') {
        const from = url.searchParams.get('from') || '';
        const to = url.searchParams.get('to') || '';
        const res = await fetch(`https://transit.yahoo.co.jp/search/result?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&shin=1`, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        const html = await res.text();
        const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        const routes = [];
        const re = /ルート \d+ ([0-9:]+) → ([0-9:]+) (?:([0-9]+)時間)?([0-9]+)分 ([0-9,]+) 円 乗換： ([0-9]+) 回/g;
        let m;
        while ((m = re.exec(text)) && routes.length < 3) {
          routes.push({ depart: m[1], arrive: m[2], mins: Number(m[3] || 0) * 60 + Number(m[4]), fare: m[5], transfers: Number(m[6]), segments: [] });
        }
        // 상세 구간에서 노선/행선지/출발·도착역과 승강장([発] N番線)을 뽑는다.
        // 승강장 표기가 없는 구간은 null로 두고 프론트에서 숨긴다.
        const chunks = text.split(/ルート \d+ (?:早 |楽 |安 )*[0-9:]+ 発→ [0-9:]+ 着/).slice(1);
        chunks.slice(0, routes.length).forEach((chunk, i) => {
          const segRe = /([0-9:]+) 発 (\S+) (?:時刻表 )?(?:出口 )?地図 (.+?) ([0-9]+) 駅/g;
          let seg;
          while ((seg = segRe.exec(chunk))) {
            const info = seg[3];
            const pf = info.match(/\[発\] ([\d・]+) 番線/);
            const pt = info.match(/\[着\] ([\d・]+) 番線/);
            const clean = info.replace(/\[発\][\s\S]*$/, '').replace(/当駅始発 ?/, '').trim();
            const parts = clean.split(' ');
            const dest = parts.length > 1 && /行$/.test(parts[parts.length - 1]) ? parts.pop() : '';
            const after = chunk.slice(segRe.lastIndex);
            const arr = after.match(/([0-9:]+) 着(?: [0-9:]+ 発)? (\S+?)(?= 時刻表| 地図| 徒歩| ルート|$)/);
            routes[i].segments.push({
              line: parts.join(' '), dest,
              from: seg[2], depart: seg[1], platformFrom: pf ? pf[1] : null,
              to: arr ? arr[2] : null, arrive: arr ? arr[1] : null, platformTo: pt ? pt[1] : null,
            });
          }
        });
        const lineMatch = text.match(/([\u4e00-\u9fffァ-ヶー]+線) [^ ]+行/);
        return respond({ from, to, routes, line: lineMatch ? lineMatch[1] : null, source: 'yahoo-transit' }, 300);
      }
      if (type === 'geocode') {
        const q = url.searchParams.get('q') || '';
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`, {
          headers: { 'User-Agent': 'fukuoka-trip/1.0 (github.com/silverogic/fukuoka-trip)' },
        });
        const d = await res.json();
        return respond({ results: d.map((x) => ({ name: x.display_name, lat: Number(x.lat), lng: Number(x.lon) })) }, 86400);
      }
      const q = url.searchParams.get('q');
      if (!q) return new Response(JSON.stringify({ error: 'q or type required' }), { status: 400, headers: cors });
      return respond({ q, rating: null, reviews: null, note: 'source blocked' }, 86400);
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), { status: 502, headers: cors });
    }
  },
};
