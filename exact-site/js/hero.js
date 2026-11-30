/* Home hero carousel: infinite loop, autoplay with progress, pause, swipe, keyboard */
(function () {
  'use strict';
  var DUR = 7000;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var active = null;
  let stopNews = null;

  window.initHero = function (root) {
    if (stopNews) { stopNews(); stopNews = null; }
    const news = root.querySelector('.newsx');
    if (news) stopNews = initFeaturedNews(news);
    if (active) { active.destroy(); active = null; }
    if (window.initContact) window.initContact(root);
    var wt = root && root.querySelector('.abx-tabs');
    if (wt) abxTabs(wt);
    var hs = root && root.querySelector('.hs');
    if (hs) homeSearch(hs);
    var el = root && root.querySelector('.hc');
    if (!el) return;
    active = make(el);
  };

  function initFeaturedNews(news) {
    const card = news.querySelector('.nx-feat');
    const panel = news.querySelector('[aria-labelledby="home-stories-title"]');
    const list = panel.querySelector('.nx-list');
    const rows = Array.from(list.querySelectorAll('.nx-row'));
    const original = card.cloneNode(true);
    const controls = new AbortController();
    const options = { signal: controls.signal };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = -1;
    let visible = false;
    let timer;

    function select(next, automatic) {
      if (next === index) return;
      // Keep the previous image and copy visible while the new story comes in.
      const layers = Array.from(card.querySelectorAll(':scope > .nx-outgoing'));
      const previous = document.createElement('div');
      if (!motion.matches) {
        previous.className = 'nx-outgoing';
        previous.inert = true;
        previous.setAttribute('aria-hidden', 'true');
        previous.append(card.querySelector('.nx-img').cloneNode(true), card.querySelector('.nx-bd').cloneNode(true));
      }
      rows[index]?.removeAttribute('aria-current');
      index = next;
      const row = rows[index];
      if (!row) {
        card.className = original.className;
        card.href = original.href;
        card.replaceChildren(...original.cloneNode(true).childNodes);
        if (automatic) list.scrollTo({ top: 0, behavior: motion.matches ? 'instant' : 'smooth' });
      } else {
        row.setAttribute('aria-current', 'true');
        const article = document.getElementById('t-' + row.hash.slice(1))?.content;
        const image = card.querySelector('.nx-img img');
        image.src = row.querySelector('img').src;
        image.alt = article?.querySelector('.art-img img')?.alt || '';
        card.href = row.href;
        card.className = row.className.replace('nx-row', 'nx-feat');
        card.querySelector('.nx-title').textContent = row.querySelector('.nx-t').textContent;
        card.querySelector('.nx-meta').textContent = row.querySelector('.nx-date').textContent;
        card.querySelector('.nx-bd .body-l').textContent = article?.querySelector('.art-body .lede')?.textContent || '';
        if (automatic) {
          const bounds = list.getBoundingClientRect();
          const item = row.getBoundingClientRect();
          if (item.top < bounds.top || item.bottom > bounds.bottom - 30) {
            list.scrollBy({ top: item.top - bounds.top, behavior: motion.matches ? 'instant' : 'smooth' });
          }
        }
      }
      if (!motion.matches) {
        card.append(previous, ...layers);
        const fade = previous.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 420, easing: 'ease-in-out'
        });
        fade.onfinish = () => previous.remove();
      }
    }

    function schedule() {
      clearTimeout(timer);
      if (motion.matches || !visible || document.hidden ||
          [panel, card].some(el => el.matches(':hover, :focus-within'))) return;
      timer = setTimeout(() => {
        select(index + 1 === rows.length ? -1 : index + 1, true);
        schedule();
      }, 5000);
    }
    rows.forEach((row, i) => {
      row.addEventListener('mouseenter', () => select(i, false), options);
      row.addEventListener('focus', () => select(i, false), options);
    });
    [card, panel].forEach(el => {
      for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
        el.addEventListener(event, () => queueMicrotask(schedule), options);
      }
    });
    motion.addEventListener('change', schedule, options);
    document.addEventListener('visibilitychange', schedule, options);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(news);
    schedule();
    return () => { controls.abort(); observer.disconnect(); clearTimeout(timer); };
  }

  /* About: wings as tabs (arrow keys move between them) */
  function abxTabs(list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function sel(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); sel(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); sel(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  }

  /* home search bar: suggestions as you type, Enter opens the highlighted result or all results */
  function homeSearch(box) {
    var form = box.querySelector('.hs-form'), q = box.querySelector('.hs-q'), sug = box.querySelector('.hs-sug');
    var list = [], act = -1, t = null;
    var KS = { page: 'Page', pub: 'Publication', press: 'Press release', news: 'News', dash: 'Dashboard', media: 'Photo or video', link: 'Portal' };
    var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    function close() { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); act = -1; }
    function draw() {
      var v = q.value.trim();
      if (!v || !window.SOV) { close(); return; }
      var r = window.SOV.rank(v), K = window.SOV.kinds || {}, IC = window.SOV.icons || {};
      list = r.list.slice(0, 6).map(function (x) { return x.it; });
      var h = list.map(function (it, i) {
        return '<div class="hs-i" role="option" id="hs-o' + i + '" data-i="' + i + '"><span class="hs-ic">' + (IC[it.k] || '') + '</span><span class="hs-t">' + window.SOV.hl(it.t, r.U) + '</span><span class="hs-k">' + esc(KS[it.k] || '') + '</span></div>';
      }).join('');
      list.push({ all: true, q: v });
      h += '<div class="hs-i hs-all" role="option" id="hs-o' + (list.length - 1) + '" data-i="' + (list.length - 1) + '"><span class="hs-ic">' + (IC.page ? '' : '') + '</span><span class="hs-t">' + (r.list.length ? 'See all ' + r.list.length + ' results for “' + esc(v) + '”' : 'No direct matches. Search for “' + esc(v) + '”') + '</span><span class="hs-k"></span></div>';
      sug.innerHTML = h; sug.hidden = false; q.setAttribute('aria-expanded', 'true'); act = -1; mark();
    }
    function mark() {
      Array.prototype.forEach.call(sug.querySelectorAll('.hs-i'), function (el) { el.classList.toggle('act', +el.dataset.i === act); el.setAttribute('aria-selected', +el.dataset.i === act ? 'true' : 'false'); });
      if (act >= 0) q.setAttribute('aria-activedescendant', 'hs-o' + act); else q.removeAttribute('aria-activedescendant');
    }
    function pick(it) { close(); q.blur(); if (window.SOV) window.SOV.pick(it); }
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(draw, 80); });
    q.addEventListener('focus', function () { if (q.value.trim()) draw(); });
    q.addEventListener('keydown', function (e) {
      if (sug.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); act = (act + 1) % list.length; mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); act = (act - 1 + list.length) % list.length; mark(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var v = q.value.trim(); if (!v) { q.focus(); return; }
      pick(act >= 0 && list[act] ? list[act] : { all: true, q: v });
    });
    sug.addEventListener('mousedown', function (e) { var i = e.target.closest('.hs-i'); if (i) { e.preventDefault(); pick(list[+i.dataset.i]); } });
    sug.addEventListener('mousemove', function (e) { var i = e.target.closest('.hs-i'); if (i && +i.dataset.i !== act) { act = +i.dataset.i; mark(); } });
    q.addEventListener('blur', function () { setTimeout(close, 120); });
    Array.prototype.forEach.call(box.querySelectorAll('.hs-chip'), function (c) { c.addEventListener('click', function () { if (window.SOV) window.SOV.all(c.dataset.q); }); });
  }

  function make(el) {
    var $$ = function (s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
    var track = el.querySelector('.hc-track'), stage = el.querySelector('.hc-stage');
    var real = $$('.hc-slide:not(.is-clone)'), n = real.length;
    var segs = $$('.hc-seg'), caps = $$('.hc-cap'), ambs = $$('.hc-amb img');
    var pos = 0, userPaused = reduce, hover = false, focus = false, hidden = document.hidden, dead = false, moving = false;

    el.style.setProperty('--hc-dur', DUR + 'ms');

    function idx() { return ((pos % n) + n) % n; }
    function place(animate) {
      track.style.transition = animate && !reduce ? '' : 'none';
      track.style.transform = 'translate3d(' + (-pos * 100) + '%,0,0)';
      if (!animate || reduce) { void track.offsetWidth; track.style.transition = ''; }
    }
    function sync() {
      var i = idx();
      segs.forEach(function (s, k) {
        var on = k === i; s.classList.toggle('on', on); s.classList.toggle('done', k < i);
        if (on) s.setAttribute('aria-current', 'true'); else s.removeAttribute('aria-current');
        var bar = s.querySelector('i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      caps.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      ambs.forEach(function (a, k) { a.classList.toggle('on', k === i); });
      real.forEach(function (s, k) { if (k === i) { s.removeAttribute('aria-hidden'); s.removeAttribute('inert'); } else { s.setAttribute('aria-hidden', 'true'); s.setAttribute('inert', ''); } });
    }
    function go(to) {
      if (moving && !reduce) return;
      if (to < 0) { pos = n; place(false); to = n - 1; }
      pos = to; moving = !reduce; place(true); sync(); state();
      if (reduce) wrap();
    }
    function wrap() { moving = false; if (pos >= n) { pos = pos - n; place(false); } }
    track.addEventListener('transitionend', function (e) { if (e.target === track) wrap(); });
    function next() { go(pos + 1); }
    function prev() { go(pos - 1); }

    function state() {
      var paused = userPaused || hover || focus || hidden;
      el.classList.toggle('is-paused', paused);
      el.classList.toggle('is-stopped', userPaused);
    }
    // the active segment's fill drives the timing: when it completes, advance
    segs.forEach(function (s, k) {
      s.querySelector('i').addEventListener('animationend', function () { if (!dead && k === idx() && !userPaused) next(); });
      s.addEventListener('click', function () { if (k !== idx()) go(pos + ((k - idx() + n) % n)); });
    });
    el.querySelector('.hc-next').addEventListener('click', next);
    el.querySelector('.hc-prev').addEventListener('click', prev);
    stage.addEventListener('mouseenter', function () { hover = true; state(); });
    stage.addEventListener('mouseleave', function () { hover = false; state(); });
    el.addEventListener('focusin', function (e) { if (e.target.closest('.hc-stage')) { focus = true; state(); } });
    el.addEventListener('focusout', function () { setTimeout(function () { focus = !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('.hc-stage') && el.contains(document.activeElement)); state(); }, 0); });
    function vis() { hidden = document.hidden; state(); }
    document.addEventListener('visibilitychange', vis);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    });

    // swipe and drag
    var sx = 0, sy = 0, dx = 0, drag = false, pid = null;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || e.target.closest('button')) return;
      drag = true; sx = e.clientX; sy = e.clientY; dx = 0; pid = e.pointerId;
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== pid) return;
      dx = e.clientX - sx;
      if (Math.abs(e.clientY - sy) > Math.abs(dx) && Math.abs(dx) < 10) { drag = false; return; }
      track.style.transition = 'none';
      track.style.transform = 'translate3d(calc(' + (-pos * 100) + '% + ' + dx + 'px),0,0)';
    });
    function end() {
      if (!drag) return; drag = false; track.style.transition = '';
      if (dx < -50) next(); else if (dx > 50) prev(); else place(true);
    }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);

    stage.addEventListener('click', function (e) { if (Math.abs(dx) > 6 && e.target.closest('.hc-link')) { e.preventDefault(); e.stopPropagation(); dx = 0; } }, true);
    place(false); sync(); state();
    return { destroy: function () { dead = true; document.removeEventListener('visibilitychange', vis); } };
  }
})();
