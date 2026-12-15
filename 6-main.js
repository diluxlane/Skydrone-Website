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
    mavic3: { photo: ['Photo Quality - 20 MP', 'Take sharp and detailed 20 MP aerial images with Hasselblad\u2019s advanced sensor'],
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
  doc.querySelectorAll('[data-legal], [data-credit]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); creditDlg.showModal(); });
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
  /* ------------------------------------------------------------------
     Motion copied from the original template this concept is based on:
     - counters: 2000 ms, jQuery "swing" easing (sine.inOut), on enter
     - skill bars: width 1 s ease-in-out, waypoint offset 90%
     - testimonials: carousel, 3000 ms autoplay, 1500 ms slide, infinite
     - images: fade in when within 200 px of the viewport
     Nothing else: the original has no entrance reveals, no parallax and
     no page loader, so none is added here.
     ------------------------------------------------------------------ */
  gsap.registerPlugin(ST);
  finish();                    /* the original has no loader */
  body.classList.remove('anim');

  ready(function () {
    /* counters: 2000 ms, swing */
    doc.querySelectorAll('[data-count]').forEach(function (el) {
      var end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
      var obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 2, ease: 'sine.inOut',
        scrollTrigger: { trigger: el, start: 'top bottom', once: true },
        onUpdate: function () { el.textContent = Math.round(obj.v) + suffix; }
      });
    });

    /* skill bars: 1 s ease-in-out, waypoint at 90% */
    doc.querySelectorAll('.bar i').forEach(function (bar) {
      gsap.to(bar, {
        width: bar.dataset.w + '%', duration: 1, ease: 'power1.inOut',
        scrollTrigger: { trigger: bar, start: 'top 90%', once: true }
      });
    });

    /* images fade in near the viewport, like the original's lazyload */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-loaded');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '200px 0px 200px 0px' });
      doc.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.classList.add('fade-pending'); io.observe(img); });
      /* safety net: anything already inside the viewport once the page has loaded is shown
         even if the observer never fires for it (a stalled fade must not leave a grey box) */
      window.addEventListener('load', function () {
        doc.querySelectorAll('img.fade-pending:not(.is-loaded)').forEach(function (img) {
          var r = img.getBoundingClientRect();
          if (r.bottom > 0 && r.top < (window.innerHeight || 0)) img.classList.add('is-loaded');
        });
      });
    }

    /* testimonials: one at a time, 3000 ms autoplay, 1500 ms slide */
    var track = doc.querySelector('.stories__grid');
    if (track) {
      var slides = [].slice.call(track.children);
      if (slides.length > 1) {
        track.classList.add('is-carousel');
        var idx = 0;
        var go = function (n) {
          idx = (n + slides.length) % slides.length;
          gsap.to(track, { xPercent: -100 * idx, duration: 1.5, ease: 'power2.inOut' });
        };
        gsap.set(track, { xPercent: 0 });
        var timer = setInterval(function () { go(idx + 1); }, 3000);
        track.addEventListener('pointerenter', function () { clearInterval(timer); });
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) clearInterval(timer);
        });
      }
    }

    window.addEventListener('load', function () { ST.refresh(); });
  });
})();
