(function () {
  var DATA = window.QUESTIONS;
  var TOTAL = 4;                       // questions per interview
  var $ = function (id) { return document.getElementById(id); };
  var role = $('role'), log = $('log'), msg = $('msg'), form = $('form'), send = $('send');
  var questions = [], answers = [], qi = 0, stage = 'idle', isBusy = false;

  if (!DATA) { $('setup').textContent = 'Error: js/questions.js did not load.'; return; }

  Object.keys(DATA).forEach(function (name) {
    var o = document.createElement('option');
    o.value = name; o.textContent = name;
    role.appendChild(o);
  });
  var wanted = new URLSearchParams(window.location.search).get('role');
  if (wanted && DATA[wanted]) role.value = wanted;

  function words(v) { v = v.trim(); return v ? v.split(/\s+/).length : 0; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function setBusy(b) { isBusy = b; msg.disabled = b; send.disabled = b; }

  function bubble(who, text) {
    var p = document.createElement('p');
    p.className = 'bubble ' + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  // The interviewer "types" for a moment, then shows the message.
  // Pass an existing "typing" bubble to reuse it (no extra delay).
  function say(text, done, existing) {
    var b = existing || bubble('ai', '…');
    b.classList.add('typing');
    setTimeout(function () {
      b.textContent = text;
      b.classList.remove('typing');
      log.scrollTop = log.scrollHeight;
      if (done) done();
    }, existing ? 0 : 600);
  }

  function ready() { setBusy(false); msg.focus(); }

  function start() {
    questions = shuffle(DATA[role.value]).slice(0, TOTAL);
    answers = []; qi = 0; stage = 'idle';
    log.textContent = ''; msg.value = '';
    $('summary').hidden = true; form.hidden = false;
    $('setup').hidden = true; $('session').hidden = false;
    $('who').textContent = 'Interview: ' + role.value;
    $('prog').textContent = '';
    setBusy(true);
    say('Hi, I’m your interviewer today. Let’s begin.', ask);
  }

  function ask() {
    stage = 'question';
    $('prog').textContent = 'Question ' + (qi + 1) + ' of ' + questions.length;
    say(questions[qi], ready);
  }

  function next(reaction) {
    qi++;
    if (qi < questions.length) say((reaction || 'Thanks, that is clear.') + ' Next question.', ask);
    else finish();
  }

  // Backup rules, used when the AI server is not reachable.
  function scripted(v) {
    var follow = null;
    if (words(v) < 25) follow = 'Can you add more detail about what you personally did?';
    else if (!/\d/.test(v)) follow = 'What was the measurable result? A number helps.';
    if (follow) { stage = 'followup'; say(follow, ready); return; }
    next();
  }

  function handle(v) {
    var cur = answers[qi] || (answers[qi] = { text: '' });
    cur.text += (cur.text ? ' ' : '') + v;
    if (stage !== 'question') { next(); return; }          // answer to a follow-up: move on
    if (!window.apiPost) { scripted(v); return; }

    var wait = bubble('ai', '…');
    wait.classList.add('typing');
    window.apiPost('/api/followup', { role: role.value, question: questions[qi], answer: v, followUpsAsked: 0 })
      .then(function (d) {
        if (d.follow_up) {
          stage = 'followup';
          say((d.reaction ? d.reaction + ' ' : '') + d.follow_up, ready, wait);
        } else {
          wait.remove();
          next(d.reaction);
        }
      })
      .catch(function (e) { console.error('Follow-up failed:', e); wait.remove(); scripted(v); });
  }

  function finish() {
    stage = 'done';
    say('That was the last question. Thank you for your time.', function () {
      var n = answers.length, totalWords = 0, withNumber = 0;
      answers.forEach(function (a) {
        totalWords += words(a.text);
        if (/\d/.test(a.text)) withNumber++;
      });
      var avg = n ? Math.round(totalWords / n) : 0;
      var s = $('summary');
      s.textContent = '';
      var h = document.createElement('h2'); h.textContent = 'Interview complete'; s.appendChild(h);
      var ul = document.createElement('ul');
      function li(t, cls) { var e = document.createElement('li'); if (cls) e.className = cls; e.textContent = t; ul.appendChild(e); }
      li('You answered ' + n + ' questions.');
      li('Average answer length: ' + avg + ' words.', avg >= 40 ? 'ok' : '');
      li('Answers with a number: ' + withNumber + ' of ' + n + '.', withNumber === n ? 'ok' : '');
      if (avg < 40) li('Aim for longer answers, around 40 words or more.');
      if (withNumber < n) li('Add a number to your results, such as time saved or percent improved.');
      s.appendChild(ul);
      var note = document.createElement('small');
      note.textContent = 'Follow-up questions come from the AI server when it is running. If it is not reachable, simple rules are used instead.';
      s.appendChild(note);
      var again = document.createElement('button');
      again.type = 'button'; again.className = 'btn btn-primary'; again.textContent = 'Start again';
      again.style.marginTop = '16px';
      again.addEventListener('click', function () { $('session').hidden = true; $('setup').hidden = false; });
      s.appendChild(again);
      form.hidden = true;
      s.hidden = false;
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = msg.value.trim();
    if (!v || isBusy) return;
    bubble('me', v);
    msg.value = '';
    setBusy(true);
    handle(v);
  });
  msg.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send.click(); }
  });
  $('start').addEventListener('click', start);
})();