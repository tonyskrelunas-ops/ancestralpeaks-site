/* THE FAR MESSENGERS · THE IMMERSIVE EDITION · the lock and the door (12/1/2026)
   Each buyer's own link: .../open/#FM-XXXX-XXXX-XXXX (also ?k=). The key never leaves this device: from it the page makes
   (PBKDF2, 300,000 rounds) the id of the buyer's small record in lock-v1/keys/, unwraps the edition's secret from it
   (AES-GCM under an HKDF key) and with that secret opens the locked list (lock-v1/book-r1.bin, the first reading, or book-v2.bin, version 4: every sound address)
   and lock-v1/chNNN.bin (each part's words and times). Made to match tools/build.py in ~/far-messengers-edition.
   The device remembers (localStorage 'fm-ed-key'); if it forgets, the door's paste box brings it back.
   FMLock.load()        -> Promise of the whole list, or null (closed); FMLock.text('ch012') -> Promise of that part's words
   FMLock.open(str)     -> Promise of the whole list; rejects with Error('code'|'unknown'|'net'|'old')
   FMLock.door(el, after) draws the door (price, the edition button, "paste your link") inside el.
   12/1 night (one page): FMLock.bytes(name) -> Promise of the raw bytes of lock-v1/<name>.bin (the edition's PDFs);
   FMLock.text('x-…') opens the rest of the edition (ed-x.js names the files). FAMILY BY FIRST NAME, prepared: when
   build.py finds the private names file it writes lock-v1/names.json and ed-x.js says names:1; only then the door
   shows the first-name box. A name is lower-cased and stretched (PBKDF2, 2,000,000 rounds) and opens the same secret. */
(function () {
  'use strict';
  var ROOT = (function () { var s = document.currentScript; return new URL('.', s && s.src ? s.src : location.href).href; })();
  var PRICE = '$36';                       // Tony's price for the edition (his number, 12/1/2026): the one place it is written for these pages
  // THE ONE PLACE the door's button gets its address. Empty until the edition is on sale (no store product yet): while it is
  // empty the door shows no button. Put the sale page here then, as Stone Breath's door does (its sale page at Ancestral Watch),
  // e.g. 'https://ancestralwatch.com/edition/the-far-messengers/'.
  var SALE = 'https://ancestralwatch.com/edition/the-far-messengers/';
  var LOCK = ROOT + 'lock-v1/', ITER = 300000, NITER = 2000000, SKEY = 'fm-ed-key';
  // The locked list to open: the one the page's plain list names (ed-r1.js says book-r1, the first reading, 12/1 night);
  // a plain list without a name (ed-v2.js, or a page without one) = book-v2 (12/1 evening, version 4). The reading is chosen
  // by the ONE line in index.html that loads the plain list, never here.
  function BOOK() { return (window.FM_ED && window.FM_ED.book) || 'book-v2'; }
  var subtle = window.crypto && window.crypto.subtle, te = new TextEncoder(), td = new TextDecoder();
  var RE = /FM[\s\-‐-―]*([A-Z0-9]{4})[\s\-‐-―]*([A-Z0-9]{4})[\s\-‐-―]*([A-Z0-9]{4})/;

  function parse(s) { s = String(s || ''); try { s = decodeURIComponent(s); } catch (e) {} var m = RE.exec(s.toUpperCase()); return m ? 'FM-' + m[1] + '-' + m[2] + '-' + m[3] : ''; }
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
      return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('fm-edition-1/stretch'), iterations: ITER }, pk, 256);
    }).then(function (s) {
      s = new Uint8Array(s);
      return Promise.all([subtle.digest('SHA-256', cat(te.encode('fm-edition-1/id|'), s)), subtle.importKey('raw', s, 'HKDF', false, ['deriveKey'])]);
    }).then(function (r) {
      var id = hex(r[0]).slice(0, 16);
      return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('fm-edition-1/salt'), info: te.encode('fm-edition-1/wrap') },
        r[1], { name: 'AES-GCM', length: 256 }, false, ['decrypt']).then(function (wk) { return { id: id, wk: wk }; });
    });
  }
  // a first name (family): the same steps under its own salts, stretched much harder (names are short)
  function nameOf(str) { return String(str || '').normalize('NFC').trim().toLowerCase(); }
  function deriveName(n) {
    return subtle.importKey('raw', te.encode(n), 'PBKDF2', false, ['deriveBits']).then(function (pk) {
      return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('fm-edition-1/name-stretch'), iterations: NITER }, pk, 256);
    }).then(function (s) {
      s = new Uint8Array(s);
      return Promise.all([subtle.digest('SHA-256', cat(te.encode('fm-edition-1/name-id|'), s)), subtle.importKey('raw', s, 'HKDF', false, ['deriveKey'])]);
    }).then(function (r) {
      var id = hex(r[0]).slice(0, 16);
      return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('fm-edition-1/name-salt'), info: te.encode('fm-edition-1/name-wrap') },
        r[1], { name: 'AES-GCM', length: 256 }, false, ['decrypt']).then(function (wk) { return { id: id, wk: wk }; });
    });
  }
  function openName(str) {
    var n = nameOf(str);
    if (!n || n.length > 40) return Promise.reject(new Error('name'));
    if (!subtle) return Promise.reject(new Error('old'));
    var d;
    return deriveName(n).then(function (x) { d = x; return get(LOCK + 'names.json').then(function (r) { return r.json(); }); })
      .then(function (j) {
        var rec = j && j[d.id]; if (!rec) throw new Error('name');
        var b = b64d(rec);
        return subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: te.encode(d.id) }, d.wk, b.slice(12)).then(null, fail('name'));
      })
      .then(function (raw) { return withMaster(raw).then(function (book) { keep({ v: 1, n: n, m: b64e(raw) }); return book; }); })
      .catch(function (e) { throw new Error(e && /^(name|old|net)$/.test(e.message) ? e.message : (e && e.message === 'unknown' ? 'name' : 'net')); });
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
    var s = stored(); if (!s || !(s.k || s.n)) return Promise.resolve(null);
    return (s.m ? withMaster(b64d(s.m)) : Promise.reject(new Error('x'))).catch(function (e) {
      if (e && e.message === 'net') throw e;            // offline: keep what is stored, try again next time
      return s.k ? open(s.k) : openName(s.n);
    }).catch(function (e) { if (e && e.message === 'net') { FMLock.offline = true; } return null; });
  }
  function text(ch) { return mk ? dec(mk, ch) : Promise.reject(new Error('closed')); }
  function bytes(name) { return mk ? raw(mk, name) : Promise.reject(new Error('closed')); }

  // ---- the door, in Stone Breath's words (11/27-28) with this book's name and facts put in
  var SAY = {
    code: 'That does not look like the link from your receipt. Paste all of it, or write to far-messenger@ancestralpeaks.com.',
    unknown: 'This link does not look complete. Tap the whole link from your receipt again. If it still does not open, write to far-messenger@ancestralpeaks.com and we will help today.',
    net: 'That did not go through. Check the connection and try once more.',
    old: 'This browser cannot open the edition. Open the link in Safari or Chrome.',
    name: 'That name does not open the edition.'
  };
  var CSS = '.fmd{margin:1rem 0 0;padding:1.1rem 1.2rem 1.25rem;border:1.5px solid #d9b56c;border-radius:16px;background:rgba(217,181,108,.09);color:#f3ede2;font-family:inherit}' +
    '.fmd>b{display:block;color:#fff;font-size:1.25rem;line-height:1.25}.fmd p{margin:.55rem 0 0;line-height:1.5;color:rgba(255,255,255,.86)}' +
    '.fmd .go{display:inline-block;margin:1rem 0 .2rem;padding:.8rem 1.3rem;min-height:48px;border-radius:999px;background:#d9b56c;color:#100e0c;font:700 1rem/1.3 -apple-system,"Helvetica Neue",Arial,sans-serif;text-decoration:none}' +
    '.fmd form{display:grid;gap:10px;margin-top:.8rem;max-width:30rem}.fmd label{display:grid;gap:6px;font:600 .85rem -apple-system,"Helvetica Neue",Arial,sans-serif;color:rgba(255,255,255,.85)}' +
    '.fmd input{height:52px;width:100%;box-sizing:border-box;border-radius:12px;border:1.5px solid rgba(255,255,255,.3);background:#fff;color:#1b1418;padding:0 14px;font:600 16px -apple-system,"Helvetica Neue",Arial,sans-serif}' +
    '.fmd button{justify-self:start;min-height:48px;padding:.7rem 1.2rem;border-radius:999px;border:1.5px solid #d9b56c;background:transparent;color:#d9b56c;font:700 1rem -apple-system,"Helvetica Neue",Arial,sans-serif;cursor:pointer}' +
    '.fmd .msg{min-height:1.4em;margin:0}.fmd .msg.bad{color:#ffd9a8}.fmd.nudge{animation:fmdN .7s ease}' +
    '@keyframes fmdN{0%,100%{transform:none}35%{transform:scale(1.02)}70%{transform:scale(.995)}}@media (prefers-reduced-motion:reduce){.fmd.nudge{animation:none}}';
  function door(el, after) {
    if (!el) return;
    if (!document.getElementById('fmd-css')) { var st = document.createElement('style'); st.id = 'fmd-css'; st.textContent = CSS; document.head.appendChild(st); }
    el.innerHTML = '<div class="fmd"><b>The whole experience comes with the Immersive Edition.</b>' +
      '<p>The Far Messengers, the Immersive Edition, <span data-price></span>: the whole book read by a cast of voices, the read-along with the words lit as they are read, and the e-book.</p>' +
      (SALE ? '<a class="go" href="' + SALE + '">The edition, <span data-price></span></a>' : '') +
      '<p><b>Bought the edition?</b> Tap the link on your receipt, or paste it here.</p>' +
      '<form novalidate><label>Paste the link from your receipt<input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ancestralpeaks.com/far-messengers/open/#FM-…"></label>' +
      '<button type="submit">Open my edition</button><p class="msg" aria-live="polite"></p></form>' +
      (window.FM_X && FM_X.names ? '<form novalidate class="fam"><label>Family? Type your first name<input name="nm" autocomplete="off" autocapitalize="words" spellcheck="false"></label>' +
        '<button type="submit">Open my edition</button><p class="msg" aria-live="polite"></p></form>' : '') + '</div>';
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
    var g = el.querySelector('form.fam'); if (!g) return;
    var gm = g.querySelector('.msg'), gb = g.querySelector('button');
    g.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = g.nm.value; if (!nameOf(v)) return;
      gb.disabled = true; gm.textContent = 'Opening…'; gm.className = 'msg';
      openName(v).then(function () {
        g.nm.value = ''; gm.innerHTML = '<b>You are in.</b> The whole edition is open on this device.';
        (after || function () { location.reload(); })();
      }, function (er) { gb.disabled = false; gm.textContent = SAY[er.message] || SAY.net; gm.className = 'msg bad'; });
    });
  }
  function nudge(el) { var d = el && el.querySelector('.fmd'); if (!d) return; d.classList.remove('nudge'); void d.offsetWidth; d.classList.add('nudge'); }

  // a key that lands on a page other than open/ goes to open/ (and so out of the address bar)
  (function () {
    if (/\/open\/(index\.html)?$/.test(location.pathname)) return;
    var h = location.hash.slice(1), q = ''; try { q = new URLSearchParams(location.search).get('k') || ''; } catch (e) {}
    if (parse(h) || parse(q)) location.replace(ROOT + 'open/#' + parse(h || q));
  })();

  window.FMLock = { open: open, openName: openName, load: load, text: text, bytes: bytes, parse: parse, door: door, nudge: nudge, SAY: SAY, PRICE: PRICE, SALE: SALE, ROOT: ROOT };
})();
