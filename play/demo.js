// The UI plays by itself with a ghost cursor until someone touches it.
(() => {
  const css = document.createElement('style');
  css.textContent = '#seta{position:fixed;left:0;top:0;z-index:99;width:clamp(18px,2.4vw,34px);height:clamp(18px,2.4vw,34px);margin:-3px 0 0 -4px;pointer-events:none;opacity:0;transition:transform .75s cubic-bezier(.45,.05,.2,1),opacity .3s}#seta svg{display:block;width:100%;transition:scale .12s;transform-origin:10% 10%}#seta.ap svg{scale:.78}#seta i{position:absolute;left:-18px;top:-18px;width:44px;height:44px;border:4px solid #fff;border-radius:50%;opacity:0}#seta.ap i{animation:toque .45s ease-out}@keyframes toque{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:scale(1.25)}}';
  document.head.append(css);
  const s = document.createElement('div'); s.id = 'seta'; s.innerHTML = '<i></i><svg viewBox="0 0 34 34" aria-hidden="true"><path d="M3 3L30 14.500L18.500 18.500L14 30Z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>'; document.body.append(s);
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let anda = false, dono = false, i = 0, t = 0, x = innerWidth * .55, y = innerHeight * .6;
  const vai = (a, b) => { x = a; y = b; s.style.transform = `translate(${a}px,${b}px)`; };
  const visivel = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight; };
  const acha = (q) => {
    if (q[0] === '.' || q[0] === '[') { const m = q.match(/^(.*?)(?:@(\d+))?$/), l = [...document.querySelectorAll(m[1])].filter(visivel); return l[+m[2] || 0]; }
    return [...document.querySelectorAll('button,[role=button],.tb > div,.b')].filter(visivel).find((b) => (b.getAttribute('aria-label') || b.textContent).trim().toLowerCase().startsWith(q.toLowerCase()));
  };
  const passo = () => {
    clearTimeout(t); if (!anda || dono) return;
    const [q, espera] = DEMO[i % DEMO.length]; i++;
    const e = acha(q); if (!e) { t = setTimeout(passo, 120); return; }
    const r = e.getBoundingClientRect(); vai(r.left + r.width * .56, r.top + r.height * .58); s.style.opacity = 1;
    t = setTimeout(() => { if (!anda || dono) return; s.classList.remove('ap'); void s.offsetWidth; s.classList.add('ap'); const f = e.isConnected ? e : acha(q); if (f) { f.dispatchEvent(new PointerEvent('pointerenter')); f.click(); } t = setTimeout(() => s.classList.remove('ap'), 160); t = setTimeout(passo, espera || 1500); }, 800);
  };
  const para = () => { if (dono) return; dono = true; anda = false; clearTimeout(t); s.style.opacity = 0; parent.postMessage({ ui: 'dono' }, '*'); };
  addEventListener('pointerdown', para, true); addEventListener('keydown', para, true);
  let mx = null; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (mx && Math.hypot(e.screenX - mx[0], e.screenY - mx[1]) > 24) para(); mx = mx || [e.screenX, e.screenY]; }, true);
  addEventListener('message', (e) => { const d = e.data || {}; if (d.go) { dono = true; anda = false; clearTimeout(t); s.style.opacity = 0; } if ('demo' in d && !dono && !calmo) { const era = anda; anda = !!d.demo; if (anda && !era) { vai(innerWidth * .55, innerHeight * .6); t = setTimeout(passo, 900); } if (!anda) { clearTimeout(t); s.style.opacity = 0; } } });
  let ult = ''; setInterval(() => { const k = window.ONDE ? ONDE() : ''; if (k !== ult) { ult = k; parent.postMessage({ ui: 'onde', k }, '*'); } }, 200);
})();
