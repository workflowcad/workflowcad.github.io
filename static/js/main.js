(function () {
  'use strict';

  var root = document.documentElement;
  var TITLES = {
    en: 'Workflow-CAD: Mining and Simulating Engineer Workflows for Agentic CAD Modeling',
    zh: 'Workflow-CAD：面向智能体 CAD 建模的工程师工作流挖掘与模拟'
  };

  // ---------- Language ----------
  function setLang(lang, persist) {
    root.setAttribute('data-lang', lang);
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = TITLES[lang];
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-set-lang') === lang);
    });
    if (persist) {
      try { localStorage.setItem('wfcad-lang', lang); } catch (e) {}
      var url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang'), true); });
  });
  setLang(root.getAttribute('data-lang') || 'en', false);

  // ---------- Top bar ----------
  var topbar = document.getElementById('topbar');
  function onScroll() { topbar.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = sections.indexOf(e.target);
        navLinks.forEach(function (a, j) { a.classList.toggle('active', i === j); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) navObs.observe(s); });
  }

  // ---------- Autoplaying showcase videos ----------
  // Short motion / 360° loops play while their card is on screen. Long build
  // recordings (the ones with controls) wait for an explicit play or tab click.
  function playSafe(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function activeVideo(card) {
    var pane = card.querySelector('.mech-stage > .tab-pane.active');
    return pane && pane.tagName === 'VIDEO' && !pane.hasAttribute('controls') ? pane : null;
  }
  var showcaseCards = Array.prototype.slice.call(document.querySelectorAll('.mech-card'));
  var visibleCards = new Set();
  if ('IntersectionObserver' in window) {
    var vidObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var card = e.target;
        if (e.isIntersecting) {
          visibleCards.add(card);
          var v = activeVideo(card);
          if (v) playSafe(v);
        } else {
          visibleCards.delete(card);
          card.querySelectorAll('video').forEach(function (v) { v.pause(); });
        }
      });
    }, { threshold: 0.35 });
    showcaseCards.forEach(function (c) { vidObs.observe(c); });
  }

  // ---------- Tabs ----------
  document.querySelectorAll('[data-tabs]').forEach(function (group) {
    var tabs = group.querySelectorAll('.tab');
    var panes = group.querySelectorAll('.tab-pane');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
        panes.forEach(function (p) {
          var on = p.getAttribute('data-pane') === key;
          p.classList.toggle('active', on);
          if (p.tagName === 'VIDEO') {
            if (on) { p.currentTime = 0; playSafe(p); }
            else p.pause();
          }
        });
      });
    });
  });

  // ---------- Reveal, bars and counters ----------
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var start = null, dur = 1200;
    function step(ts) {
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealTargets = document.querySelectorAll('.reveal, .bars');
  if ('IntersectionObserver' in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('visible');
        if (!reduced) e.target.querySelectorAll('[data-count]').forEach(countUp);
        revObs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(function (el) { revObs.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('visible'); });
  }

  // ---------- Copy BibTeX ----------
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = document.querySelector(btn.getAttribute('data-copy')).textContent;
      var html = btn.innerHTML;
      function done() {
        btn.innerHTML = '<span class="en">Copied ✓</span><span class="zh">已复制 ✓</span>';
        setTimeout(function () { btn.innerHTML = html; }, 1600);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
      else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  // ---------- Lightbox ----------
  var box = document.getElementById('lightbox');
  var boxImg = box.querySelector('img');
  document.querySelectorAll('img.zoomable').forEach(function (img) {
    img.addEventListener('click', function () {
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      box.hidden = false;
    });
  });
  function closeBox() { box.hidden = true; boxImg.removeAttribute('src'); }
  box.addEventListener('click', closeBox);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) closeBox(); });
})();
