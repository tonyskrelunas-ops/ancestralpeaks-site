/* Ancestral Peaks: what each place opens in a room (12/21/2026). TEST SITE ONLY until Tony's own word.
   Tony: "1/3 only for my gifts.. 1/4 for signups", "That applies to everything", "Paid is all open", "Every room".
   - a member (paid, his family, the investors' month): everything
   - his gift (plan Third: the three-month and friend links): about a third; a half pass (plan Half, the early ones): a half
   - his kids and those he gifted everything (owner links, Guest): everything
   - a free sign-up, a visitor before the sign-up, or a book's reader (the Immersive Editions are separate): about a quarter
   The open pieces are spread across the room's sections, first pieces first; the rest stay on the page, marked for members.
   Rooms of recordings (.sg-card): load this BEFORE the room's player. A reading room: <main data-split="sections"> (by its h2 parts;
   an h2 with data-open, the how-to and safety, stays open to everyone; a .care line always shows).
   The device's own record decides, as the rest of the site does; it keeps the room calm, it is not a lock against someone determined. */
(function () {
  'use strict';
  var JOIN = '/next/r/join/';   // GO-LIVE: /join/
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function tier() {
    var m = get('ap.member');
    if (m && m.s) {
      if (m.plan === 'Half') return 'half';                            // 12/21 (Tony): those he gifted a half keep a half
      if (m.plan === 'Third') return 'gift';
      // a book's Immersive Edition is bought and gifted on its own (Tony: "completely separate"): in the rooms, a book reader is a sign-up
      if (/edition|reader/i.test(String(m.plan || ''))) return 'free';
      return 'paid';                                                    // members, his family, the investors' month (Guest), his owner links
    }
    var f = get('ap.free'); if (f && f.pass) return 'paid';            // Tony's own pass (a page opened once with ?member)
    return 'free';
  }
  function allowed(n, t) {
    if (t === 'paid') return n;
    var q = Math.max(1, Math.floor(n / 4)), third = Math.min(n, Math.max(q + (n > 1 ? 1 : 0), Math.ceil(n / 3)));
    if (t === 'half') return Math.min(n, Math.max(third + (n > 2 ? 1 : 0), Math.round(n / 2)));
    return t === 'gift' ? third : q;
  }
  // first piece of each section, then the second of each, and so on
  function spread(items, groupOf) {
    var groups = [], seen = [];
    items.forEach(function (el) { var g = groupOf(el), i = seen.indexOf(g); if (i < 0) { seen.push(g); groups.push([el]); } else groups[i].push(el); });
    var out = [], r = 0, more = true;
    while (more) { more = false; groups.forEach(function (g) { if (g[r]) { out.push(g[r]); more = true; } }); r++; }
    return out;
  }
  var css = document.createElement('style');
  css.textContent = '.ap-locked{opacity:.58}.ap-locked .sp{cursor:default}.ap-door{margin:.5rem 0 0;font-size:.9rem;line-height:1.4;color:inherit;opacity:.9}'
    + '.ap-door b{font-weight:700}.ap-door a{margin-left:.4em;color:inherit;text-decoration:underline;text-underline-offset:.2em}'
    + '.ap-hide{display:none!important}.ap-door.part{margin:.6rem 0 1.6rem;padding:.9rem 1rem;border:1px solid currentColor;border-radius:12px;opacity:.85}'
    + '.ap-door.flash{animation:apdoor .9s ease}@keyframes apdoor{0%{opacity:.4}50%{opacity:1}100%{opacity:.9}}';
  document.head.appendChild(css);
  function door(cls) {
    var p = document.createElement('p'); p.className = 'ap-door' + (cls ? ' ' + cls : '');
    p.innerHTML = '<b>For members.</b><a href="' + JOIN + '">Open the whole room</a>'; return p;
  }
  function apply() {
    var t = tier();
    // rooms of recordings
    var cards = [].slice.call(document.querySelectorAll('.sg-card'));
    if (cards.length) {
      var order = spread(cards, function (c) { return c.parentElement; }), n = allowed(cards.length, t);
      order.forEach(function (c, i) {
        var lock = i >= n, d = c.querySelector(':scope > .ap-door');
        c.classList.toggle('ap-locked', lock); c.setAttribute('aria-disabled', lock ? 'true' : 'false');
        if (lock && !d) c.appendChild(door()); else if (!lock && d) d.remove();
        if (!c.__apGuard) { c.__apGuard = 1; c.addEventListener('click', function (e) {
          if (!c.classList.contains('ap-locked') || (e.target.closest && e.target.closest('.ap-door a'))) return;
          e.preventDefault(); e.stopPropagation(); var dd = c.querySelector(':scope > .ap-door'); if (dd) { dd.classList.remove('flash'); void dd.offsetWidth; dd.classList.add('flash'); }
        }, true); }
      });
    }
    // a reading room, by its parts
    var main = document.querySelector('main[data-split="sections"]');
    if (main) {
      // parts marked data-open (the how-to and anything about safety) are open to everyone and not counted
      var hs = [].slice.call(main.querySelectorAll('h2')), counted = hs.filter(function (h) { return !h.hasAttribute('data-open'); }), m = allowed(counted.length, t);
      hs.forEach(function (h) {
        var lock = !h.hasAttribute('data-open') && counted.indexOf(h) >= m, el = h.nextElementSibling, d = h.nextElementSibling && h.nextElementSibling.classList.contains('ap-door') ? h.nextElementSibling : null;
        if (d) el = d.nextElementSibling;
        // the care line (class "care") always shows
        while (el && el.tagName !== 'H2' && !el.querySelector('h2')) { el.classList.toggle('ap-hide', lock && !el.classList.contains('care')); el = el.nextElementSibling; }
        if (lock && !d) h.parentNode.insertBefore(door('part'), h.nextSibling); else if (!lock && d) d.remove();
      });
    }
  }
  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  addEventListener('ap:member', apply);
  addEventListener('storage', function (e) { if (e.key === 'ap.member' || e.key === 'ap.free') apply(); });
  window.APSplit = { tier: tier, allowed: allowed, apply: apply };
})();
