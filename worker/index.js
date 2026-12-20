// The build prepends a manifest of this portfolio's public files.
const empty = status => new Response(null, {status, headers:{'Cache-Control':'no-store'}});

export async function recordVisit(request, store, path) {
  if (request.method !== 'POST') return empty(405);
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) return empty(403);
  const day = new Date().toISOString().slice(0,10);
  const location = request.headers.get('x-vercel-ip-country') || request.cf?.country || '';
  const country = /^[A-Z]{2}$/.test(location) && location !== 'XX' ? location : 'Unknown';
  if (path === '/api/view') {
    if (request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') return empty(204);
    await store.view(day, country);
    return empty(204);
  }
  if (!request.headers.get('Content-Type')?.startsWith('text/plain')) return empty(415);
  if (Number(request.headers.get('Content-Length')) > 320 || !request.body) return empty(400);
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0, value = '';
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > 320) { await reader.cancel(); return empty(400); }
    value += decoder.decode(chunk.value,{stream:true});
  }
  const name = (value + decoder.decode()).trim();
  if (!name || name.length > 80 || /[\u0000-\u001f\u007f]/u.test(name)) return empty(400);
  await store.hello(day, country, name);
  return empty(204);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/view' || path === '/api/hello') {
      try { return await recordVisit(request, env, path); }
      catch { return empty(503); }
    }
    if (!['GET','HEAD'].includes(request.method)) return empty(405);
    const key = path === '/' ? '/index.html' : path;
    if (!Object.hasOwn(assets,key)) return empty(404);
    const [type, data] = assets[key];
    const body = request.method === 'HEAD' ? null : Uint8Array.from(atob(data), c => c.charCodeAt(0));
    return new Response(body, {headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
  }
};
