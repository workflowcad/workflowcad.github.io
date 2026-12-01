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
  // Every showcase video plays (muted) while it is on screen and pauses when it
  // scrolls away, so nothing downloads until the reader gets there.
  function playSafe(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  var autoVideos = document.querySelectorAll('video.autoplay');
  if ('IntersectionObserver' in window) {
    var vidObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) playSafe(e.target);
        else e.target.pause();
      });
    }, { threshold: 0.3 });
    autoVideos.forEach(function (v) { vidObs.observe(v); });
  }

  // ---------- Reveal and bars ----------
  var revealTargets = document.querySelectorAll('.reveal, .bars');
  if ('IntersectionObserver' in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('visible');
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

  // ---------- WeChat group modal ----------
  var wechatModal = document.getElementById('wechat-modal');
  function openWechat() { if (wechatModal) wechatModal.hidden = false; }
  function closeWechat() { if (wechatModal) wechatModal.hidden = true; }
  document.querySelectorAll('[data-open-wechat]').forEach(function (btn) {
    btn.addEventListener('click', openWechat);
  });
  document.querySelectorAll('[data-close-wechat]').forEach(function (btn) {
    btn.addEventListener('click', closeWechat);
  });
  if (wechatModal) {
    wechatModal.addEventListener('click', function (e) {
      if (e.target === wechatModal) closeWechat();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (wechatModal && !wechatModal.hidden) closeWechat();
    else if (!box.hidden) closeBox();
  });
})();
