/* Contact us: progressive enquiry form */
(function () {
  'use strict';
  var PUBS = window.CONTACT_PUBS || [];
  var TEAM = { sdg: 'SDG Monitoring', sws: 'Social and Welfare Statistics', env: 'EnviStats India', brics: 'BRICS Statistics' };
  var CATN = { pub: 'Publication or table', data: 'Data request', web: 'Dashboards or the website', media: 'Media and press', events: 'Events and partnerships', other: 'Something else' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var NOTLISTED = '__other';

  // set by "Ask about this publication" links before navigation
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cpub]');
    if (a) window.__cpub = a.getAttribute('data-cpub');
  }, true);

  window.initContact = function (root) {
    var form = root && root.querySelector('#cf');
    if (!form || form._init) return;
    form._init = true;
    var $ = function (s) { return root.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var pub = $('#cf-pub'), ch = $('#cf-ch'), tb = $('#cf-tb'), free = $('.cf-free'), path = $('#cf-path');
    var msg = $('#cf-msg'), count = $('#cf-count'), summary = $('#cf-summary');
    var revealed = false;

    function cat() { var r = $('input[name="cf-cat"]:checked'); return r ? r.value : ''; }
    function setCat(v, focusNext) {
      $$('.cf-more').forEach(function (b) { b.hidden = b.dataset.cat !== v; });
      $$('.cf-tile').forEach(function (t) { t.classList.toggle('on', t.querySelector('input').value === v); });
      $$('.cf-later').forEach(function (s) { s.hidden = false; });
      if (!revealed) { revealed = true; $$('.cf-later').forEach(function (s) { s.classList.add('cf-in'); }); }
      clearErr('cf-cat');
      if (focusNext) { var s2 = $('.cf-s2'); setTimeout(function () { s2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
    }
    $$('input[name="cf-cat"]').forEach(function (r) { r.addEventListener('change', function () { setCat(r.value, true); }); });

    // publication > chapter > table
    function opt(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; return o; }
    function fill(selEl, items, first) {
      selEl.innerHTML = ''; selEl.appendChild(opt('', first));
      items.forEach(function (x) { selEl.appendChild(opt(x[0], x[1])); });
    }
    function curPub() { return PUBS.filter(function (p) { return p.id === pub.value; })[0]; }
    function onPub() {
      var p = curPub();
      clearErr('cf-pub');
      if (!p) { fill(ch, [], 'Choose a publication first'); ch.disabled = true; fill(tb, [], 'Choose a chapter first'); tb.disabled = true; free.hidden = true; drawPath(); return; }
      if (!p.c.length) {
        ch.disabled = true; tb.disabled = true; fill(ch, [], 'Not listed for this publication'); fill(tb, [], 'Not listed for this publication');
        ch.closest('.cf-row2').hidden = true; free.hidden = false;
      } else {
        ch.closest('.cf-row2').hidden = false; free.hidden = true;
        fill(ch, p.c.map(function (c, i) { return [String(i), c.n]; }).concat([[NOTLISTED, 'Not listed or not sure']]), 'Choose a chapter');
        ch.disabled = false; fill(tb, [], 'Choose a chapter first'); tb.disabled = true;
      }
      drawPath();
    }
    function onCh() {
      var p = curPub();
      if (ch.value === NOTLISTED) { free.hidden = false; tb.disabled = true; fill(tb, [], 'Use the fields below'); drawPath(); return; }
      free.hidden = true;
      var c = p && p.c[+ch.value];
      if (!c || ch.value === '') { fill(tb, [], 'Choose a chapter first'); tb.disabled = true; drawPath(); return; }
      fill(tb, c.t.map(function (t, i) { return [String(i), (t[0] ? t[0] + '  ' : '') + t[1]]; }).concat([[NOTLISTED, 'Not listed or not sure']]), 'Choose a table (' + c.t.length + ')');
      tb.disabled = false; drawPath();
    }
    function sel() {
      var p = curPub(), out = { pub: p ? p.n : '', d: p ? p.d : '' };
      if (p && ch.value !== '' && ch.value !== NOTLISTED && p.c[+ch.value]) {
        var c = p.c[+ch.value]; out.ch = c.n;
        if (tb.value !== '' && tb.value !== NOTLISTED && c.t[+tb.value]) { var t = c.t[+tb.value]; out.tb = (t[0] ? t[0] + ' ' : '') + t[1]; }
      }
      if (!free.hidden) { var a = $('#cf-ch-t').value.trim(), b = $('#cf-tb-t').value.trim(); if (a) out.ch = a; if (b) out.tb = b; }
      var pg = $('#cf-pg').value.trim(); if (pg) out.pg = pg;
      return out;
    }
    function drawPath() {
      var s = sel();
      if (!s.pub) { path.hidden = true; return; }
      var bits = [s.pub, s.ch, s.tb].filter(Boolean);
      path.innerHTML = '<span>Your question is about</span> ' + bits.map(function (b, i) { return '<b>' + esc(b) + '</b>'; }).join('<i aria-hidden="true">›</i>');
      path.hidden = false;
    }
    pub.addEventListener('change', onPub);
    ch.addEventListener('change', onCh);
    tb.addEventListener('change', drawPath);
    ['#cf-ch-t', '#cf-tb-t', '#cf-pg'].forEach(function (s) { $(s).addEventListener('input', drawPath); });

    // message counter, file name
    msg.addEventListener('input', function () { count.textContent = msg.value.length + ' / 2000'; if (msg.value.trim().length >= 20) clearErr('cf-msg'); });
    var file = $('#cf-file');
    file.addEventListener('change', function () {
      var f = file.files && file.files[0], fn = $('#cf-fn');
      if (!f) { fn.textContent = 'PDF, image or spreadsheet, up to 5 MB'; return; }
      fn.textContent = f.size > 5 * 1024 * 1024 ? f.name + ' is larger than 5 MB. Please choose a smaller file.' : f.name;
      file.closest('.cf-file').classList.toggle('bad', f.size > 5 * 1024 * 1024);
    });

    // validation
    function setErr(id, text) {
      var e = $('#' + id + '-err'); if (e) { e.textContent = text; e.style.display = 'block'; }
      var f = root.querySelector('[data-for="' + id + '"]'); if (f) f.classList.add('invalid');
      var el = $('#' + id); if (el) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id + '-err'); }
      if (id === 'cf-cat') $('#cf-cat').classList.add('invalid');
    }
    function clearErr(id) {
      var e = $('#' + id + '-err'); if (e) { e.textContent = ''; e.style.display = ''; }
      var f = root.querySelector('[data-for="' + id + '"]'); if (f) f.classList.remove('invalid');
      var el = $('#' + id); if (el) el.removeAttribute('aria-invalid');
      if (id === 'cf-cat') $('#cf-cat').classList.remove('invalid');
    }
    ['cf-name', 'cf-email', 'cf-outlet'].forEach(function (id) { $('#' + id).addEventListener('input', function () { clearErr(id); }); });
    function validate() {
      var errs = [], c = cat();
      ['cf-cat', 'cf-pub', 'cf-outlet', 'cf-msg', 'cf-name', 'cf-email'].forEach(clearErr);
      if (!c) errs.push(['cf-cat', 'Choose what your enquiry is about']);
      if (c === 'pub' && !pub.value) errs.push(['cf-pub', 'Choose the publication your question is about']);
      if (c === 'media' && !$('#cf-outlet').value.trim()) errs.push(['cf-outlet', 'Enter your media organisation']);
      if (c && msg.value.trim().length < 20) errs.push(['cf-msg', msg.value.trim() ? 'Your message is too short. Add a little more detail.' : 'Write your message']);
      if (c && !$('#cf-name').value.trim()) errs.push(['cf-name', 'Enter your full name']);
      var em = $('#cf-email').value.trim();
      if (c && !em) errs.push(['cf-email', 'Enter your email address']);
      else if (c && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) errs.push(['cf-email', 'Enter an email address in the correct format, like name@example.com']);
      errs.forEach(function (x) { setErr(x[0], x[1]); });
      if (errs.length) {
        summary.querySelector('ul').innerHTML = errs.map(function (x) { return '<li><a href="#contact" data-goto="' + x[0] + '">' + esc(x[1]) + '</a></li>'; }).join('');
        summary.hidden = false; summary.focus(); summary.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else summary.hidden = true;
      return !errs.length;
    }
    summary.addEventListener('click', function (e) {
      var a = e.target.closest('[data-goto]'); if (!a) return;
      e.preventDefault(); e.stopPropagation();
      var id = a.dataset.goto, el = id === 'cf-cat' ? $('input[name="cf-cat"]') : $('#' + id);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { el.focus(); }, 250); }
    }, true);

    function addDays(n) { var d = new Date(), k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return d; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var c = cat(), rows = [['Enquiry', CATN[c]]], team = 'Social Statistics Division';
      if (c === 'pub') { var s = sel(); team = TEAM[s.d] || team; rows.push(['Publication', s.pub]); if (s.ch) rows.push(['Chapter', s.ch]); if (s.tb) rows.push(['Table', s.tb]); if (s.pg) rows.push(['Page', s.pg]); }
      var dv = { data: '#cf-ddiv', events: '#cf-ediv', other: '#cf-odiv' }[c]; if (dv && $(dv).value) team = TEAM[$(dv).value];
      if (c === 'media') { rows.push(['Organisation', $('#cf-outlet').value.trim()]); team = 'Media and publicity cell, with the Social Statistics Division'; }
      var m = msg.value.trim(); rows.push(['Message', m.length > 160 ? m.slice(0, 157) + '…' : m]);
      var ref = 'SSD-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
      $('#cf-ref').textContent = ref;
      $('#cf-by').textContent = addDays(5).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      $('#cf-done-to').innerHTML = 'It has gone to the <b>' + esc(team) + '</b> team. A copy has been sent to ' + esc($('#cf-email').value.trim()) + '.';
      $('#cf-recap').innerHTML = '<dl>' + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
      form.hidden = true; var done = $('#cf-done'); done.hidden = false;
      window.scrollTo({ top: Math.max(0, done.getBoundingClientRect().top + window.pageYOffset - 110), behavior: 'smooth' });
      done.focus({ preventScroll: true });
    });
    $('#cf-again').addEventListener('click', function () {
      form.reset(); $$('.cf-tile').forEach(function (t) { t.classList.remove('on'); });
      $$('.cf-later').forEach(function (s) { s.hidden = true; }); revealed = false; onPub(); count.textContent = '0 / 2000';
      $('#cf-done').hidden = true; form.hidden = false; summary.hidden = true;
      window.scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + window.pageYOffset - 110), behavior: 'smooth' });
    });

    // arriving from a publication page
    if (window.__cpub) {
      var id = window.__cpub; window.__cpub = null;
      var r = $('input[name="cf-cat"][value="pub"]'); r.checked = true; setCat('pub', false);
      pub.value = id; onPub();
      setTimeout(function () { var s2 = $('.cf-s2'); s2.scrollIntoView({ behavior: 'smooth', block: 'start' }); (ch.disabled ? $('#cf-ch-t') : ch).focus({ preventScroll: true }); }, 350);
    }
  };
})();
