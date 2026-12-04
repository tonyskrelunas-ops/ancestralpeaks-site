/* THE COUNCIL FIRE · THE IMMERSIVE EDITION · the lock and the door (12/3/2026; the same lock as The Far Messengers edition)
   Each buyer's own link: .../open/#CF-XXXX-XXXX-XXXX (also ?k=). The key never leaves this device: from it the page makes
   (PBKDF2, 300,000 rounds) the id of the buyer's small record in lock-v1/keys/, unwraps the edition's secret from it
   (AES-GCM under an HKDF key) and with that secret opens the locked list (lock-v1/book-v1.bin: every sound address)
   and lock-v1/cfNN.bin (each part's words, times and speakers). Made to match tools/build.py in ~/council-fire-edition.
   The device remembers (localStorage 'cf-ed-key'); if it forgets, the door's paste box brings it back.
   CFLock.load()        -> Promise of the whole list, or null (closed); CFLock.text('cf12') -> Promise of that part's words
   CFLock.open(str)     -> Promise of the whole list; rejects with Error('code'|'unknown'|'net'|'old')
   CFLock.door(el, after) draws the door (price, the edition button, "paste your link") inside el. */
(function () {
  'use strict';
  var ROOT = (function () { var s = document.currentScript; return new URL('.', s && s.src ? s.src : location.href).href; })();
  var PRICE = '$39';                       // THE PRICE of the edition: Tony's number (12/3/2026, about 4:32 pm: "39"). The one place it is written for these pages.
  // THE ONE PLACE the door's button gets its address: the sale page at Ancestral Watch. Empty = the door shows no button.
  var SALE = 'https://ancestralwatch.com/edition/the-council-fire/';
  var LOCK = ROOT + 'lock-v1/', ITER = 300000, SKEY = 'cf-ed-key';
  // The locked list to open: the one the page's plain list names (ed-v1.js says book-v1). A later recording gets a new
  // plain list beside this one, and the ONE line in index.html that loads the plain list chooses it, never here.
  function BOOK() { return (window.CF_ED && window.CF_ED.book) || 'book-v1'; }
  var subtle = window.crypto && window.crypto.subtle, te = new TextEncoder(), td = new TextDecoder();
  var RE = /CF[\s\-‐-―]*([A-Z0-9]{4})[\s\-‐-―]*([A-Z0-9]{4})[\s\-‐-―]*([A-Z0-9]{4})/;

  function parse(s) { s = String(s || ''); try { s = decodeURIComponent(s); } catch (e) {} var m = RE.exec(s.toUpperCase()); return m ? 'CF-' + m[1] + '-' + m[2] + '-' + m[3] : ''; }
  function b64d(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function b64e(u) { var s = ''; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
  function cat(a, b) { var u = new Uint8Array(a.length + b.length); u.set(a); u.set(b, a.length); return u; }
  function fail(r) { return function () { throw new Error(r); }; }
  function stored() { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
  function keep(o) { try { localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) {} }

  var mk = null;   // the edition's secret, once opened
  function get(url) { return fetch(url, { cache: 'no-cache', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok) throw new Error(r.status === 404 ? 'unknown' : 'net'); return r; }, fail('net')); }
  function raw(key, name) {
    return get(LOCK + name + '.bin').then(function (r) { return r.arrayBuffer(); }).then(function (b) {
      b = new Uint8Array(b);
      return subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: te.encode(name) }, key, b.slice(12));
    });
  }
  function dec(key, name) { return raw(key, name).then(function (p) { return td.decode(p); }); }
  function withMaster(raw) {
    return subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']).then(function (k) {
      return dec(k, BOOK()).then(function (t) { mk = k; return JSON.parse(t); });
    });
  }
  function derive(key) {
    return subtle.importKey('raw', te.encode(key), 'PBKDF2', false, ['deriveBits']).then(function (pk) {
      return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('cf-edition-1/stretch'), iterations: ITER }, pk, 256);
    }).then(function (s) {
      s = new Uint8Array(s);
      return Promise.all([subtle.digest('SHA-256', cat(te.encode('cf-edition-1/id|'), s)), subtle.importKey('raw', s, 'HKDF', false, ['deriveKey'])]);
    }).then(function (r) {
      var id = hex(r[0]).slice(0, 16);
      return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('cf-edition-1/salt'), info: te.encode('cf-edition-1/wrap') },
        r[1], { name: 'AES-GCM', length: 256 }, false, ['decrypt']).then(function (wk) { return { id: id, wk: wk }; });
    });
  }
  function open(str) {
    var key = parse(str);
    if (!key) return Promise.reject(new Error('code'));
    if (!subtle) return Promise.reject(new Error('old'));
    var d;
    return derive(key).then(function (x) { d = x; return get(LOCK + 'keys/' + d.id.charAt(0) + '.json').then(function (r) { return r.json(); }); })
      .then(function (j) {
        var rec = j && j[d.id]; if (!rec) throw new Error('unknown');
        var b = b64d(rec);
        return subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: te.encode(d.id) }, d.wk, b.slice(12)).then(null, fail('unknown'));
      })
      .then(function (raw) { return withMaster(raw).then(function (book) { keep({ v: 1, k: key, m: b64e(raw) }); return book; }); })
      .catch(function (e) { throw new Error(e && /^(code|unknown|net|old)$/.test(e.message) ? e.message : 'net'); });
  }
  // the device remembers: the secret itself (no waiting), and the key (if the secret ever changes, the key opens the new one)
  function load() {
    if (!subtle) return Promise.resolve(null);
    var s = stored(); if (!s || !s.k) return Promise.resolve(null);
    return (s.m ? withMaster(b64d(s.m)) : Promise.reject(new Error('x'))).catch(function (e) {
      if (e && e.message === 'net') throw e;            // offline: keep what is stored, try again next time
      return open(s.k);
    }).catch(function (e) { if (e && e.message === 'net') { CFLock.offline = true; } return null; });
  }
  function text(name) { return mk ? dec(mk, name) : Promise.reject(new Error('closed')); }

  // ---- the door, in the words of The Far Messengers edition's door with this book's name put in
  var SAY = {
    code: 'That does not look like the link from your receipt. Paste all of it, or write to far-messenger@ancestralpeaks.com.',
    unknown: 'This link does not look complete. Tap the whole link from your receipt again. If it still does not open, write to far-messenger@ancestralpeaks.com and we will help today.',
    net: 'That did not go through. Check the connection and try once more.',
    old: 'This browser cannot open the edition. Open the link in Safari or Chrome.'
  };
  // the door is a dark, firelit card of its own (the page around it is light by day and dark by night)
  var CSS = '.cfd{margin:0;padding:1.15rem 1.2rem 1.3rem;border:1.5px solid #d9ac62;border-radius:22px;background:linear-gradient(rgba(233,176,98,.1),rgba(233,176,98,.04)),#1b130d;color:#f6ead4;font-family:inherit;font-size:16.5px;box-shadow:0 26px 44px -30px rgba(40,18,4,.9)}' +
    '.cfd>b{display:block;color:#fff;font-size:1.3rem;line-height:1.22}.cfd p{margin:.6rem 0 0;line-height:1.5;color:rgba(255,246,230,.88)}.cfd p b{color:#fff}' +
    '.cfd .go{display:inline-block;margin:1rem 0 .2rem;padding:.85rem 1.4rem;min-height:50px;border-radius:999px;background:radial-gradient(circle at 20% 0%,#f2d394 0%,#dcae5f 55%,#bf8a3c 100%);color:#1c1208;font:700 1.05rem/1.3 -apple-system,"Helvetica Neue",Arial,sans-serif;text-decoration:none}' +
    '.cfd form{display:grid;gap:10px;margin-top:.8rem;max-width:30rem}.cfd label{display:grid;gap:6px;font:600 .85rem -apple-system,"Helvetica Neue",Arial,sans-serif;color:rgba(255,246,230,.86)}' +
    '.cfd input{height:52px;width:100%;box-sizing:border-box;border-radius:12px;border:1.5px solid rgba(255,255,255,.3);background:#fff;color:#1b1418;padding:0 14px;font:600 16px -apple-system,"Helvetica Neue",Arial,sans-serif}' +
    '.cfd button{justify-self:start;min-height:48px;padding:.7rem 1.2rem;border-radius:999px;border:1.5px solid #d9ac62;background:transparent;color:#f3d79c;font:700 1rem -apple-system,"Helvetica Neue",Arial,sans-serif;cursor:pointer}' +
    '.cfd .msg{min-height:1.4em;margin:0}.cfd .msg.bad{color:#ffd9a8}.cfd.nudge{animation:cfdN .7s ease}' +
    '@keyframes cfdN{0%,100%{transform:none}35%{transform:scale(1.02)}70%{transform:scale(.995)}}@media (prefers-reduced-motion:reduce){.cfd.nudge{animation:none}}';
  function door(el, after) {
    if (!el) return;
    if (!document.getElementById('cfd-css')) { var st = document.createElement('style'); st.id = 'cfd-css'; st.textContent = CSS; document.head.appendChild(st); }
    el.innerHTML = '<div class="cfd"><b>The whole experience comes with the Immersive Edition.</b>' +
      '<p>The Council Fire, the Immersive Edition, <span data-price></span>: the whole book read by a cast of voices, the read-along with the words lit as they are read, and the e-book.</p>' +
      (SALE ? '<a class="go" href="' + SALE + '">The edition, <span data-price></span></a>' : '') +
      '<p><b>Bought the edition?</b> Tap the link on your receipt, or paste it here.</p>' +
      '<form novalidate><label>Paste the link from your receipt<input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ancestralpeaks.com/council-fire/open/#CF-…"></label>' +
      '<button type="submit">Open my edition</button><p class="msg" aria-live="polite"></p></form></div>';
    el.querySelectorAll('[data-price]').forEach(function (s) { s.textContent = PRICE; });
    var f = el.querySelector('form'), msg = el.querySelector('.msg'), btn = el.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = f.code.value.trim();
      if (!parse(v)) { msg.textContent = SAY.code; msg.className = 'msg bad'; return; }
      btn.disabled = true; msg.textContent = 'Opening…'; msg.className = 'msg';
      open(v).then(function () {
        f.code.value = ''; msg.innerHTML = '<b>You are in.</b> The whole edition is open on this device.';
        (after || function () { location.reload(); })();
      }, function (er) { btn.disabled = false; msg.textContent = SAY[er.message] || SAY.net; msg.className = 'msg bad'; });
    });
  }
  function nudge(el) { var d = el && el.querySelector('.cfd'); if (!d) return; d.classList.remove('nudge'); void d.offsetWidth; d.classList.add('nudge'); }

  // a key that lands on a page other than open/ goes to open/ (and so out of the address bar)
  (function () {
    if (/\/open\/(index\.html)?$/.test(location.pathname)) return;
    var h = location.hash.slice(1), q = ''; try { q = new URLSearchParams(location.search).get('k') || ''; } catch (e) {}
    if (parse(h) || parse(q)) location.replace(ROOT + 'open/#' + parse(h || q));
  })();

  window.CFLock = { open: open, load: load, text: text, parse: parse, door: door, nudge: nudge, SAY: SAY, PRICE: PRICE, SALE: SALE, ROOT: ROOT };
})();
