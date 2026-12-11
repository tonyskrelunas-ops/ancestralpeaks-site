/* Ancestral Peaks on the phone: register the app, offer "Add to Home Screen" once, quietly. */
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  if (get('peaks-app-hint') === 'done') return;
  var visits = (Number(get('peaks-visits')) || 0) + 1; set('peaks-visits', String(visits));
  /* 12/10/2026 (Tony's yes to the rooms review): on a phone this card sat on the two-row floating menu and, with it, covered nearly a third
     of the screen on every page, and it showed on laptops too. Now: phones only, a slim line just above the menu, at most once in three
     days and three times in all, and it steps away by itself after twelve seconds. */
  var phone = false; try { phone = window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) {}
  if (!phone) return;
  var shown = Number(get('peaks-app-hint-n')) || 0, last = Number(get('peaks-app-hint-at')) || 0;
  if (shown >= 3) { set('peaks-app-hint', 'done'); return; }
  if (Date.now() - last < 3 * 864e5) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && /safari/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  var deferred = null;
  function banner(html, onAdd) {
    if (document.querySelector('[data-peaks-app-hint]')) return;
    set('peaks-app-hint-at', String(Date.now())); set('peaks-app-hint-n', String(shown + 1));
    var b = document.createElement('div');
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Add Ancestral Peaks to your phone'); b.setAttribute('data-peaks-app-hint', '');
    var t = document.querySelector('.ap-thumb'), lift = 12;
    if (t) { var r = t.getBoundingClientRect(); if (r.height) lift = Math.max(12, Math.round(window.innerHeight - r.top + 8)); }
    b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);width:min(560px,calc(100vw - 20px));box-sizing:border-box;bottom:' + lift + 'px;z-index:9999;display:flex;align-items:center;gap:10px;padding:7px 8px 7px 8px;border-radius:14px;border:1px solid rgba(209,166,60,.35);background:rgba(16,11,13,.96);color:#F3EFE5;font:500 13.5px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.4);transition:opacity .4s ease';
    b.innerHTML = '<img src="/app/icon-192.png" alt="" width="30" height="30" style="border-radius:8px;flex:none">' +
      '<div style="flex:1;min-width:0">' + html + '</div>' +
      (onAdd ? '<button type="button" data-add style="flex:none;border:0;border-radius:999px;padding:7px 13px;background:#D1A63C;color:#100B0D;font:700 13px system-ui">Add</button>' : '') +
      '<button type="button" data-x aria-label="Not now" style="flex:none;border:0;background:none;color:#F3EFE5;font-size:20px;line-height:1;padding:4px 6px">×</button>';
    document.body.appendChild(b);
    var gone = function () { b.style.opacity = '0'; setTimeout(function () { b.remove(); }, 450); };
    var timer = setTimeout(gone, 12000);
    b.querySelector('[data-x]').onclick = function () { clearTimeout(timer); set('peaks-app-hint', 'done'); b.remove(); };
    if (onAdd) b.querySelector('[data-add]').onclick = function () { clearTimeout(timer); onAdd(); set('peaks-app-hint', 'done'); b.remove(); };
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (visits >= 2) banner('<b>Keep Peaks on your phone.</b> The sessions, one tap away.', function () { deferred.prompt(); });
  });
  if (ios && visits >= 2) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        banner('<b>Keep Peaks on your phone:</b> tap <span aria-label="Share">Share</span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:inline;vertical-align:-2px"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg>, then <b>Add to Home Screen</b>.', null);
      }, 4000);
    });
  }
})();
