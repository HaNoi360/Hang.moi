export default {
  async fetch(request, env) {
    const { origin, pathname } = new URL(request.url);
    const res = await env.ASSETS.fetch(request);
    if (pathname === '/sitemap.xml' && !(res.headers.get('content-type') || '').includes('xml')) {
      const js = await (await env.ASSETS.fetch(origin + '/s/tim.js')).text();
      const list = JSON.parse(js.slice(js.indexOf('=') + 1, -1));
      const urls = ['', ...list.map(p => p.u.replace(/^\.\.\/|\.html$/g, ''))];
      return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + urls.map(u => `<url><loc>${origin}/${u}</loc></url>`).join('') + '</urlset>', { headers: { 'content-type': 'application/xml' } });
    }
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
    const abs = attr => ({ element(el) {
      const v = el.getAttribute(attr);
      if (v && v.startsWith('/') && !v.startsWith('//')) el.setAttribute(attr, origin + v);
    } });
    return new HTMLRewriter()
      .on('meta[property="og:image"]', abs('content'))
      .on('meta[property="og:url"]', abs('content'))
      .on('link[rel="canonical"]', abs('href'))
      .transform(res);
  }
};