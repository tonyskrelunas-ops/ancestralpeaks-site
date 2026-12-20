/* THE WELCOMING TOUCHES (test, 12/19 night; the council's twelfth sitting, Emma's direction): a gold check on what you have finished,
   a one-tap save with a "Saved" line at the top of the room, and a slim "Pick up where you left off" bar above the five tabs.
   Kept on this phone only (localStorage): no account, no cookie sent, no tracking. Members and Tony play in full as before. */
(function () {
  var CARDS = '.wk-card, .mcard, .fcard, .srow, .hh-card, .ms-card, .fr-list li, .ar-row, .sg-card';
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function key(src) { return String(src || '').split('?')[0].split('/').pop(); }
  function titleOf(c) { var h = c && c.querySelector('h3, h4, b, .t b'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function cardOf(el) { return el && el.closest ? el.closest(CARDS) : null; }
  function mediaKey(c) { var m = c.querySelector('audio[src], video[src], audio source[src]'); return m ? key(m.getAttribute('src')) : ''; }
  var css = document.createElement('style');
  css.textContent = '.ap-done-mark{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#D1A63C;color:#14110f;font:800 13px/1 var(--text,Figtree,sans-serif);margin-left:8px;vertical-align:middle}'
    + '.ap-save{appearance:none;border:1px solid rgba(209,166,60,.6);background:transparent;color:#F0D27F;border-radius:999px;min-height:34px;padding:0 12px;font:700 .82rem var(--text,Figtree,sans-serif);cursor:pointer;margin:8px 0 0}'
    + '.ap-save[aria-pressed="true"]{background:#D1A63C;color:#14110f;border-color:#D1A63C}'
    + '.ap-saved{margin:0 0 18px;padding:12px 14px;border-radius:14px;background:#1e1a17;border:1px solid rgba(209,166,60,.35);color:#fff;font:600 .92rem/1.4 var(--text,Figtree,sans-serif)}'
    + '.ap-saved b{color:#F0D27F;margin-right:.4em}.ap-saved a{color:#fff;margin-right:.8em;text-decoration:underline;text-decoration-color:rgba(209,166,60,.6)}'
    + '.ap-resume{position:fixed;left:12px;right:12px;z-index:8900;bottom:96px;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:rgba(20,17,15,.96);border:1px solid rgba(209,166,60,.4);color:#fff;font:600 .9rem/1.3 var(--text,Figtree,sans-serif);text-decoration:none;box-shadow:0 14px 34px -16px rgba(0,0,0,.8)}'
    + '.ap-resume i{font-style:normal;color:#F0D27F}.ap-resume span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ap-resume button{appearance:none;border:0;background:none;color:#fff;font-size:18px;cursor:pointer;padding:0 4px}'
    + '@media (min-width:900px){.ap-resume{left:auto;right:24px;bottom:24px;width:380px}}';
  document.head.appendChild(css);
  var done = ls('ap.done') || [], saved = ls('ap.saved') || [];
  function markDone() {
    [].forEach.call(document.querySelectorAll(CARDS), function (c) {
      var k = mediaKey(c), t = titleOf(c); if (!t) return;
      if ((k && done.indexOf(k) >= 0) || done.indexOf('t:' + t) >= 0) { var h = c.querySelector('h3, h4, b'); if (h && !h.querySelector('.ap-done-mark')) { var s = document.createElement('span'); s.className = 'ap-done-mark'; s.setAttribute('aria-label', 'Finished'); s.textContent = '\u2713'; h.appendChild(s); } }
    });
  }
  function addSaves() {
    [].forEach.call(document.querySelectorAll('.wk-card, .mcard, .fcard, .srow, .hh-card'), function (c) {
      var t = titleOf(c); if (!t || c.querySelector('.ap-save')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ap-save';
      var on = function () { var x = saved.indexOf(t) >= 0; b.setAttribute('aria-pressed', String(x)); b.textContent = x ? '\u2605 Saved' : '\u2606 Save'; };
      on(); b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var i = saved.indexOf(t); if (i >= 0) saved.splice(i, 1); else saved.unshift(t); ls('ap.saved', saved); on(); savedLine(); });
      var place = c.querySelector('.acts, .wk-row, .tx') || c; place.appendChild(b);
    });
    savedLine();
  }
  function savedLine() {
    var box = document.getElementById('ar') || document.getElementById('la') || document.querySelector('.wa'); if (!box) return;
    var here = saved.filter(function (t) { return [].some.call(document.querySelectorAll(CARDS), function (c) { return titleOf(c) === t; }); });
    var el = document.getElementById('apSaved');
    if (!here.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('p'); el.id = 'apSaved'; el.className = 'ap-saved'; box.insertBefore(el, box.firstChild); }
    el.innerHTML = '<b>Saved</b>';
    here.slice(0, 4).forEach(function (t) { var a = document.createElement('a'); a.href = '#'; a.textContent = t; a.addEventListener('click', function (e) { e.preventDefault(); var c = [].filter.call(document.querySelectorAll(CARDS), function (x) { return titleOf(x) === t; })[0]; if (c) { var h = c.closest('.ar-hide'); for (var p = c; p && p !== document.body; p = p.parentElement) { p.classList.remove('ar-hide', 'la-hide', 'wa-hide'); if (p.id) p.classList.add('ar-on', 'la-on'); if (p.classList.contains('wa-area')) p.hidden = false; } c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }); el.appendChild(a); });
  }
  // the events of every player on the page, heard once at the top
  document.addEventListener('ended', function (e) {
    var m = e.target; if (!m || !/AUDIO|VIDEO/.test(m.tagName)) return;
    var c = cardOf(m), k = key(m.currentSrc || m.getAttribute('src')), t = titleOf(c);
    if (k && done.indexOf(k) < 0) done.push(k); if (t && done.indexOf('t:' + t) < 0) done.push('t:' + t);
    ls('ap.done', done.slice(-300)); ls('ap.resume', null); markDone(); bar();
  }, true);
  document.addEventListener('pause', function (e) {
    var m = e.target; if (!m || !/AUDIO|VIDEO/.test(m.tagName) || m.ended || !m.duration || m.currentTime < 20 || m.muted) return;
    var c = cardOf(m), t = titleOf(c) || document.title.split('|')[0].split('\u00b7')[0].trim();
    ls('ap.resume', { page: location.pathname, title: t, at: Math.floor(m.currentTime), dur: Math.floor(m.duration), when: Date.now() });
  }, true);
  function clock(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function bar() {
    var r = ls('ap.resume'), old = document.querySelector('.ap-resume'); if (old) old.remove();
    if (!r || !r.title || Date.now() - r.when > 14 * 864e5) return;
    var a = document.createElement('a'); a.className = 'ap-resume'; a.href = r.page;
    a.innerHTML = '<i>\u25B6</i><span></span><button type="button" aria-label="Close">\u00d7</button>';
    a.querySelector('span').textContent = 'Pick up where you left off: ' + r.title + ' \u00b7 ' + clock(r.at);
    a.querySelector('button').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); ls('ap.resume', null); a.remove(); });
    document.body.appendChild(a);
    var tabs = document.querySelector('.ap-thumb');
    var place = function () { if (innerWidth >= 900) return; var b = 16; if (tabs) { var q = tabs.getBoundingClientRect(); if (q.height && q.top < innerHeight) b = innerHeight - q.top + 10; } a.style.bottom = b + 'px'; };
    place(); addEventListener('scroll', place, { passive: true });
  }
  function run() { markDone(); addSaves(); bar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 1800); setTimeout(run, 5000);
})();
