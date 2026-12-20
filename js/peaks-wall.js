/* THE SIGN-UP WALL, on its own (12/9/2026, Tony: "we cant have people just roam my site", "at the very least they need to sign up..
   maybe its 30 secs and they sign up"). For the pages that do not load shared/site.js: the games, the welcome film page, the Push page.
   It keeps the same rules and the same words as the wall in shared/site.js (AP.gate), and the same keys, so a visitor is asked once:
   30 seconds after they first arrive on the site (counted across pages), never over a film or a session that is playing,
   never for someone who has signed up (ap.free) or signed in (ap.member). Joining goes through js/peaks-capture.js like every sign-up.
   Everything is inside one function, with its own styles, so it cannot disturb the page it sits on. */
(function () {
  'use strict';
  var WAIT = 30000, d = document, ls = null;
  try { ls = window.localStorage; ls.getItem('ap.first'); } catch (e) { ls = null; }
  function get(k) { try { return JSON.parse(ls.getItem(k) || 'null'); } catch (e) { return null; } }
  if (!ls || window.AP_NO_GATE || /partners/.test(location.hostname) || location.protocol === 'file:') return;
  if (/[?&]member\b/.test(location.search)) { try { ls.setItem('ap.free', JSON.stringify({ name: 'Member', at: Date.now(), pass: true })); } catch (e) {} return; }
  if (get('ap.free') || get('ap.member') || get('ap.free.ended')) return;
  var first = Date.now(); try { var f = +ls.getItem('ap.first'); if (f) first = f; else ls.setItem('ap.first', String(first)); } catch (e) {}
  function busy() { try { return Array.prototype.some.call(d.querySelectorAll('video,audio'), function (m) { return !m.paused && !m.ended && !m.muted; }); } catch (e) { return false; } }
  // 12/20, Tony: "we let them linger a bit longer in the featured room": in that day's featured room the sign-up waits two minutes
  var here = Date.now(), feat = false;
  try { var q = (location.search.match(/[?&]fdate=(\d{4}-\d\d-\d\d)/) || [])[1], day = q || new Date(Date.now() - 7 * 36e5).toISOString().slice(0, 10);
    fetch('/next/featured.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { var f = (j.rooms || []).filter(function (r) { return r.start <= day && day <= r.end; })[0]; if (!f) return;
      var p = location.pathname.replace(/\/+$/, '/'); if (p === f.href.split('#')[0] || (f.test && p === f.test)) feat = true; }).catch(function () {}); } catch (e) {}
  function due() { if (get('ap.free') || get('ap.member')) return; if (feat && Date.now() - here < 120000) { setTimeout(due, 120000 - (Date.now() - here)); return; } if (busy()) { setTimeout(due, 3000); return; } show(); }
  setTimeout(due, Math.max(0, WAIT - (Date.now() - first)));
  function capture() { return new Promise(function (res) { if (window.PeaksCapture) return res(window.PeaksCapture);
    var sc = d.createElement('script'); sc.src = '/js/peaks-capture.js?v=1125c'; sc.onload = function () { res(window.PeaksCapture || null); }; sc.onerror = function () { res(null); }; d.head.appendChild(sc); }); }
  function show() {
    if (d.querySelector('.pw-gate') || d.querySelector('.ap-gate')) return;
    var st = d.createElement('style');
    st.textContent = '.pw-gate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px 16px;background:rgba(12,8,10,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:auto;font-family:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;color:#fff;text-align:left}'
      + '.pw-card{width:min(440px,100%);box-sizing:border-box;background:#1C1517;border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:26px 22px 22px;display:grid;gap:12px}'
      + '.pw-card .mk{font-weight:800;font-size:1.05rem;letter-spacing:-.01em;color:#D1A63C}'
      + '.pw-card h2{margin:0;font-size:1.9rem;line-height:1.02;letter-spacing:-.02em;color:#fff;font-weight:800}'
      + '.pw-card p{margin:0;font-size:1rem;line-height:1.5;color:rgba(255,255,255,.82)}'
      + '.pw-card .say{font-weight:600;color:#F3D488}.pw-card .say span{display:block;margin-top:.15rem;font-weight:500;font-size:.82rem;color:rgba(255,255,255,.6)}'
      + '.pw-card label{display:grid;gap:5px;font-size:.84rem;font-weight:600;color:rgba(255,255,255,.8)}'
      + '.pw-card input[type=text],.pw-card input[type=email]{box-sizing:border-box;width:100%;font:inherit;font-size:1.05rem;padding:.8em .9em;border-radius:12px;border:1px solid rgba(255,255,255,.28);background:#120d0f;color:#fff}'
      + '.pw-card input:focus{outline:2px solid #D1A63C;outline-offset:1px}'
      + '.pw-card .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
      + '.pw-card button{font:inherit;font-weight:700;font-size:1.08rem;padding:1em 1.4em;border:0;border-radius:999px;background:#D1A63C;color:#100B0D;cursor:pointer}'
      + '.pw-card button[disabled]{opacity:.6}'
      + '.pw-card .err{min-height:1.2em;font-size:.9rem;color:#F0A28E}'
      + '.pw-card .fine{font-size:.85rem;color:rgba(255,255,255,.6)}.pw-card .fine a{color:#fff}'
      + 'html.pw-gated,html.pw-gated body{overflow:hidden!important}';
    d.head.appendChild(st);
    var g = d.createElement('div'); g.className = 'pw-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'pwGateH');
    g.innerHTML = '<form class="pw-card" novalidate>'
      + '<div class="mk">Ancestral Peaks</div>'
      + '<h2 id="pwGateH">Come in free for three months.</h2>'
      + '<p class="say">“Sit. Eat first. Then we’ll talk.” <span>Ona, in Stone Breath</span></p>'
      + '<p>Your first name and email open about a quarter of every room for three months, and First Light each weekday morning.</p>'
      + '<label><span>First name</span><input type="text" name="name" autocomplete="given-name" required></label>'
      + '<label><span>Email</span><input type="email" name="email" inputmode="email" autocomplete="email" required></label>'
      + '<input class="hp" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<button type="submit">Join free →</button>'
      + '<p class="err" aria-live="polite"></p>'
      + '<p class="fine">Members: <a href="/member/">sign in here</a>. Nothing to pay here.</p>'
      + '</form>';
    d.body.appendChild(g); d.documentElement.classList.add('pw-gated');
    try { Array.prototype.forEach.call(d.querySelectorAll('audio,video'), function (m) { if (!m.muted) m.pause(); }); } catch (e) {}
    var form = g.querySelector('form'), err = g.querySelector('.err');
    setTimeout(function () { try { form.elements.name.focus({ preventScroll: true }); } catch (e) {} }, 60);
    /* keys pressed in the wall stay in the wall, so a game underneath does not take them */
    ['keydown', 'keyup', 'keypress'].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim(), email = form.elements.email.value.trim();
      if (!name) { err.textContent = 'Your first name, please.'; form.elements.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'That email does not look complete.'; form.elements.email.focus(); return; }
      var btn = form.querySelector('button'); btn.disabled = true; err.textContent = '';
      try { ls.setItem('ap.free', JSON.stringify({ name: name.split(' ')[0].slice(0, 40), at: Date.now() })); } catch (e2) {}
      var done = function () { g.remove(); d.documentElement.classList.remove('pw-gated'); };
      capture().then(function (C) {
        if (C && !form.elements.botcheck.checked) return C.send({ name: name, email: email, source: 'peaks-signup-wall' + location.pathname.replace(/\/$/, '').replace(/\//g, '-'), subject: 'Ancestral Peaks — a new sign-up' });
      }).then(done, done);
    });
  }
})();
