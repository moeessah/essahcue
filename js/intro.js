(() => {
  const root = document.getElementById('yi');
  if (!root) return;

  const SEEN_KEY = 'yn-intro-seen-at';
  const REPLAY_MS = 14 * 24 * 60 * 60 * 1000; // plays again after two weeks
  const TYPE_MS = 34;           // per character
  const SPACE_PAUSE_MS = 40;    // extra pause between words
  const ERASE_MS = 26;          // per character when backspacing
  const START_DELAY_MS = 450;   // lets the paper card settle first
  const SIGN_MS = 550;          // signature writes, then the seal lands
  const BREAK_MS = 500;         // seal crack, then the screen opens
  const AUTO_OPEN_MS = 15000;   // fallback: opens itself if nobody breaks the seal
  const IRIS_MS = 1500;         // safety net if the reveal animation never reports back
  const REVEAL_CLASS_MS = 1600; // how long the hero rise-in class stays on <html>
  const DEFAULT_NAME = 'Y/n';

  // Who the letter is from. One is picked at random each time it plays.
  const SENDERS = [
    { name: 'Cassian', line: 'I told you not to open this.' },
    { name: 'Dorian', line: "Stay away, I said. You didn't." },
    { name: 'Seraphine', line: "You're late. I waited anyway." },
    { name: 'Rhett', line: "Don't read this in public." },
    { name: 'Valeria', line: "Burn after reading. Or don't." },
  ];
  const sender = SENDERS[Math.floor(Math.random() * SENDERS.length)];
  const SPARKS = ['var(--lime)', '#fff', 'var(--pink)'];

  const force = /[?&]intro\b/.test(location.search);
  try {
    const seenAt = Number(localStorage.getItem(SEEN_KEY));
    if (!force && seenAt && Date.now() - seenAt < REPLAY_MS) { root.remove(); return; }
  } catch (e) { /* storage blocked: just play */ }

  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typed = root.querySelector('.yi-typed');
  const seal = root.querySelector('.yi-seal');
  const skip = root.querySelector('.yi-skip');
  const others = [...document.body.children].filter(n => n !== root);
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  // Typing delays can be cut short: tapping the card fast-forwards to the finished letter.
  const pending = new Set();
  let rushed = false;
  const pace = ms => (reduce || rushed ? Promise.resolve() : new Promise(resolve => {
    const wake = () => { clearTimeout(timer); pending.delete(wake); resolve(); };
    const timer = setTimeout(wake, ms);
    pending.add(wake);
  })); // instant with reduced motion
  const rush = () => { rushed = true; [...pending].forEach(wake => wake()); };

  // The letter, as typed. The fanfic placeholder is typed, corrected, then becomes the name field.
  const SCRIPT = [
    ['type', 'Dear (y/h/c),'],
    ['wait', 480],
    ['erase', 8],
    ['wait', 160],
    ['name'],
    ['type', DEFAULT_NAME],
    ['unname'],
    ['type', `,\n${sender.line}`],
  ];

  let node;            // text node currently being typed into
  let nameEl = null;   // the slab, once it exists
  let nameInput = null;
  let done = false;
  let opening = false;
  let released = false;
  let autoTimer;

  // Fill in this visit's sender.
  root.querySelector('[data-line]').textContent = sender.line;
  root.querySelector('.yi-sign').textContent = `– ${sender.name}`;
  root.querySelector('.vh').textContent =
    `A letter from ${sender.name}. Dear Y/n, ${sender.line} Break the seal to open it.`;

  const typedName = () => {
    const value = nameInput ? nameInput.value.trim() : '';
    return value && value.toLowerCase() !== DEFAULT_NAME.toLowerCase() ? value : '';
  };

  const heroName = document.getElementById('nameIn');

  // Hand the name to the hero's field so "The story starts with ___" is already theirs
  // (which also hides the hero's own "type your name" cue).
  function handOver(name) {
    if (!heroName || !name) return;
    heroName.value = name;
    heroName.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function release(hadName) {
    if (released) return;
    released = true;
    others.forEach(n => { n.inert = false; });
    root.remove();
    html.classList.remove('yi-lock');
    setTimeout(() => html.classList.remove('yi-reveal'), REVEAL_CLASS_MS);
    if (!hadName && heroName && matchMedia('(hover:hover)').matches) heroName.focus({ preventScroll: true });
  }

  function finish() {
    if (done) return;
    done = true;
    try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch (e) { /* ignore */ }
    const name = typedName();
    handOver(name); // before the reveal, so the headline rises in already carrying their name
    if (reduce) { release(!!name); return; }

    // Open the screen outward from the seal.
    const box = seal.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--x', `${x}px`);
    root.style.setProperty('--y', `${y}px`);
    root.style.setProperty('--end', `${Math.ceil(reach) + 2}px`); // farthest corner
    html.classList.add('yi-reveal');
    root.classList.add('is-out');
    root.addEventListener('animationend', e => { if (e.target === root) release(!!name); }); // not the confetti's
    setTimeout(() => release(!!name), IRIS_MS);
  }

  function burst() {
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 60 + Math.random() * 50;
      const fleck = document.createElement('i');
      fleck.className = 'yi-spark';
      fleck.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      fleck.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      fleck.style.setProperty('--c', SPARKS[i % SPARKS.length]);
      seal.append(fleck);
    }
  }

  async function open() {
    if (opening || done) return;
    opening = true;
    clearTimeout(autoTimer);
    root.classList.add('is-broken');
    if (navigator.vibrate) navigator.vibrate([14, 30, 20]);
    if (!reduce) burst();
    await pace(BREAK_MS);
    finish();
  }

  // --- the typed letter ---------------------------------------------------

  const startText = parent => {
    node = document.createTextNode('');
    parent.append(node);
  };

  const setName = value => {
    nameInput.value = value;
    nameEl.dataset.v = value;
  };

  // Typing goes into the name field while it exists, otherwise into the current text node.
  const put = char => {
    if (nameEl && !nameEl.dataset.done) setName(nameInput.value + char);
    else node.data += char;
  };

  async function typeText(text) {
    for (const char of text) {
      if (done) return;
      put(char);
      await pace(TYPE_MS + (char === ' ' ? SPACE_PAUSE_MS : 0));
    }
  }

  async function erase(count) {
    for (let i = 0; i < count && !done; i++) {
      node.data = node.data.slice(0, -1);
      await pace(ERASE_MS);
    }
  }

  function createName() {
    nameEl = document.createElement('label');
    nameEl.className = 'yi-name';
    nameEl.dataset.v = '';
    nameInput = document.createElement('input');
    Object.assign(nameInput, { type: 'text', maxLength: 12, readOnly: true, autocomplete: 'off', spellcheck: false });
    nameInput.setAttribute('enterkeyhint', 'go');
    nameInput.setAttribute('aria-label', 'Your name');
    nameInput.setAttribute('autocapitalize', 'words');
    nameEl.append(nameInput);
    typed.append(nameEl);
  }

  // Once typing finishes, the slab becomes a real, editable field.
  function unlockName() {
    nameEl.dataset.done = '1';
    nameInput.readOnly = false;
    // Someone typing their name must never get the letter pulled out from under them.
    nameInput.addEventListener('focus', () => { root.classList.add('is-named'); nameInput.select(); clearTimeout(autoTimer); });
    nameInput.addEventListener('input', () => { nameEl.dataset.v = nameInput.value; root.classList.add('is-named'); });
    nameInput.addEventListener('blur', () => {
      if (!nameInput.value.trim()) setName(DEFAULT_NAME);
      if (!opening && !done) autoTimer = setTimeout(open, AUTO_OPEN_MS);
    });
    nameInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && root.classList.contains('is-stamped')) { e.preventDefault(); open(); }
    });
  }

  async function write() {
    startText(typed);
    for (const [op, arg] of SCRIPT) {
      if (done) return;
      if (op === 'wait') await pace(arg);
      else if (op === 'erase') await erase(arg);
      else if (op === 'type') await typeText(arg);
      else if (op === 'name') createName();
      else if (op === 'unname') { unlockName(); startText(typed); }
    }
  }

  async function play() {
    // Wait briefly for the web fonts so the letter doesn't reflow.
    await Promise.race([document.fonts && document.fonts.ready, sleep(600)]);
    if (done) return;

    await pace(START_DELAY_MS);
    await write();
    if (done) return;

    root.classList.add('is-signed');
    if (!reduce) await sleep(SIGN_MS);
    if (done) return;

    root.classList.add('is-stamped');
    autoTimer = setTimeout(open, AUTO_OPEN_MS);
  }

  html.classList.add('yi-lock');
  others.forEach(n => { n.inert = true; }); // keeps focus and screen readers inside the dialog
  root.tabIndex = -1;
  root.focus({ preventScroll: true }); // focus lives inside the dialog without ringing Skip at rest
  skip.addEventListener('click', () => finish());
  root.querySelector('.yi-card').addEventListener('pointerdown', e => {
    if (!e.target.closest('input, .yi-seal')) rush();
  });
  seal.addEventListener('click', () => { if (root.classList.contains('is-stamped')) open(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); });
  play();
})();
