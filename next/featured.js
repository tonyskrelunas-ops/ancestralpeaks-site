/* THE FEATURED ROOM (test, 12/19/2026). Tony: "a featured room every two days"; "It would be just a little like a little photograph of a
   room with a feature... it's almost like a little something that's kind of appears on the... website after... 40 seconds 50 seconds".
   Reads /next/featured.json and, for the room open today (Arizona day): a small card that slides up at about 45 seconds on any page
   (a little photograph, one line, one gold "Go in", an x; once closed it stays closed until the next room opens; never while the
   sign-up box is up), the top spot on Tools ([data-featured-slot]), and a gold ribbon with the join line inside the room itself.
   Test only: ?fdate=YYYY-MM-DD shows a chosen day. Nothing here touches a form, a checkout link, a member door or the sign-up rule. */
(function () {
  var SRC = '/next/featured.json', DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var q = (location.search.match(/[?&]fdate=(\d{4}-\d\d-\d\d)/) || [])[1];
  var today = q || new Date(Date.now() - 7 * 36e5).toISOString().slice(0, 10);   // Arizona keeps UTC-7 all year
  var keep = q ? '?fdate=' + q : '';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(d) { return DAYS[new Date(d + 'T12:00:00Z').getUTCDay()]; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var css = document.createElement('style');
  css.textContent = '.ap-feat{position:fixed;z-index:9000;left:12px;right:12px;bottom:96px;display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 12px 10px 10px;border-radius:18px;background:rgba(20,17,15,.96);color:#fff;border:1px solid rgba(209,166,60,.35);box-shadow:0 22px 50px -18px rgba(0,0,0,.75);font-family:var(--text,Figtree,Arial,sans-serif);transform:translateY(24px);opacity:0;transition:transform .6s cubic-bezier(.2,.7,.2,1),opacity .6s,bottom .3s}'
    + '.ap-feat.on{transform:none;opacity:1}.ap-feat img{width:64px;height:64px;border-radius:12px;object-fit:cover;display:block}'
    + '.ap-feat .k{margin:0;font-size:.74rem;font-weight:700;color:#F0D27F}.ap-feat b{display:block;font-family:var(--display,"Bricolage Grotesque",sans-serif);font-weight:800;font-size:1.08rem;line-height:1.1;margin-top:2px}'
    + '.ap-feat .u{display:block;font-size:.82rem;color:rgba(255,255,255,.72);margin-top:2px}'
    + '.ap-feat .go{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;background:#D1A63C;color:#14110f;font-weight:700;text-decoration:none;font-size:.95rem;white-space:nowrap}'
    + '.ap-feat .x{position:absolute;top:-10px;right:-6px;width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:#14110f;color:#fff;font-size:18px;line-height:1;cursor:pointer;display:grid;place-items:center}'
    + '@media (min-width:900px){.ap-feat{left:auto;right:24px;bottom:24px;width:380px}}'
    + '@media (prefers-reduced-motion:reduce){.ap-feat{transition:none}}'
    + '.ap-ribbon{background:#D1A63C;color:#14110f;text-align:center;font:700 .9rem/1.3 var(--text,Figtree,Arial,sans-serif);padding:8px 16px;position:fixed;left:0;right:0;top:0;z-index:40;box-shadow:0 8px 20px -12px rgba(0,0,0,.6)}'
    + '.ap-joinline{background:#14110f;color:#fff;text-align:center;padding:28px 16px;font:500 1.05rem/1.4 var(--text,Figtree,Arial,sans-serif);border-top:1px solid rgba(209,166,60,.3)}.ap-joinline a{color:#F0D27F;font-weight:700;margin-left:.4em}'
    + '.ap-fslot{display:grid;grid-template-columns:minmax(0,1fr);gap:0;border-radius:18px;overflow:hidden;background:#1e1a17;border:1px solid rgba(209,166,60,.35);margin:0 0 22px;color:#fff;text-decoration:none}'
    + '.ap-fslot img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.ap-fslot .t{padding:16px 18px 18px}.ap-fslot .k{color:#F0D27F;font-weight:700;font-size:.85rem}'
    + '.ap-fslot b{display:block;font-family:var(--display,"Bricolage Grotesque",sans-serif);font-weight:800;font-size:1.7rem;line-height:1.05;margin-top:4px}.ap-fslot p{margin:.5rem 0 .9rem;color:rgba(255,255,255,.8)}'
    + '.ap-fslot .go{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;background:#D1A63C;color:#14110f;font-weight:700}';
  document.head.appendChild(css);
  fetch(SRC, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    var f = (j.rooms || []).filter(function (r) { return r.start <= today && today <= r.end; })[0]; if (!f) return;
    var go = (q && f.test ? f.test : f.href) + (f.href.indexOf('#') < 0 ? keep : ''), until = 'Two minutes to look around before you join';   // 12/20 Tony: "only the featured room for 2 mins.. not free for a day unless they sign up but just that room"
    var here = location.pathname.replace(/\/+$/, '/') === (q && f.test ? f.test : f.href.split('#')[0]);
    var slot = document.querySelector('[data-featured-slot]');
    if (slot) slot.innerHTML = '<a class="ap-fslot" href="' + esc(go) + '"><img src="' + esc(f.img) + '" alt=""><span class="t"><span class="k">Today\'s featured room</span><b>' + esc(f.head || f.room) + '</b><p>' + esc(f.line) + ' ' + esc(until) + '.</p><span class="go">Go in</span></span></a>';
    if (here) {
      var rb = document.createElement('div'); rb.className = 'ap-ribbon'; rb.textContent = 'Today\'s featured room: two minutes to look around before you join';
      document.body.appendChild(rb);   // held just under the header, wherever the header sits
      var pin = function () { var h = document.querySelector('header[data-ap-nav]') || document.querySelector('header'), b = 0; if (h) { var r = h.getBoundingClientRect(); b = Math.max(0, Math.round(r.bottom)); } rb.style.top = b + 'px'; };
      pin(); addEventListener('scroll', function () { requestAnimationFrame(pin); }, { passive: true }); addEventListener('resize', pin); setTimeout(pin, 800);
      var jl = document.createElement('p'); jl.className = 'ap-joinline'; jl.innerHTML = 'Every room, every day: $24 a month.<a href="/join/">Join &rarr;</a>';
      var ft = document.querySelector('footer'); ft ? ft.parentNode.insertBefore(jl, ft) : document.body.appendChild(jl);
      return;   // inside the room, no card
    }
    if (slot || ls('ap.feat.closed') === f.id) return;   // Tools already shows it at the top
    var t0 = 0; try { t0 = +sessionStorage.getItem('ap.feat.t0'); if (!t0) { t0 = Date.now(); sessionStorage.setItem('ap.feat.t0', String(t0)); } } catch (e) { t0 = Date.now(); }
    var at = q ? 4000 : Math.max(0, 45000 - (Date.now() - t0));   // the test link shows it after 4 s
    function blocked() { return document.querySelector('.ap-gate') || document.documentElement.classList.contains('gated'); }
    // 12/21 Tony, "a little squashed on peaks macbook": on a laptop the card sat on the floating bar; it now rises above the bar whenever the bar is up and they would touch
    function place(c) { var bar = document.querySelector('.ap-thumb'), wide = innerWidth >= 900, b = wide ? 24 : 16, st = bar && getComputedStyle(bar);   // the bar's resting place, so a bar still sliding in counts
      if (st && st.display !== 'none' && bar.style.opacity !== '0' && bar.offsetHeight && (!wide || bar.getBoundingClientRect().right > innerWidth - 24 - c.offsetWidth - 12)) b = parseFloat(st.bottom) + bar.offsetHeight + 12;
      c.style.bottom = b + 'px'; }
    function show() {
      if (blocked()) { setTimeout(show, 2000); return; }   // never at the same time as the sign-up box
      var c = document.createElement('aside'); c.className = 'ap-feat'; c.setAttribute('aria-label', "Today's featured room");
      c.innerHTML = '<img src="' + esc(f.img) + '" alt=""><div><p class="k">Today\'s featured room</p><b>' + esc(f.head || f.room) + '</b><span class="u">' + esc(f.line + ' ' + until + '.') + '</span></div><a class="go" href="' + esc(go) + '">Go in</a><button class="x" type="button" aria-label="Close">&times;</button>';
      document.body.appendChild(c); place(c); addEventListener('scroll', function () { place(c); }, { passive: true }); addEventListener('resize', function () { place(c); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('on'); }); });
      function done() { ls('ap.feat.closed', f.id); c.classList.remove('on'); setTimeout(function () { c.remove(); }, 600); }
      c.querySelector('.x').addEventListener('click', done); c.querySelector('.go').addEventListener('click', function () { ls('ap.feat.closed', f.id); });
      setInterval(function () { if (blocked() && c.isConnected) { c.classList.remove('on'); } else if (c.isConnected) c.classList.add('on'); }, 1500);
    }
    setTimeout(show, at);
  }).catch(function () {});
})();
