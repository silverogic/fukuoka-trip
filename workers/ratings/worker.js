// 후쿠오카 맛집 평점 프록시: GET ?q=식당검색어 → { rating, reviews }
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const q = url.searchParams.get('q');
    const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    if (!q) return new Response(JSON.stringify({ error: 'q required' }), { status: 400, headers: cors });
    const cache = caches.default;
    const cacheKey = new Request(url.toString());
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
    try {
      const res = await fetch(`https://www.google.com/maps/search/${encodeURIComponent(q)}?hl=ko`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'Accept-Language': 'ko' },
      });
      const html = await res.text();
      const m = html.match(/([0-5]\.\d)\s*점|aria-label="([0-5]\.\d)점|>([0-5]\.\d)</);
      const rating = m ? Number(m[1] || m[2] || m[3]) : null;
      const rm = html.match(/리뷰\s*([\d,]+)개|([\d,]+)\s*reviews/);
      const reviews = rm ? (rm[1] || rm[2]) : null;
      const body = JSON.stringify({ q, rating, reviews, source: 'google-maps', fetchedAt: new Date().toISOString() });
      const out = new Response(body, { headers: { ...cors, 'Cache-Control': 'public, max-age=86400' } });
      await cache.put(cacheKey, out.clone());
      return out;
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), { status: 502, headers: cors });
    }
  },
};
