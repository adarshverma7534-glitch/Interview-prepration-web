(function () {
  var $ = function (id) { return document.getElementById(id); };
  var form = $('form'), name = $('name'), email = $('email'), pw = $('pw');
  var mode = 'login';

  function setErr(id, input, text) {
    $('e-' + id).textContent = text;
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  }
  function clearErrors() {
    setErr('name', name, ''); setErr('email', email, ''); setErr('pw', pw, '');
  }

  function setMode(m) {
    mode = m;
    var su = m === 'signup';
    $('tabLogin').setAttribute('aria-pressed', String(!su));
    $('tabSignup').setAttribute('aria-pressed', String(su));
    $('nameField').hidden = !su;
    $('hint').hidden = !su;
    $('title').textContent = su ? 'Create your account' : 'Welcome back';
    $('lead').textContent = su ? 'Sign up to save your progress and practice anywhere.' : 'Log in to continue your interview practice.';
    $('submit').textContent = su ? 'Create account' : 'Log in';
    pw.setAttribute('autocomplete', su ? 'new-password' : 'current-password');
    clearErrors();
    form.hidden = false;
    $('done').hidden = true;

    var alt = $('alt');
    alt.textContent = '';
    alt.appendChild(document.createTextNode(su ? 'Already have an account? ' : 'New here? '));
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = su ? 'Log in' : 'Create an account';
    b.addEventListener('click', function () { setMode(su ? 'login' : 'signup'); });
    alt.appendChild(b);
  }

  function validate() {
    var ok = true, first = null;
    clearErrors();
    function bad(input, id, text) { setErr(id, input, text); ok = false; if (!first) first = input; }

    if (mode === 'signup' && !name.value.trim()) bad(name, 'name', 'Enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) bad(email, 'email', 'Enter a valid email, like name@example.com.');
    if (!pw.value) bad(pw, 'pw', 'Enter your password.');
    else if (mode === 'signup' && (pw.value.length < 8 || !/\d/.test(pw.value))) bad(pw, 'pw', 'Use at least 8 characters, including a number.');

    if (first) first.focus();
    return ok;
  }

  function showDone() {
    var d = $('done');
    d.textContent = '';
    var h = document.createElement('h2');
    h.textContent = mode === 'signup' ? 'Account created (demo)' : 'Logged in (demo)';
    d.appendChild(h);
    var p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = 'Nothing was saved. This shows how the page will behave once the backend is connected.';
    d.appendChild(p);
    var row = document.createElement('div');
    row.className = 'btns';
    [['dashboard.html', 'Go to dashboard', 'btn btn-primary'], ['practice.html', 'Start practicing', 'btn']].forEach(function (x) {
      var a = document.createElement('a');
      a.href = x[0]; a.textContent = x[1]; a.className = x[2];
      row.appendChild(a);
    });
    d.appendChild(row);
    form.hidden = true;
    d.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    pw.value = '';               // the password is never stored
    showDone();
  });

  $('toggle').addEventListener('click', function () {
    var show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    this.textContent = show ? 'Hide' : 'Show';
    this.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    this.setAttribute('aria-pressed', String(show));
  });
  $('tabLogin').addEventListener('click', function () { setMode('login'); });
  $('tabSignup').addEventListener('click', function () { setMode('signup'); });

  setMode(new URLSearchParams(window.location.search).get('mode') === 'signup' ? 'signup' : 'login');
})();