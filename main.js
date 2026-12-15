/* Skydrone — motion system.
   Motion chosen from the Zyberlane skill library:
   site-ux-ui-animation-master-guide (toolkit: loader, smooth scroll, text reveal, scroll reveal,
   clip-path reveal, parallax, hover, counter/progress), website-build-checklists (C),
   site-media-encoding (still ladder). Every motion degrades under prefers-reduced-motion. */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  body.classList.add('anim');

  /* ---------- Lenis smooth scroll + GSAP ticker ---------- */
  var lenis = null;
  if (hasGSAP && typeof window.Lenis !== 'undefined' && !reduce) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    window.gsap.registerPlugin(window.ScrollTrigger);
    lenis.on('scroll', window.ScrollTrigger.update);
    window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    window.gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  function scrollToEl(el) {
    if (lenis) lenis.scrollTo(el, { offset: -74, duration: 1.1 });
    else {
      var y = el.getBoundingClientRect().top + window.pageYOffset - 74;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  doc.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = doc.querySelector(id);
      if (!t) return;
      e.preventDefault();
      closeMobile();
      scrollToEl(t);
      history.replaceState(null, '', id);
    });
  });

  /* ---------- text line splitting ---------- */
  function splitLines(el) {
    if (el.dataset.splitDone) return [];
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    var frag = doc.createDocumentFragment();
    words.forEach(function (w, i) {
      var s = doc.createElement('span');
      s.className = 'w';
      s.textContent = w + (i < words.length - 1 ? ' ' : '');
      frag.appendChild(s);
    });
    el.appendChild(frag);
    var spans = Array.prototype.slice.call(el.querySelectorAll('.w'));
    var lines = [], lastTop = null, line;
    spans.forEach(function (s) {
      var top = s.offsetTop;
      if (lastTop === null || Math.abs(top - lastTop) > 2) {
        line = doc.createElement('span');
        line.className = 'line';
        el.insertBefore(line, s);
        lines.push(line);
        lastTop = top;
      }
      line.appendChild(s);
    });
    lines.forEach(function (l) {
      var inner = doc.createElement('span');
      while (l.firstChild) inner.appendChild(l.firstChild);
      l.appendChild(inner);
    });
    el.dataset.splitDone = '1';
    return lines;
  }

  /* ---------- header behaviour ---------- */
  var hdr = doc.getElementById('hdr');
  var lastY = window.pageYOffset;
  function onScrollHdr() {
    var y = window.pageYOffset;
    hdr.classList.toggle('is-stuck', y > 8);
    if (y > 140 && y > lastY + 4) hdr.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 140) hdr.classList.remove('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', onScrollHdr, { passive: true });

  /* dropdowns */
  doc.querySelectorAll('.nav__dd').forEach(function (dd) {
    var btn = dd.querySelector('button');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = dd.dataset.open === 'true';
      doc.querySelectorAll('.nav__dd').forEach(function (o) { o.dataset.open = 'false'; o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      dd.dataset.open = open ? 'false' : 'true';
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
  doc.addEventListener('click', function () {
    doc.querySelectorAll('.nav__dd').forEach(function (o) { o.dataset.open = 'false'; o.querySelector('button').setAttribute('aria-expanded', 'false'); });
  });

  /* mobile menu */
  var mnav = doc.getElementById('mnav');
  function closeMobile() {
    if (!mnav || mnav.hidden) return;
    mnav.hidden = true; body.classList.remove('is-locked');
    doc.getElementById('burger').setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
  }
  doc.getElementById('burger').addEventListener('click', function () {
    mnav.hidden = false; body.classList.add('is-locked');
    this.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
  });
  doc.getElementById('mnavClose').addEventListener('click', closeMobile);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMobile(); });

  /* ---------- fleet tabs ---------- */
  var DRONES = {
    phantom: { photo: ['Photo Quality - 20 MP', 'Capture every detail with a high-resolution 20 MP camera for crisp and vibrant shots'],
      video: ['Video Quality - 4K @60fps', 'Record ultra-smooth 4K @60fps footage with rich colors and cinematic-level clarity.'],
      time: ['Flight Time - 32 min', 'Stay airborne for up to 32 minutes, ensuring longer and more dynamic aerial captures'],
      range: ['Flight Range - 7 km', 'Fly confidently with a 7 km transmission range for stable, long-distance exploration'] },
    air2: { photo: ['Photo Quality - 48 MP', 'A 48 MP sensor captures crisp stills with detail to spare in every frame'],
      video: ['Video Quality - 4K @60fps', 'Smooth 4K at 60fps footage with HDR for rich, cinematic colour'],
      time: ['Flight Time - 34 min', 'Up to 34 minutes of flight time for longer, uninterrupted aerial sequences'],
      range: ['Flight Range - 10 km', 'A 10 km transmission range keeps the feed stable on wide open shoots'] },
    matrice: { photo: ['Photo Quality - 45 MP', 'A 45 MP payload captures survey-grade stills for mapping and inspection'],
      video: ['Video Quality - 4K @30fps', 'Stable 4K footage with a 23x hybrid zoom for detail at a distance'],
      time: ['Flight Time - 55 min', 'Up to 55 minutes of flight time for large sites and long mapping runs'],
      range: ['Flight Range - 15 km', 'A 15 km transmission range for long-range inspection and survey work'] },
    mavic3: { photo: ['Photo Quality - 20 MP', 'A 4/3 CMOS sensor delivers 20 MP stills with wide dynamic range'],
      video: ['Video Quality - 5.1K @50fps', 'Record 5.1K at 50fps, or 4K at 120fps for slow motion, with cinematic colour'],
      time: ['Flight Time - 46 min', 'Up to 46 minutes in the air, so a location can be covered in one flight'],
      range: ['Flight Range - 15 km', 'A 15 km transmission range for confident flying at distance'] }
  };
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('.tab'));
  var ink = doc.querySelector('.tabs__ink');
  function moveInk(tab) {
    if (!ink || !tab) return;
    ink.style.width = tab.offsetWidth + 'px';
    ink.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
  }
  function setTab(tab) {
    tabs.forEach(function (t) { t.classList.remove('is-on'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('is-on'); tab.setAttribute('aria-selected', 'true');
    moveInk(tab);
    var d = DRONES[tab.dataset.drone]; if (!d) return;
    var map = { 'photo-t': d.photo[0], 'photo-d': d.photo[1], 'video-t': d.video[0], 'video-d': d.video[1], 'time-t': d.time[0], 'time-d': d.time[1], 'range-t': d.range[0], 'range-d': d.range[1] };
    var nodes = doc.querySelectorAll('[data-f]');
    if (hasGSAP && !reduce) {
      window.gsap.to(nodes, { opacity: 0, y: 8, duration: .18, onComplete: function () {
        nodes.forEach(function (n) { if (map[n.dataset.f]) n.textContent = map[n.dataset.f]; });
        window.gsap.to(nodes, { opacity: 1, y: 0, duration: .32, stagger: .03 });
      }});
    } else {
      nodes.forEach(function (n) { if (map[n.dataset.f]) n.textContent = map[n.dataset.f]; });
    }
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { setTab(t); }); });
  window.addEventListener('resize', function () { moveInk(doc.querySelector('.tab.is-on')); });

  /* ---------- dialogs ---------- */
  var creditDlg = doc.getElementById('creditDlg');
  doc.getElementById('creditBtn').addEventListener('click', function () { creditDlg.showModal(); });
  doc.querySelectorAll('[data-legal]').forEach(function (b) {
    b.addEventListener('click', function () { creditDlg.showModal(); });
  });
  var PROJ = {
    p1: { t: 'Yacht Festival 2024', m: 'Aerial Photography - October 19, 2024', img: 'proj-1-900.webp', b: 'Stunning aerial shots capturing the grandeur and excitement of luxury yachts in action. Flown over open water at golden hour, the set covered the full festival anchorage with a mix of wide establishing frames and tight detail passes.' },
    p2: { t: 'Luxury Resort Ad', m: 'Aerial Videography - November 21, 2024', img: 'proj-2-900.webp', b: 'Captivating aerial videography showcasing exclusive beachfront and scenic resorts. A single continuous flight path links the pool deck, the shoreline and the gardens so the resort reads as one place in the final cut.' },
    p3: { t: 'Agricultural Land Mapping', m: 'Live Mapping - December 25, 2024', img: 'proj-3-900.webp', b: 'Precision mapping for farm management, crop health monitoring, and yield analysis. The flight produced an orthomosaic and a height model the grower uses to plan irrigation and harvest blocks.' }
  };
  var projDlg = doc.getElementById('projDlg');
  doc.querySelectorAll('[data-modal]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var p = PROJ[a.dataset.modal]; if (!p) return;
      doc.getElementById('projTitle').textContent = p.t;
      doc.getElementById('projMeta').textContent = p.m;
      doc.getElementById('projBody').textContent = p.b;
      var img = doc.getElementById('projImg'); img.src = p.img; img.alt = p.t;
      projDlg.showModal();
    });
  });
  doc.querySelectorAll('dialog [data-close]').forEach(function (b) {
    b.addEventListener('click', function () { b.closest('dialog').close(); });
  });
  doc.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  });

  /* ---------- booking form (demo only, no network) ---------- */
  var form = doc.getElementById('bookForm');
  var note = doc.getElementById('formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim(), email = form.email.value.trim();
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      note.textContent = 'Please add your name and a valid email so the crew can reply.';
      note.classList.add('is-err');
      return;
    }
    note.classList.remove('is-err');
    note.textContent = 'Thanks, ' + name.split(' ')[0] + '. This is a demo form, so nothing was sent anywhere.';
    form.reset();
  });
})();

/* ---------- motion: loader, hero intro, scroll reveals ---------- */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var loader = doc.getElementById('loader');

  function finish() { if (loader) loader.classList.add('is-done'); }
  function ready(fn) {
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fn); else fn();
  }

  if (!hasGSAP || reduce) {
    finish();
    body.classList.remove('anim');
    doc.querySelectorAll('.bar i').forEach(function (b) { b.style.width = b.dataset.w + '%'; });
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  ready(function () {
    /* 1. text line splits (headlines only) */
    function split(el) {
      var words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      var frag = doc.createDocumentFragment();
      words.forEach(function (w, i) {
        var s = doc.createElement('span'); s.className = 'w';
        s.textContent = w + (i < words.length - 1 ? ' ' : '');
        frag.appendChild(s);
      });
      el.appendChild(frag);
      var spans = [].slice.call(el.querySelectorAll('.w'));
      var lines = [], lastTop = null, line;
      spans.forEach(function (s) {
        if (lastTop === null || Math.abs(s.offsetTop - lastTop) > 2) {
          line = doc.createElement('span'); line.className = 'line';
          el.insertBefore(line, s); lines.push(line); lastTop = s.offsetTop;
        }
        line.appendChild(s);
      });
      lines.forEach(function (l) {
        var inner = doc.createElement('span');
        while (l.firstChild) inner.appendChild(l.firstChild);
        l.appendChild(inner);
      });
      return lines;
    }
    var splitMap = new Map();
    doc.querySelectorAll('[data-split]').forEach(function (el) { splitMap.set(el, split(el)); });

    /* 2. hero intro after the loader */
    var hero = doc.querySelector('.hero');
    var heroTitle = hero.querySelector('[data-split]');
    var heroBits = hero.querySelectorAll('.hero__in .reveal-up');
    var svcItems = hero.querySelectorAll('.svc');
    gsap.set(heroBits, { opacity: 0, y: 22 });
    gsap.set(svcItems, { opacity: 0, y: 18 });
    if (splitMap.get(heroTitle)) gsap.set(splitMap.get(heroTitle).map(function (l) { return l.firstChild; }), { yPercent: 110 });

    var tl = gsap.timeline({ delay: 0.15, onComplete: finish });
    tl.to('.loader__bar i', { width: '100%', duration: 0.9, ease: 'power2.inOut' })
      .add(function () { finish(); })
      .to(heroBits, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, '-=0.35')
      .to(splitMap.get(heroTitle) ? splitMap.get(heroTitle).map(function (l) { return l.firstChild; }) : [], { yPercent: 0, duration: 1, stagger: 0.09, ease: 'expo.out' }, '-=0.55')
      .to(svcItems, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, '-=0.5');

    /* 3. scroll reveals for every other section */
    var reveals = [].slice.call(doc.querySelectorAll('.reveal-up')).filter(function (el) { return !el.closest('.hero'); });
    gsap.set(reveals, { opacity: 0, y: 26 });
    ST.batch(reveals, {
      start: 'top 88%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', overwrite: true });
      }
    });

    /* 4. section headline reveals */
    splitMap.forEach(function (lines, el) {
      if (el === heroTitle || !lines.length) return;
      var inners = lines.map(function (l) { return l.firstChild; });
      gsap.set(inners, { yPercent: 110 });
      gsap.to(inners, {
        yPercent: 0, duration: 0.95, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });

    /* 5. image clip-path reveals */
    doc.querySelectorAll('[data-clip] img').forEach(function (img) {
      gsap.fromTo(img, { clipPath: 'inset(0 0 100% 0)' }, {
        clipPath: 'inset(0 0 0% 0)', duration: 1.25, ease: 'power4.inOut',
        scrollTrigger: { trigger: img, start: 'top 85%', once: true }
      });
    });

    /* 6. counters */
    doc.querySelectorAll('[data-count]').forEach(function (el) {
      var end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
      var obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        onUpdate: function () { el.textContent = Math.round(obj.v) + suffix; }
      });
    });

    /* 7. pilot skill bars */
    doc.querySelectorAll('.bar i').forEach(function (bar) {
      gsap.to(bar, {
        width: bar.dataset.w + '%', duration: 1.2, ease: 'power2.out', delay: 0.1,
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true }
      });
    });

    /* 8. parallax on the gallery wall */
    doc.querySelectorAll('[data-parallax]').forEach(function (el) {
      var speed = parseFloat(el.dataset.parallax) || 0.06;
      gsap.fromTo(el, { y: 0 }, {
        y: -window.innerHeight * speed, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      });
    });

    /* 9. hero image slow drift */
    gsap.to('.hero__media img', {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 }
    });

    /* refresh after images settle */
    window.addEventListener('load', function () { ST.refresh(); });
    setTimeout(function () { ST.refresh(); }, 1200);
  });
})();
