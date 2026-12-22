(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.16,1,.3,1)', clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- pop-up dates: never advertise a finished one */
  if (Date.now() > Date.parse('2026-12-23T23:59:00+08:00')) {
    $$('[data-popup-link]').forEach(a => a.textContent = 'Next pop-up');
    const m = $('[data-popup]');
    m.innerHTML = '<h3>Next pop-up</h3><p class="when">Soon!</p><p>Scoopy is swimming to his next stop. New dates go up on Instagram first, and you can still order by DM.</p><h4>Where he has surfaced</h4><ul class="been"><li>7th Street Market at The Corner House, Sep 5 to 6</li><li>SoFA at Proscenium, Rockwell, Dec 19 to 23</li></ul><a class="btn" href="https://www.instagram.com/scoopa.ph/" target="_blank" rel="noopener">Follow for new dates</a>';
  }

  else {
    const day = +new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', day: 'numeric' }).format(), mon = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', month: 'numeric', year: 'numeric' }).format();
    if (mon === '12/2026') $$('.days li').forEach(l => { const d = +l.dataset.d; l.className = d < day ? 'past' : d === day ? 'now' : ''; if (d === day) l.setAttribute('aria-current', 'date'); });
    const hr = +new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', hour: 'numeric', hourCycle: 'h23' }).format();
    if (mon === '12/2026' && day >= 19 && day <= 23) $('.live').textContent = hr >= 11 && hr < 21 ? 'open now' : hr < 11 ? 'opens today' : day < 23 ? 'back tomorrow' : '';
  }

  /* ---------- flavours */
  const FL = {
    choco: { bg: '#fbb84b', name: 'Choco', say: 'The one that started it all.', very: 'Very chocolatey.', why: 'Best served warm: soft cookie, melted chocolate, ice cream sliding off the top.', alt: 'Chocolate chunk scoopable cookie in a paper cup with vanilla ice cream and chocolate drizzle, set in a brown Scoopa box' },
    ube: { bg: '#7a49a8', name: 'Ube', say: 'Limited drop. Ask us if it’s back.', very: 'Very ube.', why: 'Caught in an ube current: soft purple cookie, melted ube, ice cream sliding off the top.', alt: 'Purple ube scoopable cookie with vanilla ice cream and ube drizzle in a brown Scoopa box' },
    matcha: { bg: '#b3bf63', name: 'Matcha', say: 'Limited drop. Ask us if it’s back.', very: 'Very matcha.', why: 'A freak in the reefs: soft green cookie, toasted marshmallow, matcha over ice cream.', alt: 'Green matcha scoopable cookie with toasted marshmallow, vanilla ice cream and matcha drizzle in a brown Scoopa box' },
    biscoff: { bg: '#8ab6d2', name: 'Biscoff', say: 'Holiday special, while it lasts.', very: 'Very Biscoff.', why: 'Santa’s milk and cookies, upgraded: biscuit pieces and molten cookie butter.', alt: 'Biscoff scoopable cookie with biscuit pieces, vanilla ice cream and cookie butter drizzle in a brown Scoopa box' },
  };
  const keys = Object.keys(FL), hero = $('.hero'), cup = $('.cup'), wipe = $('.wipe'), scoopy = $('.scoopy');
  let current = 'choco', token = 0, boopTimer;
  const preload = {};
  const load = k => preload[k] ||= Object.assign(new Image(), { src: `img/cup-${k}.webp` });
  addEventListener('load', () => keys.forEach(k => { load(k); new Image().src = `img/chunk-${k}.webp`; new Image().src = `img/chunkb-${k}.webp`; new Image().src = `img/messy-${k}.webp`; new Image().src = `img/close-${k}.webp`; }));

  // the sharp close-up sits over the wide shot, and only once it has really arrived
  function sharpen(k) {
    const near = $('.near-shot'), i = new Image();
    near.style.visibility = 'hidden';
    i.onload = () => { if (k === current) { near.src = i.src; near.decode().then(() => near.style.visibility = 'visible', () => 0); } };
    i.src = `img/close-${k}.webp`;
  }
  sharpen('choco');
  function paint(k) {
    document.body.dataset.flavor = k;
    $('meta[name=theme-color]').content = FL[k].bg;
    $('.say').textContent = FL[k].say;
    $$('.float img').forEach(i => i.src = `img/chunk${'b' in i.dataset ? 'b' : ''}-${k}.webp`);
    const n = FL[k].name, limited = /^Limited/.test(FL[k].say);
    const ask = limited ? `Ask about ${n}` : `DM to order ${n}`;
    $$('.ask').forEach(e => e.textContent = ask);
    $('.msgtext').textContent = limited ? `“Hi Scoopa! Is ${n} back? Two with ice cream please, for delivery to Makati.”` : `“Hi Scoopa! Two ${n} with ice cream please, for delivery to Makati.”`;
    $('.very').textContent = FL[k].very; $('.why').textContent = FL[k].why;
    $('.far-shot').src = `img/messy-${k}.webp`; sharpen(k);
  }
  async function dive(k) {
    if (k === current) return;
    current = k; $('.boop').classList.add('gone');
    clearTimeout(boopTimer); boopTimer = setTimeout(() => { $('.boop').textContent = `now ${FL[keys[(keys.indexOf(k) + 1) % keys.length]].name.replace(/^[CUM]/, c => c.toLowerCase())}?`; $('.boop').classList.remove('gone'); $('.boop').classList.add('up'); }, 1900);
    const t = ++token, img = load(k);
    $(`.opts input[value=${k}]`).checked = true;
    const next = img.cloneNode();
    next.alt = FL[k].alt;
    if (calm.matches) { cup.replaceChildren(next); paint(k); return; }
    scoopy.getAnimations().forEach(a => a.cancel());
    const down = scoopy.animate([
      { transform: 'none', easing: 'cubic-bezier(.3,0,.3,1)' },
      { transform: 'translate(4%,-24%) rotate(16deg)', offset: .42, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { transform: 'translate(-34%,78%) rotate(70deg) scale(.72)' }], { duration: 560, fill: 'forwards' });
    await Promise.all([down.finished.catch(() => 0), img.decode().catch(() => 0)]);
    if (t !== token) return;
    // splash: colour floods out of the cup, the new scoop lands
    wipe.style.background = FL[k].bg;
    const flood = wipe.animate([{ clipPath: 'circle(0 at 50% 62%)' }, { clipPath: 'circle(120% at 50% 62%)' }], { duration: 900, easing: OUT, fill: 'forwards' });
    cup.replaceChildren(next);
    setTimeout(() => { if (t === token) paint(k); }, 190);   // text recolours once the flood has passed under it
    cup.animate([{ transform: 'scale(1.09,.86)' }, { transform: 'scale(.965,1.05)', offset: .35 }, { transform: 'scale(1.012,.99)', offset: .65 }, { transform: 'none' }], { duration: 720, easing: 'ease-out' });
    burst(14);
    scoopy.animate([
      { transform: 'translate(-34%,78%) rotate(-40deg) scale(.72)', easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: 'translate(2%,-15%) rotate(9deg) scale(1.03)', offset: .55, easing: 'ease-in-out' },
      { transform: 'translate(0,3%) rotate(-3deg)', offset: .8, easing: 'ease-in-out' },
      { transform: 'none' }], { duration: 980, delay: 140, fill: 'backwards' });
    down.cancel();
    flood.finished.then(() => { if (t === token) { flood.cancel(); hero.style.background = ''; } }).catch(() => 0);
  }
  $$('.opts input').forEach(i => i.addEventListener('change', () => { hero.style.background = getComputedStyle(hero).backgroundColor; dive(i.value); }));
  scoopy.addEventListener('click', () => { hero.style.background = getComputedStyle(hero).backgroundColor; dive(keys[(keys.indexOf(current) + 1) % keys.length]); });

  /* ---------- every order button copies the message for the flavor on screen, then opens the chat */
  const toast = $('.toast'); let toastOff;
  $$('a[href*="ig.me"]').forEach(a => a.addEventListener('click', () => {
    navigator.clipboard?.writeText($('.msgtext').textContent.replace(/[“”]/g, '')).then(() => {
      toast.textContent = 'Message copied. Just paste it in the chat.'; toast.classList.add('on');
      clearTimeout(toastOff); toastOff = setTimeout(() => toast.classList.remove('on'), 6000);
    }).catch(() => 0);
  }));

  /* ---------- tap the sample message to copy it */
  $('.note').addEventListener('click', async () => {
    const hint = $('#copyhint'), text = $('.msgtext').textContent.replace(/[“”]/g, '');
    try { await navigator.clipboard.writeText(text); hint.textContent = 'Copied. Now paste it in the chat.'; }
    catch { getSelection().selectAllChildren($('.msgtext')); hint.textContent = 'Selected. Copy it, then paste it in the chat.'; }
  });

  /* ---------- Scoopy watches the pointer */
  const cv = $('canvas', scoopy), cx = cv.getContext('2d'), sheet = new Image();
  const COLS = 11, FW = 480, FH = 537;
  let aim = { x: .1, y: 0 }, pos = { x: .1, y: 0 }, shown = '', lastMove = -1e9, blink = 0, nextBlink = 2200;
  sheet.src = 'img/scoopy.webp';
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = scoopy.getBoundingClientRect();
    aim.x = clamp((e.clientX - r.left - r.width * .45) / (innerWidth * .42), -.2, 1);
    aim.y = clamp((e.clientY - r.top - r.height * .55) / (innerHeight * .45), -1, 1);
    lastMove = performance.now();
    $$('.float img').forEach((im, i) => { const d = [14, -10, 34][i]; im.style.setProperty('--px', -aim.x * d + 'px'); im.style.setProperty('--py', -aim.y * d + 'px'); });
  }, { passive: true });
  function look(now) {
    if (!sheet.complete || !sheet.naturalWidth) return;
    if (!calm.matches && now - lastMove > 3500) { aim.x = .36 + Math.sin(now / 1500) * .5; aim.y = Math.sin(now / 2300) * .5; }
    pos.x += (aim.x - pos.x) * .14; pos.y += (aim.y - pos.y) * .14;
    const c = Math.round((pos.x + 1) / 2 * (COLS - 1));
    let r = Math.round(pos.y + 1);
    if (now > nextBlink && !calm.matches) { blink = now + 130; nextBlink = now + 2400 + Math.random() * 2800; }
    if (now < blink) r = 3;
    const id = r + '_' + c;
    if (id === shown) return;
    shown = id;
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.drawImage(sheet, c * FW, r * FH, FW, FH, 0, 0, cv.width, cv.height);
  }

  /* ---------- bubbles, drawn like the ones in Scoopa's posts */
  let lastP = -1;
  const bc = $('.bubbles'), b = bc.getContext('2d');
  let W = 0, H = 0, dpr = 1, pool = [], words = [];
  const spawn = (o = {}) => ({ x: Math.random() * W, y: H + 20, r: 3 + Math.random() ** 2 * 17, v: .35 + Math.random() * .7, s: Math.random() * 6.3, solid: Math.random() < .3, life: 1, vx: 0, ...o });
  function fit() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = bc.clientWidth; H = bc.clientHeight;
    bc.width = W * dpr; bc.height = H * dpr;
    const h = hero.getBoundingClientRect();
    words = $$('.nav, .lede, .cta, .flavors').map(e => e.getBoundingClientRect()).map(r => [r.left - h.left - 14, r.top - h.top - 14, r.right - h.left + 14, r.bottom - h.top + 14]);
    pool = Array.from({ length: Math.round(clamp(W / 60, 9, 24)) }, () => spawn({ y: Math.random() * H }));
  }
  function burst(n) {
    const s = $('.stage').getBoundingClientRect(), h = hero.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, a = -Math.PI / 2 + side * (.7 + Math.random() * .7), p = 6 + Math.random() * 13;
      pool.push(spawn({ x: s.left - h.left + s.width * (.5 + side * (.42 + Math.random() * .1)), y: s.top - h.top + s.height * (.42 + Math.random() * .16), r: 2 + Math.random() ** 2.2 * 24, vx: Math.cos(a) * p, vy: Math.sin(a) * p, once: 1, life: 1.5 }));
    }
  }
  function bubbles(now) {
    b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, W, H);
    pool = pool.filter(o => o.life > 0);
    for (const o of pool) {
      if (o.once) { o.vx *= .93; o.vy = o.vy * .93 - .06; o.y += o.vy; o.life -= .014; } else o.y -= o.v;
      o.x += o.vx + Math.sin(now / 900 + o.s) * .25;
      if (o.y < -30 && !o.once) Object.assign(o, spawn());
      const hid = words.some(w => o.x > w[0] - o.r && o.x < w[2] + o.r && o.y > w[1] - o.r && o.y < w[3] + o.r);
      o.a = (o.a ?? .85) + ((hid ? 0 : .85) - (o.a ?? .85)) * .12;
      ring(b, o, o.a);
    }
  }
  function ring(c, o, a) {
    c.globalAlpha = clamp(o.life, 0, 1) * a;
    c.strokeStyle = c.fillStyle = '#fff6e4'; c.lineWidth = Math.max(1.6, o.r * .16);
    c.beginPath(); c.arc(o.x, o.y, o.r, 0, 6.3);
    if (o.solid && o.r < 9) c.fill();
    else { c.stroke(); c.beginPath(); c.arc(o.x, o.y, o.r * .6, -2.7, -1.75); c.stroke(); }
  }
  const fc = $('.fizz'), f = fc.getContext('2d');
  let deepPool = [], FW2 = 0, FH2 = 0;
  function fizz(now) {
    if (fc.clientWidth !== FW2 || fc.clientHeight !== FH2) {
      FW2 = fc.clientWidth; FH2 = fc.clientHeight; fc.width = FW2 * dpr; fc.height = FH2 * dpr;
      deepPool = Array.from({ length: Math.round(clamp(FW2 / 70, 7, 18)) }, () => spawn({ x: Math.random() * FW2, y: Math.random() * FH2 }));
    }
    f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, FW2, FH2);
    for (const o of deepPool) {
      if (!calm.matches) { o.y -= o.v; o.x += Math.sin(now / 900 + o.s) * .25; }
      if (o.y < -30) { o.y = FH2 + 20; o.x = Math.random() * FW2; }
      const low = o.y > FH2 * .66 && (o.x < FW2 * .3 || o.x > FW2 * .68), q = lastP > .4 && low ? 0 : .5;
      o.a = (o.a ?? .5) + (q - (o.a ?? .5)) * .1;
      ring(f, o, o.a);
    }
  }
  fit(); addEventListener('resize', () => { fit(); lastP = -1; }); document.fonts?.ready.then(fit);

  /* ---------- through the mask */
  const deep = $('.deeper'), mask = $('.mask'), eyes = $('.eyes'), l1 = $('.l1'), l2 = $('.l2'), ins = $('.inside'), view = $('.view'), macro = $('.macro');
  const ease = t => t * t * (3 - 2 * t);
  function plunge() {
    const r = deep.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    if (p === lastP) return; lastP = p;
    const z = calm.matches ? (p > .3 ? 1 : 0) : ease(clamp((p - .07) / .37, 0, 1));
    const narrow = innerWidth < 821, past = clamp((z - .86) / .08, 0, 1);   // past = swimming through the rim
    eyes.style.opacity = 1 - clamp((p - .06) / .09, 0, 1);
    mask.style.transform = `rotate(${16 * z}deg) scale(${Math.pow(narrow ? 30 : 15, z).toFixed(4)})`;
    mask.style.opacity = 1 - past;
    mask.style.visibility = past >= 1 ? 'hidden' : '';
    const out = ease(clamp((p - .1) / .2, 0, 1));
    l1.style.transform = `translateX(${-out * 115}vw)`; l2.style.transform = `translateX(${out * 115}vw)`;
    // start nose-deep in the cookie, then pull back until you see who made the mess
    const set = calm.matches ? 1 : ease(clamp((p - .40) / .22, 0, 1));
    const slide = 1 - (1 - set) ** 1.9, head = calm.matches ? 1 : ease(clamp((p - (narrow ? .57 : .53)) / .09, 0, 1));
    const iw = macro.offsetWidth, ih = macro.offsetHeight, k = Math.pow(narrow ? 5 : 4.3, 1 - set), fx = narrow ? .33 : .36, fy = narrow ? .44 : .49;
    const dx = (innerWidth * .5 - macro.offsetLeft - iw * fx) * (1 - slide), dy = (view.offsetHeight * .5 - macro.offsetTop - ih * fy) * (1 - slide);
    macro.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${k.toFixed(4)})`;
    view.style.visibility = p > .055 || calm.matches ? '' : 'hidden';
    view.style.clipPath = past > 0 ? '' : `circle(${(mask.offsetWidth * .215 * Math.pow(narrow ? 30 : 15, z)).toFixed(0)}px at 50% 50%)`;
    deep.style.setProperty('--in', set.toFixed(3)); deep.style.setProperty('--head', head.toFixed(3));
    fc.style.zIndex = p < .4 ? 5 : 1;
    fc.style.opacity = p < .4 ? 1 - clamp((p - .16) / .16, 0, 1) : set;
    const i = clamp((p - .57) / .09, 0, 1);
    ins.style.opacity = i; ins.style.transform = `translateY(${(1 - ease(i)) * 24}px)`; ins.classList.toggle('on', i > .5);
  }

  /* ---------- one loop, asleep when the hero is out of sight */
  let heroOn = true, deepOn = false;
  new IntersectionObserver(([e]) => deepOn = e.isIntersecting).observe(deep);
  new IntersectionObserver(([e]) => heroOn = e.isIntersecting).observe(hero);
  let first = true;
  (function tick(now) {
    if (heroOn) { look(now); if (!calm.matches || first) bubbles(now); first = false; }
    plunge();
    if (deepOn) fizz(now);
    requestAnimationFrame(tick);
  })(performance.now());

  /* ---------- arrival */
  if (calm.matches) $('.boop').classList.add('up');
  else {
    cup.animate([{ transform: 'translateY(46%) scale(1.04,.94)' }, { transform: 'none' }], { duration: 1100, easing: OUT });
    const swim = scoopy.animate([{ transform: 'translate(-34%,80%) rotate(-40deg) scale(.7)', easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'translate(2%,-14%) rotate(9deg)', offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1050, delay: 620, fill: 'backwards' });
    setTimeout(() => burst(10), 700);
    swim.finished.then(() => setTimeout(() => $('.boop').classList.add('up'), 600), () => {});   // never points at an empty spot
  }
})();
