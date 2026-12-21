// lesto.cc em teletexto. Lê o mesmo conteudo.js do site em cartões e desenha um ecrã de 40 × 25 caracteres.
// Páginas: 100 índice · 101… projetos · 200 sobre · 300 contacto · 400 log · 900 versão em cartões.
// Navegar: escrever o número da página, tocar/clicar numa linha, setas ← → (subpáginas) e ↑ ↓ (página anterior/seguinte), R = revelar foto.
(() => {
  const D = window.LESTO, COLS = 40, BODY = 22;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  let lang = store.get('lesto-lang') === 'en' ? 'en' : 'pt';
  const scr = document.getElementById('scr'), tv = document.getElementById('tv');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = {
    pt: { idx: 'índice', proj: 'projetos', about: 'sobre', contact: 'contacto', log: 'log', soon: 'em breve', cards: 'versão em cartões', with: 'com', photos: 'fotos', photo: 'foto', video: 'vídeo', see: 'ver peça', reveal: 'revelar', hide: 'mosaico', nf: 'página não encontrada', hint: 'escreve o número da página', hintT: 'toca numa linha', tag: 'eletrónica · código · mecânica', who: 'aproximadamente uma pessoa', signal: 'sinal', other: 'EN', wd: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], mo: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] },
    en: { idx: 'index', proj: 'projects', about: 'about', contact: 'contact', log: 'log', soon: 'soon', cards: 'card version', with: 'with', photos: 'photos', photo: 'photo', video: 'video', see: 'see the piece', reveal: 'reveal', hide: 'mosaic', nf: 'page not found', hint: 'type the page number', hintT: 'tap a line', tag: 'electronics · code · mechanics', who: 'approximately one person', signal: 'signal', other: 'PT', wd: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], mo: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'] }
  };
  const tr = (v) => (v && typeof v === 'object' ? v[lang] || v.pt || '' : v || '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chars = (s) => Array.from(String(s));
  const fit = (s, n) => { const c = chars(s); return c.length > n ? c.slice(0, n - 1).join('') + '…' : s; };

  // ---- blocos de construção: segmento (texto + cores) e linha (40 células) ----
  // seg('texto', 'c') = ciano sobre o fundo da linha; seg('texto', 'b', 'c') = azul sobre ciano; o 4.º argumento são atributos (data-go, href…)
  const seg = (text, fg, bg, attrs) => ({ text: String(text), fg: fg || 'w', bg, attrs: attrs || '' });
  const len = (segs) => segs.reduce((n, s) => n + chars(s.text).length, 0);
  function row(segs, o) {
    o = o || {};
    segs = [].concat(segs || []);
    const pad = COLS - len(segs);
    if (pad > 0) segs.push(seg(' '.repeat(pad), 'w', o.bg));
    const html = segs.map((s) => {
      const c = chars(s.text), tag = /href=/.test(s.attrs) ? 'a' : 'span';
      return `<${tag} class="f${s.fg}${s.bg || o.bg ? ' b' + (s.bg || o.bg) : ''}" style="--n:${c.length}" ${s.attrs}>${c.map((ch) => `<i>${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('')}</${tag}>`;
    }).join('');
    return { n: o.dh ? 2 : 1, html: `<div class="r${o.dh ? ' dh' : ''}${o.bg ? ' b' + o.bg : ''}"${o.go ? ` data-go="${o.go}" role="link" tabindex="0"` : ''}>${html}</div>` };
  }
  const blank = () => row([]);
  const rule = (color) => ({ n: 1, html: `<div class="r"><span class="rule f${color}" style="--n:${COLS}"></span></div>` });
  const center = (text, fg, o) => { const c = chars(text).length, l = Math.max(0, Math.floor((COLS - c) / 2)); return row([seg(' '.repeat(l), 'w'), seg(text, fg)], o); };
  // "título......... 101": linha de índice, clicável
  function entry(label, num, fg, o) {
    o = o || {};
    const w = o.w || 38, lab = fit(label, w - 5), dots = '.'.repeat(Math.max(1, w - chars(lab).length - 4));
    return row([seg(' ', 'w'), seg(lab + dots, fg), seg(' ' + num, o.numFg || 'w')], { go: o.go === undefined ? num : o.go, bg: o.bg, dh: o.dh });
  }
  function wrap(text, w) {
    const out = [];
    String(text).split(/\n\s*\n/).forEach((par, i) => {
      if (i) out.push('');
      let line = '';
      par.replace(/\s+/g, ' ').trim().split(' ').forEach((word) => {
        while (chars(word).length > w) { if (line) { out.push(line); line = ''; } out.push(chars(word).slice(0, w).join('')); word = chars(word).slice(w).join(''); }
        if (chars(line + (line ? ' ' : '') + word).length > w) { out.push(line); line = word; } else line += (line ? ' ' : '') + word;
      });
      if (line) out.push(line);
    });
    return out;
  }
  const lines = (text, fg, w) => wrap(text, w || 38).map((l) => row([seg(' ', 'w'), seg(l, fg)]));

  // ---- mosaicos: logótipo e fotografias ----
  const GLYPH = { l: '100100100100111', e: '111100110100111', s: '111100111001111', t: '111010010010010', o: '111101101101111' };
  function logo() {
    return { n: 3, html: `<div class="r" style="height:calc(var(--lh)*3)"><span style="--n:1;height:100%"></span><span class="mos" style="--n:38;height:100%"><canvas data-logo width="19" height="5" aria-label="lesto" role="img"></canvas></span></div>` };
  }
  function paintLogo(cv) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, 19, 5); g.fillStyle = '#19e6e6';
    'lesto'.split('').forEach((ch, k) => GLYPH[ch].split('').forEach((b, i) => { if (b === '1') g.fillRect(k * 4 + (i % 3), Math.floor(i / 3), 1, 1); }));
  }
  const PHOTO_ROWS = 19;
  function photo(src, alt) {
    return { n: PHOTO_ROWS, html: `<div class="r" style="height:calc(var(--lh)*${PHOTO_ROWS})"><span class="mos" style="--n:40;height:100%" data-act="reveal"><canvas data-photo="${esc(src)}" width="240" height="${PHOTO_ROWS * 9}"></canvas><img src="${esc(src)}" alt="${esc(alt)}" hidden></span></div>` };
  }
  // fotografia → 240 × 171 "pixels" de mosaico em 8 cores (cada canal ligado ou desligado, com difusão de erro)
  function paintPhoto(cv) {
    const im = new Image();
    im.onload = () => {
      const W = cv.width, H = cv.height, g = cv.getContext('2d', { willReadFrequently: true });
      // células de teletexto não são quadradas: compensar para a imagem não ficar esticada
      const cell = cv.clientWidth / W / (cv.clientHeight / H) || 1, ar = im.naturalWidth / im.naturalHeight / cell;
      let w = W, h = W / ar; if (h > H) { h = H; w = H * ar; }
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
      g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      try {
        const d = g.getImageData(0, 0, W, H), p = d.data, f = new Float32Array(W * H * 3);
        for (let i = 0, j = 0; i < p.length; i += 4, j += 3) for (let c = 0; c < 3; c++) f[j + c] = (p[i + c] - 128) * 1.15 + 134;
        // difusão de erro (Floyd–Steinberg): cada canal fica ligado ou desligado e a diferença passa para os pixels vizinhos
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
          const j = (y * W + x) * 3 + c, v = f[j] > 127 ? 255 : 0, e = f[j] - v;
          p[(y * W + x) * 4 + c] = v;
          if (x + 1 < W) f[j + 3] += e * 7 / 16;
          if (y + 1 < H) { if (x > 0) f[j + W * 3 - 3] += e * 3 / 16; f[j + W * 3] += e * 5 / 16; if (x + 1 < W) f[j + W * 3 + 3] += e / 16; }
        }
        g.putImageData(d, 0, 0);
      } catch (e) { cv.nextElementSibling.hidden = false; } // sem acesso aos pixels (ficheiro aberto do disco): mostra a fotografia
    };
    im.src = cv.dataset.photo;
  }

  // ---- páginas ----
  const P = D.projetos || [];
  const numOf = (i) => 101 + i;
  function pageIndex() {
    const t = L[lang], b = [blank(), logo(), blank(), center(t.who, 'y'), center(t.tag, 'w'), rule('m')];
    P.forEach((p, i) => b.push(i === 0 ? entry(p.titulo, numOf(i), 'b', { bg: 'c', numFg: 'b' }) : entry(p.titulo, numOf(i), 'c')));
    b.push(rule('r'));
    b.push(entry(t.about, 200, 'y'), entry(t.contact, 300, 'y'), entry(t.log, 400, 'g'), entry(t.cards, 900, 'w', { numFg: 'm' }));
    return { title: t.idx, screens: [b] };
  }
  function chain(p) {
    const N = p.esquema.nos, by = {}; N.forEach((n) => { by[n.id] = n; });
    const depth = (n) => (n.de ? depth(by[n.de]) + 1 : 0), kids = (id) => N.filter((n) => n.de === id), out = [];
    const walk = (n) => { const d = depth(n); out.push(row([seg(' ' + '  '.repeat(d) + (d ? '> ' : ''), 'm'), seg(fit(tr(n.t), 34 - d * 2), d ? 'w' : 'y'), seg(n.via ? ' ' + n.via : '', 'g')])); kids(n.id).forEach(walk); };
    N.filter((n) => !n.de).forEach(walk);
    return out;
  }
  function pageProject(i) {
    const t = L[lang], p = P[i], rows = [blank()];
    wrap(p.titulo, 38).forEach((l) => rows.push(row([seg(' ', 'w'), seg(l, 'y')], { dh: true })));
    rows.push(rule('c'));
    const loc = fit(p.local || '', 24), dt = tr(p.data);
    rows.push(row([seg(' ', 'w'), seg(loc, 'c'), seg(' '.repeat(Math.max(1, 38 - chars(loc).length - chars(dt).length)), 'w'), seg(dt, 'c')]));
    if (tr(p.tipo)) rows.push(...lines(tr(p.tipo), 'w'));
    if (p.com) rows.push(...lines(t.with + ' ' + p.com, 'g'));
    if (tr(p.texto)) rows.push(blank(), ...lines(tr(p.texto), 'w'));
    if (p.esquema) rows.push(blank(), row([seg(' ', 'w'), seg(t.signal + ' 1/' + (p.esquema.cada === 60 ? 'min' : p.esquema.cada + 's'), 'c')]), ...chain(p));
    rows.push(blank());
    const ph = p.fotos || [];
    if (p.link) rows.push(row([seg(' ', 'w'), seg(t.see + ' >', 'm', null, `href="${esc(p.link)}" target="_blank" rel="noopener"`)]));
    (p.videos || []).forEach((v, k) => rows.push(row([seg(' ', 'w'), seg(t.video + ' ' + (k + 1) + ' >', 'm', null, `href="${esc(v)}" target="_blank" rel="noopener"`)])));
    // partir o texto em ecrãs e acrescentar um ecrã por fotografia
    const screens = []; let cur = [], used = 0;
    rows.forEach((r) => { if (used + r.n > BODY - 1) { screens.push(cur); cur = []; used = 0; } cur.push(r); used += r.n; });
    screens.push(cur);
    const first = screens.length;
    if (ph.length) screens[0].push(row([seg(' ', 'w'), seg(t.photos + ' ' + ph.length + ' >', 'y', null, `data-sub="${first + 1}"`)]));
    ph.forEach((src, k) => screens.push([row([seg(' ', 'w'), seg(t.photo + ' ' + (k + 1) + '/' + ph.length, 'c'), seg(' '.repeat(Math.max(1, 38 - chars(t.photo + ' ' + (k + 1) + '/' + ph.length).length - chars(t.reveal).length)), 'w'), seg(t.reveal, 'y', null, 'data-act="reveal" data-label')]), photo(src, p.titulo + ' ' + (k + 1))]));
    return { title: fit(p.titulo, 18), screens };
  }
  function pageAbout() {
    const t = L[lang], b = [blank(), row([seg(' ', 'w'), seg(t.about, 'y')], { dh: true }), rule('c')];
    (tr(D.sobre) || []).forEach((par) => { b.push(...lines(par, 'w'), blank()); });
    b.push(entry(t.contact, 300, 'y'));
    return { title: t.about, screens: [b] };
  }
  function pageContact() {
    const t = L[lang], c = D.contacto || {}, b = [blank(), row([seg(' ', 'w'), seg(t.contact, 'y')], { dh: true }), rule('c')];
    if (tr(c)) b.push(...lines(tr(c), 'w'), blank());
    if (c.email) b.push(row([seg(' ', 'w'), seg(c.email, 'c', null, `href="mailto:${esc(c.email)}"`)], { dh: true }), blank());
    if (c.instagram) b.push(row([seg(' ', 'w'), seg('instagram ', 'w'), seg('@' + c.instagram + ' >', 'm', null, `href="https://instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener"`)]));
    if (c.github) b.push(row([seg(' ', 'w'), seg('github ', 'w'), seg(c.github + ' >', 'm', null, `href="https://github.com/${esc(c.github)}" target="_blank" rel="noopener"`)]));
    return { title: t.contact, screens: [b] };
  }
  function pageLog() {
    const t = L[lang], n = (D.log || []).length;
    return { title: t.log, screens: [[blank(), row([seg(' ', 'w'), seg(t.log, 'y')], { dh: true }), rule('c'), blank(), row([seg(' ', 'w'), seg(n ? String(n) : t.soon + ' _', 'g')])]] };
  }
  function pageNF(n) { const t = L[lang]; return { title: '', screens: [[blank(), blank(), blank(), center('P' + n, 'r', { dh: true }), blank(), center(t.nf, 'w'), blank(), entry(t.idx, 100, 'y')]] }; }
  function build(n) {
    if (n === 100) return pageIndex();
    if (n >= 101 && n < 101 + P.length) return pageProject(n - 101);
    if (n === 200) return pageAbout();
    if (n === 300) return pageContact();
    if (n === 400) return pageLog();
    return pageNF(n);
  }
  const ORDER = () => [100, ...P.map((_, i) => numOf(i)), 200, 300, 400];

  // ---- ecrã ----
  let page = 100, sub = 1, typed = '', timer = 0;
  const pad2 = (v) => String(v).padStart(2, '0');
  function header(showNum) {
    const t = L[lang], d = new Date(), right = `${t.wd[d.getDay()]} ${pad2(d.getDate())} ${t.mo[d.getMonth()]} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    const left = 'P' + (typed ? typed.padEnd(3, '-') : showNum), mid = ' lesto.cc ';
    return row([seg(left, 'w'), seg(mid, 'g'), seg(' '.repeat(Math.max(1, COLS - chars(left + mid + right).length)), 'w'), seg(right, 'y')]).html.replace('class="r', 'id="hd" class="r');
  }
  function render(showNum) {
    const t = L[lang], pg = build(page), total = pg.screens.length;
    sub = Math.max(1, Math.min(total, sub));
    const body = pg.screens[sub - 1].slice(); let used = body.reduce((n, r) => n + r.n, 0);
    while (used < BODY) { body.push(blank()); used++; }
    const touch = matchMedia('(pointer: coarse)').matches, hint = touch ? t.hintT : t.hint;
    const nav = total > 1 ? [seg('<', 'y', null, 'data-act="prev"'), seg(` ${sub}/${total} `, 'w'), seg('>', 'y', null, 'data-act="next"')] : [];
    const status = row([seg(' ', 'w'), seg(hint, 'w'), seg(' '.repeat(Math.max(1, 38 - chars(hint).length - len(nav))), 'w'), ...nav]);
    const fx = [[t.idx, 'r', 100], [t.about, 'g', 200], [t.contact, 'y', 300], [t.other, 'c', 'lang']];
    const fast = row(fx.map(([label, c, go], k) => seg((' ' + label).padEnd(k === 3 ? 7 : 11), c, null, go === 'lang' ? 'data-act="lang"' : `data-go="${go}"`)));
    scr.innerHTML = header(showNum === undefined ? page : showNum) + body.map((r) => r.html).join('') + status.html + fast.html;
    scr.querySelectorAll('canvas[data-logo]').forEach(paintLogo);
    scr.querySelectorAll('canvas[data-photo]').forEach(paintPhoto);
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
    document.title = 'lesto texto — P' + page + (pg.title ? ' ' + pg.title : '');
  }
  function go(n, s) {
    if (n === 900) { location.href = 'index.html'; return; }
    typed = ''; page = n; sub = s || 1;
    const h = '#' + n + (sub > 1 ? '/' + sub : '');
    if (location.hash !== h) history.pushState(null, '', h);
    clearInterval(timer);
    if (still) { render(); return; }
    // "à procura da página": o contador do cabeçalho roda uns instantes antes de a página aparecer
    let k = 0;
    timer = setInterval(() => { k++; if (k > 5) { clearInterval(timer); render(); } else { const hd = document.getElementById('hd'); if (hd) hd.outerHTML = header(Math.max(100, n - 6 + k)); } }, 55);
  }
  function fromHash() { const m = /^#(\d{3})(?:\/(\d+))?$/.exec(location.hash); page = m ? +m[1] : 100; sub = m && m[2] ? +m[2] : 1; typed = ''; render(); }
  const step = (d) => { const total = build(page).screens.length; const s = sub + d; if (s >= 1 && s <= total) go(page, s); };
  const hop = (d) => { const o = ORDER(), i = o.indexOf(page); go(o[(Math.max(0, i) + d + o.length) % o.length]); };
  function reveal() {
    const m = scr.querySelector('.mos img'); if (!m) return;
    m.hidden = !m.hidden;
    const lab = scr.querySelector('[data-label]'); if (lab) { const t = L[lang], txt = (m.hidden ? t.reveal : t.hide).padStart(chars(t.reveal).length); lab.innerHTML = chars(txt).slice(0, +lab.style.getPropertyValue('--n')).map((c) => `<i>${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join(''); }
  }

  scr.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'), s = e.target.closest('[data-sub]'), g = e.target.closest('[data-go]');
    if (e.target.closest('a[href]')) return;
    if (a) { const k = a.dataset.act; if (k === 'prev') step(-1); else if (k === 'next') step(1); else if (k === 'reveal') reveal(); else if (k === 'lang') { lang = lang === 'pt' ? 'en' : 'pt'; store.set('lesto-lang', lang); render(); } }
    else if (s) go(page, +s.dataset.sub);
    else if (g) go(+g.dataset.go);
  });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) { typed += e.key; if (typed.length === 3) go(+typed); else { const hd = document.getElementById('hd'); if (hd) hd.outerHTML = header(page); } }
    else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowDown') hop(1); else if (e.key === 'ArrowUp') hop(-1);
    else if (e.key === 'r' || e.key === 'R') reveal();
    else if (e.key === 'Escape' || e.key === 'i') go(100);
    else if (e.key === 'Enter' && document.activeElement && document.activeElement.dataset.go) go(+document.activeElement.dataset.go);
    else return;
    e.preventDefault();
  });
  // deslizar com o dedo: subpágina seguinte/anterior
  let sx = null;
  scr.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  scr.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); }, { passive: true });
  addEventListener('hashchange', fromHash); addEventListener('popstate', fromHash);
  setInterval(() => { const hd = document.getElementById('hd'); if (hd) hd.outerHTML = header(page); }, 1000);

  // ---- tamanho: 40 × 25 células a encher a janela; a célula vai de estreita (telemóvel ao alto) a larga (4:3, como na televisão) ----
  function size() {
    const vw = innerWidth, vh = innerHeight;
    let lh = Math.floor(vh / 25), ch = Math.min(vw / 40, lh * 0.84);
    if (ch < lh * 0.38) lh = Math.floor(ch / 0.38);
    const root = document.documentElement.style;
    root.setProperty('--lh', lh + 'px'); root.setProperty('--ch', ch.toFixed(3) + 'px');
    // a letra VT323 avança 0,4 em: esticar até à largura da célula
    root.setProperty('--sx', (ch / (lh * 0.4)).toFixed(3));
    scr.querySelectorAll('canvas[data-photo]').forEach(paintPhoto);
  }
  addEventListener('resize', size);
  size(); fromHash();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => render());
})();
