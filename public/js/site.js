(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- hero carousel ---------- */
  var slides = $$('.slide');
  var dots = $$('.dot');
  var pp = $('#pp');
  var hero = $('.hero');
  var cur = 0;
  var timer = null;
  var playing = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(i) {
    if (!slides.length) return;
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) {
      s.classList.toggle('on', n === cur);
      s.setAttribute('aria-hidden', n === cur ? 'false' : 'true');
    });
    dots.forEach(function (d, n) { d.setAttribute('aria-current', n === cur ? 'true' : 'false'); });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() { stop(); if (playing) timer = setInterval(function () { show(cur + 1); }, 7000); }

  if (slides.length) {
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); play(); }); });
    var prev = $('#prev'), next = $('#next');
    if (prev) prev.addEventListener('click', function () { show(cur - 1); play(); });
    if (next) next.addEventListener('click', function () { show(cur + 1); play(); });
    if (pp) {
      if (reduce) { playing = false; pp.textContent = 'Play'; }
      pp.addEventListener('click', function () {
        playing = !playing;
        pp.textContent = playing ? 'Pause' : 'Play';
        if (playing) play(); else stop();
      });
    }
    if (hero) {
      hero.addEventListener('mouseenter', stop);
      hero.addEventListener('mouseleave', function () { if (playing) play(); });
      hero.addEventListener('focusin', stop);
      hero.addEventListener('focusout', function () { if (playing) play(); });
    }
    show(0);
    if (!reduce) play();
  }

  /* ---------- quick links tabs ---------- */
  var qTabs = $$('.tab[data-audience]');
  function openAudience(key) {
    qTabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.audience === key ? 'true' : 'false'); });
    $$('.qgrid').forEach(function (p) { p.hidden = p.id !== 'panel-' + key; });
  }
  qTabs.forEach(function (t) { t.addEventListener('click', function () { openAudience(t.dataset.audience); }); });
  // The audience links in the top bar open the matching tab.
  $$('.util a[data-audience]').forEach(function (a) {
    a.addEventListener('click', function () { openAudience(a.dataset.audience); });
  });

  /* ---------- programme filter and search ---------- */
  var levelTabs = $$('.tab[data-level]');
  var cards = $$('.pcard');
  var noResults = $('#noResults');
  var level = 'all';
  var query = '';

  function applyFilter() {
    var shown = 0;
    var q = query.trim().toLowerCase();
    cards.forEach(function (c) {
      var lv = c.dataset.level;
      var levelOk = level === 'all' || lv === level || lv === 'all';
      var textOk = !q || c.textContent.toLowerCase().indexOf(q) > -1;
      c.hidden = !(levelOk && textOk);
      if (!c.hidden) shown++;
    });
    if (noResults) noResults.hidden = shown !== 0;
  }
  levelTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      level = t.dataset.level;
      levelTabs.forEach(function (o) { o.setAttribute('aria-selected', o === t ? 'true' : 'false'); });
      applyFilter();
    });
  });

  var form = $('#finderForm');
  var input = $('#finderInput');
  function runSearch(q) {
    query = q;
    level = 'all';
    levelTabs.forEach(function (o) { o.setAttribute('aria-selected', o.dataset.level === 'all' ? 'true' : 'false'); });
    applyFilter();
    var target = $('#programmes');
    if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  if (form && input) {
    form.addEventListener('submit', function (e) { e.preventDefault(); runSearch(input.value); });
    input.addEventListener('input', function () { if (!input.value) { query = ''; applyFilter(); } });
  }
  $$('.chip').forEach(function (c) {
    c.addEventListener('click', function () { if (input) input.value = c.dataset.q; runSearch(c.dataset.q); });
  });
  // The magnifier in the header jumps to the search box.
  $$('[data-focus-finder]').forEach(function (a) {
    a.addEventListener('click', function () { setTimeout(function () { if (input) input.focus({ preventScroll: true }); }, 350); });
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menuBtn');
  var nav = $('#nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
})();
