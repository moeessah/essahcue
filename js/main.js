(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Helpers for the chat demos ---------- */
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
  const typing = () => Object.assign(document.createElement('div'), { className: 'typ', innerHTML: '<i></i><i></i><i></i>' });

  /* ---------- Your name goes in the blank, and everywhere else ---------- */
  const nameIn = $('#nameIn'), nameField = $('.hero-name');
  /* {name} drops out (with its leading comma) when empty; {name|alt} swaps in alt instead */
  const named = t => t.replace(/(, | )?\{name([^|}]*)(?:\|([^}]*))?\}/g, (_, lead = '', suffix, alt) => {
    const n = nameIn.value.trim();
    return n ? lead + n + suffix : alt === undefined ? '' : lead + alt;
  });
  /* the highlight grows with the typed name (measured at full size). The type never shrinks: the field just
     extends to the right on the top layer, over the collage, without moving anything else */
  const meas = Object.assign(document.createElement('span'), { className: 'hero-name-measure' });
  meas.setAttribute('aria-hidden', 'true');
  nameField.append(meas);
  function fitName() {
    meas.textContent = nameIn.value || nameIn.placeholder;
    const em = parseFloat(getComputedStyle(meas).fontSize) || 16;
    const text = meas.getBoundingClientRect().width / em;
    const PAD = .24;
    nameField.style.setProperty('--name-w', Math.max(1.42, text + PAD).toFixed(3) + 'em');
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  function syncName() {
    fitName();
    $$('[data-tpl]').forEach(e => { e.textContent = named(e.dataset.tpl); });
    $$('[data-tpl-label]').forEach(e => e.setAttribute('aria-label', named(e.dataset.tplLabel)));
  }
  nameIn.addEventListener('input', syncName);
  syncName();

  /* hero: typing a name makes the highlight pop and sets the doodles bouncing */
  const heroEl = $('#hero');
  let hadName = false;
  nameIn.addEventListener('input', () => {
    const has = nameIn.value.trim() !== '';
    heroEl.classList.toggle('is-named', has);
    if (reduce) { hadName = has; return; }
    if (has && !hadName) { heroEl.classList.remove('burst'); void heroEl.offsetWidth; heroEl.classList.add('burst'); }
    hadName = has;
  });

  /* ---------- A small, reversible story choice in the hero ---------- */
  const heroChoices = $$('[data-hero-choice]');
  const heroResponses = {
    play: 'He hesitates. “Sit down. This part is long.”',
    write: 'He steps back. The pen is yours.'
  };
  heroChoices.forEach(button => button.addEventListener('click', () => {
    const choice = button.dataset.heroChoice;
    $('#hero-choice-prompt').textContent = heroResponses[choice];
    heroChoices.forEach(c => c.setAttribute('aria-pressed', String(c === button)));
    /* each answer continues into its own tab of the prototype */
    setTimeout(() => {
      const tab = $(`[data-proto-mode="${choice}"]`); if (tab) tab.click();
      const target = $('#play'); if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 0 : 450);
  }));

  /* ---------- Wavy ticker: the marquee ribbon rides the top edge of the pink wave below it ---------- */
  const tick = $('.tick');
  if (tick) {
    const SVG = 'http://www.w3.org/2000/svg';
    const labels = $$('.tick-t > span', tick).slice(0, 4).map(s => s.textContent.trim().toUpperCase());
    const unit = labels.map(l => l + '\u2003\u2003\u2726\u2003\u2003').join('');
    /* the wave's top edge, in the same 1440 x 120 box the pink section uses (absolute Bezier points) */
    const EDGE = [[0, 70], [120, 40, 190, 0, 330, 0], [460, 0, 550, 116, 680, 116], [815, 116, 890, 42, 1010, 42], [1130, 42, 1170, 82, 1260, 82], [1350, 82, 1380, 22, 1440, 22]];
    const probe = Object.assign(document.createElement('div'), { className: 'tick-probe' });
    tick.append(probe);
    let svg, textPath, text, band, shift = 0, unitLen = 0, raf = 0, last = 0, visible = true;
    const build = () => {
      const W = tick.clientWidth, wave = probe.offsetHeight;
      if (!W || !wave) return;
      const fs = parseFloat(getComputedStyle(tick).fontSize), T = Math.round(fs * 2.8), gap = 0;
      const H = wave + T + gap + 6, off = gap + T / 2;
      tick.style.setProperty('--tick-h', H + 'px');
      const P = (x, y) => [x * W / 1440, (H - wave) + y * wave / 120 - off];
      const f = ([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1);
      const p0 = P(...EDGE[0]), segs = EDGE.slice(1).map(s => [P(s[0], s[1]), P(s[2], s[3]), P(s[4], s[5])]);
      const end = segs[segs.length - 1][2], c1 = segs[0][0], c2 = segs[segs.length - 1][1];
      const unitVec = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
      const s = unitVec(p0, c1), e = unitVec(c2, end), ext = 90;
      const d = 'M' + f([p0[0] - s[0] * ext, p0[1] - s[1] * ext]) + 'L' + f(p0) + segs.map(g => 'C' + g.map(f).join(' ')).join('') + 'L' + f([end[0] + e[0] * ext, end[1] + e[1] * ext]);
      if (!svg) {
        svg = document.createElementNS(SVG, 'svg');
        svg.setAttribute('aria-hidden', 'true');
        band = document.createElementNS(SVG, 'path');
        band.setAttribute('class', 'tick-band');
        const defs = document.createElementNS(SVG, 'defs'), guide = document.createElementNS(SVG, 'path');
        guide.id = 'tickGuide';
        defs.append(guide);
        text = document.createElementNS(SVG, 'text');
        textPath = document.createElementNS(SVG, 'textPath');
        textPath.setAttribute('href', '#tickGuide');
        text.append(textPath);
        svg.append(defs, band, text);
        tick.append(svg);
      }
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      band.setAttribute('d', d);
      band.setAttribute('stroke-width', T);
      svg.querySelector('#tickGuide').setAttribute('d', d);
      text.setAttribute('dy', (fs * .36).toFixed(2));
      textPath.textContent = unit;
      unitLen = textPath.getComputedTextLength() || 1;
      const pathLen = band.getTotalLength();
      textPath.textContent = unit.repeat(Math.ceil(pathLen / unitLen) + 2);
      tick.classList.add('is-wave');
      draw();
    };
    const draw = () => textPath && textPath.setAttribute('startOffset', (-(shift % unitLen)).toFixed(1));
    const step = t => {
      raf = 0;
      if (!visible) return;
      shift += (t - (last || t)) * .04;
      last = t;
      draw();
      raf = requestAnimationFrame(step);
    };
    const run = () => { if (!reduce && visible && !raf) { last = 0; raf = requestAnimationFrame(step); } };
    new ResizeObserver(build).observe(tick);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) run(); }, { rootMargin: '120px' }).observe(tick);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(build);
    run();
  }

  /* ---------- Bookshelf: one responsive rail, independent trope filters ---------- */
  {
    const shelf = $('#shelf'), view = $('.shelf-view', shelf), track = $('#books');
    const books = $$('.shelf-book', track), previous = $('#shelfPrev'), next = $('#shelfNext');
    const tagsOf = book => book.dataset.tags.split('|');
    const maxOpen = () => matchMedia('(max-width:780px)').matches ? 1 : 2;
    let selected = 0, tag = '', open = [0, 2];
    const matches = () => books.flatMap((book, index) => !tag || tagsOf(book).includes(tag) ? [index] : []);

    function place() {
      const height = view.clientHeight, gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const width = book => parseFloat(book.style.getPropertyValue(book.classList.contains('is-open') ? '--cr' : '--sr')) * height;
      const span = (from, to) => books.slice(from, to).reduce((total, book) => total + width(book) + gap, 0);
      const total = span(0, books.length) - gap;
      const visible = books.flatMap((book, index) => book.classList.contains('is-open') ? [index] : []);
      const first = visible.length ? span(0, visible[0]) : span(0, selected);
      const last = visible.length ? span(0, visible.at(-1) + 1) - gap : span(0, selected + 1) - gap;
      const center = last - first > view.clientWidth ? span(0, selected) + width(books[selected]) / 2 : (first + last) / 2;
      const room = view.clientWidth - total;
      const offset = room >= 0 ? room / 2 : Math.min(0, Math.max(room, view.clientWidth / 2 - center));
      track.style.transform = `translateX(${offset}px)`;
    }

    function select(index, toggle = false) {
      selected = Math.max(0, Math.min(books.length - 1, index));
      open = toggle && open.includes(selected)
        ? open.filter(value => value !== selected)
        : [...open.filter(value => value !== selected), selected].slice(-maxOpen());
      books.forEach((book, index) => {
        book.classList.toggle('is-open', open.includes(index));
        const button = $('.shelf-book-button', book);
        button.setAttribute('aria-pressed', String(open.includes(index)));
        if (index === selected) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      const book = books[selected], title = $('#shelfTitle');
      title.dataset.tpl = book.dataset.title;
      title.textContent = named(book.dataset.title);
      $('#shelfBy').textContent = book.dataset.by;
      $('#shelfPlot').textContent = book.dataset.plot;
      $('#shelfTags').replaceChildren(...tagsOf(book).map(value => {
        const button = Object.assign(document.createElement('button'), { type: 'button', textContent: value });
        button.dataset.shelfTag = value;
        return button;
      }));
      $$('[data-shelf-tag]', shelf).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.shelfTag === tag)));
      const matching = matches(), position = matching.indexOf(selected);
      $('#shelfPosition').textContent = `${position + 1} / ${matching.length}`;
      previous.disabled = position <= 0;
      next.disabled = position === matching.length - 1;
      place();
    }

    function filter(value) {
      tag = value;
      const matching = matches();
      books.forEach((book, index) => book.classList.toggle('dim', !matching.includes(index)));
      open = open.filter(index => matching.includes(index));
      select(matching.includes(selected) ? selected : matching[0]);
    }
    function move(direction, focus = false) {
      const matching = matches(), position = matching.indexOf(selected);
      const index = matching[Math.max(0, Math.min(matching.length - 1, position + direction))];
      select(index);
      if (focus) $('.shelf-book-button', books[selected]).focus({ preventScroll: true });
    }

    let pointerX = null, swiped = false;
    shelf.addEventListener('click', event => {
      const filterButton = event.target.closest('[data-shelf-tag]');
      if (filterButton) { filter(filterButton.dataset.shelfTag === tag ? '' : filterButton.dataset.shelfTag); return; }
      const button = event.target.closest('.shelf-book-button');
      if (!button || swiped) return;
      const index = books.indexOf(button.closest('.shelf-book'));
      if (tag && !tagsOf(books[index]).includes(tag)) filter('');
      select(index, true);
    });
    view.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1, true);
    });
    view.addEventListener('pointerdown', event => { pointerX = event.clientX; swiped = false; });
    view.addEventListener('pointerup', event => {
      if (pointerX !== null && Math.abs(event.clientX - pointerX) > 40) {
        swiped = true;
        move(event.clientX < pointerX ? 1 : -1);
      }
      pointerX = null;
    });
    view.addEventListener('pointercancel', () => { pointerX = null; swiped = false; });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    const resize = () => { open = open.slice(-maxOpen()); select(selected); };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(view);
    else addEventListener('resize', resize);
    select(0);
  }

/* ---------- Trending: pick a fandom, the rest step aside ---------- */
  const fans = $$('.fans button'), rows = $$('.trend-list > li');
  const noHits = $('#trendNone');
  function filterRows(match) {
    rows.forEach(r => { r.hidden = !match(r); });
    noHits.hidden = rows.some(r => !r.hidden);
    $('.trend-list').scrollLeft = 0;
  }
  function showRows(btn) {
    const { f } = btn.dataset;
    fans.forEach(x => x.setAttribute('aria-pressed', x === btn));
    filterRows(r => f ? r.dataset.f === f : 'hot' in r.dataset);
  }
  fans.forEach(b => b.addEventListener('click', () => showRows(b)));

  /* Nav search: matches titles, blurbs, tags and fandoms, then jumps to the results */
  $('#navSearch').addEventListener('submit', e => {
    e.preventDefault();
    const q = e.currentTarget.q.value.trim().toLowerCase();
    if (!q) return;
    fans.forEach(x => x.setAttribute('aria-pressed', false));
    filterRows(r => r.textContent.toLowerCase().includes(q));
    e.currentTarget.q.blur();
    $('#trending').scrollIntoView();
  });

  /* ---------- Nav: most played right now. Built from the Playing right now list, so it never drifts ---------- */
  const topBox = $('#top5');
  if (topBox) {
    const num = s => { const m = /([\d.]+)\s*([km]?)/i.exec(s) || [0, 0, '']; return m[1] * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1); };
    const top = $$('.trend-list > li[data-hot]').map(li => {
      const a = li.querySelector('h3 a'), m = li.querySelectorAll('.meta > span');
      return { href: a.href, title: a.textContent, fandom: m[0].textContent, plays: m[2].textContent.replace('►', '').trim(), n: num(m[2].textContent) };
    }).sort((x, y) => y.n - x.n).slice(0, 5);
    const btn = $('.top-btn', topBox), panel = $('#top5p'), ol = $('.top-ol', topBox);
    ol.innerHTML = top.map((s, i) => `<li><a href="${s.href}"><i>${i + 1}</i><div><b></b><span></span></div><u></u></a></li>`).join('');
    $$('li', ol).forEach((li, i) => {
      $('b', li).textContent = top[i].title;
      $('span', li).textContent = top[i].fandom;
      $('u', li).textContent = '▶ ' + top[i].plays;
    });
    let n = 0, hold = false;
    const show = () => {
      const t = $('.top-t', btn);
      $('.top-n', btn).textContent = n + 1;
      $('em', t).textContent = top[n].title;
      t.style.animation = 'none'; t.offsetWidth; t.style.animation = '';
    };
    const setOpen = open => { btn.setAttribute('aria-expanded', open); panel.hidden = !open; };
    show();
    btn.addEventListener('click', () => setOpen(panel.hidden));
    document.addEventListener('click', e => { if (!topBox.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
    panel.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    if (!reduce) {
      btn.addEventListener('mouseenter', () => hold = true);
      btn.addEventListener('mouseleave', () => hold = false);
      setInterval(() => { if (!hold && panel.hidden) { n = (n + 1) % top.length; show(); } }, 3500);
    }
  }

  /* ---------- Nav: blue over the hero, frosted glass once it scrolls past ---------- */
  const nav = $('.nav');
  new IntersectionObserver(([e]) => nav.classList.toggle('glass', !e.isIntersecting), { rootMargin: '-70px 0px 0px 0px' }).observe($('.hero'));

  /* ---------- Rating counts up once ---------- */
  const rate = $('#rate');
  if (rate && !reduce) {
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1200;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - p, 3);
        rate.textContent = (4.8 * ease).toFixed(1);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 }).observe(rate);
  }

  /* ---------- FAQ: pick a line, Wren answers. Rewind starts over. ---------- */
  const faq = $$('#fqSrc dt').map(dt => [dt.textContent, dt.nextElementSibling.textContent]);
  const fqLog = $('#fqLog'), fqPills = $('#fqPills'), fqRew = $('#fqRew'), fqLabel = $('#fqLabel');
  const fqBye = 'That’s everything. Want to hear it again? Hit Rewind and ask in a different order.';
  let fqAsked = new Set(), fqBusy = false, fqRun = 0;

  const fqBubble = (cls, text) => {
    const d = document.createElement('div');
    d.className = 'b ' + cls; d.textContent = text;
    fqLog.append(d); fqLog.scrollTo({ top: fqLog.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
    return d;
  };
  let fqHi;
  const fqHiText = () => `Hi ${nameIn.value.trim() || 'there'}. Ask me anything about Cue. Pick a line below.`;
  function fqGreet() { fqHi = fqBubble('w', fqHiText()); }
  nameIn.addEventListener('input', () => { if (fqHi.isConnected) fqHi.textContent = fqHiText(); });
  function fqRenderPills() {
    fqPills.replaceChildren(...faq.map(([q], i) => {
      if (fqAsked.has(i)) return '';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fq-pill'; b.textContent = q;
      b.addEventListener('click', () => fqAsk(i));
      return b;
    }).filter(Boolean));
    const done = fqAsked.size === faq.length;
    fqLabel.hidden = done;
    fqRew.disabled = !fqAsked.size;
  }
  async function fqAnswer(text) {
    const t = document.createElement('div');
    t.className = 'typ'; t.innerHTML = '<i></i><i></i><i></i>';
    fqLog.append(t); fqLog.scrollTo({ top: fqLog.scrollHeight });
    await sleep(700);
    t.remove(); fqBubble('w', text);
  }
  async function fqAsk(i) {
    if (fqBusy) return;
    const run = fqRun; fqBusy = true;
    fqAsked.add(i); fqRenderPills();
    fqBubble('y', faq[i][0]);
    await sleep(350);
    if (run !== fqRun) return;
    await fqAnswer(faq[i][1]);
    if (run !== fqRun) return;
    if (fqAsked.size === faq.length) { await sleep(500); if (run !== fqRun) return; await fqAnswer(fqBye); }
    if (run !== fqRun) return;
    fqBusy = false;
  }
  function fqReset() {
    fqRun++; fqBusy = false; fqAsked = new Set();
    fqLog.replaceChildren(); fqGreet(); fqRenderPills();
  }
  fqRew.addEventListener('click', fqReset);
  fqReset();
  /* The first answer plays itself as the chat scrolls into view, so the box is never an empty page. */
  new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect(); if (!fqAsked.size && !fqBusy) fqAsk(0); }, { threshold: .6 }).observe($('#fq'));

  
  /* ---------- Review rail: point at either edge and it glides that way (touch and keys scroll natively) ---------- */
  const rail = $('.quotes');
  let railPush = 0, railRaf = 0;
  const railGlide = () => {
    rail.scrollLeft += railPush * 14;
    railRaf = railPush ? requestAnimationFrame(railGlide) : 0;
  };
  const railStop = () => { railPush = 0; rail.classList.remove('hs'); delete rail.dataset.dir; };
  if (!reduce) {
    rail.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const box = rail.getBoundingClientRect(), edge = box.width * .22, x = e.clientX - box.left;
      railPush = x < edge ? (x - edge) / edge : x > box.width - edge ? (x - box.width + edge) / edge : 0;
      rail.classList.toggle('hs', railPush !== 0);
      if (railPush) rail.dataset.dir = railPush < 0 ? 'left' : 'right'; else delete rail.dataset.dir;
      if (railPush && !railRaf) railRaf = requestAnimationFrame(railGlide);
    });
    rail.addEventListener('pointerleave', railStop);
  }

  /* ---------- Review stars hop once, the first time they scroll into view ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const starIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); starIO.unobserve(e.target); }
    }), { threshold: .6 });
    $$('.rv-stars').forEach(el => starIO.observe(el));
  }

  /* ---------- Back-cover barcode ---------- */
  const bc = $('#barcode');
  if (bc) {
    let x = 0, s = '';
    [2,1,3,1,1,2,1,4,1,2,2,1,3,1,2,1,1,3,2,1,1,2,4,1,2,1,3,1,1,2,2,1,3,2,1,1,2,1].forEach((w, i) => {
      if (i % 2 === 0) s += `<rect x="${x}" y="0" width="${w}" height="60"/>`;
      x += w;
    });
    bc.setAttribute('viewBox', `0 0 ${x} 60`);
    bc.innerHTML = s;
  }
})();

