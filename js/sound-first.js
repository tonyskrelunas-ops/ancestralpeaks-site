/* SOUND IN THE FIRST NINETY SECONDS (12/25/2026). The home's first screen: one tap plays this morning's First Light, before any
   form. On a day with no First Light (a weekend) it plays the ninety-second settling exercise. When it ends, one question:
   "Shall we send tomorrow's?" with a first name and an email. The sign-up is the same free sign-up as the begin page
   (the same key on the phone, the same list, the same welcome), tagged peaks-home-sound-first so it can be counted.
   Sound rule: nothing starts under something that is already playing. A tap here first stops the page's sound layer, any
   session and any film with sound; and if another sound is started while this one plays, this one steps back.
   The sign-up box of the site never opens over it: the site already waits while any sound with a voice is playing.
   Test only: ?sfday=YYYY-MM-DD shows a chosen day. */
(function () {
  'use strict';
  var btn = document.getElementById('sf1Play'); if (!btn) return;
  var lab = btn.querySelector('.sf1-l'), note = document.getElementById('sf1Note'), bar = document.getElementById('sf1Bar'),
      ask = document.getElementById('sf1Ask'), done = document.getElementById('sf1Done'), acts = btn.parentNode;
  var css = document.createElement('style');
  css.textContent = '.sf1-play{display:inline-flex;align-items:center;gap:.6em;border:0;cursor:pointer;font-family:inherit;white-space:nowrap}'
    + '.sf1-play svg{width:1em;height:1em;fill:currentColor;flex:none}.sf1-play .pa{display:none}.sf1-play.on .pl{display:none}.sf1-play.on .pa{display:block}'
    + '.sf1-bar{position:relative;height:4px;border-radius:2px;background:rgba(255,255,255,.22);margin:.7rem 0 0;max-width:22rem;overflow:hidden}.sf1-bar[hidden]{display:none}'
    + '.sf1-bar i{display:block;height:100%;width:0;background:#F6DC97;border-radius:2px}'
    + '.sf1-start{color:#F6DC97;font-weight:700;text-decoration:none;white-space:nowrap}.sf1-start:hover{text-decoration:underline}'
    + '.sf1-ask,.sf1-done{position:relative;margin:1rem 0 0;max-width:26rem;padding:18px 18px 16px;border-radius:16px;background:rgba(12,10,9,.9);border:1px solid rgba(246,220,151,.5);color:#fff;box-shadow:0 22px 50px -24px rgba(0,0,0,.9);text-align:left}'
    + '.sf1-ask[hidden],.sf1-done[hidden]{display:none}'
    + '.sf1-ask .was{margin:0 0 .35rem;font-size:.95rem;color:#F6DC97;font-weight:600}'
    + '.sf1-ask h2{margin:0 0 .3rem;font-family:var(--display);font-weight:800;font-size:clamp(1.5rem,1.2rem + 1.4vw,2rem);line-height:1.08;color:#fff}'
    + '.sf1-ask .sub{margin:0 0 .8rem;font-size:1rem;line-height:1.45;color:rgba(255,255,255,.88)}'
    + '.sf1-ask label{display:block;margin:0 0 .6rem}.sf1-ask label span{display:block;font-size:.85rem;font-weight:600;margin:0 0 .25rem;color:rgba(255,255,255,.85)}'
    + '.sf1-ask input[name=name],.sf1-ask input[name=email]{width:100%;box-sizing:border-box;min-height:48px;padding:.6em .8em;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:#fff;color:#14110f;font:inherit;font-size:16px}'
    + '.sf1-ask .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
    + '.sf1-ask .row{display:flex;align-items:center;gap:1rem;margin-top:.3rem}.sf1-ask .btn{border:0;cursor:pointer;font-family:inherit;padding:.85em 1.5em;font-size:1.02rem}'
    + '.sf1-ask .no{background:none;border:0;color:rgba(255,255,255,.8);font:inherit;font-size:.95rem;cursor:pointer;text-decoration:underline;padding:.6em .2em}'
    + '.sf1-ask .err{margin:.5rem 0 0;color:#FFB4A0;font-size:.92rem;min-height:1em}.sf1-ask .fine{margin:.3rem 0 0;font-size:.8rem;line-height:1.4;color:rgba(255,255,255,.66)}'
    + '.sf1-done b{display:block;font-family:var(--display);font-weight:800;font-size:1.4rem;line-height:1.1;margin:0 0 .4rem}.sf1-done p{margin:0 0 .8rem;line-height:1.5;color:rgba(255,255,255,.9)}'
    + '.sf1-done a{color:#F6DC97;font-weight:700;margin-right:1.1rem;white-space:nowrap}'
    + '.sf1-float{position:fixed;z-index:8990;left:12px;right:12px;bottom:96px;margin:0;max-width:none;max-height:calc(100svh - 190px);overflow:auto}'
    + '@media (min-width:900px){.sf1-float{left:auto;right:24px;bottom:24px;width:400px}}'
    + 'html.sf1-asking .ap-feat{display:none}html.gated .sf1-float{display:none}';
  document.head.appendChild(css);

  var q = (location.search.match(/[?&]sfday=(\d{4}-\d\d-\d\d)/) || [])[1];
  var az = q || new Date(Date.now() - 7 * 36e5).toISOString().slice(0, 10);          // the Arizona day (UTC-7 all year)
  var dow = new Date(az + 'T12:00:00Z').getUTCDay();                                  // 0 Sunday ... 6 Saturday
  var next = (dow >= 1 && dow <= 4) ? 'tomorrow' : 'Monday';                          // First Light comes on weekdays
  var FL = { mode: 'fl', label: 'Hear this morning\u2019s First Light', note: 'About ninety seconds. One tap. Nothing asked.', was: 'That was this morning\u2019s First Light.' };
  var SETTLE = { mode: 'settle', src: '/media/next/breath-settle.m4a', label: 'Breathe with us, ninety seconds', note: 'A small settling exercise, the far messenger way. One tap. Nothing asked.', was: 'That was the Stone Breath, from the book Stone Breath.' };
  var cur = null, a = null, watch = 0;
  function set(c) { cur = c; lab.textContent = c.label; setNote(c.note); btn.setAttribute('aria-label', c.label); }
  function setNote(t) { var s = note.querySelector('.sf1-t'); if (s) s.textContent = t; }
  function fmt(t) { t = Math.max(0, Math.ceil(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function isIn() { return !!(get('ap.free') || get('ap.member')); }

  if (dow === 0 || dow === 6) set(SETTLE);
  else {
    set(FL);
    fetch('/first-light/days.json?v=' + az).then(function (r) { return r.json(); }).then(function (days) {
      var d = (days || []).filter(function (x) { return x.date === az; })[0];
      if (d) { FL.src = '/media/first-light/' + d.date + '.m4a' + (d.v ? '?v=' + d.v : ''); FL.title = d.title; if (a && cur === FL && !a.src) a.src = FL.src; }
      else if (!a || a.paused) set(SETTLE);
    }).catch(function () { if (!a || a.paused) set(SETTLE); });
  }

  /* nothing starts under something that is already playing */
  function quiet() {
    try { if (window.AP) { if (AP.current && AP.current.pause) AP.current.pause(); if (AP.sound && AP.sound.on) AP.sound.stop(); } } catch (e) {}
    try { [].forEach.call(document.querySelectorAll('audio,video'), function (m) { if (m !== a && !m.paused && !m.muted) m.pause(); }); } catch (e) {}
  }
  document.addEventListener('play', function (e) { if (a && e.target !== a && !e.target.muted && !a.paused) a.pause(); }, true);

  function make() {
    a = document.createElement('audio'); a.preload = 'auto'; a.setAttribute('playsinline', ''); a.style.display = 'none';
    document.body.appendChild(a);   // in the page, so the site's sign-up box sees it playing and waits
    a.addEventListener('play', function () { btn.classList.add('on'); bar.hidden = false; clearInterval(watch);
      watch = setInterval(function () { try { if (window.AP && AP.sound && AP.sound.on && !a.paused) a.pause(); } catch (e) {} }, 500); });
    a.addEventListener('pause', function () { btn.classList.remove('on'); clearInterval(watch); if (!a.ended) lab.textContent = 'Go on listening'; });
    a.addEventListener('timeupdate', function () { if (!a.duration) return; bar.firstChild.style.width = (a.currentTime / a.duration * 100) + '%'; if (!a.paused) lab.textContent = 'Pause \u00b7 ' + fmt(a.duration - a.currentTime) + ' left'; });
    a.addEventListener('ended', function () { btn.classList.remove('on'); clearInterval(watch); lab.textContent = 'Hear it once more'; bar.firstChild.style.width = '100%'; ended(); });
    a.addEventListener('error', function () { lab.textContent = cur.label; setNote('The sound did not open. Tap once more, or begin below.'); });
    try { if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: cur === FL ? (FL.title || 'First Light') : 'A small settling exercise', artist: 'Ancestral Peaks', album: cur === FL ? 'First Light' : 'The far messenger way' }); } catch (e) {}
  }
  btn.addEventListener('click', function () {
    if (!a) { if (cur === FL && !FL.src) FL.src = '/media/first-light/' + az + '.m4a'; make(); a.src = cur.src; }
    if (!a.paused) { a.pause(); return; }
    quiet(); hideAsk();
    if (a.ended) a.currentTime = 0;
    var p = a.play(); if (p && p.catch) p.catch(function () {});
  });

  /* when it ends: one question */
  function inView(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }   // the button is on the screen
  function hideAsk() { ask.hidden = true; done.hidden = true; ask.classList.remove('sf1-float'); done.classList.remove('sf1-float'); document.documentElement.classList.remove('sf1-asking'); }
  function show(el) {
    el.hidden = false;
    if (inView(acts)) { setTimeout(function () { try { var r = el.getBoundingClientRect(), room = innerHeight - 110;   /* bring the whole question above the menu bar */
        if (r.bottom > room) { var y = Math.min(r.bottom - room, r.top - 84); if (window.AP && AP.lenis && AP.lenis.scrollTo) AP.lenis.scrollTo(scrollY + y); else scrollBy({ top: y, behavior: 'smooth' }); } } catch (e) {} }, 60); }
    else { el.classList.add('sf1-float'); document.documentElement.classList.add('sf1-asking'); }
  }
  function ended() {
    if (isIn()) {   // someone already on the list or a member: no form, only the way in
      done.innerHTML = '<b>' + esc(cur.was) + '</b><p>' + (cur === FL ? 'The next one comes to your inbox, ' + next + ' morning at 5:30.' : 'First Light comes to your inbox each weekday morning at 5:30.') + '</p><a href="#doors">Now, go in \u2192</a>';
      show(done); return;
    }
    ask.querySelector('.was').textContent = cur.was;
    ask.querySelector('h2').textContent = 'Shall we send ' + next + '\u2019s' + (cur === SETTLE ? ' First Light?' : '?');
    show(ask);
  }
  function capture() { return new Promise(function (res) { if (window.PeaksCapture) return res(window.PeaksCapture);
    var sc = document.createElement('script'); sc.src = '/js/peaks-capture.js?v=1125c'; sc.onload = function () { res(window.PeaksCapture || null); }; sc.onerror = function () { res(null); }; document.head.appendChild(sc); }); }
  ask.querySelector('.no').addEventListener('click', hideAsk);
  ask.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = ask.name.value.trim(), email = ask.email.value.trim(), err = ask.querySelector('.err');
    if (!name) { err.textContent = 'Your first name, please.'; ask.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'That email does not look complete.'; ask.email.focus(); return; }
    var b = ask.querySelector('button[type=submit]'); b.disabled = true; err.textContent = '';
    var first = name.split(' ')[0].slice(0, 40), floating = ask.classList.contains('sf1-float');
    try { localStorage.setItem('ap.free', JSON.stringify({ name: first, at: Date.now() })); } catch (e2) {}
    capture().then(function (C) {
      if (C && !ask.botcheck.checked) return C.send({ name: name, email: email, source: 'peaks-home-sound-first' + (cur === SETTLE ? '-settle' : ''), subject: 'Ancestral Peaks \u2014 a new sign-up (sound first, the home)' });
    }).catch(function () {}).then(function () {
      ask.hidden = true; ask.classList.remove('sf1-float');
      done.innerHTML = '<b>It is on its way, ' + esc(first) + '.</b><p>A welcome letter comes first. First Light comes the next weekday morning at 5:30. You do not have to wait for it: Morning Water is open now.</p><a href="/listen/#free">Listen to Morning Water</a><a href="#doors">Now, go in \u2192</a>';
      done.hidden = false; if (floating) done.classList.add('sf1-float');
      try { window.dispatchEvent(new CustomEvent('ap:signed-up', { detail: { source: 'peaks-home-sound-first' } })); } catch (e3) {}
    });
  });
  /* if the site's own sign-up box was answered meanwhile, this question steps away */
  setInterval(function () { if (!ask.hidden && isIn() && !ask.querySelector('button[type=submit]').disabled) hideAsk(); }, 2000);
})();
