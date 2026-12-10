// Talks to the InterviewX backend. Change API_BASE when you deploy the server.
 window.API_BASE = 'http://localhost:4000';

window.apiPost = function (path, body) {
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, 30000);
  return fetch(window.API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: ctrl.signal
  })
    .then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) {
        if (!res.ok) throw new Error(d.error || 'Server error');
        return d;
      });
    })
    .then(function (d) { clearTimeout(timer); return d; }, function (e) { clearTimeout(timer); throw e; });
};