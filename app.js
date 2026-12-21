(() => {
  const D = window.LESTO;
  const UI = {
    pt: { about: 'sobre', contacts: 'contactos', contact: 'contacto', chess: 'xadrez', xw: 'jogam as brancas', xb: 'jogam as pretas', xm: 'mate em', xl: 'MAIÚSCULAS brancas · minúsculas pretas', reveal: 'revelar', jar: 'em manutenção', loose: 'à solta', jarTip: 'abrir o frasco', shuffle: 'baralhar', align: 'alinhar', top: 'topo', other: 'en', dark: 'modo escuro', light: 'modo claro',
      with: 'com', what: 'o quê', where: 'onde', see: 'ver peça', close: 'fechar', footer: 'eletrónica, programação e sistemas para arte e cultura' },
    en: { about: 'about', contacts: 'contacts', contact: 'contact', chess: 'chess', xw: 'white to move', xb: 'black to move', xm: 'mate in', xl: 'CAPITALS white · small letters black', reveal: 'reveal', jar: 'under maintenance', loose: 'on the loose', jarTip: 'open the jar', shuffle: 'shuffle', align: 'align', top: 'top', other: 'pt', dark: 'dark mode', light: 'light mode',
      with: 'with', what: 'what', where: 'where', see: 'see the work', close: 'close', footer: 'electronics, programming and systems for art and culture' }
  };
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const tr = (v) => (v && typeof v === 'object' ? v[lang] ?? v.pt : v) || '';

  let lang = store.get('lesto-lang') || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
  const theme = 'tt'; // o site passou a ter só o aspeto de teletexto (fundo preto)
  const canvas = $('#canvas'), modal = $('#modal');
  const W = { about: 340, contact: 300, xadrez: 300 };
  // xadrez fora da página principal: o cartão só aparece em lesto.cc/#xadrez
  const XQ = /xadrez/.test(location.hash) ? (window.LESTO_XADREZ || []).filter((q) => q && q.fen) : []; let xShow = false; // problema de xadrez do dia (xadrez.js)
  let pos = {}, z = 10, width = 0, drag = null;

  const ids = () => [...D.projetos.map((_, i) => 'p' + i), 'about', ...(XQ.length ? ['xadrez'] : [])];
  // ordem por data, do mais recente para o mais antigo (lê o ano e o mês de `data.pt`; sem data fica pela ordem do ficheiro)
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const quando = (p) => { const d = String((p.data && p.data.pt) || '').toLowerCase(), y = /(\d{4})/.exec(d), m = MESES.findIndex((k) => d.includes(k)); return y ? +y[1] * 12 + Math.max(0, m) : -1; };
  const byDate = () => D.projetos.map((p, i) => i).sort((a, b) => quando(D.projetos[b]) - quando(D.projetos[a]) || a - b);
  const rank = (id) => byDate().indexOf(+id.slice(1));
  const sorted = () => [...byDate().map((i) => 'p' + i), 'about', ...(XQ.length ? ['xadrez'] : [])];
  const cardW = (id) => Math.min(W[id] || 250, Math.max(200, width - 48));

  const photosOf = (p) => [...(p.foto ? [p.foto] : []), ...(p.fotos || [])].filter(Boolean);
  // vídeos do YouTube: aceita youtu.be/ID, watch?v=ID, shorts/ID e embed/ID
  const ytId = (u) => (String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
  const videosOf = (p) => (p.videos || []).map(ytId).filter(Boolean);
  // aberto como ficheiro (file://) o YouTube recusa o leitor (erro 153, falta o Referer): mostra a miniatura com ligação
  const ytFrame = (id) => location.protocol === 'file:'
    ? `<a class="yt" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" title="YouTube"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="YouTube" loading="lazy"><span>▶</span></a>`
    : `<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  const socials = () => {
    const c = D.contacto;
    return `<div class="socials">${c.github ? `<a href="https://github.com/${esc(c.github)}" target="_blank" rel="noopener">github ${esc(c.github)}</a>` : ''}</div>`;
  };

  // esquema (em vez de foto): caixas ligadas por linhas, desenhado a partir de p.esquema. De "cada" em "cada" segundos
  // (relógio real) sai um impulso do primeiro nó e percorre as ligações até ao fim; no canto, a contagem até ao próximo.
  function schema(p, big) {
    const s = p.esquema, N = s.nos, by = Object.fromEntries(N.map((n) => [n.id, n]));
    const Wd = big ? 520 : 240, fs = big ? 11 : 8.5, bh = big ? 26 : 18, y0 = big ? 44 : 27, dy = big ? 58 : 35, cw = fs * 0.6, padx = big ? 10 : 6;
    const rows = Math.max(...N.map((n) => n.y)), H = y0 + rows * dy + bh / 2 + (big ? 16 : 8);
    const depth = (n) => (n.de ? depth(by[n.de]) + 1 : 0);
    const cx = (n) => Math.round(n.x * Wd), cy = (n) => y0 + n.y * dy, STEP = 0.7;
    let edges = '', boxes = '';
    N.forEach((n) => {
      const d = depth(n), label = tr(n.t), w = Math.round(label.length * cw + padx * 2);
      if (n.de) {
        const a = by[n.de], ya = cy(a) + bh / 2, yb = cy(n) - bh / 2, mid = (ya + yb) / 2;
        const path = `M${cx(a)} ${ya}V${mid}H${cx(n)}V${yb}`;
        edges += `<path class="w" d="${path}"/><path class="pulse" pathLength="1" d="${path}" style="--d:${((d - 1) * STEP + 0.25).toFixed(2)}s"/>`;
        if (big && n.via) edges += `<text class="via" x="${cx(n) + 7}" y="${(cx(a) === cx(n) ? mid : (mid + yb) / 2) + 3.5}">${esc(n.via)}</text>`;
      }
      boxes += `<g class="n" style="--d:${(d * STEP).toFixed(2)}s"><rect x="${cx(n) - w / 2}" y="${cy(n) - bh / 2}" width="${w}" height="${bh}"/><text x="${cx(n)}" y="${cy(n) + fs * 0.36}" text-anchor="middle">${esc(label)}</text></g>`;
    });
    return `<svg class="sch${big ? ' big' : ''}" data-every="${+s.cada || 60}" viewBox="0 0 ${Wd} ${H}" style="font-size:${fs}px" role="img" aria-label="${esc(N.map((n) => tr(n.t)).join(' → '))}"><text class="hud" x="${big ? 12 : 7}" y="${big ? 20 : 13}">1/min</text><text class="hud tm" x="${Wd - (big ? 12 : 7)}" y="${big ? 20 : 13}" text-anchor="end"></text>${edges}${boxes}</svg>`;
  }
  setInterval(() => {
    document.querySelectorAll('svg.sch').forEach((el) => {
      const every = +el.dataset.every * 1000, now = Date.now(), k = Math.floor(now / every), left = Math.ceil((every - (now % every)) / 1000);
      el.querySelector('.tm').textContent = 't−' + String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
      if (el.dataset.k !== String(k)) { el.dataset.k = k; el.classList.remove('go'); el.getBoundingClientRect(); el.classList.add('go'); }
    });
  }, 250);

  // P300: problema de xadrez do dia. Tabuleiro em blocos, peças em letras (MAIÚSCULAS = brancas, minúsculas = pretas); a solução abre com "revelar"
  const xHoje = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % XQ.length; };
  const xPt = (s) => (lang === 'pt' ? s.replace(/[KQRN]/g, (c) => ({ K: 'R', Q: 'D', R: 'T', N: 'C' }[c])) : s);
  function xadrezHTML() {
    const t = UI[lang], k = xHoje(), q = XQ[k], f = q.fen.split(' '), side = f[1] === 'b' ? 'b' : 'w';
    const rows = f[0].split('/').map((r) => r.replace(/\d/g, (n) => ' '.repeat(+n)).split(''));
    let g = '';
    rows.forEach((r, y) => { g += `<i class="xc">${8 - y}</i>`; r.forEach((c, x) => { const w = c !== ' ' && c === c.toUpperCase(); g += `<b class="${(x + y) % 2 ? 'd' : 'l'}${c === ' ' ? '' : w ? ' w' : ' k'}">${c === ' ' ? '' : w ? xPt(c) : xPt(c.toUpperCase()).toLowerCase()}</b>`; }); });
    g += '<i class="xc"></i>' + 'abcdefgh'.split('').map((c) => `<i class="xc">${c}</i>`).join('');
    const m = String(q.sol || '').split(' ').filter(Boolean); let sol = '', n = 1;
    if (side === 'b' && m.length) sol = '1... ' + xPt(m.shift()) + ' ', n = 2;
    for (let i = 0; i < m.length; i += 2) sol += `${n++}. ${xPt(m[i])}${m[i + 1] ? ' ' + xPt(m[i + 1]) : ''} `;
    const p2 = (v) => String(v).padStart(2, '0');
    return `<div class="pad"><div class="tt-hd" aria-hidden="true"><span>P300</span><span>${p2(k + 1)}/${p2(XQ.length)}</span></div><h2>${t.chess}</h2><div class="xb" role="img" aria-label="${esc(q.fen)}">${g}</div><p class="xq">${side === 'w' ? t.xw : t.xb} · ${t.xm} ${+q.mate || 1}</p><p class="xk">${t.xl}</p>${q.de ? `<p class="xd">${esc(tr(q.de))}</p>` : ''}<p class="xs${xShow ? ' on' : ''}"><span class="xr">${t.reveal}</span><span class="xa">${esc(sol.trim())}</span></p></div>`;
  }

  function cardHTML(id) {
    const t = UI[lang];
    if (id === 'xadrez') return xadrezHTML();
    if (id === 'about') {
      const s = D.sobre;
      return `<div class="pad"><div class="tt-hd" aria-hidden="true"><span>P200</span><span></span></div><h2>${t.about}</h2>${(s[lang] || s.pt).map((p) => `<p>${esc(p).replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>')}</p>`).join('')}${socials()}</div>`;
    }
    const p = D.projetos[+id.slice(1)];
    const ph = photosOf(p), vs = videosOf(p);
    const cover = ph[0] || (vs.length ? `https://i.ytimg.com/vi/${vs[0]}/hqdefault.jpg` : '');
    const count = [ph.length > 1 || (ph.length && vs.length) ? ph.length : '', vs.length ? `▶ ${vs.length}` : ''].filter(Boolean).join(' · ');
    return `<div class="pad"><div class="tt-hd" aria-hidden="true"><span>P${101 + rank(id)}</span><span>${esc(tr(p.data))}</span></div>${cover ? `<div class="slides"><canvas class="mos" width="120" height="90" aria-hidden="true"></canvas><img class="on"${p.capaPos ? ` style="object-position:${esc(p.capaPos)}"` : ''} src="${esc(cover)}" alt="${esc(p.titulo)}" draggable="false" loading="lazy">${count ? `<span class="count">${count}</span>` : ''}</div>` : p.esquema ? schema(p) : `<div class="ph">${lang === 'pt' ? 'foto' : 'photo'} · ${esc(p.titulo)}</div>`}<div class="meta"><span>${esc(p.local)}</span><span>${esc(tr(p.data))}</span></div><h3>${esc(p.titulo)}</h3><p class="sm">${esc(tr(p.tipo))}<br><span class="muted">${esc(p.com)}</span></p></div>`;
  }

  // topo em teletexto: logótipo em blocos, "aproximadamente 0,99 pessoa" (o número varia) e data/hora como no cabeçalho de uma página
  const TTG = { l: '100100100100111', e: '111100110100111', s: '111100111001111', t: '111010010010010', o: '111101101101111' };
  const TTD = { pt: [['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']], en: [['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']] };
  // à esquerda do nome, uma pessoa em blocos a quem falta um bloco (o pé direito): "aproximadamente uma pessoa". O bloco em falta pisca, como o "flash" do teletexto
  const TTM = ['10101', '01110', '00100', '01010', '01010'], TTF = [3, 4], TTX = 7;
  const ttLogo = $('#tt-logo').getContext('2d');
  const ttFoot = (on) => { ttLogo.clearRect(TTF[0], TTF[1], 1, 1); if (on) { ttLogo.fillStyle = '#19e6e6'; ttLogo.fillRect(TTF[0], TTF[1], 1, 1); } };
  (() => { const g = ttLogo; g.fillStyle = '#19e6e6'; TTM.forEach((r, y) => r.split('').forEach((b, x) => { if (b === '1') g.fillRect(x, y, 1, 1); })); 'lesto'.split('').forEach((ch, k) => TTG[ch].split('').forEach((b, i) => { if (b === '1') g.fillRect(TTX + k * 4 + (i % 3), Math.floor(i / 3), 1, 1); })); ttFoot(false); })();
  let ttK = 0;
  function ttTick() {
    if (theme !== 'tt') return;
    const d = new Date(), p2 = (v) => String(v).padStart(2, '0'), n = TTD[lang];
    $('#tt-clock').textContent = `${n[0][d.getDay()]} ${p2(d.getDate())} ${n[1][d.getMonth()]} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ttFoot(d.getSeconds() % 4 === 3); // o pé aparece um segundo em cada quatro
    if (ttK++ % 2 === 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let v = 1 + (Math.random() - 0.5) * 0.14; if (Math.round(v * 100) === 100) v = Math.random() < 0.5 ? 0.99 : 1.01;
      $('#tt-n').textContent = v.toFixed(2).replace('.', lang === 'pt' ? ',' : '.');
    }
  }
  setInterval(ttTick, 1000);

  function render() {
    const t = UI[lang];
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
    $('#k-about').textContent = t.about; $('#k-lang').textContent = t.other;
    const en = (D.entrada || {})[lang] || {};
    $('#tt-a').textContent = en.antes || ''; $('#tt-u').textContent = en.unidade || ''; $('#tt-tag').textContent = en.linha || '';
    $('#tt-n').textContent = lang === 'pt' ? '0,99' : '0.99'; ttK = 1; ttTick();
    try { jarText(); } catch (e) { /* na primeira vez o frasco ainda não existe */ }
    $('#f-shuffle').textContent = t.shuffle; $('#f-align').textContent = t.align; $('#f-top').textContent = t.top;
    const ig = (D.contacto || {}).instagram; $('#k-ig').hidden = !ig;
    if (ig) { $('#k-ig').href = 'https://instagram.com/' + ig; $('#k-ig').title = 'instagram @' + ig; $('#k-ig').setAttribute('aria-label', 'instagram @' + ig); }
    canvas.innerHTML = ids().map((id, i) => `<div class="card ${id[0] === 'p' ? 'project' : id}" data-id="${id}" style="--tc:var(--tt${id[0] === 'p' ? i % 5 : id === 'xadrez' ? 2 : 5})">${cardHTML(id)}</div>`).join('');
    canvas.querySelectorAll('.card').forEach((el) => { el.addEventListener('pointerdown', down); el.querySelectorAll('img').forEach((im) => im.addEventListener('load', () => (tidyOn ? tidy() : fitHeight()))); });
    if (Object.keys(pos).length && !tidyOn) place(); else arrange();
    mosaics();
  }

  // tema teletexto: a capa de cada cartão passa a mosaico de 8 cores (difusão de erro); a fotografia aparece ao passar o rato
  function mosaic(cv) {
    const im = cv.nextElementSibling; if (!im || !im.complete || !im.naturalWidth || cv.dataset.ok) return;
    const W = cv.width, H = cv.height, g = cv.getContext('2d', { willReadFrequently: true });
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, op = (im.style.objectPosition || '50% 50%').split(' ').map((v) => parseFloat(v) / 100);
    g.drawImage(im, (W - w) * (isNaN(op[0]) ? 0.5 : op[0]), (H - h) * (isNaN(op[1]) ? 0.5 : op[1]), w, h);
    try {
      const d = g.getImageData(0, 0, W, H), p = d.data, f = new Float32Array(W * H * 3);
      for (let i = 0, j = 0; i < p.length; i += 4, j += 3) for (let c = 0; c < 3; c++) f[j + c] = (p[i + c] - 128) * 1.15 + 134;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
        const j = (y * W + x) * 3 + c, v = f[j] > 127 ? 255 : 0, e = f[j] - v;
        p[(y * W + x) * 4 + c] = v;
        if (x + 1 < W) f[j + 3] += e * 7 / 16;
        if (y + 1 < H) { if (x > 0) f[j + W * 3 - 3] += e * 3 / 16; f[j + W * 3] += e * 5 / 16; if (x + 1 < W) f[j + W * 3 + 3] += e / 16; }
      }
      g.putImageData(d, 0, 0); cv.dataset.ok = '1';
    } catch (e) { cv.hidden = true; } // sem acesso aos pixels (ficheiro aberto do disco): fica a fotografia
  }
  function mosaics() {
    if (theme !== 'tt') return;
    canvas.querySelectorAll('canvas.mos').forEach((cv) => { const im = cv.nextElementSibling; if (im && im.complete) mosaic(cv); else if (im) { im.loading = 'eager'; im.addEventListener('load', () => mosaic(cv), { once: true }); } });
  }

  const CELL = 24;
  function place() {
    canvas.querySelectorAll('.card').forEach((el) => {
      const id = el.dataset.id, p = pos[id]; if (!p) return;
      el.style.width = cardW(id) + 'px';
      // sem inclinação (no teletexto tudo está direito); espalhados, os cartões andam aos saltos de uma célula (CELL), como janelas num ecrã antigo
      const sx = tidyOn ? Math.round(p.x) : Math.round(p.x / CELL) * CELL, sy = tidyOn ? Math.round(p.y) : Math.round(p.y / CELL) * CELL;
      el.style.transform = `translate(${sx}px,${sy}px)`;
      el.style.zIndex = p.z;
    });
    fitHeight();
  }
  function fitHeight() {
    let max = 0;
    canvas.querySelectorAll('.card').forEach((el) => { const p = pos[el.dataset.id]; if (p) max = Math.max(max, p.y + el.offsetHeight); });
    canvas.style.height = Math.max(max + 80, window.innerHeight * 0.7) + 'px';
  }

  function scatter() {
    width = canvas.offsetWidth || window.innerWidth;
    const narrow = width < 640;
    const cols = Math.max(1, Math.floor((width - 32) / 310));
    const cellW = (width - 32) / cols;
    const els = {}; canvas.querySelectorAll('.card').forEach((el) => { els[el.dataset.id] = el; el.style.width = cardW(el.dataset.id) + 'px'; });
    // espalhado, mas com ordem no tempo: o mais recente fica perto do início e por cima; o mais antigo vai para o fundo.
    // (vizinhos trocam de lugar de vez em quando, para não sair sempre igual; o "sobre" entra num sítio ao acaso do início)
    const order = sorted().filter((id) => id !== 'about' && id !== 'xadrez');
    for (let i = 0; i < order.length - 1; i++) if (Math.random() < 0.3) { const t = order[i]; order[i] = order[i + 1]; order[i + 1] = t; i++; }
    order.splice(narrow ? 0 : 1 + Math.floor(Math.random() * Math.min(3, order.length)), 0, 'about');
    if (XQ.length) order.splice(narrow ? 2 : 2 + Math.floor(Math.random() * Math.min(3, order.length - 1)), 0, 'xadrez');
    let rowTop = 32;
    for (let i = 0; i < order.length; i += cols) {
      const row = order.slice(i, i + cols);
      let rowH = 0;
      row.forEach((id, col) => {
        const w = cardW(id), slack = Math.max(0, cellW - w);
        const y = rowTop + Math.random() * (narrow ? 24 : 120);
        pos[id] = { x: Math.max(16, Math.min(width - w - 16, 16 + col * cellW + Math.random() * slack + (narrow ? 0 : (Math.random() - 0.5) * 96))), y, r: 0, z: ++z };
        rowH = Math.max(rowH, y - rowTop + (els[id] ? els[id].offsetHeight : 300));
      });
      rowTop += rowH + (narrow ? 28 : 48);
    }
    // por cima fica o mais recente
    const z0 = z, byAge = sorted(); order.forEach((id) => { pos[id].z = z0 + order.length - byAge.indexOf(id); }); z = z0 + order.length;
    place();
  }
  // arrumado: os mesmos cartões em colunas direitas, sem inclinação, pela ordem do conteúdo (projetos do mais recente para o mais antigo, "sobre" no fim)
  let tidyOn = store.get('lesto-arrumado') === '1';
  function tidy() {
    width = canvas.offsetWidth || window.innerWidth;
    const gap = width < 640 ? 20 : 28, colW = Math.min(250, Math.max(200, width - 48));
    const cols = Math.max(1, Math.floor((width - 32 + gap) / (colW + gap))), left = Math.max(16, (width - (cols * colW + (cols - 1) * gap)) / 2);
    const els = {};
    canvas.querySelectorAll('.card').forEach((el) => { els[el.dataset.id] = el; el.style.width = cardW(el.dataset.id) + 'px'; });
    // linhas direitas: cada linha começa onde acaba o cartão mais alto da anterior
    let col = 0, top = 32, rowH = 0;
    sorted().forEach((id) => {
      const span = Math.min(cols, Math.ceil((cardW(id) + gap) / (colW + gap)));
      if (col + span > cols) { col = 0; top += rowH + gap; rowH = 0; }
      pos[id] = { x: left + col * (colW + gap), y: top, r: 0, z: ++z };
      rowH = Math.max(rowH, els[id] ? els[id].offsetHeight : 300); col += span;
    });
    place();
  }
  const arrange = () => (tidyOn ? tidy() : scatter());

  function clampAll() {
    width = canvas.offsetWidth;
    Object.keys(pos).forEach((id) => { pos[id].x = Math.max(16, Math.min(width - cardW(id) - 16, pos[id].x)); });
    place();
  }

  function bringUp(id) {
    const hd = $('.top').offsetHeight, top = Math.max(0, hd - canvas.getBoundingClientRect().top) + 24;
    const w = cardW(id);
    pos[id] = { ...pos[id], x: Math.max(16, (width - w) / 2 + (Math.random() - 0.5) * 80), y: top, r: 0, z: ++z };
    place();
  }

  // arrastar: rato = imediato; toque = pressão longa (320 ms), toque curto abre / scroll normal
  function down(e) {
    if (e.button) return;
    if (e.target.closest('a')) return;
    const el = e.currentTarget, id = el.dataset.id, p = pos[id];
    const touch = e.pointerType === 'touch';
    const d = drag = { id, el, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false, touch, armed: false };
    if (touch) {
      d.timer = setTimeout(() => {
        if (drag !== d) return;
        d.armed = true; p.z = ++z; el.classList.add('lifted');
        navigator.vibrate && navigator.vibrate(12); place();
      }, 320);
      return;
    }
    e.preventDefault(); p.z = ++z; place();
  }
  window.addEventListener('pointermove', (e) => {
    const d = drag; if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (d.touch && !d.armed) { if (Math.abs(dx) + Math.abs(dy) > 8) { clearTimeout(d.timer); drag = null; } return; }
    if (!d.moved && Math.abs(dx) + Math.abs(dy) > 4) { d.moved = true; d.el.classList.add('lifted'); }
    if (!d.moved) return;
    const p = pos[d.id]; p.x = d.ox + dx; p.y = Math.max(0, d.oy + dy); place();
  });
  const end = (cancel) => () => {
    const d = drag; drag = null; if (!d) return;
    clearTimeout(d.timer); d.el.classList.remove('lifted');
    if (!cancel && !d.moved && !d.armed) { if (d.id[0] === 'p') open(+d.id.slice(1)); else if (d.id === 'about') openAbout(); else if (d.id === 'xadrez') { xShow = !xShow; const s = d.el.querySelector('.xs'); if (s) s.classList.toggle('on', xShow); } }
    place();
  };
  window.addEventListener('pointerup', end(false));
  window.addEventListener('pointercancel', end(true));
  window.addEventListener('touchmove', (e) => { if (drag && drag.armed) e.preventDefault(); }, { passive: false });

  // janela do projeto
  function open(i) {
    const p = D.projetos[i], t = UI[lang];
    const ph = photosOf(p), vs = videosOf(p);
    const texto = tr(p.texto);
    const lead = p.esquema ? schema(p, true) : ph.length ? `<img src="${esc(ph[0])}" alt="${esc(p.titulo)}">` : vs.length ? ytFrame(vs[0]) : `<div class="ph ph-wide">${lang === 'pt' ? 'foto' : 'photo'} · ${esc(p.titulo)}</div>`;
    const rest = [...(ph.length || p.esquema ? vs : vs.slice(1)).map(ytFrame), ...ph.slice(p.esquema ? 0 : 1).map((f) => `<img src="${esc(f)}" alt="" loading="lazy">`)];
    modal.innerHTML = `<article role="dialog" aria-modal="true" aria-label="${esc(p.titulo)}">
      <div class="row"><span>${esc([p.local, tr(p.data)].filter(Boolean).join(' · '))}</span><button class="close" data-close>${t.close}</button></div>
      <h2>${esc(p.titulo)}</h2>
      <p class="facts">${[esc(tr(p.tipo)), [esc(p.com), p.link ? `<a class="see" href="${esc(p.link)}" target="_blank" rel="noopener">${t.see} ↗</a>` : ''].filter(Boolean).join(' ')].filter(Boolean).join('<br>')}</p>
      ${lead}
      ${texto ? texto.split(/\n\s*\n/).map((x) => `<p>${esc(x)}</p>`).join('') : ''}
      ${rest.length ? `<div class="gallery">${rest.join('')}</div>` : ''}
    </article>`;
    modal.hidden = false; document.body.classList.add('locked');
    modal.querySelector('[data-close]').focus();
  }
  function openAbout() {
    const s = D.sobre, t = UI[lang];
    modal.innerHTML = `<article role="dialog" aria-modal="true" aria-label="${t.about}">
      <div class="row"><span></span><button class="close" data-close>${t.close}</button></div>
      <h2>${t.about}</h2>
      ${(s[lang] || s.pt).map((p) => `<p>${esc(p).replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>')}</p>`).join('')}
      ${socials()}
    </article>`;
    modal.hidden = false; document.body.classList.add('locked');
    modal.querySelector('[data-close]').focus();
  }
  function close() { modal.hidden = true; modal.innerHTML = ''; document.body.classList.remove('locked'); }
  // imagens muito largas (capturas de terminal) ocupam a linha inteira da galeria
  modal.addEventListener('load', (e) => { const im = e.target; if (im.tagName === 'IMG' && im.closest('.gallery') && im.naturalWidth > im.naturalHeight * 2.5) im.classList.add('wide'); }, true);
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) close(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
  // ao voltar de outro site (botão retroceder / outro separador) o telemóvel pode ter largado as imagens da janela:
  // recria-as para voltarem a ser desenhadas (o iframe do vídeo fica intacto)
  const redrawModal = () => { if (!modal.hidden) modal.querySelectorAll('img').forEach((im) => im.replaceWith(im.cloneNode())); };
  window.addEventListener('pageshow', (e) => { if (e.persisted) redrawModal(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') redrawModal(); });

  // teclas
  $('#k-about').onclick = openAbout;
  // o botão alterna entre espalhado e arrumado
  // linha de baixo (como as teclas de cor do teletexto): baralhar = espalhar de novo; alinhar = linhas direitas; topo = voltar ao início
  $('#f-shuffle').onclick = () => { tidyOn = false; store.set('lesto-arrumado', ''); scatter(); };
  $('#f-align').onclick = () => { tidyOn = true; store.set('lesto-arrumado', '1'); tidy(); };
  $('#f-top').onclick = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('#k-lang').onclick = () => { lang = lang === 'pt' ? 'en' : 'pt'; store.set('lesto-lang', lang); render(); };

  new ResizeObserver(() => {
    const w = canvas.offsetWidth; if (!w || w === width) return;
    if (tidyOn || Math.abs(w - width) > 120) arrange(); else clampAll();
  }).observe(canvas);

  render();
  if (document.fonts) document.fonts.ready.then(fitHeight);

  // relógio binário (BCD) no cabeçalho: HH MM SS, bit mais alto em cima
  const bc = $('#bclock'), k1 = $('#knob1'), sled = $('#scope-led');
  const BITS = [2, 4, 3, 4, 3, 4];
  bc.innerHTML = BITS.map((n, c) => `<div class="bcol${c % 2 ? ' gap' : ''}">${Array.from({ length: 4 }, (_, r) => 3 - r < n ? `<i data-c="${c}" data-b="${3 - r}"></i>` : '<b></b>').join('')}</div>`).join('');
  const dots = [...bc.querySelectorAll('i')];
  let lastSec = -1;
  function clockFrame(now) {
    const d = new Date(), s = d.getSeconds();
    if (s !== lastSec) {
      lastSec = s;
      const p = [d.getHours(), d.getMinutes(), s].map((v) => String(v).padStart(2, '0')).join('');
      dots.forEach((el) => { el.classList.toggle('on', (+p[+el.dataset.c] >> +el.dataset.b) & 1); });
      bc.parentElement.parentElement.title = p.replace(/(..)(..)(..)/, '$1:$2:$3');
      sled.style.opacity = s % 2 ? 1 : .35;
    }
    k1.style.transform = `rotate(${Math.sin(now / 2500) * 120}deg)`;
    requestAnimationFrame(clockFrame);
  }
  requestAnimationFrame(clockFrame);

  // bicho (circuito integrado) + multímetro voador com teias
  const mk = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; };
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  const svg = svgEl('svg', { class: 'webs' }); document.body.appendChild(svg);
  const webs = [], splats = [];
  [0, 1].map((i) => {
    const g = svgEl('g', {}, svg), col = i ? 'var(--pink)' : 'var(--fg)';
    webs.push(svgEl('path', { fill: 'none', 'stroke-width': 1.6, 'stroke-linecap': 'round', style: `stroke:${col}` }, g));
    webs.push(svgEl('path', { fill: 'none', 'stroke-width': 0.7, 'stroke-opacity': 0.55, 'stroke-dasharray': '6 3', style: `stroke:${col}` }, g));
    const s = svgEl('g', { style: 'opacity:0' }, g);
    svgEl('path', { d: 'M-5 0L5 0M0 -5L0 5M-3.5 -3.5L3.5 3.5M-3.5 3.5L3.5 -3.5', 'stroke-width': 1, 'stroke-linecap': 'round', style: 'stroke:var(--fg)' }, s);
    svgEl('circle', { r: 2, style: `fill:${col}` }, s);
    splats.push(s);
  });

  const meter = mk('div', 'critter', document.body); meter.style.zIndex = 801;
  const body = mk('div', 'meter-body', meter);
  const lcd = mk('div', 'meter-lcd', body); lcd.textContent = '- - -';
  mk('div', 'meter-dial', body);
  const jk = mk('div', 'meter-jacks', body); mk('i', '', jk); mk('i', '', jk);
  const wings = [0, 1].map((i) => { const w = mk('div', 'wing', meter); w.style.left = i ? '6px' : '-28px'; w.style.transformOrigin = i ? '0% 100%' : '100% 100%'; return w; });

  const chip = mk('div', 'critter', document.body); chip.style.zIndex = 802;
  const hit = mk('div', 'chip-hit', chip); hit.title = 'lesto-555';
  const legs = [];
  for (let i = 0; i < 8; i++) {
    const l = mk('div', 'chip-pin', hit), top = i < 4;
    l.style.left = 13 + (i % 4) * 12 + 'px'; l.style.top = (top ? 1 : 34) + 'px'; l.style.transformOrigin = top ? '50% 100%' : '50% 0%';
    legs.push(l);
  }
  const cb = mk('div', 'chip-body', hit); cb.append('LST555'); mk('div', 'chip-notch', cb); mk('div', 'chip-led', cb);

  const vw = () => window.innerWidth, vh = () => window.innerHeight;
  const s = { x: vw() * 0.7, y: vh() * 0.75, a: Math.PI, tx: 0, ty: 0, pause: 0, ph: 0, boost: 0 };
  const m = { x: s.x + 120, y: s.y - 40, vx: 0, vy: 0, tilt: 0, t: 0 };
  const pr = { mode: 'idle', t: 0, timer: 2, pins: [1, 6], read: '- - -' };
  const READS = ['4.98 V', '3.31 V', '12.0 V', '0R00', '1k21', '220R', '0.72 V', 'OL']; // resistências à maneira dos esquemas (220R, 1k21): cabem no visor e não precisam do Ω
  // frasco: o bicho e o multímetro estão fechados num frasco ao canto ("em manutenção"). Um clique no frasco solta-os
  // durante um minuto; depois (ou com outro clique) são apanhados e voltam lá para dentro.
  const jar = $('#jar'), LOOSE = 60;
  let jail = true, caged = true, looseT = 0;
  const jarBox = () => { const r = jar.querySelector('.jar-glass').getBoundingClientRect(); return { x0: r.left + 36, x1: r.right - 36, y0: r.top + 28, y1: r.bottom - 28, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, w: r.width, h: r.height }; };
  const clamp = (v, a, b) => (b < a ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  const jarText = () => { const t = UI[lang]; $('#jar-label').textContent = jail ? t.jar : `${t.loose} ${Math.floor(looseT / 60)}:${String(Math.ceil(looseT) % 60).padStart(2, '0')}`; jar.title = t.jarTip; jar.setAttribute('aria-label', t.jarTip); jar.classList.toggle('open', !jail); };
  const pick = () => {
    if (jail) { const b = jarBox(); s.tx = b.x0 + Math.random() * Math.max(0, b.x1 - b.x0); s.ty = b.y0 + Math.random() * Math.max(0, b.y1 - b.y0); }
    else { s.tx = 40 + Math.random() * (vw() - 80); s.ty = 100 + Math.random() * (vh() - 190); }
  };
  jar.onclick = () => { jail = !jail; caged = false; looseT = jail ? 0 : LOOSE; s.pause = 0; s.boost = jail ? 6 : 1.4; pick(); jarText(); };
  (() => { const b = jarBox(); s.x = b.cx; s.y = b.cy; m.x = b.cx; m.y = b.cy - 20; })();
  pick(); jarText();
  hit.addEventListener('click', () => { s.pause = 0; s.boost = 1.4; pick(); });
  const pinPos = (i) => {
    const lx = -22.5 + (i % 4) * 12, ly = i < 4 ? -19 : 20, c = Math.cos(s.a), sn = Math.sin(s.a);
    return [s.x + lx * c - ly * sn, s.y + lx * sn + ly * c];
  };
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const curve = (j, tip, sag) => `M${j[0].toFixed(1)} ${j[1].toFixed(1)} Q${((j[0] + tip[0]) / 2).toFixed(1)} ${((j[1] + tip[1]) / 2 + sag).toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;

  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let moving = false;
    if (s.pause > 0) s.pause -= dt;
    else {
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
      if (d < 8) { if (jail) caged = true; if (Math.random() < 0.55) s.pause = jail ? 0.3 + Math.random() * 0.9 : 0.8 + Math.random() * 2.5; pick(); }
      else {
        let da = Math.atan2(dy, dx) - s.a; da = Math.atan2(Math.sin(da), Math.cos(da));
        s.a += da * Math.min(1, dt * (s.boost > 0 ? 9 : 3.5));
        const sp = 48 * (s.boost > 0 ? 4 : 1) * (Math.abs(da) > 1.2 ? 0.35 : 1);
        s.x += Math.cos(s.a) * sp * dt; s.y += Math.sin(s.a) * sp * dt; s.ph += dt * (8 + sp * 0.12); moving = true;
      }
    }
    if (s.boost > 0) s.boost -= dt;
    if (!jail) { const before = Math.ceil(looseT); looseT -= dt; if (looseT <= 0) { jail = true; caged = false; s.pause = 0; s.boost = 6; pick(); jarText(); } else if (Math.ceil(looseT) !== before) jarText(); }
    const jb = jail ? jarBox() : null;
    if (jail && !caged && s.x > jb.x0 - 10 && s.x < jb.x1 + 10 && s.y > jb.y0 - 10 && s.y < jb.y1 + 10) caged = true;
    if (caged) { s.x = clamp(s.x, jb.x0, jb.x1); s.y = clamp(s.y, jb.y0, jb.y1); }
    chip.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.a}rad)`;
    legs.forEach((l, i) => {
      const p = s.ph + (((i % 4) + (i < 4 ? 0 : 1)) % 2 ? Math.PI : 0);
      l.style.transform = `translateX(${moving ? Math.sin(p) * 3.2 : 0}px) scaleY(${1 - (moving ? Math.max(0, Math.cos(p)) * 0.4 : 0)})`;
    });
    let gx = s.x - Math.cos(s.a) * 100, gy = s.y - Math.sin(s.a) * 100 - 45;
    if (caged) { gx = jb.cx + Math.sin(m.t * 0.9) * jb.w * 0.24; gy = jb.cy - jb.h * 0.16 + Math.cos(m.t * 1.3) * jb.h * 0.14; }
    m.vx += ((gx - m.x) * 3 - m.vx * 2.6) * dt; m.vy += ((gy - m.y) * 3 - m.vy * 2.6) * dt;
    m.x += m.vx * dt; m.y += m.vy * dt; m.t += dt;
    if (caged) { const x = clamp(m.x, jb.x0 - 12, jb.x1 + 12), y = clamp(m.y, jb.y0 + 6, jb.y1 - 2); if (x !== m.x) { m.x = x; m.vx *= -0.5; } if (y !== m.y) { m.y = y; m.vy *= -0.5; } }
    m.tilt += (Math.max(-14, Math.min(14, m.vx * 0.12)) - m.tilt) * Math.min(1, dt * 4);
    const bob = Math.sin(m.t * 2.4) * 4;
    meter.style.transform = `translate3d(${m.x.toFixed(2)}px,${(m.y + bob).toFixed(2)}px,0) rotate(${m.tilt.toFixed(2)}deg)`;
    const flap = Math.sin(m.t * 30);
    wings.forEach((w, i) => { w.style.transform = `rotate(${((i ? 1 : -1) * (12 + flap * 22)).toFixed(1)}deg)`; });
    const dist = Math.hypot(s.x - m.x, s.y - m.y);
    if (pr.mode === 'idle') { pr.timer -= dt; if (pr.timer <= 0 && dist < 230) { pr.mode = 'shoot'; pr.t = 0; pr.pins = [Math.floor(Math.random() * 4), 4 + Math.floor(Math.random() * 4)]; } }
    else if (pr.mode === 'shoot') { pr.t += dt / 0.2; if (pr.t >= 1) { pr.t = 1; pr.mode = 'attached'; pr.timer = 1.4 + Math.random() * 2; pr.read = READS[Math.floor(Math.random() * READS.length)]; } }
    else if (pr.mode === 'attached') { pr.timer -= dt; if (pr.timer <= 0 || dist > 270 || s.boost > 0) { pr.mode = 'retract'; pr.read = '- - -'; } }
    else if (pr.mode === 'retract') { pr.t -= dt / 0.28; if (pr.t <= 0) { pr.t = 0; pr.mode = 'idle'; pr.timer = 1 + Math.random() * 2.5; } }
    if (lcd.textContent !== pr.read) lcd.textContent = pr.read;
    const jr = m.tilt * Math.PI / 180, jc = Math.cos(jr), js = Math.sin(jr);
    [-7, 7].forEach((dx, i) => {
      const j = [m.x + dx * jc - 20 * js, m.y + bob + dx * js + 20 * jc];
      const hang = [j[0] + (i ? 3 : -3), j[1] + 14], pin = pinPos(pr.pins[i]), e = ease(pr.t);
      const tip = [hang[0] + (pin[0] - hang[0]) * e, hang[1] + (pin[1] - hang[1]) * e];
      const sag = Math.min(30, Math.hypot(tip[0] - j[0], tip[1] - j[1]) * 0.12) * (pr.mode === 'shoot' ? 0.2 : 1);
      webs[i * 2].setAttribute('d', curve(j, tip, sag));
      webs[i * 2 + 1].setAttribute('d', curve([j[0] + 1.5, j[1]], [tip[0] + 1.5, tip[1] - 1], sag * 1.5 + 3));
      splats[i].setAttribute('transform', `translate(${tip[0].toFixed(1)} ${tip[1].toFixed(1)})`);
      splats[i].style.opacity = pr.t > 0.95 ? 1 : 0;
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
