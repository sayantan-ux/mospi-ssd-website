/* MoSPI statistics divisions: clickable prototype (iteration 2) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view'), site = $('#site');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROUTES = {};
  $$('template[id^="t-"]').forEach(function (t) { ROUTES[t.id.slice(2)] = t; });
  var S = { q: '', signup: { name: 'Arjun Mehta', email: 'arjun.mehta@nic.in', role: 'Ministry nodal officer' }, pendingScroll: null,
            lib: { page: 1, sort: 'new', view: 'grid' },
            cat: { div: 'all', type: 'all', geo: 'all', dash: false, q: '', tree: 'all', open: null, scroll: 0, restore: false },
            swscat: { pub: 'all', ch: [], geo: [], dash: false, q: '', sort: 'num', open: null, more: false, scroll: 0, restore: false }, zoom: '1', lang: 'en', rendering: false, routeNow: null };
  var ICON = {
    check: '<svg class="icon icon-16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    dl: '<svg class="icon icon-16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    info: '<svg class="icon icon-16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    x: '<svg class="icon icon-16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    page: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/></svg>'
  };
  var norm = function (s) { return (s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ------------------------------------------------------------ toasts and modal */
  function toast(title, sub, opts) {
    opts = opts || {};
    var box = $('#toasts'), el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span class="ti">' + (opts.icon || ICON.check) + '</span><span style="flex:1"><b>' + esc(title) + '</b>' + (sub ? '<span class="s">' + esc(sub) + '</span>' : '') + (opts.bar ? '<div class="bar"><i></i></div>' : '') + '</span>';
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 260); }, opts.ms || 3200);
  }
  function openModal(url, site_) {
    $('#modal-p').textContent = 'You are going to ' + site_ + '. It opens in a new tab, outside this website.';
    $('#modal-go').setAttribute('href', url);
    $('#modal').hidden = false;
    setTimeout(function () { $('#modal-go').focus(); }, 50);
  }
  function closeModal() { $('#modal').hidden = true; }

  /* ------------------------------------------------------------ routing */
  function current() {
    var h = '';
    try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { h = ''; }
    return h || 'home';
  }
  function go(route) {
    if (route === current()) render(route, false);
    else location.hash = route;
  }
  function setLayout(layout) {
    site.classList.toggle('is-bare', layout === 'bare');
    site.classList.toggle('is-portal', layout === 'portal');
  }
  var CATRX = /^catalogue(?:-(sdg|sws|env|brics))?$/;
  const explorerRoute = /^catalogue-(sws|env|brics)\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/;
  function tplFor(route) {
    const selection = explorerRoute.exec(route);
    if (selection) return ROUTES[selection[1] === 'sws' ? 'sws-catalogue' : 'catalogue'];
    if (route === 'divisions') return ROUTES['about'];
    if (route === 'environment-accounts') return ROUTES.environment;
    if (route === 'dashboards' && ROUTES['catalogue']) { if (S.cat.div === 'all') S.cat.div = 'sdg'; return ROUTES['catalogue']; }
    if (ROUTES[route]) return ROUTES[route];
    if (route === 'catalogue-sws') return ROUTES['sws-catalogue'];
    var m = CATRX.exec(route); if (m && ROUTES['catalogue']) { var d = m[1] || (S.cat.div !== 'all' ? S.cat.div : 'sdg'); if (S.cat.div !== d) { S.cat.div = d; S.cat.tree = 'all'; } return ROUTES['catalogue']; }
    return null;
  }
  function isRoute(r) { return !!ROUTES[r] || CATRX.test(r) || explorerRoute.test(r) || r === 'dashboards' || r === 'divisions' || r === 'environment-accounts'; }
  function render(route, first) {
    var tpl = tplFor(route) || ROUTES['not-found'];
    closeMega(true); closeMnav(); closeSort(); closeDrawer();
    var prog = $('#progress');
    prog.className = 'progress go';
    var swap = function () {
      view.innerHTML = '';
      view.appendChild(tpl.content.cloneNode(true));
      setLayout(tpl.dataset.layout);
      var nav = tpl.dataset.nav || '';
      var swsCtx = route === 'sws' || route === 'sws-catalogue' || route === 'catalogue-sws' || /^item-sws-/.test(route);
      var grp = NAVGROUP[route === 'home' ? 'home' : nav] || '';
      $$('.mainnav nav a').forEach(function (a) { var on = a.dataset.nav === grp; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      navInk();
      var t = tpl.dataset.title || '';
      document.title = route === 'home' ? 'Ministry of Statistics and Programme Implementation' : t + ' · MoSPI';
      window.scrollTo(0, 0);
      view.classList.remove('out', 'in');
      void view.offsetWidth;
      view.classList.add('in');
      S.prevRoute = S.routeNow; S.routeNow = route;
      if (route !== 'search') { var hs0 = $('#hs'); if (hs0) hs0.value = ''; }
      initPage(route);
      if (window.initHero) window.initHero(view);
      if (S.then) { var thenSel = S.then; S.then = null; setTimeout(function () { var tEl = $(thenSel, view); if (tEl) tEl.click(); }, 60); }
      if (!first) view.focus({ preventScroll: true });
      setTimeout(function () { view.classList.remove('in'); }, 900);
      prog.className = 'progress done';
      setTimeout(function () { prog.className = 'progress'; }, 400);
      if (S.pendingScroll) { var id = S.pendingScroll; S.pendingScroll = null; setTimeout(function () { scrollToId(id); }, 380); }
    };
    if (first || reduce) { swap(); return; }
    view.classList.add('out');
    setTimeout(swap, 170);
  }
  window.addEventListener('hashchange', function () { render(current(), false); });

  /* ------------------------------------------------------------ scrolling */
  function headerOffset() {
    var off = 16;
    var mn = $('.mainnav');
    if (mn && getComputedStyle(mn).display !== 'none') off += mn.offsetHeight;
    var sub = $('.subnav', view);
    if (sub) off += sub.offsetHeight;
    var pt = $('.p-top', view);
    if (pt) off += pt.offsetHeight;
    return off;
  }
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  }
  var totop = $('#totop');
  function onScroll() {
    var y = window.pageYOffset;
    totop.classList.toggle('show', y > 700);
    var mn = $('.mainnav');
    if (mn) mn.classList.toggle('stuck', mn.getBoundingClientRect().top <= 0 && y > 10);
    spy();
    if (megaOpen) placeMega();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  function spy() {
    var sub = $('.subnav[data-spy]', view);
    if (!sub) return;
    var links = $$('a[data-scroll]', sub), off = headerOffset() + 40, active = links[0];
    links.forEach(function (a) {
      var el = document.getElementById(a.dataset.scroll);
      if (el && el.getBoundingClientRect().top - off <= 0) active = a;
    });
    links.forEach(function (a) { a.classList.remove('on'); });
    if (active) {
      var target = active.dataset.scroll;
      var pick = links.filter(function (a) { return a.dataset.scroll === target; })[0];
      pick.classList.add('on');
    }
  }

  /* ------------------------------------------------------------ reveal and counters */
  var REVEAL = ['.sec-head', '.pub', '.dc2', '.goal', '.card', '.nitem', '.term', '.feature2 > *', '.feature', '.statband > *', '.hstats > *', '.hero-stats > *',
    '.topics > *', '.steps > *', '.toolrow', '.tool', '.help', '.find', '.faq details', 'details', '.calrow', '.art-more', '.p-kpi', '.p-card', '.info-card', '.form-card',
    '.pol-sec', '.sm-col', '.dl', '.kv', '.cite', '.next', '.partners-inline', '.tablewrap', '.connect > *', '.pillar', '.principle', '.drow', '.timeline > *', '.org > *',
    '.platform', '.std', '.outs > *', '.grid > *', '.newsx > *', '.bars', '.dc-card', '.split-copy > *', '.rtype', '.featured', '.dash', '.quote'];
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (ents) {
    ents.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('rv-in');
        if (e.target._count) countUp(e.target);
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  function setupReveal(root) {
    var els = [];
    REVEAL.forEach(function (sel) { $$(sel, root).forEach(function (el) { if (els.indexOf(el) < 0 && !el.closest('.mega') && !el.closest('.ph2-main') && !el.closest('.dhero2') && !el.closest('.hero-l')) els.push(el); }); });
    // never nest: drop elements whose ancestor is already revealed
    els = els.filter(function (el) { return !els.some(function (o) { return o !== el && o.contains(el); }); });
    els.forEach(function (el) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', Math.min(sib * 0.07, 0.42) + 's');
      el.classList.add('rv');
      if (io) io.observe(el); else el.classList.add('rv-in');
    });
    $$('.bars', root).forEach(function (b) { b.classList.remove('rv'); if (io) io.observe(b); else b.classList.add('rv-in'); });
    $$('.frame, .art-img', root).forEach(function (f) { f.classList.add('rv-img'); if (io) io.observe(f); else f.classList.add('rv-in'); });
    // counters
    // hero numbers are above the fold: count them on load
    $$('.dhero2 .hstats b, .hero-l .hl-stat b', root).forEach(function (b) { if (prepCount(b)) setTimeout(function () { countUp(b); }, 500); });
    $$('.statband b, .hstats b, .hero-stats b, [data-count], .find b', root).filter(function (b) { return !b.closest('.dhero2'); }).forEach(function (b) {
      var host = b.closest('.rv') || b;
      if (prepCount(b)) { (host._countEls = host._countEls || []).push(b); host._count = true; if (!io || host === b) { if (io) { b.classList.add('rv'); io.observe(b); } else countUp(b); } }
    });
  }
  function lastText(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, last = null;
    while ((n = w.nextNode())) if (/\d/.test(n.nodeValue)) last = n;
    return last;
  }
  function prepCount(b) {
    var tn = lastText(b); if (!tn) return false;
    var m = tn.nodeValue.match(/^(\D*?)([\d,]*\.?\d+)(.*)$/);
    if (!m) return false;
    var raw = m[2], val = parseFloat(raw.replace(/,/g, ''));
    if (/^(19|20)\d\d$/.test(raw) && !m[3]) return false; // years stay put
    if (isNaN(val)) return false;
    b._cnt = { tn: tn, pre: m[1], suf: m[3], val: val, dec: (raw.split('.')[1] || '').length, comma: raw.indexOf(',') >= 0, final: tn.nodeValue };
    tn.nodeValue = m[1] + (0).toFixed(b._cnt.dec) + m[3];
    return true;
  }
  function countUp(host) {
    var list = host._countEls || (host._cnt ? [host] : []);
    list.forEach(function (b) {
      var c = b._cnt; if (!c || c.done) return; c.done = true;
      if (reduce) { c.tn.nodeValue = c.final; return; }
      var t0 = performance.now(), dur = 1300;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = c.val * e;
        var s = v.toFixed(c.dec);
        if (c.comma) s = Number(s).toLocaleString('en-IN', { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec });
        c.tn.nodeValue = c.pre + s + c.suf;
        if (p < 1) requestAnimationFrame(step); else c.tn.nodeValue = c.final;
      })(t0);
    });
  }

  /* ------------------------------------------------------------ filters */
  function applyFilter(group, value, trigger) {
    $$('[data-filter-group="' + group + '"] [data-filter]', view).forEach(function (a) { a.classList.toggle('on', a === trigger); });
    $$('[data-filter-target="' + group + '"]', view).forEach(function (tg) {
      var items = tg.tagName === 'TABLE' ? $$('tbody tr', tg) : Array.prototype.slice.call(tg.children);
      var shown = 0;
      items.forEach(function (it, i) {
        var ok = true;
        if (value === 'all') ok = true;
        else if (value.indexOf('type:') === 0) ok = value.slice(5).split('|').indexOf(it.dataset.type) >= 0;
        else if (value.indexOf('text:') === 0) ok = norm(it.textContent).indexOf(norm(value.slice(5))) >= 0;
        else if (['pub', 'news', 'page'].indexOf(value) >= 0) ok = it.dataset.kind === value;
        else ok = it.dataset.div === value;
        it.classList.toggle('is-hidden', !ok);
        if (ok) { shown++; it.classList.remove('fade-swap'); void it.offsetWidth; it.style.animationDelay = Math.min(shown * 0.04, 0.3) + 's'; it.classList.add('fade-swap'); it.classList.add('rv-in'); }
      });
      var note = tg.nextElementSibling;
      if (note && note.classList.contains('empty-note')) note.hidden = shown > 0;
    });
  }

  /* ------------------------------------------------------------ library */
  var TYPEMAP = { 'reports': ['Report', 'Strategy', 'Handbook'], 'compendiums': ['Compendium', 'Accounts'], 'bulletins and explainers': ['Bulletin', 'Explainer'],
                  'frameworks and metadata': ['Framework'], 'joint publications': ['Joint publication', 'Statement'] };
  var DIVMAP = { 'sdg monitoring': 'sdg', 'social and welfare statistics': 'sws', 'envistats india': 'env', 'brics statistics': 'brics' };
  function libApply(resetPage) {
    var grid = $('#lib-grid', view); if (!grid) return;
    if (resetPage) S.lib.page = 1;
    var f = { division: [], type: [], year: [], language: [] };
    $$('#lib-facets input[data-facet]', view).forEach(function (i) { if (i.checked) f[i.dataset.facet].push(i.value); });
    var cards = $$('.pub', grid);
    var match = cards.filter(function (c) {
      if (f.division.length && f.division.map(function (v) { return DIVMAP[norm(v)]; }).indexOf(c.dataset.div) < 0) return false;
      if (f.type.length && !f.type.some(function (v) { return (TYPEMAP[norm(v)] || []).indexOf(c.dataset.type) >= 0; })) return false;
      if (f.year.length && !f.year.some(function (v) { return v === 'Earlier' ? +c.dataset.year < 2024 : c.dataset.year === v; })) return false;
      if (f.language.length && f.language.indexOf('English') < 0) return false;
      return true;
    });
    var key = function (c) { return c.dataset.sort || ''; };
    match.sort(function (a, b) {
      if (S.lib.sort === 'az') return $('.ti', a).textContent.localeCompare($('.ti', b).textContent);
      var d = (a.dataset.idx | 0) - (b.dataset.idx | 0);
      return S.lib.sort === 'old' ? -d : d;
    });
    var per = 9, pages = Math.max(1, Math.ceil(match.length / per));
    if (S.lib.page > pages) S.lib.page = pages;
    var slice = match.slice((S.lib.page - 1) * per, S.lib.page * per);
    cards.forEach(function (c) { c.classList.add('is-hidden'); });
    slice.forEach(function (c, i) { grid.appendChild(c); c.classList.remove('is-hidden', 'fade-swap'); void c.offsetWidth; c.style.animationDelay = Math.min(i * 0.045, 0.36) + 's'; c.classList.add('fade-swap', 'rv-in'); });
    $('#lib-empty', view).hidden = match.length > 0;
    grid.classList.toggle('is-hidden', match.length === 0);
    // count and pills
    var all = [].concat(f.division, f.type, f.year, f.language);
    $('#lib-count', view).textContent = match.length === cards.length ? 'Showing all ' + match.length + ' publications' : 'Showing ' + match.length + ' of ' + cards.length + ' publications';
    var pills = $('#lib-pills', view);
    pills.innerHTML = all.map(function (v) { return '<a href="#publications" class="pill" data-unfacet="' + esc(v) + '" aria-label="Remove filter ' + esc(v) + '">' + esc(v) + ' ' + ICON.x + '</a>'; }).join('');
    // pager
    var pg = $('#lib-pager', view);
    if (pages <= 1) { pg.innerHTML = ''; }
    else {
      var h = '';
      if (S.lib.page > 1) h += '<a href="#publications" data-page="' + (S.lib.page - 1) + '">Previous</a>';
      for (var i = 1; i <= pages; i++) h += '<a href="#publications" data-page="' + i + '"' + (i === S.lib.page ? ' class="on" aria-current="page"' : '') + '>' + i + '</a>';
      if (S.lib.page < pages) h += '<a href="#publications" data-page="' + (S.lib.page + 1) + '">Next</a>';
      pg.innerHTML = h;
    }
  }
  function initLibrary() {
    var grid = $('#lib-grid', view); if (!grid) return;
    $$('.pub', grid).forEach(function (c, i) { c.dataset.idx = i; });
    grid.classList.toggle('list', S.lib.view === 'list');
    $$('.select[data-view]', view).forEach(function (s) { s.classList.toggle('on', s.dataset.view === S.lib.view); });
    var label = { 'new': 'Newest first', 'old': 'Oldest first', 'az': 'Title A to Z' }[S.lib.sort];
    var sort = $('#lib-sort', view); if (sort && sort.firstChild) sort.firstChild.nodeValue = label + ' ';
    libApply(false);
  }
  var sortmenu = $('#sortmenu');
  function openSort(anchor) {
    var r = anchor.getBoundingClientRect();
    sortmenu.style.top = (r.bottom + window.pageYOffset + 6) + 'px';
    sortmenu.style.left = (r.left + window.pageXOffset) + 'px';
    $$('a', sortmenu).forEach(function (a) { a.classList.toggle('on', a.dataset.sort === S.lib.sort); });
    sortmenu.hidden = false;
  }
  function closeSort() { sortmenu.hidden = true; }

  /* ------------------------------------------------------------ search */
  function runSearch() {
    var q = S.q.trim(), toks = norm(q).split(' ').filter(Boolean);
    var input = $('#search-q', view); if (input && document.activeElement !== input) input.value = q;
    var SEMR = window.SOV && toks.length ? window.SOV.rank(q) : null;
    var items = SEMR ? SEMR.list.map(function (x) { return { it: x.it, score: x.s }; }) : (window.SEARCH_INDEX || []).map(function (it) {
      var score = 0;
      if (!toks.length) score = 1;
      else {
        var ok = toks.every(function (t) { return it.x.indexOf(t) >= 0; });
        if (!ok) return null;
        toks.forEach(function (t) { if (norm(it.t).indexOf(t) >= 0) score += 3; score += 1; });
        if (it.k === 'page') score += 0.5;
      }
      return { it: it, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; });
    var hl = function (s) {
      if (SEMR) return window.SOV.hl(s, SEMR.U);
      var out = esc(s);
      toks.filter(function (t) { return t.length > 1; }).forEach(function (t) { out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
      return out;
    };
    var box = $('#search-results', view);
    box.innerHTML = items.map(function (r) {
      var it = r.it, acc = it.d ? ' acc-' + it.d : ' acc-sdg';
      var kind = { pub: 'Publication', news: 'News', page: 'Page', press: 'Press release', media: 'Media', link: 'Link', dash: 'Dashboard' }[it.k];
      var thumb = it.img ? '<span class="thumb"><img src="' + it.img + '" alt=""></span>' : '<span class="thumb pg">' + ICON.page + '</span>';
      return '<a href="' + (it.e ? esc(it.u) : '#' + it.u) + '"' + (it.e ? ' data-action="external" data-url="' + esc(it.u) + '" data-site="' + esc(it.t) + '"' : '') + ' class="res' + acc + '" data-kind="' + it.k + '">' + thumb + '<span><span class="row" style="gap:10px"><span class="tag">' + kind + '</span>' +
        (it.d ? '<span class="label-s muted">' + esc(window.DIVNAME[it.d]) + '</span>' : '') + '<span class="label-s subtle">' + esc(it.m === 'Page' ? '' : it.m) + '</span></span>' +
        '<span class="t">' + hl(it.t) + '</span><span class="body-s muted" style="display:block;margin-top:6px">' + hl(it.s) + '</span></span></a>';
    }).join('');
    var counts = { all: items.length, pub: 0, news: 0, page: 0, press: 0, media: 0, link: 0, dash: 0 };
    items.forEach(function (r) { counts[r.it.k]++; });
    $$('[data-cnt]', view).forEach(function (c) { c.textContent = counts[c.dataset.cnt]; });
    $('#search-title', view).textContent = q ? 'Results for “' + q + '”' : 'Search the site';
    $('#search-summary', view).textContent = q ? items.length + (items.length === 1 ? ' result' : ' results') : 'Showing everything on the site. Type a word to narrow it down.';
    $('#search-empty', view).hidden = items.length > 0;
    var on = $('[data-filter-group="search"] a.on', view);
    if (on && on.dataset.filter !== 'all') applyFilter('search', on.dataset.filter, on);
    $$('.res', box).forEach(function (r, i) { r.style.animationDelay = Math.min(i * 0.04, 0.4) + 's'; r.classList.add('fade-swap'); });
  }

  /* ------------------------------------------------------------ primary navigation, mega menus, mobile menu */
  var NAVGROUP = { home: 'home', about: 'about', div: 'about', pubs: 'pubs', news: 'news', media: 'media', links: 'links', contact: 'contact', data: 'dash', swscat: 'dash', dash: 'dash' };
  var DIVOF = { sdg: 'sdg', sws: 'sws', environment: 'env', brics: 'brics' };
  var megaWrap = $('#mega-wrap'), megaDim = $('#mega-dim'), megaBox = $('.mega', megaWrap), pnav = $('.pnav'), ink = $('.nav-ink');
  var megaOpen = false, megaKey = null, megaT = null, swapT = null;
  var canHover = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : true;
  function megaTrig(k) { return k ? $('.mainnav a[data-mega="' + k + '"]') : null; }
  function placeMega() {
    var mn = $('.mainnav'); if (!mn) return;
    var b = Math.max(0, mn.getBoundingClientRect().bottom);
    megaWrap.style.top = b + 'px'; megaDim.style.top = b + 'px'; megaBox.style.maxHeight = (window.innerHeight - b) + 'px';
    var mv = $('#mnav'); if (mv) mv.style.top = b + 'px';
  }
  function navInk(k) {
    if (!ink || !pnav) return;
    var a = k ? megaTrig(k) : $('a.on', pnav);
    if (!a || !a.offsetWidth) { ink.style.opacity = '0'; return; }
    var cs = getComputedStyle(a), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
    var x = a.offsetLeft + pl, w = a.offsetWidth - pl - pr;
    if (!ink.style.width) { ink.style.transition = 'none'; void ink.offsetWidth; }
    ink.style.transform = 'translateX(' + x + 'px)'; ink.style.width = w + 'px'; ink.style.opacity = '1';
    if (ink.style.transition === 'none') { void ink.offsetWidth; ink.style.transition = ''; }
  }
  function showPanel(k, animate) {
    var panels = $$('.mx-panel', megaWrap), next = $('#mp-' + k), cur = panels.filter(function (p) { return !p.hidden; })[0];
    if (!next || cur === next) return;
    if (animate && cur && !reduce) {
      var h0 = megaBox.offsetHeight;
      cur.hidden = true; next.hidden = false;
      var h1 = megaBox.offsetHeight;
      megaBox.classList.add('mx-sizing'); megaBox.style.height = h0 + 'px'; void megaBox.offsetHeight; megaBox.style.height = h1 + 'px';
      next.classList.remove('mx-in'); void next.offsetWidth; next.classList.add('mx-in');
      clearTimeout(swapT);
      swapT = setTimeout(function () { megaBox.classList.remove('mx-sizing'); megaBox.style.height = ''; next.classList.remove('mx-in'); }, 320);
    } else {
      panels.forEach(function (p) { p.hidden = p !== next; });
    }
  }
  function openMega(k) {
    if (site.classList.contains('is-bare') || site.classList.contains('is-portal')) return;
    k = k || 'about';
    clearTimeout(megaT);
    placeMega();
    if (megaKey !== k) railReset($('#mp-' + k));
    showPanel(k, megaOpen);
    $$('.mainnav a[data-mega]').forEach(function (a) { a.setAttribute('aria-expanded', a.dataset.mega === k ? 'true' : 'false'); });
    megaWrap.classList.add('open'); megaDim.classList.add('open');
    megaOpen = true; megaKey = k; navInk(k);
  }
  function closeMega() {
    clearTimeout(megaT);
    megaWrap.classList.remove('open'); megaDim.classList.remove('open');
    $$('.mainnav a[data-mega]').forEach(function (a) { a.setAttribute('aria-expanded', 'false'); });
    megaOpen = false; megaKey = null; navInk();
  }
  function firstIn(k) { var p = $('#mp-' + k); return p ? $('a[href], summary, button', p) : null; }
  function focusables(k) { var p = $('#mp-' + k); return p ? $$('a[href], summary, button', p).filter(function (x) { return x.offsetParent !== null && !x.closest('[inert]'); }) : []; }

  $$('.mainnav a[data-mega]').forEach(function (a, i, all) {
    var k = a.dataset.mega;
    if (canHover) {
      a.addEventListener('mouseenter', function () { clearTimeout(megaT); megaT = setTimeout(function () { openMega(k); }, megaOpen ? 40 : 140); });
      a.addEventListener('mouseleave', function () { clearTimeout(megaT); megaT = setTimeout(closeMega, 240); });
    }
    a.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); openMega(k); var f = firstIn(k); if (f && e.key === 'ArrowDown') f.focus(); }
      else if (e.key === 'Tab' && !e.shiftKey && megaOpen && megaKey === k) { var f2 = firstIn(k); if (f2) { e.preventDefault(); f2.focus(); } }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var links = $$('a', pnav), j = links.indexOf(a) + (e.key === 'ArrowRight' ? 1 : -1);
        if (links[j]) { e.preventDefault(); links[j].focus(); if (megaOpen && links[j].dataset.mega) openMega(links[j].dataset.mega); else if (megaOpen) closeMega(); }
      }
    });
  });
  $$('a', pnav).forEach(function (a) { if (!a.dataset.mega && canHover) a.addEventListener('mouseenter', function () { if (megaOpen) { clearTimeout(megaT); megaT = setTimeout(closeMega, 120); } }); });
  if (canHover) {
    megaWrap.addEventListener('mouseenter', function () { clearTimeout(megaT); });
    megaWrap.addEventListener('mouseleave', function () { clearTimeout(megaT); megaT = setTimeout(closeMega, 240); });
  }
  megaDim.addEventListener('click', closeMega);
  megaWrap.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !megaOpen) return;
    var f = focusables(megaKey); if (!f.length) return;
    var trig = megaTrig(megaKey);
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); trig.focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
      e.preventDefault(); var links = $$('a', pnav), nx = links[links.indexOf(trig) + 1];
      closeMega(); (nx || $('#nav-search')).focus();
    }
  });
  document.addEventListener('focusin', function (e) {
    if (!megaOpen) return;
    var t = e.target; if (megaWrap.contains(t) || (t.closest && t.closest('.pnav'))) return;
    closeMega();
  });
  // Rail and preview: hovering or focusing a destination previews it on the right
  function railSet(panel, key) {
    if (!panel) return;
    $$('.rx-item', panel).forEach(function (it) { var on = it.dataset.pv === key; it.classList.toggle('on', on); if (on) it.setAttribute('aria-current', 'true'); else it.removeAttribute('aria-current'); });
    $$('.rx-pv', panel).forEach(function (pv) { var on = pv.dataset.pv === key; pv.classList.toggle('on', on); if (on) { pv.removeAttribute('inert'); pv.removeAttribute('aria-hidden'); } else { pv.setAttribute('inert', ''); pv.setAttribute('aria-hidden', 'true'); } });
  }
  function railReset(panel) { if (!panel) return; var f = $('.rx-item', panel); if (f) railSet(panel, f.dataset.pv); }
  $$('.mx-panel', megaWrap).forEach(function (panel) {
    railReset(panel);
    var items = $$('.rx-item', panel), rt = null;
    items.forEach(function (it, i) {
      if (canHover) {
        it.addEventListener('mouseenter', function () { clearTimeout(rt); rt = setTimeout(function () { railSet(panel, it.dataset.pv); }, 70); });
        it.addEventListener('mouseleave', function () { clearTimeout(rt); });
      }
      it.addEventListener('focus', function () { railSet(panel, it.dataset.pv); });
      it.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        if (e.key === 'ArrowRight') { var pv = $('.rx-pv.on', panel), f = pv && $('a[href]', pv); if (f) { e.preventDefault(); f.focus(); } }
      });
    });
  });
  window.addEventListener('resize', function () { if (megaOpen) placeMega(); navInk(megaKey); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { navInk(megaKey); });

  /* mobile menu */
  var mnav = $('#mnav'), mbtn = $('#nav-menu');
  function openMnav() { closeMega(); placeMega(); mnav.hidden = false; void mnav.offsetWidth; mnav.classList.add('open'); mbtn.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('mnav-lock'); }
  function closeMnav() { if (!mnav || mnav.hidden) return; mnav.classList.remove('open'); mnav.hidden = true; mbtn.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('mnav-lock'); }
  if (mbtn) mbtn.addEventListener('click', function () { if (mnav.hidden) openMnav(); else closeMnav(); });
  if (mnav) {
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMnav(); });
    $$('.mn-sec', mnav).forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) $$('.mn-sec', mnav).forEach(function (o) { if (o !== d) o.open = false; }); }); });
  }
  window.addEventListener('resize', function () { if (window.innerWidth > 960) closeMnav(); });

  /* search */
  function openSearch() { closeMega(); closeMnav(); if (window.SOV) window.SOV.open(); }
  var nsb = $('#nav-search'); if (nsb) nsb.addEventListener('click', openSearch);
  if (window.SOV) window.SOV.init({
    go: function (r) { go(r); },
    ext: function (url, name) { openModal(url, name); },
    all: function (q) { S.q = q; if (current() === 'search') runSearch(); else go('search'); }
  });

  /* ------------------------------------------------------------ forms */
  function validate(form) {
    var ok = true;
    $$('input[required], textarea[required]', form).forEach(function (i) {
      var f = i.closest('.field'); var bad = !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()));
      if (f) f.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { var first = $('.field.invalid input, .field.invalid textarea', form); if (first) first.focus(); }
    return ok;
  }
  function loading(btn, ms) { if (btn) btn.classList.add('loading'); return wait(ms).then(function () { if (btn) btn.classList.remove('loading'); }); }
  function otpValue(row) { return $$('.otp', row).map(function (i) { return i.value; }).join(''); }
  function otpCheck(row) {
    var v = otpValue(row), ok = /^\d{6}$/.test(v);
    row.classList.toggle('invalid', !ok);
    if (!ok) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); var e = $$('.otp', row).filter(function (i) { return !i.value; })[0]; if (e) e.focus(); }
    return ok;
  }
  document.addEventListener('submit', function (e) {
    var form = e.target; e.preventDefault();
    var btn = $('button[type="submit"]', form);
    if (form.matches('.js-search')) {
      var inp = $('input[type="search"]', form); S.q = inp ? inp.value : '';
      if (current() === 'search') runSearch(); else go('search');
      if (inp && form.classList.contains('mh-search')) inp.blur();
      return;
    }
    if (form.matches('.js-subscribe')) {
      var em = $('input', form);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) { em.focus(); em.style.boxShadow = '0 0 0 3px rgba(255,120,100,.6)'; setTimeout(function () { em.style.boxShadow = ''; }, 1600); toast('Enter a valid email address', 'For example name@example.com', { icon: ICON.info }); return; }
      loading(btn, 700).then(function () { form.innerHTML = '<span class="ftr-done">' + ICON.check + 'You are subscribed. Check your inbox to confirm.</span>'; });
      return;
    }
    if (form.matches('.js-form')) {
      if (!validate(form)) return;
      loading(btn, 800).then(function () {
        var ok = document.getElementById(form.dataset.success);
        var step = form.closest('[data-step]') || form;
        step.hidden = true; if (ok) { ok.hidden = false; ok.classList.add('success'); }
        window.scrollTo({ top: Math.max(0, (ok || form).getBoundingClientRect().top + window.pageYOffset - 140), behavior: reduce ? 'auto' : 'smooth' });
      });
      return;
    }
    if (form.matches('.js-login')) {
      var capIn = $('input[data-cap]', form), capF = capIn && capIn.closest('.field'), code = ($('#cap-code', view) || {}).textContent || '';
      var ok = validate(form);
      if (capIn && capIn.value.trim() && capIn.value.replace(/\s/g, '').toUpperCase() !== code.replace(/\s/g, '').toUpperCase()) {
        capF.classList.add('invalid'); $('.err', capF).textContent = 'The characters don’t match. Try again.'; ok = false;
      } else if (capF && !capIn.value.trim()) { $('.err', capF).textContent = 'Enter the characters shown.'; }
      if (!ok) return;
      loading(btn, 900).then(function () { go('portal'); setTimeout(function () { toast('Welcome back, Priya', 'You are logged in to the SSD Portal.'); }, 500); });
      return;
    }
    if (form.matches('.js-login-otp')) {
      var stepEl = $('.otp-step', form);
      if (stepEl.hidden) {
        if (!validate(form)) return;
        loading(btn, 700).then(function () { stepEl.hidden = false; btn.textContent = 'Log in'; $('.otp', stepEl).focus(); toast('Code sent', 'Check ' + $('input[type="email"]', form).value.trim()); });
      } else {
        if (!otpCheck($('.otp-row', form))) return;
        loading(btn, 900).then(function () { go('portal'); setTimeout(function () { toast('Welcome back, Priya', 'You are logged in to the SSD Portal.'); }, 500); });
      }
      return;
    }
    if (form.matches('.js-signup')) {
      var ok2 = validate(form);
      var em2 = $('#oe', form);
      if (em2 && em2.value.trim() && !/@(.+\.)?(gov|nic)\.in$/i.test(em2.value.trim())) { em2.closest('.field').classList.add('invalid'); ok2 = false; }
      var terms = $('#su-terms', form);
      if (terms && !terms.checked) { var lab = terms.closest('label'); lab.classList.remove('shake'); void lab.offsetWidth; lab.style.color = '#B42318'; toast('Please accept the terms of use', 'Tick the box above Continue.', { icon: ICON.info }); ok2 = false; }
      if (!ok2) return;
      var role = $('.role.on', form);
      S.signup = { name: $('#fn', form).value.trim(), email: em2.value.trim(), role: role ? $('span span', role).textContent.trim() : 'Ministry nodal officer' };
      loading(btn, 800).then(function () { go('verify-email'); });
      return;
    }
    if (form.matches('.js-otp')) {
      if (!otpCheck($('.otp-row', form))) return;
      loading(btn, 900).then(function () { go('request-sent'); });
      return;
    }
  });
  document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('#lib-facets input')) libApply(true); });
  // live clear of errors
  document.addEventListener('input', function (e) {
    var f = e.target.closest && e.target.closest('.field'); if (f) f.classList.remove('invalid');
    if (e.target.classList.contains('otp')) {
      var i = e.target; i.value = i.value.replace(/\D/g, '').slice(-1);
      i.classList.toggle('filled', !!i.value);
      i.closest('.otp-row').classList.remove('invalid');
      if (i.value && i.nextElementSibling) i.nextElementSibling.focus();
    }
    if (e.target.id === 'su-terms') { var l = e.target.closest('label'); if (l) l.style.color = ''; }
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains('otp') && e.key === 'Backspace' && !t.value && t.previousElementSibling) { t.previousElementSibling.focus(); t.previousElementSibling.value = ''; t.previousElementSibling.classList.remove('filled'); e.preventDefault(); }
    if (e.key === 'Escape') { if (window.SOV && window.SOV.isOpen()) return; if (megaOpen) { var mt = megaTrig(megaKey); closeMega(); if (mt && (document.activeElement === document.body || $('#mega-wrap').contains(document.activeElement))) mt.focus(); } closeMnav(); closeModal(); closeSort(); closeDrawer(); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((t.tagName || '')) && !site.classList.contains('is-bare') && !site.classList.contains('is-portal')) { e.preventDefault(); openSearch(); }
    if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('.role, .select[data-view], #lib-sort')) { e.preventDefault(); t.click(); }
  });
  document.addEventListener('paste', function (e) {
    var t = e.target; if (!t.classList || !t.classList.contains('otp')) return;
    var d = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!d) return; e.preventDefault();
    var boxes = $$('.otp', t.closest('.otp-row'));
    boxes.forEach(function (b, i) { b.value = d[i] || ''; b.classList.toggle('filled', !!b.value); });
    (boxes[Math.min(d.length, 5)]).focus();
  });

  /* ------------------------------------------------------------ copy */
  function copyText(text, msg) {
    var done = function () { toast(msg || 'Copied', text.length < 70 ? text : ''); };
    var fallback = function () {
      try {
        var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy'); ta.remove();
        if (ok) done(); else toast('Select the text to copy it', 'Copying is not allowed in this window.', { icon: ICON.info });
      } catch (err) { toast('Select the text to copy it', 'Copying is not allowed in this window.', { icon: ICON.info }); }
    };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback(); } catch (err) { fallback(); }
  }

  /* ------------------------------------------------------------ language */
  var HI = { 'home': 'मुख्य पृष्ठ', 'about': 'हमारे बारे में', 'pubs': 'प्रकाशन', 'news': 'समाचार और कार्यक्रम', 'media': 'मीडिया', 'links': 'प्रमुख लिंक', 'dash': 'डैशबोर्ड' };
  function setLang(l) {
    S.lang = l;
    $$('.topbar .lang a').forEach(function (a) { a.classList.toggle('on', a.dataset.lang === l); });
    $$('.mainnav nav a').forEach(function (a) {
      var tn = Array.prototype.filter.call(a.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0];
      if (!tn) return;
      if (!a.dataset.en) a.dataset.en = tn.nodeValue;
      tn.nodeValue = l === 'hi' ? (HI[a.dataset.nav] || a.dataset.en) : a.dataset.en;
      a.lang = l === 'hi' ? 'hi' : 'en';
    });
    var li = $('.mh-login'); if (li) { var t2 = Array.prototype.filter.call(li.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0]; if (t2) t2.nodeValue = l === 'hi' ? 'लॉग इन' : 'Log in'; }
    var su = $('.masthead .btn-primary'); if (su) su.textContent = l === 'hi' ? 'साइन अप' : 'Sign up';
    toast(l === 'hi' ? 'हिन्दी चुनी गई' : 'English selected', l === 'hi' ? 'Navigation is shown in Hindi. Page content in Hindi is published from the CMS.' : 'The site is shown in English.');
  }

  /* ------------------------------------------------------------ clicks */
  document.addEventListener('click', function (e) {
    if (!sortmenu.hidden && !e.target.closest('#sortmenu') && !e.target.closest('#lib-sort')) closeSort();
    if (e.target === $('#modal')) { closeModal(); return; }
    var el = e.target.closest('a, .role, .select[data-view], #lib-sort, [data-page], [data-unfacet]');
    if (!el) return;
    var d = el.dataset || {};
    var href = el.getAttribute('href') || '';

    if (el.matches('.role')) { $$('.role', el.parentElement).forEach(function (r) { r.classList.toggle('on', r === el); }); return; }
    if (el.matches('.select[data-view]')) { S.lib.view = d.view; $$('.select[data-view]', view).forEach(function (s) { s.classList.toggle('on', s === el); }); var g2 = $('#lib-grid', view); g2.classList.toggle('list', d.view === 'list'); $$('.pub:not(.is-hidden)', g2).forEach(function (c, i) { c.classList.remove('fade-swap'); void c.offsetWidth; c.style.animationDelay = Math.min(i * 0.04, 0.3) + 's'; c.classList.add('fade-swap'); }); return; }
    if (el.matches('#lib-sort')) { if (sortmenu.hidden) openSort(el); else closeSort(); return; }
    if (href.indexOf('http') === 0) { closeModal(); return; } // plain external link (modal continue)
    if (href.charAt(0) !== '#') return;
    e.preventDefault();
    var route = href.slice(1);

    if (catRoot() && catClick(el, d)) return;
    if (d.item && catRoot()) { CS().scroll = window.pageYOffset; }
    if (d.ixBack !== undefined && el.hasAttribute('data-ix-back')) { (d.ixBack === 'sws' ? S.swscat : S.cat).restore = true; }
    if (d.sort) { S.lib.sort = d.sort; closeSort(); var s = $('#lib-sort', view); if (s && s.firstChild) s.firstChild.nodeValue = el.textContent + ' '; libApply(true); return; }
    if (d.page) { S.lib.page = +d.page; libApply(false); scrollToId('lib-grid'); return; }
    if (d.unfacet) { $$('#lib-facets input', view).forEach(function (i) { if (i.value === d.unfacet) i.checked = false; }); libApply(true); return; }

    switch (d.action) {
      case 'skip': var h1 = $('h1', view); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); } return;
      case 'scrollto': scrollToId(d.target); return;
      case 'zoom':
        S.zoom = d.z; site.style.zoom = d.z === '1' ? '' : d.z;
        $$('.topbar a[data-action="zoom"]').forEach(function (a) { a.classList.toggle('z-on', a === el && d.z !== '1'); });
        toast('Text size ' + ({ '0.9': 'reduced', '1': 'reset', '1.12': 'increased' }[d.z]), ''); return;
      case 'contrast': var on = site.classList.toggle('hc'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); toast(on ? 'High contrast on' : 'High contrast off', ''); return;
      case 'lang': if (S.lang !== d.lang) setLang(d.lang); return;
      case 'download': toast('Downloading “' + (d.name || 'file') + '”', 'PDF · Files are not attached to this prototype.', { icon: ICON.dl, bar: true, ms: 2600 }); return;
      case 'external': openModal(d.url, d.site); return;
      case 'modal-close': closeModal(); return;
      case 'copy': copyText(d.copy, d.msg); return;
      case 'share': copyText(location.href, 'Link to this page copied'); return;
      case 'toast': toast(d.msg || 'Done', ''); return;
      case 'remind':
        if (el.classList.contains('set')) { el.classList.remove('set'); el.innerHTML = el.innerHTML.replace('Reminder set', 'Remind me'); toast('Reminder removed', d.name); }
        else { el.classList.add('set'); el.innerHTML = el.innerHTML.replace('Remind me', 'Reminder set'); toast('Reminder set', 'We will email you when “' + d.name + '” is released.'); }
        return;
      case 'edition':
        var chips = $$('.editions a[data-action="edition"]', view), latest = chips[0].dataset.year;
        chips.forEach(function (c) { c.classList.toggle('on', c === el); });
        var h = $('h1', view); h.dataset.orig = h.dataset.orig || h.textContent;
        h.textContent = h.dataset.orig.replace(latest, d.year);
        var cy = $('.detail .cover .y b', view); if (cy) cy.textContent = d.year;
        var meta = $('.detail .meta span', view); if (meta) { meta.dataset.orig = meta.dataset.orig || meta.innerHTML; meta.innerHTML = d.year === latest ? meta.dataset.orig : meta.dataset.orig.replace(/Released.*$/, d.year + ' edition'); }
        [h, $('.detail .cover', view)].forEach(function (x) { if (!x) return; x.classList.remove('fade-swap'); void x.offsetWidth; x.classList.add('fade-swap'); });
        toast('Showing the ' + d.year + ' edition', ''); return;
      case 'seg':
        $$('a[data-action="seg"]', el.parentElement).forEach(function (a) { var on2 = a === el; a.classList.toggle('on', on2); a.setAttribute('aria-selected', on2 ? 'true' : 'false'); });
        $$('form[data-panel]', view).forEach(function (f) { f.hidden = f.dataset.panel !== d.panel; if (!f.hidden) { f.classList.remove('fade-swap'); void f.offsetWidth; f.classList.add('fade-swap'); } });
        return;
      case 'toggle-pw':
        var pw = $('#pw', view); var show = pw.type === 'password'; pw.type = show ? 'text' : 'password';
        el.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); el.style.color = show ? 'var(--primary)' : ''; return;
      case 'captcha':
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = ''; for (var k = 0; k < 5; k++) c += chars[Math.floor(Math.random() * chars.length)];
        var ce = $('#cap-code', view); ce.textContent = c; var ci = $('input[data-cap]', view); ci.value = ''; ci.closest('.field').classList.remove('invalid'); ci.focus();
        el.classList.remove('spin-once'); void el.offsetWidth; el.classList.add('spin-once'); return;
      case 'resend':
        if (el.dataset.wait) return;
        toast('New code sent', S.signup.email);
        var n = 30, t = $('.resend-t', view); el.dataset.wait = '1'; el.style.opacity = '.45';
        var iv = setInterval(function () { n--; if (t) t.textContent = n > 0 ? '(in ' + n + 's)' : ''; if (n <= 0) { clearInterval(iv); delete el.dataset.wait; el.style.opacity = ''; } }, 1000);
        if (t) t.textContent = '(in 30s)'; return;
      case 'logout': go('login'); setTimeout(function () { toast('You have been logged out', ''); }, 400); return;
      case 'reset-form':
        var ok3 = el.closest('.success'), card = ok3.parentElement, f2 = $('form', card);
        ok3.hidden = true; if (f2) { f2.reset(); (f2.closest('[data-step]') || f2).hidden = false; $$('.field', f2).forEach(function (x) { x.classList.remove('invalid'); }); }
        return;
      case 'lib-clear': $$('#lib-facets input', view).forEach(function (i) { i.checked = false; }); libApply(true); return;
    }
    if (d.letter) {
      $$('[data-gloss] a', view).forEach(function (a) { a.classList.toggle('on', a.dataset.letter === d.letter); });
      $$('#gloss .term', view).forEach(function (t, i) { var ok4 = d.letter === 'All' || t.dataset.letter === d.letter; t.classList.toggle('is-hidden', !ok4); if (ok4) { t.classList.remove('fade-swap'); void t.offsetWidth; t.classList.add('fade-swap', 'rv-in'); } });
      if (d.scroll) scrollToId(d.scroll);
      return;
    }
    if (d.filter) { applyFilter(el.closest('[data-filter-group]').dataset.filterGroup, d.filter, el); return; }
    if (d.search !== undefined && el.hasAttribute('data-search')) { S.q = d.search; go('search'); return; }
    if (d.then) S.then = d.then;
    if (d.mega) { e.preventDefault(); if (megaOpen && megaKey === d.mega) closeMega(); else openMega(d.mega, true); return; }
    if (d.scroll) {
      var sub = el.closest('.subnav'); if (sub) { $$('a', sub).forEach(function (a) { a.classList.toggle('on', a === el); }); }
      if (el.closest('.pol-toc')) $$('.pol-toc a', view).forEach(function (a) { a.classList.toggle('on', a === el); });
      if (route === current() || !isRoute(route)) scrollToId(d.scroll); else { S.pendingScroll = d.scroll; go(route); }
      return;
    }
    if (!isRoute(route)) { go('not-found'); return; }
    if (route === current()) { closeMega(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    location.hash = route;
  });

  /* ------------------------------------------------------------ data catalogue */
  var NOUN = { all: 'items', sdg: 'indicators', sws: 'tables', env: 'tables and accounts', brics: 'tables' };
  function catRoot() { return $('[data-cat-root]', view); }
  function isSws() { var r = catRoot(); return !!r && r.dataset.catRoot === 'sws'; }
  function CS() { return isSws() ? S.swscat : S.cat; }
  function catApply(animate) {
    var root = catRoot(); if (!root) return;
    var c = CS(), div = c.div;
    $$('[data-cat]', view).forEach(function (t) { t.classList.toggle('on', t.dataset.cat === div); });
    $$('.cat-tree', view).forEach(function (t) { t.hidden = t.dataset.treeDiv !== div; });
    $$('[data-lead-div]', view).forEach(function (t) { t.hidden = t.dataset.leadDiv !== div; });
    var tree = $('.cat-tree[data-tree-div="' + div + '"]', view);
    if (tree) $$('[data-tree]', tree).forEach(function (t) { t.classList.toggle('on', t.dataset.tree === c.tree); });
    var types = {}; $$('.cr', view).forEach(function (r) { if (div === 'all' || r.dataset.div === div) types[r.dataset.type] = 1; });
    if (c.type !== 'all' && !types[c.type]) c.type = 'all';
    $$('[data-cf="type"] a', view).forEach(function (x) { x.hidden = x.dataset.v !== 'all' && !types[x.dataset.v]; });
    var tgrp = $('[data-cf="type"]', view); if (tgrp) tgrp.hidden = Object.keys(types).length < 2;
    var geos = {}; $$('.cr', view).forEach(function (r) { if (div === 'all' || r.dataset.div === div) geos[r.dataset.geo] = 1; });
    var ggrp = $('[data-cf="geo"]', view); if (ggrp) { ggrp.hidden = !(geos.national && geos.state); if (ggrp.hidden) c.geo = 'all'; }
    $$('[data-cf]', view).forEach(function (g) { $$('a', g).forEach(function (x) { x.classList.toggle('on', x.dataset.v === c[g.dataset.cf]); }); });
    var tg = $('[data-cf-dash]', view); if (tg) { tg.classList.toggle('on', c.dash); tg.setAttribute('aria-checked', c.dash ? 'true' : 'false'); }
    var q = norm(c.q).split(' ').filter(Boolean);
    var filtering = q.length || c.type !== 'all' || c.geo !== 'all' || c.dash || c.tree !== 'all';
    var total = 0, firstSeen = {};
    $$('.cg', view).forEach(function (g) {
      var inDiv = div === 'all' || g.dataset.div === div, inTree = c.tree === 'all' || g.dataset.g === c.tree, n = 0;
      $$('.cr', g).forEach(function (r) {
        var ok = inDiv && inTree && (c.type === 'all' || r.dataset.type === c.type) && (c.geo === 'all' || r.dataset.geo === c.geo) && (!c.dash || r.dataset.dash === '1') &&
                 q.every(function (t) { return r.dataset.text.indexOf(t) >= 0; });
        r.classList.toggle('is-hidden', !ok); if (ok) n++;
      });
      g.hidden = n === 0; total += n;
      $('.cg-n', g).textContent = n;
      var open;
      if (filtering) open = n > 0 && (q.length || c.tree !== 'all' || n <= 6 || c.dash);
      else if (c.open) open = !!c.open[g.dataset.g];
      else { var divCount = $$('.cr', view).filter(function (r) { return div === 'all' ? false : r.dataset.div === div; }).length; open = inDiv && (!firstSeen[g.dataset.div] || (divCount > 0 && divCount <= 12) || (isSws() && !!$('.cr[data-dash="1"]', g))); }
      if (inDiv && n) firstSeen[g.dataset.div] = true;
      g.classList.toggle('open', !!open); $('.cg-h', g).setAttribute('aria-expanded', open ? 'true' : 'false');
      if (animate && n) { var rows = $('.cg-rows', g); rows.classList.remove('fade-swap'); void rows.offsetWidth; rows.classList.add('fade-swap'); }
    });
    $('#cat-count', view).innerHTML = 'Showing <b>' + total + '</b> ' + (isSws() ? 'tables' : NOUN[div]);
    $('#cat-empty', view).hidden = total > 0;
    $('#cat-list', view).hidden = total === 0;
  }
  function catSetOpen(all) {
    var o = {}; $$('.cg', view).forEach(function (g) { if (!g.hidden) o[g.dataset.g] = all; }); CS().open = o; catApply(false);
  }
  function catInit() {
    if (!catRoot()) return;
    var c = CS();
    var qi = $('#cat-q', view); if (qi) { qi.value = c.q; qi.addEventListener('input', function () { c.q = qi.value; catApply(false); }); }
    catApply(false);
    if (c.restore) { c.restore = false; var y = c.scroll; setTimeout(function () { window.scrollTo(0, y); }, 30); }
  }
  function setCatHash(d) { if (isSws()) return; var h = d === 'all' ? 'dashboards' : 'catalogue-' + d; try { history.replaceState(null, '', '#' + h); } catch (e) { } }
  // metadata drawer
  var drawer = $('#drawer'), ddim = $('#drawer-dim');
  function openDrawer(id) {
    var it = (window.CATALOG || {})[id]; if (!it || !drawer) return;
    $('#dr-code').textContent = (it.div === 'sdg' ? 'Indicator ' : it.type + ' ') + it.code;
    $('#dr-title').textContent = it.name;
    var def = 'This ' + it.type.toLowerCase() + ' is published in ' + it.pub + '. It covers ' + it.geo.toLowerCase() + ' data, updated ' + it.freq.toLowerCase() + '.';
    $('#dr-body').innerHTML = '<p class="dr-def">' + esc(def) + '</p><dl><dt>Pillar</dt><dd>' + esc(window.DIVNAME[it.div]) + '</dd><dt>Group</dt><dd>' + esc(it.group) + '</dd><dt>Type</dt><dd>' + esc(it.type) +
      '</dd><dt>Coverage</dt><dd>' + esc(it.geo) + '</dd><dt>Frequency</dt><dd>' + esc(it.freq) + '</dd><dt>Source</dt><dd>' + esc(it.src) + '</dd><dt>Publication</dt><dd><a class="tlink" href="#' + it.pubid + '">' + esc(it.pub) +
      '</a></dd><dt>Dashboard</dt><dd>' + (it.dash ? 'Available' : 'Under construction') + '</dd></dl>';
    $('#dr-foot').innerHTML = '<a href="#' + id + '" class="btn btn-primary">' + (it.dash ? 'Open dashboard' : 'Open page') + '</a><a href="#' + current() + '" class="btn btn-secondary" data-action="download" data-name="' + esc(it.code + ' ' + it.name + ' (CSV)') + '">Download CSV</a>';
    drawer.classList.add('open'); ddim.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    setTimeout(function () { $('#dr-close').focus(); }, 60);
  }
  function closeDrawer() { if (!drawer) return; drawer.classList.remove('open'); ddim.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
  if (ddim) ddim.addEventListener('click', closeDrawer);
  if ($('#dr-close')) $('#dr-close').addEventListener('click', closeDrawer);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cg-h');
    if (b) { var g = b.closest('.cg'); var o = !g.classList.contains('open'); g.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false');
      var cs = CS(); if (!cs.open) { cs.open = {}; $$('.cg', view).forEach(function (x) { cs.open[x.dataset.g] = x.classList.contains('open'); }); }
      cs.open[g.dataset.g] = o; if (o) { var rows = $('.cg-rows', g); rows.classList.remove('fade-swap'); void rows.offsetWidth; rows.classList.add('fade-swap'); } }
  }, true);
  function catClick(el, d) {
    var c = CS();
    if (d.cat) { c.div = d.cat; c.tree = 'all'; c.open = null; setCatHash(d.cat); catApply(true); return true; }
    if (d.treeDiv && el.classList.contains('ct-item')) { c.div = d.treeDiv; c.tree = 'all'; c.open = null; setCatHash(d.treeDiv); catApply(true); window.scrollTo({ top: Math.max(0, catRoot().getBoundingClientRect().top + window.pageYOffset - 70), behavior: reduce ? 'auto' : 'smooth' }); return true; }
    if (d.tree) { c.tree = d.tree; catApply(true); var r = catRoot(); if (r && r.getBoundingClientRect().top < 0) window.scrollTo({ top: r.getBoundingClientRect().top + window.pageYOffset - 70, behavior: reduce ? 'auto' : 'smooth' }); return true; }
    if (d.v && el.parentElement && el.parentElement.dataset.cf) { c[el.parentElement.dataset.cf] = d.v; catApply(true); return true; }
    if (d.cfDash) { c.dash = !c.dash; catApply(true); return true; }
    if (d.catExpand) { catSetOpen(true); return true; }
    if (d.catCollapse) { catSetOpen(false); return true; }
    if (d.catClear) { c.type = 'all'; c.geo = 'all'; c.dash = false; c.q = ''; c.tree = 'all'; var qi = $('#cat-q', view); if (qi) qi.value = ''; catApply(true); return true; }
    if (d.meta) { openDrawer(d.meta); return true; }
    if (d.dl) { var it = (window.CATALOG || {})[d.dl]; toast('Downloading “' + (it ? it.code + ' ' + it.name : 'data') + '”', 'CSV · Files are not attached to this prototype.', { icon: ICON.dl, bar: true, ms: 2600 }); return true; }
    return false;
  }


  /* ------------------------------------------------------------ SWS table catalogue */
  var SCPUB = { wmi: 'Women and Men in India 2025', chi: 'Children in India 2025', you: 'Youth in India 2022', eld: 'Elderly in India 2021' };
  function scRoot() { return $('[data-swscat]', view); }
  function scInit() {
    var root = scRoot(); if (!root) return;
    var c = S.swscat;
    root._rows = $$('.sc-row[data-id]', root);
    root._chl = {}; $$('[data-f="ch"] .sc-opt', root).forEach(function (o) { root._chl[o.dataset.opt] = $('.sc-l', o).textContent; });
    $$('input[name="sc-pub"]', root).forEach(function (i) { i.checked = i.value === c.pub; });
    $$('input[name="sc-ch"]', root).forEach(function (i) { i.checked = c.ch.indexOf(i.value) >= 0; });
    $$('input[name="sc-geo"]', root).forEach(function (i) { i.checked = c.geo.indexOf(i.value) >= 0; });
    $('input[name="sc-dash"]', root).checked = c.dash;
    var qi = $('#sc-q', root); qi.value = c.q;
    var so = $('#sc-sort', root); so.value = c.sort;
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t === so) { c.sort = so.value; scSort(root); scApply(true); return; }
      if (t.name === 'sc-pub') { c.pub = t.value; c.ch = c.ch.filter(function (k) { return true; }); c.open = null; }
      else if (t.name === 'sc-ch') c.ch = $$('input[name="sc-ch"]:checked', root).map(function (i) { return i.value; });
      else if (t.name === 'sc-geo') c.geo = $$('input[name="sc-geo"]:checked', root).map(function (i) { return i.value; });
      else if (t.name === 'sc-dash') c.dash = t.checked;
      else return;
      scApply(true);
    });
    qi.addEventListener('input', function () { c.q = qi.value; scApply(false); });
    root.addEventListener('click', function (e) {
      if (e.target === root && root.classList.contains('rail-open')) { scRail(root, false); return; }
      var a = e.target.closest('a[data-item]'); if (a) { c.scroll = window.pageYOffset; scRail(root, false); return; }
      var b = e.target.closest('[data-sc], [data-chip]'); if (!b) return;
      e.preventDefault();
      if (b.dataset.chip) { scDrop(root, b.dataset.chip); return; }
      switch (b.dataset.sc) {
        case 'clear': c.pub = 'all'; c.ch = []; c.geo = []; c.dash = false; c.q = ''; c.open = null; qi.value = ''; scSync(root); scApply(true); break;
        case 'more': c.more = !c.more; scApply(false); break;
        case 'expand': case 'collapse': c.open = {}; $$('.sc-g', root).forEach(function (g) { if (!g.hidden) c.open[g.dataset.g] = b.dataset.sc === 'expand'; }); scApply(false); break;
        case 'toggle':
          var g = b.closest('.sc-g'), o = !g.classList.contains('open');
          if (!c.open) { c.open = {}; $$('.sc-g', root).forEach(function (x) { c.open[x.dataset.g] = x.classList.contains('open'); }); }
          c.open[g.dataset.g] = o; scOpen(g, o); break;
        case 'rail': scRail(root, !root.classList.contains('rail-open')); break;
      }
    });
    $$('.sc-book', view).forEach(function (bk) {
      bk.addEventListener('click', function () {
        c.pub = c.pub === bk.dataset.pub ? 'all' : bk.dataset.pub; c.open = null; scSync(root); scApply(true);
        var y = root.getBoundingClientRect().top + window.pageYOffset - 72;
        if (window.pageYOffset < y - 40) window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    scSort(root);
    scApply(false);
    if (c.restore) { c.restore = false; var y = c.scroll; setTimeout(function () { window.scrollTo(0, y); }, 30); }
  }
  function scRail(root, on) {
    root.classList.toggle('rail-open', on);
    var b = $('.sc-filters-btn', root); if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }
  function scSync(root) {
    var c = S.swscat;
    $$('input[name="sc-pub"]', root).forEach(function (i) { i.checked = i.value === c.pub; });
    $$('input[name="sc-ch"]', root).forEach(function (i) { i.checked = c.ch.indexOf(i.value) >= 0; });
    $$('input[name="sc-geo"]', root).forEach(function (i) { i.checked = c.geo.indexOf(i.value) >= 0; });
    $('input[name="sc-dash"]', root).checked = c.dash;
  }
  function scDrop(root, k) {
    var c = S.swscat, p = k.split(':');
    if (p[0] === 'pub') c.pub = 'all';
    else if (p[0] === 'ch') c.ch = c.ch.filter(function (x) { return x !== p[1]; });
    else if (p[0] === 'geo') c.geo = c.geo.filter(function (x) { return x !== p[1]; });
    else if (p[0] === 'dash') c.dash = false;
    else if (p[0] === 'q') { c.q = ''; $('#sc-q', root).value = ''; }
    scSync(root); scApply(true);
  }
  function scSort(root) {
    var az = S.swscat.sort === 'az';
    $$('.sc-rows', root).forEach(function (box) {
      var rows = $$('.sc-row[data-id]', box);
      rows.sort(function (a, b) { var x = az ? a.dataset.az : a.dataset.ord, y = az ? b.dataset.az : b.dataset.ord; return x < y ? -1 : x > y ? 1 : 0; });
      rows.forEach(function (r) { box.appendChild(r); });
    });
  }
  function scOpen(g, o) {
    g.classList.toggle('open', o);
    var b = $('.sc-gh button', g); if (b) b.setAttribute('aria-expanded', o ? 'true' : 'false');
  }
  function scApply(animate) {
    var root = scRoot(); if (!root) return;
    var c = S.swscat, q = norm(c.q).split(' ').filter(Boolean);
    const terms = q.map(term => /^(disability|disabilities|disabled)$/.test(term) ? 'disab' : term);
    function ok(r, skip) {
      var d = r.dataset;
      return (skip === 'pub' || c.pub === 'all' || d.pub === c.pub) &&
             (skip === 'ch' || !c.ch.length || c.ch.indexOf(d.ch) >= 0) &&
             (skip === 'geo' || !c.geo.length || c.geo.indexOf(d.geo) >= 0) &&
             (skip === 'dash' || !c.dash || d.dash === '1') &&
             terms.every(function (t) { return d.text.indexOf(t) >= 0; });
    }
    var cnt = { pub: { all: 0 }, ch: {}, geo: {}, dash: 0 }, total = 0;
    root._rows.forEach(function (r) {
      var d = r.dataset;
      if (ok(r, 'pub')) { cnt.pub.all++; cnt.pub[d.pub] = (cnt.pub[d.pub] || 0) + 1; }
      if (ok(r, 'ch')) cnt.ch[d.ch] = (cnt.ch[d.ch] || 0) + 1;
      if (ok(r, 'geo')) cnt.geo[d.geo] = (cnt.geo[d.geo] || 0) + 1;
      if (ok(r, 'dash') && d.dash === '1') cnt.dash++;
      var v = ok(r); r.classList.toggle('is-hidden', !v); if (v) total++;
    });
    function facet(f, map, sel) {
      $$('[data-f="' + f + '"] .sc-opt', root).forEach(function (o) {
        var n = f === 'dash' ? map : (map[o.dataset.opt] || 0);
        $('.sc-n', o).textContent = n;
        o.classList.toggle('is-zero', !n);
        if (f === 'ch' || f === 'geo') o.hidden = !n && sel.indexOf(o.dataset.opt) < 0;
      });
    }
    facet('pub', cnt.pub, []); facet('ch', cnt.ch, c.ch); facet('geo', cnt.geo, c.geo); facet('dash', cnt.dash, []);
    var vis = $$('[data-f="ch"] .sc-opt', root).filter(function (o) { return !o.hidden; }), extra = 0;
    vis.forEach(function (o, i) { var x = i >= 6 && !c.more && c.ch.indexOf(o.dataset.opt) < 0; o.classList.toggle('is-extra', x); if (x) extra++; });
    var mb = $('[data-sc="more"]', root); mb.hidden = vis.length <= 6; mb.textContent = c.more ? 'Show less' : 'Show ' + extra + ' more';
    $('[data-f="ch"]', root).hidden = vis.length === 0;
    var filtering = q.length || c.ch.length || c.dash, firstOpen = false;
    $$('.sc-g', root).forEach(function (g) {
      var n = $$('.sc-row[data-id]:not(.is-hidden)', g).length;
      g.hidden = !n; $('.sc-gn', g).textContent = n;
      var o;
      if (!n) o = false;
      else if (filtering) o = true;
      else if (c.open && c.open[g.dataset.g] !== undefined) o = c.open[g.dataset.g];
      else o = !firstOpen;
      if (n && !firstOpen) firstOpen = true;
      scOpen(g, o);
    });
    root.classList.toggle('one-pub', c.pub !== 'all');
    var active = (c.pub !== 'all') + c.ch.length + c.geo.length + (c.dash ? 1 : 0) + (q.length ? 1 : 0);
    root.dataset.total = total;
    var X = '<svg class="icon icon-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>';
    function chip(k, l) { return '<button type="button" class="sc-chip" data-chip="' + esc(k) + '" aria-label="Remove filter: ' + esc(l) + '"><span>' + esc(l) + '</span>' + X + '</button>'; }
    var ch = '';
    if (q.length) ch += chip('q', '“' + c.q.trim() + '”');
    if (c.pub !== 'all') ch += chip('pub', SCPUB[c.pub]);
    c.ch.forEach(function (k) { ch += chip('ch:' + k, root._chl[k] || k); });
    c.geo.forEach(function (k) { ch += chip('geo:' + k, k.charAt(0).toUpperCase() + k.slice(1) + ' level'); });
    if (c.dash) ch += chip('dash', 'Interactive dashboard');
    $('#sc-chips', root).innerHTML = ch;
    $$('[data-sc="clear"]', $('#sc-rail', root)).forEach(function (b) { b.hidden = !active; });
    var fc = $('.sc-fcount', root); fc.hidden = !active; fc.textContent = active;
    var sh = $('#sc-show', root); if (sh) sh.textContent = total ? 'Show ' + total + ' table' + (total === 1 ? '' : 's') : 'No tables match';
    $$('.sc-book', document).forEach(function (bk) { var on = bk.dataset.pub === c.pub; bk.setAttribute('aria-pressed', on ? 'true' : 'false'); bk.classList.toggle('is-dim', c.pub !== 'all' && !on); });
    $('#sc-empty', root).hidden = total > 0;
    var list = $('#sc-list', root); list.hidden = total === 0;
    if (animate) { list.classList.remove('swap'); void list.offsetWidth; list.classList.add('swap'); }
  }

  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'sws-back') return;
    var p = S.prevRoute;
    if (p === 'sws-catalogue' || p === 'catalogue-sws') { S.swscat.restore = true; history.back(); }
    else if (p) history.back();
    else location.hash = 'sws-catalogue';
  });
  /* ------------------------------------------------------------ per page */
  function initPage(route) {
    const selection = explorerRoute.exec(route);
    if (selection) {
      const [, div, group, chapter] = selection;
      if (div === 'sws') {
        const disability = group === 'disability';
        Object.assign(S.swscat, { pub: disability ? 'all' : group, ch: chapter ? [chapter] : [], geo: [], q: disability ? 'Disability' : '', dash: false, open: null, restore: false });
      } else {
        // Preserve bookmarks to the earlier environment topic groups.
        const oldTopics = { 'env-00': 'fdes-1', 'env-01': 'all', 'env-02': 'fdes-1', 'env-03': 'fdes-1', 'env-04': 'fdes-2' };
        const tree = div === 'env' ? oldTopics[group] || group : group;
        Object.assign(S.cat, { div, tree, type: 'all', geo: 'all', dash: false, q: '', open: null, restore: false });
      }
    }
    if (['sws', 'environment', 'brics'].includes(route)) window.initDivisionExplorer(view, route);
    if (route === 'environment-accounts') {
      document.title = 'Environment Accounts · MoSPI';
      const hero = view.querySelector('.dx');
      hero.querySelector('[aria-current="page"]').textContent = 'Environment Accounts';
      hero.querySelector('.dx-title').textContent = 'Measuring nature’s value to the economy';
      hero.querySelector('.dx-lead').textContent = 'Explore India’s asset and ecosystem accounts under the System of Environmental-Economic Accounting (SEEA).';
      hero.querySelector('.dx-art').replaceChildren(document.getElementById('art-environment-accounts').content.cloneNode(true));
      hero.querySelector('.dx-ct').textContent = 'Environment accounts';
      hero.querySelector('.dx-cs').textContent = 'Aligned with UN SEEA';
      const explorer = window.initDivisionExplorer(view, 'environment', true);
      explorer.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    $$('.da-item', view).forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) $$('.da-item', view).forEach(function (o) { if (o !== d) o.open = false; }); }); });
    setupReveal(view);
    if (route === 'publications') initLibrary();
    if (route === 'press-releases') {
      const picker = view.querySelector('[data-press-pillar]');
      picker.addEventListener('change', () => {
        const entries = Array.from(view.querySelectorAll('.press-entry'));
        const matches = entries.filter(entry => picker.value === 'all' || entry.dataset.div === picker.value);
        entries.forEach(entry => { entry.hidden = !matches.includes(entry); });
        view.querySelector('[data-press-count]').textContent = matches.length + (matches.length === 1 ? ' release' : ' releases');
        view.querySelector('.press-empty').hidden = matches.length > 0;
      });
    }
    catInit();
    scInit();
    if (route === 'search') { runSearch(); var si = $('#search-q', view); if (si) si.addEventListener('input', function () { S.q = si.value; runSearch(); }); }
    $$('[data-bind]', view).forEach(function (b) { var k = b.dataset.bind.replace('signup-', ''); if (S.signup[k]) b.textContent = S.signup[k]; });
    var gr = $('[data-greet]', view); if (gr) { var hr = new Date().getHours(); gr.textContent = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'; }
    if (route === 'verify-email') { var o = $('.otp', view); if (o) setTimeout(function () { o.focus(); }, 500); }
    $$('details', view).forEach(function (dt) { dt.addEventListener('toggle', function () { if (dt.open) { var c = dt.lastElementChild; if (c) { c.classList.remove('fade-swap'); void c.offsetWidth; c.classList.add('fade-swap'); } } }); });
    if (S.lang === 'hi') { /* keep nav labels */ }
    onScroll();
  }

  /* ------------------------------------------------------------ start */
  var r0 = current();
  render(isRoute(r0) ? r0 : (r0 === 'main' ? 'home' : 'not-found'), true);
})();
