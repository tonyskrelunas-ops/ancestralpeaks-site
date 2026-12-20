/* THE ROOMS IN AREAS (test, 12/19 night): one template for every room, read from window.AREAS:
   { q, qSel, line, lineSel, hide:[sel], after:sel, play:{title,sub,click,area}, tiles:[{id,name,sub,ct,art,ic,show:[sel],link}] }
   The room's own parts are shown and hidden, never rebuilt: every player, form, lock, member door and checkout stays as it is. */
(function () {
  function run() {
    var C = window.AREAS; if (!C) return;
    if (!document.getElementById('ar-shape')) {   /* 12/19 night: the room keeps its shape on a weak line: no waiting on the bigger files */
      var css = [], parts = function (sel, on) { return String(sel).split(',').map(function (x) { return x.trim() + (on ? ':not(.ar-on)' : ''); }).join(','); };
      (C.hide || []).forEach(function (h) { css.push(parts(h, false) + '{display:none!important}'); });
      (C.tiles || []).forEach(function (t) { (t.show || []).forEach(function (h) { css.push(parts(h, true) + '{display:none!important}'); }); });
      var st = document.createElement('style'); st.id = 'ar-shape'; st.textContent = css.join('\n'); (document.head || document.documentElement).appendChild(st);
    }
    if (C.q && C.qSel) { var h0 = document.querySelector(C.qSel); if (h0 && h0.textContent !== C.q) h0.textContent = C.q; }
    if (C.line && C.lineSel) { var l0 = document.querySelector(C.lineSel); if (l0 && l0.textContent !== C.line) l0.textContent = C.line; }
    if (document.getElementById('ar')) {   /* already built: bring the counts up to date as the room's parts arrive */
      C.tiles.forEach(function (t) { if (typeof t.ct !== 'function') return; var e = document.querySelector('#ar .ar-tile[data-a="' + t.id + '"] .ct'), v = t.ct(); if (e && !/^0\b/.test(v)) { e.textContent = v; e.hidden = false; } });
      return;
    }
    function $(s) { return document.querySelector(s); }
    function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    var SVG = function (d) { return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    /* the hidden parts are folded by the style above */
    var after = $(C.after); if (!after) return;
    var box = document.createElement('section'); box.className = 'ar'; box.id = 'ar'; box.setAttribute('aria-label', 'The room, in parts');
    after.parentNode.insertBefore(box, after.nextSibling);
    var open = null;
    function els(t) { var out = []; (t.show || []).forEach(function (s) { $$(s).forEach(function (e) { out.push(e); }); }); return out; }
    function show() {
      var onEls = []; C.tiles.forEach(function (t) { if (t.id === open) onEls = els(t); }); C.tiles.forEach(function (t) { els(t).forEach(function (e) { var on = onEls.indexOf(e) > -1; e.classList.toggle('ar-on', on); e.classList.remove('ar-hide'); if (on) e.hidden = false; }); });
      $$('.ar-tile').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-a') === open)); });
    }
    var tiles = C.tiles.map(function (t, i) {
      var ct = typeof t.ct === 'function' ? t.ct() : t.ct;
      var webp = /\/media\/art\/.+-720\.jpg$/.test(t.art) ? t.art.replace('-720.jpg', '-560.webp') : '';
      var inner = '<span class="ph">' + (webp ? '<picture><source type="image/webp" srcset="' + esc(webp) + '">' : '') + '<img src="' + esc(t.art) + '" alt="" decoding="async"' + (i > 3 ? ' loading="lazy"' : ' fetchpriority="high"') + '>' + (webp ? '</picture>' : '') + '</span>' + SVG(t.ic || '<circle cx="16" cy="16" r="9"/>') +
        '<b>' + esc(t.name) + '</b><span>' + esc(t.sub || '') + '</span>' + (ct ? '<span class="ct"' + (/^0\b/.test(ct) ? ' hidden' : '') + '>' + esc(ct) + '</span>' : '');
      return t.link ? '<a class="ar-tile" data-a="' + esc(t.id) + '" href="' + esc(t.link) + '">' + inner + '</a>'
                    : '<button type="button" class="ar-tile" data-a="' + esc(t.id) + '" aria-pressed="false">' + inner + '</button>';
    }).join('');
    var big = C.play ? '<button type="button" class="ar-big" id="arNow"><span class="pl"><svg viewBox="0 0 24 24"><path d="M7 4.8v14.4L18.8 12z"/></svg></span><span><span class="k">Just press play</span><b>' +
      esc(C.play.title) + '</b><span class="u">' + esc(C.play.sub || '') + '</span></span></button>' : '';
    box.innerHTML = big + '<div class="ar-tiles">' + tiles + '</div>';
    box.addEventListener('click', function (e) {
      var t = e.target.closest('.ar-tile');
      if (t && !t.getAttribute('href')) { open = t.getAttribute('data-a'); show(); var f = els(C.tiles.filter(function (x) { return x.id === open; })[0])[0]; if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (e.target.closest('#arNow') && C.play) {
        if (C.play.area) { open = C.play.area; show(); }
        var b = C.play.click && $(C.play.click);
        if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { b.click(); }, 600); }
      }
    });
    show();
    var hd = $('[data-ap-nav]');   // the header stays dark over the night tile band
    if (hd) { var f = function () { var r = box.getBoundingClientRect(), y = hd.getBoundingClientRect().bottom || 70; if (r.top <= y && r.bottom >= y) hd.classList.remove('on-light'); }; addEventListener('scroll', function () { requestAnimationFrame(f); }, { passive: true }); setInterval(f, 600); }
  }
  run(); document.addEventListener('DOMContentLoaded', run); addEventListener('load', run);
  setTimeout(run, 1500); setTimeout(run, 6000);
})();
