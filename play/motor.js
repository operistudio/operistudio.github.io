// Pictures come from <name>-img.js as base64 and become blob URLs here.
const IMG = Object.fromEntries(Object.entries(IMG64).map(([k, v]) => [k, URL.createObjectURL(new Blob([Uint8Array.from(atob(v), (c) => c.charCodeAt(0))], { type: { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml' }[k.split('.').pop()] }))]));
const U = (s) => s.replace(/a\/[\w\/-]+\.(?:webp|jpg|png|svg)/g, (m) => IMG[m] || m);
document.getElementById('css').textContent = U(document.getElementById('css').textContent);
// Small runtime that runs the UI screens: templates with {{values}}, sc-if, sc-for, dc-import, and components with state.
const REG = {};
class DCLogic { constructor(p) { this.props = p || {}; } setState(o, cb) { const n = typeof o === 'function' ? o(this.state) : o; if (n) this.state = Object.assign({}, this.state, n); this.__draw && this.__draw(); cb && cb(); } forceUpdate() { this.__draw && this.__draw(); } }
const M = (() => {
  const get = (e, s) => { e = e.trim(); if (e === 'true') return true; if (e === 'false') return false; return e.split('.').reduce((o, k) => o == null ? undefined : o[k], s); };
  const fill = (t, s) => { const m = t.match(/^\s*\{\{([^}]*)\}\}\s*$/); return m ? get(m[1], s) : t.replace(/\{\{([^}]*)\}\}/g, (_, e) => { const v = get(e, s); return v == null ? '' : v; }); };
  const css = (o) => Object.entries(o).map(([k, v]) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) + ':' + v).join(';');
  const kids = (src, s) => { const r = []; for (const c of src.childNodes) { const v = node(c, s); if (v) r.push(v); } return r; };
  function node(n, s) {
    if (n.nodeType === 3) return { k: '#', v: String(fill(n.data, s) ?? '') };
    if (n.nodeType !== 1) return null;
    const t = n.localName;
    if (t === 'sc-if') return { k: 'if', c: fill(n.getAttribute('value'), s) ? kids(n, s) : [] };
    if (t === 'sc-for') return { k: 'for', c: (fill(n.getAttribute('list'), s) || []).map((x) => ({ k: 'it', c: kids(n, { ...s, [n.getAttribute('as')]: x }) })) };
    if (t === 'dc-import') { const p = {}; for (const a of n.attributes) if (!['name', 'hint-size', 'style'].includes(a.name)) p[a.name.replace(/-(.)/g, (_, c) => c.toUpperCase())] = fill(a.value, s); return { k: 'dc', n: String(fill(n.getAttribute('name'), s)), p, st: String(fill(n.getAttribute('style') || '', s)) }; }
    const v = { k: t, ns: n.namespaceURI, a: {}, e: {}, r: null, c: kids(n, s) };
    for (const a of n.attributes) {
      let x = fill(a.value, s);
      if (/^on[a-z]/i.test(a.name)) { if (typeof x === 'function') v.e[a.name.slice(2).toLowerCase()] = x; continue; }
      if (a.name === 'ref') { v.r = x; continue; }
      if (a.name.startsWith('hint-')) continue;
      if (x && typeof x === 'object') x = css(x);
      if (x == null || (typeof x === 'boolean' && !/^aria-|^data-/.test(a.name) && !x)) continue;
      v.a[a.name] = x === true && !/^aria-|^data-/.test(a.name) ? '' : String(x);
    }
    return v;
  }
  const frag = (v) => v.k === 'if' || v.k === 'for' || v.k === 'it';
  const setA = (d, k, x) => { if (k === 'value' && d.localName === 'input') { if (d.value !== x) d.value = x; } else d.setAttribute(k, x.includes('a/') ? U(x) : x); };
  const refs = (v) => { if (typeof v.r === 'function') v.r(v.d); else if (v.r) v.r.current = v.d; };
  function mount(v, par, bef) {
    if (v.k === '#') { v.d = document.createTextNode(v.v); par.insertBefore(v.d, bef); return; }
    if (frag(v)) { v.d = document.createComment(''); par.insertBefore(v.d, bef); v.c.forEach((c) => mount(c, par, v.d)); return; }
    if (v.k === 'dc') { v.i = start(v.n, v.p); v.d = v.i.el; if (v.st) v.d.style.cssText += v.st; par.insertBefore(v.d, bef); v.i.live(); return; }
    const d = v.d = document.createElementNS(v.ns, v.k);
    for (const k in v.a) setA(d, k, v.a[k]);
    d.__e = v.e; for (const k in v.e) listen(d, k);
    v.c.forEach((c) => mount(c, d, null)); refs(v); par.insertBefore(d, bef);
  }
  const listen = (d, k) => { d.__l = d.__l || {}; if (d.__l[k]) return; d.__l[k] = 1; d.addEventListener(k, (ev) => d.__e[k] && d.__e[k](ev)); };
  function drop(v) { if (frag(v)) v.c.forEach(drop); if (v.k === 'dc') v.i.end(); else if (v.c && !frag(v)) v.c.forEach(quiet); v.d.remove(); }
  const quiet = (v) => { if (v.k === 'dc') v.i.end(); else if (v.c) v.c.forEach(quiet); };
  const first = (v) => frag(v) && v.c.length ? first(v.c[0]) : v.d;
  function patch(o, n, par) {
    if (o.k !== n.k || (n.k === 'dc' && o.n !== n.n)) { mount(n, par, first(o)); drop(o); return; }
    n.d = o.d;
    if (n.k === '#') { if (o.v !== n.v) n.d.data = n.v; return; }
    if (frag(n)) { list(o.c, n.c, par, n.d); return; }
    if (n.k === 'dc') { n.i = o.i; if (o.st !== n.st) n.d.style.cssText = n.st; n.i.c.props = { ...n.i.base, ...n.p }; n.i.c.__draw(); return; }
    for (const k in o.a) if (!(k in n.a)) n.d.removeAttribute(k);
    for (const k in n.a) if (o.a[k] !== n.a[k] || k === 'value') setA(n.d, k, n.a[k]);
    n.d.__e = n.e; for (const k in n.e) listen(n.d, k);
    list(o.c, n.c, n.d, null); if (n.r) refs(n);
  }
  function list(os, ns, par, bef) { for (let i = 0; i < Math.max(os.length, ns.length); i++) if (!ns[i]) drop(os[i]); else if (!os[i]) mount(ns[i], par, bef); else patch(os[i], ns[i], par); }
  function start(name, p) {
    const { t, C, base } = REG[name], el = document.createElement('div'); el.className = 'k-' + name;
    const c = new C({ ...base, ...p }); c.state = c.state || {}; c.__el = el; let old = null, on = false, dirty = false, dead = false;
    c.__draw = () => {
      if (dead) return; if (on) { dirty = true; return; } on = true; let g = 0;
      do { dirty = false; const now = kids(t, c.renderVals()); if (old) list(old, now, el, null); else now.forEach((v) => mount(v, el, null)); const was = old; old = now; if (was && c.componentDidUpdate) c.componentDidUpdate(); } while (dirty && ++g < 6);
      on = false;
    };
    c.__draw();
    return { el, c, base: base || {}, live() { c.componentDidMount && c.componentDidMount(); }, end() { dead = true; c.componentWillUnmount && c.componentWillUnmount(); } };
  }
  return { start };
})();

// Stage: scales the screen to the frame.
const PALCO = { w: 1920, h: 1080 };
function abre(name, props, w = 1920, h = 1080) {
  PALCO.w = w; PALCO.h = h;
  const p = document.getElementById('palco'); p.style.width = w + 'px'; p.style.height = h + 'px';
  const i = M.start(name, props); p.append(i.el); i.live(); window.TELA = i.c;
  const fit = () => { const k = Math.min(innerWidth / w, innerHeight / h); p.style.transform = `translate(${(innerWidth - w * k) / 2}px,${(innerHeight - h * k) / 2}px) scale(${k})`; PALCO.k = k; };
  addEventListener('resize', fit); fit();
  document.fonts.ready.then(() => parent.postMessage({ ui: 'ready' }, '*'));
}
addEventListener('message', (e) => { const d = e.data || {}; if (d.go && window.VAI) window.VAI(d.go); });
