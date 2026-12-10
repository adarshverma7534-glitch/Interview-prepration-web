(function () {
  var DATA = window.QUESTIONS;
  var KEYS = ['s', 't', 'a', 'r'];
  var NAMES = { s: 'Situation', t: 'Task', a: 'Action', r: 'Result' };
  var MIN = { s: 12, t: 8, a: 25, r: 10 };   // keep in sync with js/practice.js
  var $ = function (id) { return document.getElementById(id); };

  function words(v) { v = v.trim(); return v ? v.split(/\s+/).length : 0; }
  function read(role, n) {
    try { return JSON.parse(localStorage.getItem('interviewx:' + role + ':' + n)) || {}; } catch (e) { return {}; }
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function stat(value, label) {
    var d = el('div', 'stat');
    d.appendChild(el('b', '', value));
    d.appendChild(el('span', '', label));
    return d;
  }
  function row(label, href, pct, count) {
    var r = el('div', 'prow');
    var l;
    if (href) { l = el('a', 'lbl', label); l.href = href; } else { l = el('span', 'lbl', label); }
    var bar = el('div', 'pbar'); var fill = el('i'); fill.style.setProperty('--v', pct + '%');
    bar.appendChild(fill);
    r.appendChild(l); r.appendChild(bar); r.appendChild(el('span', 'cnt', count));
    return r;
  }

  function render() {
    var total = 0, answered = 0, wordsTotal = 0, started = 0;
    var good = { s: 0, t: 0, a: 0, r: 0 };
    var roleRows = [];

    Object.keys(DATA).forEach(function (role) {
      var qs = DATA[role], a = 0, any = false;
      qs.forEach(function (q, n) {
        total++;
        var d = read(role, n), w = {};
        KEYS.forEach(function (k) { w[k] = words(d[k] || ''); wordsTotal += w[k]; if (w[k]) any = true; });
        if (KEYS.every(function (k) { return w[k] > 0; })) {
          a++; answered++;
          KEYS.forEach(function (k) { if (w[k] >= MIN[k]) good[k]++; });
        }
      });
      if (any) started++;
      roleRows.push({ role: role, a: a, n: qs.length });
    });

    var roleCount = Object.keys(DATA).length;
    $('lead').textContent = answered
      ? 'Nice work. Keep going to complete every role.'
      : 'No answers yet. Start practicing and your progress will show up here.';

    var stats = $('stats'); stats.textContent = '';
    stats.appendChild(stat(answered + ' of ' + total, 'Questions fully answered'));
    stats.appendChild(stat(String(wordsTotal), 'Words written'));
    stats.appendChild(stat(started + ' of ' + roleCount, 'Roles started'));

    var roles = $('roles'); roles.textContent = '';
    roleRows.forEach(function (r) {
      roles.appendChild(row(r.role, 'practice.html?role=' + encodeURIComponent(r.role),
        Math.round(r.a / r.n * 100), r.a + ' of ' + r.n));
    });

    var star = $('star'); star.textContent = '';
    var weakest = null;
    KEYS.forEach(function (k) {
      var pct = answered ? Math.round(good[k] / answered * 100) : 0;
      star.appendChild(row(NAMES[k], '', pct, answered ? pct + '%' : '–'));
      if (answered && (weakest === null || pct < weakest.pct)) weakest = { k: k, pct: pct };
    });
    $('tip').textContent = weakest
      ? 'Focus next on ' + NAMES[weakest.k] + '. Only ' + weakest.pct + '% of your answers have enough detail there.'
      : 'Answer a few questions to see which STAR section needs work.';
  }

  $('clear').addEventListener('click', function () {
    if (!window.confirm('Delete all saved answers in this browser?')) return;
    try {
      for (var n = localStorage.length - 1; n >= 0; n--) {
        var key = localStorage.key(n);
        if (key && key.indexOf('interviewx:') === 0) localStorage.removeItem(key);
      }
    } catch (e) {}
    render();
  });

  if (!DATA) {
    $('lead').textContent = 'Error: js/questions.js did not load. Check that it is inside the js folder.';
    return;
  }
  try { render(); } catch (e) { $('lead').textContent = 'Error: ' + e.message; }
})();