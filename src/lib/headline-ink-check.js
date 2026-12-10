// Headline spacing check. Paste into the browser console on any page of the
// site; it lists, for each kind of headline, the clear space between its
// lines and to the text below, assuming the worst letters. Every number
// should be positive. Not shipped to visitors.
// Worst-case ink check: for every headline, assume its lines contain the
// deepest descender (g j p q y) and the tallest ascender (b d f h k l), and
// measure the clear space to the next line and to the text that follows.
(async () => {
  await document.fonts.ready;
  const ctx = document.createElement('canvas').getContext('2d');
  const ink = (el) => {
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const d = ctx.measureText('gjpqy'), a = ctx.measureText('bdfhklT');
    return { size: parseFloat(cs.fontSize), down: d.actualBoundingBoxDescent, up: a.actualBoundingBoxAscent, fd: d.fontBoundingBoxDescent };
  };
  const lines = (el) => {
    const r = document.createRange(); r.selectNodeContents(el);
    const out = [];
    for (const q of r.getClientRects()) { if (q.width < 1) continue; const last = out[out.length - 1]; if (last && Math.abs(last.bottom - q.bottom) < 2) continue; out.push(q); }
    return out;
  };
  const textEl = (el) => { // first element with its own text inside el
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? 1 : 2 });
    const n = w.nextNode(); return n ? n.parentElement : null;
  };
  const nextVisible = (el) => {
    let n = el;
    while (n && n !== document.body) {
      let s = n.nextElementSibling;
      while (s && (getComputedStyle(s).display === 'none' || !s.textContent.trim())) s = s.nextElementSibling;
      if (s) return s; n = n.parentElement;
    }
    return null;
  };
  const res = [];
  const sel = '.hero-title,.grid-page-header h1,.card h2,.detail-main h1,.detail-main h2';
  const seen = new Set();
  for (const h of document.querySelectorAll(sel)) {
    if (getComputedStyle(h).display === 'none' || !h.getClientRects().length) continue;
    const key = h.matches('.hero-title') ? 'hero' : h.matches('.grid-page-header h1') ? 'page h1' : h.matches('.featured h2') ? 'featured h2' : h.matches('.card h2') ? 'card h2' : h.tagName === 'H1' ? 'detail h1' : 'detail h2';
    const k = ink(h), ls = lines(h); if (!ls.length) continue;
    const base = (q) => q.bottom - k.fd;
    let within = Infinity;
    // line spacing is the same whether or not this title wraps
    const lh = parseFloat(getComputedStyle(h).lineHeight);
    within = lh - k.down - k.up;
    let below = Infinity, nextName = '';
    const nx = nextVisible(h), te = nx && textEl(nx);
    if (te) {
      const nk = ink(te), nl = lines(te);
      if (nl.length) { below = (nl[0].bottom - nk.fd - nk.up) - (base(ls[ls.length - 1]) + k.down); nextName = (te.className || te.tagName).toString().split(' ')[0]; }
    }
    const rec = res.find((r) => r.kind === key);
    const row = { kind: key, size: Math.round(k.size), betweenLines: +within.toFixed(1), toNext: +below.toFixed(1), next: nextName };
    if (!rec) res.push(row); else { rec.toNext = Math.min(rec.toNext, row.toNext); rec.betweenLines = Math.min(rec.betweenLines, row.betweenLines); }
  }
  return res.map((r) => `${r.kind} ${r.size}px: lines ${r.betweenLines}px (${(r.betweenLines / r.size).toFixed(2)}em), to ${r.next} ${r.toNext}px (${(r.toNext / r.size).toFixed(2)}em)`);
})()
