/* Contact us: one short form */
(function () {
  'use strict';
  var PUBS = window.CONTACT_PUBS || [];
  var TEAM = { sdg: 'SDG Monitoring', sws: 'Social and Welfare Statistics', env: 'EnviStats India', brics: 'BRICS Statistics' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  // "Have a question about this publication?" links preselect the publication
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cpub]');
    if (a) window.__cpub = a.getAttribute('data-cpub');
  }, true);

  window.initContact = function (root) {
    var form = root && root.querySelector('#cf');
    if (!form || form._init) return;
    form._init = true;
    var $ = function (s) { return root.querySelector(s); };
    var pubBox = $('#cu-pub'), pub = $('#cf-pub'), tb = $('#cf-tb'), msg = $('#cf-msg');
    var tbField = root.querySelector('[data-for="cf-tb"]');

    function topic() { var r = form.querySelector('input[name="cu-topic"]:checked'); return r ? r.value : 'other'; }
    function onTopic() { pubBox.hidden = topic() !== 'pub'; }
    Array.prototype.forEach.call(form.querySelectorAll('input[name="cu-topic"]'), function (r) { r.addEventListener('change', onTopic); });

    function curPub() { return PUBS.filter(function (p) { return p.id === pub.value; })[0]; }
    function onPub() {
      clearErr('cf-pub');
      var p = curPub();
      tb.innerHTML = '';
      if (!p || !p.c.length) { tbField.hidden = !!p; tb.disabled = true; tb.innerHTML = '<option value="">Choose a publication first</option>'; return; }
      tbField.hidden = false; tb.disabled = false;
      var h = '<option value="">Not about a specific table</option>';
      p.c.forEach(function (c) {
        h += '<optgroup label="' + esc(c.n) + '">' + c.t.map(function (t) { return '<option>' + esc((t[0] ? t[0] + '  ' : '') + t[1]) + '</option>'; }).join('') + '</optgroup>';
      });
      tb.innerHTML = h;
    }
    pub.addEventListener('change', onPub);

    function setErr(id, text) {
      var e = $('#' + id + '-err'); e.textContent = text; e.style.display = 'block';
      root.querySelector('[data-for="' + id + '"]').classList.add('invalid');
      var el = $('#' + id); el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id + '-err');
    }
    function clearErr(id) {
      var e = $('#' + id + '-err'); if (!e) return; e.textContent = ''; e.style.display = '';
      root.querySelector('[data-for="' + id + '"]').classList.remove('invalid');
      $('#' + id).removeAttribute('aria-invalid');
    }
    ['cf-msg', 'cf-name', 'cf-email'].forEach(function (id) { $('#' + id).addEventListener('input', function () { clearErr(id); }); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = [];
      ['cf-pub', 'cf-msg', 'cf-name', 'cf-email'].forEach(clearErr);
      if (topic() === 'pub' && !pub.value) errs.push(['cf-pub', 'Choose a publication']);
      if (msg.value.trim().length < 10) errs.push(['cf-msg', 'Write your question']);
      if (!$('#cf-name').value.trim()) errs.push(['cf-name', 'Enter your name']);
      var em = $('#cf-email').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) errs.push(['cf-email', em ? 'Enter a valid email, like name@example.com' : 'Enter your email']);
      errs.forEach(function (x) { setErr(x[0], x[1]); });
      if (errs.length) { $('#' + errs[0][0]).focus(); return; }
      var p = topic() === 'pub' ? curPub() : null;
      var team = p ? TEAM[p.d] + ' team' : { web: 'website team', media: 'media cell', other: 'Social Statistics Division' }[topic()] || 'Social Statistics Division';
      $('#cf-ref').textContent = 'SSD-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
      $('#cf-done-to').innerHTML = 'It has gone to the <b>' + esc(team) + '</b>. We will reply to ' + esc(em) + ' within five working days.';
      form.hidden = true; var done = $('#cf-done'); done.hidden = false;
      window.scrollTo({ top: Math.max(0, done.getBoundingClientRect().top + window.pageYOffset - 120), behavior: 'smooth' });
      done.focus({ preventScroll: true });
    });
    $('#cf-again').addEventListener('click', function () {
      form.reset(); onTopic(); onPub(); $('#cf-done').hidden = true; form.hidden = false; msg.focus();
    });

    onTopic(); onPub();
    if (window.__cpub) {
      var id = window.__cpub; window.__cpub = null;
      form.querySelector('input[name="cu-topic"][value="pub"]').checked = true; onTopic();
      pub.value = id; onPub();
      setTimeout(function () { (tb.disabled || tbField.hidden ? msg : tb).focus(); }, 300);
    }
  };
})();
