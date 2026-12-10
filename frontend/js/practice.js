(function () {
  var DATA = window.QUESTIONS;
  var NAMES = { s: 'Situation', t: 'Task', a: 'Action', r: 'Result' };
  var MIN = { s: 12, t: 8, a: 25, r: 10 };   // minimum words per section
  var KEYS = ['s', 't', 'a', 'r'];
  var $ = function (id) { return document.getElementById(id); };
  var role = $('role'), fb = $('fb'), next = $('next'), prev = $('prev');
  var list = [], i = 0;

  // ----- drafts are saved in this browser (localStorage) -----
  function draftKey(n) { return 'interviewx:' + role.value + ':' + n; }
  function readDraft(n) {
    try { return JSON.parse(localStorage.getItem(draftKey(n))) || {}; } catch (e) { return {}; }
  }
  function saveDraft() {
    var d = {};
    KEYS.forEach(function (k) { d[k] = $(k).value; });
    try { localStorage.setItem(draftKey(i), JSON.stringify(d)); } catch (e) {}
  }

  function words(v) { v = v.trim(); return v ? v.split(/\s+/).length : 0; }

  function counts() {
    KEYS.forEach(function (k) {
      var n = words($(k).value);
      $('c' + k).textContent = n + (n === 1 ? ' word' : ' words') + ' (aim for ' + MIN[k] + '+)';
    });
  }

  Object.keys(DATA).forEach(function (name) {
    var o = document.createElement('option');
    o.value = name; o.textContent = name;
    role.appendChild(o);
  });
  var wanted = new URLSearchParams(window.location.search).get('role');
  if (wanted && DATA[wanted]) role.value = wanted;

  function show() {
    $('q').textContent = list[i];
    $('cnt').textContent = 'Question ' + (i + 1) + ' of ' + list.length;
    $('bar').style.width = ((i + 1) / list.length * 100) + '%';
    $('pb').setAttribute('aria-valuenow', i + 1);
    $('pb').setAttribute('aria-valuemax', list.length);
    var d = readDraft(i);
    KEYS.forEach(function (k) { $(k).value = d[k] || ''; });
    counts();
    fb.hidden = true;
    prev.disabled = i === 0;
    next.textContent = i === list.length - 1 ? 'Finish round' : 'Next question';
  }

  function load() { list = DATA[role.value]; i = 0; show(); }

  function render(title, good, fix, note) {
    fb.textContent = '';
    var h = document.createElement('h2'); h.textContent = title; fb.appendChild(h);
    var ul = document.createElement('ul');
    good.forEach(function (t) { var li = document.createElement('li'); li.className = 'ok'; li.textContent = t; ul.appendChild(li); });
    fix.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    if (ul.children.length) fb.appendChild(ul);
    if (note) { var s = document.createElement('small'); s.textContent = note; fb.appendChild(s); }
    fb.hidden = false;
  }

  // Simple offline checks. Used when a section is empty or the AI server is not reachable.
  function quickCheck(note) {
    var good = [], fix = [];
    KEYS.forEach(function (k) {
      var n = words($(k).value);
      if (!n) fix.push('Fill in the ' + NAMES[k] + ' section.');
      else if (n < MIN[k]) fix.push('Add more detail to ' + NAMES[k] + '. You have ' + n + ' words so far.');
      else good.push(NAMES[k] + ' is well covered.');
    });
    var r = $('r').value;
    if (words(r) && !/\d/.test(r)) fix.push('Add a number to your Result, such as time saved or percent improved.');
    render('Quick check', good, fix, note);
  }

  $('get').addEventListener('click', function () {
    var btn = $('get');
    var empty = KEYS.some(function (k) { return !words($(k).value); });
    if (empty) { quickCheck('Fill all four sections to get AI feedback.'); return; }
    if (!window.apiPost) { quickCheck('js/api.js did not load, so these are simple checks. Check the script tags in practice.html.'); return; }
    btn.disabled = true; btn.textContent = 'Checking…';
    window.apiPost('/api/feedback', {
      role: role.value, question: list[i],
      s: $('s').value, t: $('t').value, a: $('a').value, r: $('r').value
    })
      .then(function (d) {
        render(d.score ? 'AI feedback: ' + d.score + ' out of 10' : 'AI feedback',
          d.strengths || [], d.improvements || [],
          d.stronger_result ? 'A stronger result: ' + d.stronger_result : '');
      })
      .catch(function (e) {
        console.error('AI feedback failed:', e);
        quickCheck('AI feedback failed (' + e.message + '). Is the server running? Showing simple checks instead.');
      })
      .then(function () { btn.disabled = false; btn.textContent = 'Get feedback'; });
  });

  function answeredCount() {
    var c = 0;
    list.forEach(function (q, n) {
      var d = readDraft(n);
      if (KEYS.every(function (k) { return words(d[k] || '') > 0; })) c++;
    });
    return c;
  }

  KEYS.forEach(function (k) {
    $(k).addEventListener('input', function () { counts(); saveDraft(); });
  });
  role.addEventListener('change', load);
  prev.addEventListener('click', function () { if (i > 0) { i--; show(); } });
  next.addEventListener('click', function () {
    if (i < list.length - 1) { i++; show(); window.scrollTo(0, 0); }
    else {
      var done = answeredCount();
      render('Round complete',
        ['You fully answered ' + done + ' of ' + list.length + ' questions.'],
        done < list.length ? ['Go back with Previous to finish the rest.'] : [],
        'Your drafts are saved in this browser.');
    }
  });

  load();
})();