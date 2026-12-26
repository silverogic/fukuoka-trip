// 후쿠오카 여행 정보 프록시
// GET ?q=식당검색어          → 평점 (현재 소스 차단 시 null, 정적 값 폴백)
// GET ?type=train            → JR 큐슈 운행 정보 페이지 상태
// GET ?type=overpass&lat=&lng=&kind=hotel|convenience → 주변 시설 (캐시)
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
      if (type === 'train') {
        const res = await fetch('https://www.jrkyushu.co.jp/trains/info/fukuoka.html', {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        const html = await res.text();
        const delayed = /遅れ|見合わせ|運休/.test(html);
        return respond({ delayed, fetchedAt: new Date().toISOString() }, 300);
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
        const res = await fetch(`https://transit.yahoo.co.jp/search/result?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        const html = await res.text();
        const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        const routes = [];
        const re = /ルート \d+ ([0-9:]+) → ([0-9:]+) ([0-9]+)分 ([0-9,]+) 円 乗換： ([0-9]+) 回/g;
        let m;
        while ((m = re.exec(text)) && routes.length < 3) {
          routes.push({ depart: m[1], arrive: m[2], mins: Number(m[3]), fare: m[4], transfers: Number(m[5]) });
        }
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
