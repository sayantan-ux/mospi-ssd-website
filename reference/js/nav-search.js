/* Semantic site search: overlay and ranking (shared with the results page) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var norm = function (s) { return (s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var IDX = (window.SEARCH_INDEX || []).map(function (it) { it.n = ' ' + norm(it.x) + ' '; it.nt = ' ' + norm(it.t) + ' '; return it; });
  var STOP = ' a an the of in on for to and or by with from at is are was were be been do does did how many much what which who whom where when why show me find give list tell about any all some data statistics stats statistic number numbers india indias indian i we you my our there their this that these those can could would should get see want need please per vs versus than people persons ';
  var CONCEPTS = [
    { k: 'work job jobs employment employed unemployment unemployed labour labor workforce worker workers working works occupation earning earnings', add: ['labour force', 'participation in economy', 'employment', 'worker', 'labour'], label: 'labour force' },
    { k: 'women woman female females girl girls gender mothers mother wives', add: ['women', 'female', 'gender', 'girls', 'sex ratio'], unit: 'sws', label: 'women and gender' },
    { k: 'men man male males boys', add: ['men', 'male'], unit: 'sws', label: 'men' },
    { k: 'child children kid kids infant infants baby babies minors', add: ['children', 'child', 'infant'], unit: 'sws', label: 'children' },
    { k: 'youth young teen teens teenager teenagers adolescent adolescents', add: ['youth', 'young'], unit: 'sws', label: 'youth' },
    { k: 'elderly old older senior seniors elders ageing aging pension pensioners', add: ['elderly', 'old age', 'senior citizens', '60 years'], unit: 'sws', label: 'elderly' },
    { k: 'school schools education educated literacy literate illiterate study studies enrolment enrollment college university', add: ['literacy', 'education', 'school', 'enrolment'], label: 'education and literacy' },
    { k: 'health hospital disease diseases mortality death deaths birth births fertility maternal nutrition', add: ['health', 'mortality', 'birth'], label: 'health' },
    { k: 'population census demography demographic', add: ['population', 'census'], label: 'population' },
    { k: 'sex', add: ['sex ratio'], label: 'sex ratio' },
    { k: 'environment environmental climate green nature ecology ecological pollution emission emissions carbon ecosystem ecosystems', add: ['environment', 'envistats', 'environmental', 'ecosystem', 'carbon'], unit: 'env', label: 'environment' },
    { k: 'forest forests tree trees timber wood woods', add: ['forest', 'timber'], unit: 'env', label: 'forests' },
    { k: 'water river rivers wetland wetlands groundwater lake lakes', add: ['water', 'wetland'], unit: 'env', label: 'water' },
    { k: 'ocean oceans sea seas marine fish fisheries fishing coast coastal', add: ['ocean', 'marine', 'fish'], unit: 'env', label: 'oceans' },
    { k: 'land soil soils agriculture crop crops cropland farm farming', add: ['land', 'soil', 'cropland', 'crop'], unit: 'env', label: 'land and soil' },
    { k: 'biodiversity species wildlife pollination bees animals plants', add: ['biodiversity', 'species', 'pollination'], unit: 'env', label: 'biodiversity' },
    { k: 'waste garbage material materials minerals mining', add: ['waste', 'material', 'minerals'], unit: 'env', label: 'waste and materials' },
    { k: 'sdg sdgs goal goals sustainable sustainability target targets indicator indicators progress 2030 agenda', add: ['sustainable development goals', 'sdg', 'national indicator framework', 'progress report'], unit: 'sdg', label: 'SDGs' },
    { k: 'poverty poor hunger', add: ['sustainable development goals', 'people dimension'], unit: 'sdg', label: 'SDGs' },
    { k: 'brics brazil russia china africa international countries comparison', add: ['brics', 'joint statistical publication'], unit: 'brics', label: 'BRICS' },
    { k: 'disability disabled divyang', add: ['disability'], unit: 'sdg', label: 'disability' },
    { k: 'report reports publication publications book books pdf document documents compendium', add: ['publication', 'report'], type: 'doc', label: 'publications' },
    { k: 'dashboard dashboards chart charts graph graphs visual visualisation visualization interactive explore', add: ['dashboard'], type: 'dash', label: 'dashboards' },
    { k: 'table tables dataset datasets', add: ['table'], type: 'table', label: 'tables' },
    { k: 'photo photos picture pictures image images gallery album albums', add: ['photo', 'album'], type: 'media', label: 'photos' },
    { k: 'video videos film films watch', add: ['video', 'film'], type: 'media', label: 'videos' },
    { k: 'contact contacts officer officers director directors email phone staff directory', add: ['who s who', 'director', 'officers'], type: 'page', label: 'people' },
    { k: 'press release releases statement', add: ['press', 'statement', 'note'], type: 'press', label: 'press releases' },
    { k: 'news announcement announcements update updates latest', add: ['news', 'announcement', 'released'], type: 'news', label: 'news' },
    { k: 'event events meeting meetings workshop workshops seminar seminars conference', add: ['event', 'meeting', 'workshop', 'seminar'], type: 'news', label: 'events' },
    { k: 'state states statewise state-wise regional', add: ['state'], label: 'state level' },
    { k: 'gap gaps difference inequality', add: ['gap', 'gender gap'], label: 'gaps' },
    { k: 'portal portals website websites link links', add: ['portal'], type: 'link', label: 'portals' },
    { k: 'mission vision ministry history organisation organization structure', add: ['about', 'vision', 'mission', 'organisation'], type: 'page', label: 'about the Ministry' }
  ];
  var CMAP = {};
  CONCEPTS.forEach(function (c) { c.k.split(' ').forEach(function (w) { (CMAP[w] = CMAP[w] || []).push(c); }); });
  var VOCAB = (function () { var v = {}; IDX.forEach(function (it) { it.n.split(' ').forEach(function (w) { if (w.length > 3) v[w] = 1; }); }); Object.keys(CMAP).forEach(function (w) { v[w] = 1; }); return Object.keys(v); })();
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i], mn = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < mn) mn = c[j]; } if (mn > max) return max + 1; p = c; }
    return p[b.length];
  }
  function stems(t) { var s = [t]; if (/ies$/.test(t)) s.push(t.slice(0, -3) + 'y'); else if (/s$/.test(t) && t.length > 3) s.push(t.slice(0, -1)); if (/ing$/.test(t) && t.length > 5) s.push(t.slice(0, -3)); return s; }
  function understand(q) {
    var toks = norm(q).split(' ').filter(function (t) { return t && STOP.indexOf(' ' + t + ' ') < 0; });
    var out = [], used = [], units = {}, types = {};
    toks.forEach(function (t) {
      var cands = [], seen = {};
      var addC = function (term, w, src) { if (!term || seen[term] >= w) return; seen[term] = w; cands.push({ t: term, w: w, src: src }); };
      stems(t).forEach(function (s) { addC(s, 1); });
      var cs = [];
      stems(t).forEach(function (s) { (CMAP[s] || []).forEach(function (c) { if (cs.indexOf(c) < 0) cs.push(c); }); });
      var fixed = null;
      if (!cs.length && t.length >= 4 && !VOCAB.some(function (v) { return v === t || v.indexOf(t) === 0; })) {
        var best = null, bd = 9, max = t.length >= 7 ? 2 : 1;
        VOCAB.forEach(function (v) { if (v[0] !== t[0] && t.length < 7) return; var d = lev(t, v, max); if (d <= max && d < bd) { bd = d; best = v; } });
        if (best) { fixed = best; addC(best, 0.85, 'typo'); (CMAP[best] || []).forEach(function (c) { if (cs.indexOf(c) < 0) cs.push(c); }); }
      }
      cs.forEach(function (c) { c.add.forEach(function (a) { addC(a, 0.75, c.label); }); if (c.unit) units[c.unit] = 1; if (c.type) types[c.type] = 1; if (used.indexOf(c.label) < 0) used.push({ from: t, label: c.label }); });
      if (fixed) used.push({ from: t, label: fixed, typo: true });
      out.push({ t: t, cands: cands });
    });
    return { toks: out, used: used, units: units, types: types, phrase: norm(q) };
  }
  function has(hay, term) { return hay.indexOf(' ' + term + ' ') >= 0 || hay.indexOf(' ' + term + 's ') >= 0; }
  function search(q) {
    var U = understand(q);
    if (!U.toks.length) return { list: [], U: U };
    var res = [];
    IDX.forEach(function (it) {
      var score = 0, hit = 0;
      U.toks.forEach(function (tk) {
        var b = 0;
        tk.cands.forEach(function (c) { var w = has(it.nt, c.t) ? c.w * 3 : has(it.n, c.t) ? c.w : 0; if (w > b) b = w; });
        if (b) { hit++; score += b; }
      });
      if (!hit) return;
      var cov = hit / U.toks.length;
      if (U.toks.length > 2 && cov < 0.5) return;
      if (U.toks.length === 2 && cov < 0.5) return;
      var s = score * (0.4 + cov);
      if (U.phrase.length > 3 && it.n.indexOf(' ' + U.phrase) >= 0) s += 4;
      if (it.d && U.units[it.d]) s += 1;
      var ty = it.k === 'pub' || it.k === 'press' ? 'doc' : it.k;
      if (U.types[ty] || (U.types.dash && /dashboard/i.test(it.t + it.m))) s += 2.5;
      if (U.types[it.k]) s += 1.5;
      if (it.k === 'page') s += 0.6;
      if (it.k === 'table') s -= 0.4;
      if (it.k === 'table' && /dashboard/i.test(it.m)) s += 1.2;
      res.push({ it: it, s: s });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    return { list: res, U: U };
  }
  function hl(text, U) {
    var out = esc(text), terms = [];
    U.toks.forEach(function (tk) { tk.cands.forEach(function (c) { if (c.t.length > 2) terms.push(c.t); }); });
    terms.sort(function (a, b) { return b.length - a.length; }).slice(0, 12).forEach(function (t) { out = out.replace(new RegExp('\\b(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return out;
  }
  function interp(U, el) {
    var parts = U.used.filter(function (u, i, a) { return a.findIndex(function (x) { return x.label === u.label; }) === i; });
    if (!parts.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<span>Understood as</span>' + parts.slice(0, 5).map(function (u) { return '<span class="ci">' + (u.typo ? esc(u.from) + ' → ' : '') + esc(u.label) + '</span>'; }).join('');
  }
  var SV = function (p, c) { return '<svg aria-hidden="true" class="icon ' + (c || 'icon-18') + '" viewBox="0 0 24 24">' + p + '</svg>'; };
  var IC = {
    page: SV('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>'),
    doc: SV('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>'),
    press: SV('<path d="M5 5h11v14H6a1 1 0 0 1-1-1z"/><path d="M16 9h3v9a1 1 0 0 1-1 1h-2M8 9h5M8 13h5"/>'),
    news: SV('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
    media: SV('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><circle cx="9" cy="10.5" r="1.6"/><path d="M20.5 16l-4.5-4.5-7.5 7"/>'),
    link: SV('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>'),
    dash: SV('<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>'),
    ext: SV('<path d="M14 5h5v5M19 5l-8 8M12 7H6v11h11v-6"/>', 'icon-14'),
    arrow: SV('<path d="M5 12h14M13 6l6 6-6 6"/>', 'icon-14'),
    search: SV('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', 'icon-16')
  };
  var KIND = { page: 'Pages', pub: 'Publications', press: 'Press releases', news: 'News and events', dash: 'Dashboards', media: 'Photos and videos', link: 'Key links' };
  var KIC = { page: IC.page, pub: IC.doc, press: IC.press, news: IC.news, dash: IC.dash, media: IC.media, link: IC.link };
  var HINTS = ['How many women work in India', 'Sex ratio by state', 'Literacy gap between girls and boys', 'Forest accounts', 'SDG progress report 2026', 'BRICS meeting in Lucknow'];

  var A = { go: function () {}, ext: function () {}, all: function () {} };
  var sov = $('#sov'), sq = $('#sov-q'), sres = $('#sov-res'), sint = $('#sov-int'), act = -1, flat = [], back = null;
  function isOpen() { return sov && !sov.hidden; }
  function open() {
    if (!sov) return;
    back = document.activeElement; sov.hidden = false; sq.value = ''; draw();
    document.documentElement.classList.add('sov-lock');
    setTimeout(function () { sq.focus(); }, 30);
  }
  function close() {
    if (!isOpen()) return;
    sov.hidden = true; document.documentElement.classList.remove('sov-lock');
    if (back && document.body.contains(back) && back !== document.body) { try { back.focus({ preventScroll: true }); } catch (e) {} }
    back = null;
  }
  function pick(it) {
    close();
    if (it.all) { A.all(it.q); return; }
    if (it.e) A.ext(it.u, it.t); else A.go(it.u);
  }
  function hints(msg) {
    return '<div class="sov-hint"><p>' + msg + '</p><div class="sov-chips">' + HINTS.map(function (h) { return '<button type="button" class="sov-chip" data-q="' + esc(h) + '">' + IC.search + esc(h) + '</button>'; }).join('') + '</div></div>';
  }
  function draw() {
    var q = sq.value.trim();
    if (!q) { sint.hidden = true; flat = []; act = -1; sres.innerHTML = hints('Ask in your own words, for example'); return; }
    var r = search(q); interp(r.U, sint);
    var groups = {}, order = [];
    r.list.slice(0, 40).forEach(function (x) { if (!groups[x.it.k]) { groups[x.it.k] = []; order.push(x.it.k); } if (groups[x.it.k].length < 3) groups[x.it.k].push(x); });
    flat = []; var h = '';
    order.forEach(function (k) {
      h += '<div class="sov-g">' + esc(KIND[k] || k) + '</div>';
      groups[k].forEach(function (x) {
        flat.push(x.it);
        h += '<div class="sov-i" role="option" id="sov-o' + (flat.length - 1) + '" data-i="' + (flat.length - 1) + '"><span class="sr-ic">' + (KIC[k] || IC.page) + '</span><span class="sov-tx"><span class="sov-t">' + hl(x.it.t, r.U) + '</span><span class="sov-m">' + esc(x.it.m && x.it.m !== 'Page' ? x.it.m : x.it.s) + '</span></span><span class="sov-e">' + (x.it.e ? IC.ext : IC.arrow) + '</span></div>';
      });
    });
    if (flat.length) {
      flat.push({ all: true, q: q });
      h += '<div class="sov-i sov-all" role="option" id="sov-o' + (flat.length - 1) + '" data-i="' + (flat.length - 1) + '"><span class="sr-ic">' + IC.search + '</span><span class="sov-tx"><span class="sov-t">See all ' + r.list.length + ' results for “' + esc(q) + '”</span></span><span class="sov-e">' + IC.arrow + '</span></div>';
      sres.innerHTML = h; act = 0; mark();
    } else { sres.innerHTML = hints('No matches for “' + esc(q) + '”. Try a simpler phrase, such as'); act = -1; }
  }
  function mark() {
    $$('.sov-i', sres).forEach(function (el) { el.classList.toggle('act', +el.dataset.i === act); el.setAttribute('aria-selected', +el.dataset.i === act ? 'true' : 'false'); });
    var a = $('.sov-i.act', sres); if (a) { a.scrollIntoView({ block: 'nearest' }); sq.setAttribute('aria-activedescendant', a.id); } else sq.removeAttribute('aria-activedescendant');
  }
  if (sov) {
    sq.addEventListener('input', draw);
    sov.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.target !== sq) return;
      if (e.key === 'ArrowDown' && flat.length) { e.preventDefault(); act = (act + 1) % flat.length; mark(); }
      else if (e.key === 'ArrowUp' && flat.length) { e.preventDefault(); act = (act - 1 + flat.length) % flat.length; mark(); }
    });
    $('#sov-f').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = sq.value.trim(); if (!q) return;
      if (act >= 0 && flat[act]) pick(flat[act]); else pick({ all: true, q: q });
    });
    sres.addEventListener('click', function (e) {
      var c = e.target.closest('[data-q]'); if (c) { sq.value = c.dataset.q; draw(); sq.focus(); return; }
      var i = e.target.closest('.sov-i'); if (i) pick(flat[+i.dataset.i]);
    });
    sres.addEventListener('mousemove', function (e) { var i = e.target.closest('.sov-i'); if (i && +i.dataset.i !== act) { act = +i.dataset.i; mark(); } });
    $$('[data-sov-close]', sov).forEach(function (b) { b.addEventListener('click', close); });
  }
  window.SOV = { init: function (api) { A = api; }, open: open, close: close, isOpen: isOpen, rank: search, hl: hl, pick: function (it) { if (it.all) A.all(it.q); else if (it.e) A.ext(it.u, it.t); else A.go(it.u); }, all: function (q) { A.all(q); }, kinds: KIND, icons: KIC };
})();
