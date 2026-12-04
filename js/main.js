(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Language (IT / EN) ---------- */
  const roles = {
    it: ['AI Engineer', 'AI Architect', 'Generative AI Specialist', 'Agentic AI & RAG Specialist'],
    en: ['AI Engineer', 'AI Architect', 'Generative AI Specialist', 'Agentic AI & RAG Specialist']
  };
  const i18n = $$('[data-en]');
  i18n.forEach(el => (el.dataset.it = el.innerHTML));
  const hello = $('h1');
  hello.dataset.it = hello.innerHTML;
  hello.dataset.en = 'Hi, I\'m <span class="grad">Francesco Lorè</span>';
  i18n.push(hello);

  let lang = localStorage.getItem('lang') || ((navigator.language || 'it').startsWith('it') ? 'it' : 'en');
  const langBtn = $('#lang');
  function setLang(l) {
    lang = l;
    document.documentElement.lang = l;
    i18n.forEach(el => (el.innerHTML = el.dataset[l]));
    langBtn.textContent = l === 'it' ? 'EN' : 'IT';
    localStorage.setItem('lang', l);
    document.title = 'Francesco Lorè — AI Engineer & AI Architect';
    typer.reset();
  }
  langBtn.addEventListener('click', () => setLang(lang === 'it' ? 'en' : 'it'));

  /* ---------- Typewriter ---------- */
  const typer = (() => {
    const el = $('#typed');
    let w = 0, c = 0, del = false, timer;
    function tick() {
      const word = roles[lang][w % roles[lang].length];
      el.textContent = word.slice(0, c);
      let d = del ? 35 : 80;
      if (!del && c === word.length) { del = true; d = 1700; }
      else if (del && c === 0) { del = false; w++; d = 350; }
      c += del ? -1 : 1;
      timer = setTimeout(tick, d);
    }
    return {
      reset() { clearTimeout(timer); w = 0; c = 0; del = false; reduced ? (el.textContent = roles[lang][0]) : tick(); }
    };
  })();

  /* ---------- Nav ---------- */
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger'), bar = $('#progress');
  burger.addEventListener('click', () => { burger.classList.toggle('open'); menu.classList.toggle('open'); });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); menu.classList.remove('open'); }));
  const links = $$('#menu a:not(.cta-nav)');
  const sections = links.map(a => $(a.getAttribute('href')));
  function onScroll() {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 30);
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    let cur = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal + counters ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: .12 });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 90 + 'ms';
    io.observe(el);
  });

  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, suf = el.dataset.suffix || '';
      cio.unobserve(el);
      if (reduced) { el.textContent = target + suf; return; }
      const t0 = performance.now(), dur = 1400;
      (function step(t) {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Card spotlight + tilt ---------- */
  $$('.card, .proj').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  /* ---------- Neural network background ---------- */
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(Math.floor(innerWidth * innerHeight / 14000), 110);
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.5 + .6
    }));
  }
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(124,108,255,${(1 - d / 140) * .35})`;
          ctx.lineWidth = .8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 170) {
        ctx.strokeStyle = `rgba(34,211,238,${(1 - md / 170) * .55})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(200,205,255,.75)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  resize();
  reduced ? draw() : requestAnimationFrame(draw);

  /* ---------- Email (not in the page source as plain text) ---------- */
  const m = () => 'mailto:' + atob('ZmxvcmU5ODE5QGdtYWlsLmNvbQ==');
  $$('a.mail').forEach(a => {
    const arm = () => { a.href = m(); };
    a.addEventListener('pointerenter', arm);
    a.addEventListener('focus', arm);
    a.addEventListener('click', e => { e.preventDefault(); location.href = m(); });
  });

  /* ---------- Cursor glow ---------- */
  const cg = $('#cg');
  addEventListener('pointermove', e => { cg.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });

  $('#year').textContent = new Date().getFullYear();
  setLang(lang);
})();
