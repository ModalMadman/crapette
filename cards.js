/* Shared by Solitaire and Crapette: FreeCell's cards, its gliding moves and its touch rule (one tap moves a card; a slip under 50 px is still a tap; a longer slide drags). */
window.CARDS = (() => {
  const SU = ['\u2663\uFE0E', '\u2666\uFE0E', '\u2665\uFE0E', '\u2660\uFE0E'], RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const suit = c => c % 4, rank = c => (c % 52) >> 2, red = c => suit(c) === 1 || suit(c) === 2, GLIDE = 240, $ = id => document.getElementById(id);
  const html = (c, attrs = '', cls = '') => { const r = RK[rank(c)], s = SU[suit(c)], f = rank(c) >= 10; return `<div class="card${red(c) ? ' r' : ''} ${cls}" data-c="${c}" ${attrs}><span class="i">${r}<b>${s}</b></span><span class="c${f ? ' f' : ''}">${f ? r : s}</span></div>`; };
  const back = (attrs = '', cls = '') => `<div class="card bk ${cls}" ${attrs}></div>`;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // draws the table; cards that changed place glide there from where they were
  function glide(draw, from) {
    const old = {}; if (!calm) document.querySelectorAll('#table .card[data-c]').forEach(e => { old[e.dataset.c] = e.getBoundingClientRect(); });
    Object.assign(old, from || {}); draw(); if (calm) return;
    document.querySelectorAll('#table .card[data-c]').forEach(e => {
      const o = old[e.dataset.c]; if (!o) return; const n = e.getBoundingClientRect(), dx = o.left - n.left, dy = o.top - n.top; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      const p = e.closest('[data-t]:not(.card)'); e.classList.add('moving'); if (p) p.style.zIndex = 20;
      const a = e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: GLIDE, easing: 'cubic-bezier(.25,.8,.25,1)' });
      a.onfinish = a.oncancel = () => { e.classList.remove('moving'); if (p) p.style.zIndex = ''; };
    });
  }
  const nope = e => { if (!e) return; e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); };
  const clear = () => { $('table').classList.remove('hinting'); document.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); };
  const hint = (...els) => { clear(); els.forEach(e => e && e.classList.add('hint')); $('table').classList.add('hinting'); };
  // o: src(card element) gives a source or null, can(src, dst), tap(src), drop(src, dst, from), other(element) for taps elsewhere, ready()
  function touch(o) {
    const g = document.createElement('div'); g.id = 'ghost'; document.body.append(g); let d = null, quiet = 0;
    const zone = (x, y) => { for (const e of document.elementsFromPoint(x, y)) { const z = e.closest('[data-t]'); if (z && !g.contains(z)) return { t: z.dataset.t, i: +z.dataset.i || 0 }; } return null; };
    document.addEventListener('pointerdown', e => {
      if (e.button || d || !e.target.closest('#table')) return; clear(); if (!o.ready() || Date.now() < quiet) return;
      const z = e.target.closest('[data-t]'); if (!z) return; let card = e.target.closest('.card[data-c]'); if (card && o.grab) card = o.grab(card); const src = card && o.src(card);
      const r = (card || z).getBoundingClientRect(); d = { id: e.pointerId, src, z, card, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, on: false };
    });
    document.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id || !d.src) return;
      if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 50) {
        d.on = true; const all = d.src.t === 'col' ? [...d.card.parentElement.querySelectorAll('.card[data-c]')].slice([...d.card.parentElement.querySelectorAll('.card[data-c]')].indexOf(d.card)) : [d.card], r0 = d.card.getBoundingClientRect(), cs = getComputedStyle(d.card);
        g.style.setProperty('--cw', r0.width + 'px'); g.style.setProperty('--ch', r0.height + 'px'); g.style.setProperty('--r', cs.borderTopLeftRadius);
        g.innerHTML = all.map(c => { const n = c.cloneNode(true); n.style.cssText = `top:${c.getBoundingClientRect().top - r0.top}px;left:0`; return n.outerHTML; }).join(''); all.forEach(c => { c.style.visibility = 'hidden'; });
      }
      if (d.on) { g.style.transform = `translate(${e.clientX - d.dx}px,${e.clientY - d.dy}px)`; document.querySelectorAll('.drop').forEach(q => q.classList.remove('drop')); const t = zone(e.clientX, e.clientY); if (t && o.can(d.src, t)) document.querySelector(`[data-t="${t.t}"][data-i="${t.i}"]:not(.card)`)?.classList.add('drop'); }
    });
    const end = e => {
      if (!d || e.pointerId !== d.id) return; const q = d; d = null; document.querySelectorAll('.drop').forEach(x => x.classList.remove('drop'));
      if (q.on) { const from = {}; g.querySelectorAll('.card').forEach(x => { from[x.dataset.c] = x.getBoundingClientRect(); }); g.innerHTML = ''; const t = e.type === 'pointerup' && zone(e.clientX, e.clientY); quiet = Date.now() + GLIDE + 150; o.drop(q.src, t && o.can(q.src, t) ? t : null, from); return; }
      if (e.type !== 'pointerup') return; quiet = Date.now() + GLIDE + 150;
      if (q.src) o.tap(q.src, q.card); else o.other(q.z, q.card);
    };
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  }
  return { SU, suit, rank, red, html, back, shuffle, glide, nope, hint, clear, touch, GLIDE, $ };
})();
