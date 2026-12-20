/* TEST COPY of about.js (12/20): reads /next/about-this-test.json and shows "How to use it". Live pages keep about.js.
   "ABOUT THIS" ON EVERY SESSION (test, 12/19 night). Tony: "Always add the science", "the what can this do for you and whre does that
   knowledge come from", "And values too". Reads /next/about-this.json (keys = the session titles as the site shows them) and opens a small
   fold under each session: what it can do for you, where the knowledge comes from, the values it carries, and the science. */
(function () {
  var CARDS = '.wk-card, .mcard, .fcard, .srow, .hh-card, .ms-card, .fr-list li, .jp-card, article, li';
  function norm(t) { return String(t || '').toLowerCase().replace(/[\u2018\u2019\u201c\u201d"'.,:;!?\u00b7()\-\u2013\u2014]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var css = document.createElement('style');
  css.textContent = '.ap-about{margin:10px 0 4px;border-top:1px solid rgba(209,166,60,.3);padding-top:8px;font:400 .95rem/1.5 var(--text,Figtree,sans-serif)}'
    + '.ap-about summary{cursor:pointer;color:#D1A63C;font-weight:700;list-style:none;min-height:36px;display:flex;align-items:center;gap:.4em}'
    + '.ap-about summary::-webkit-details-marker{display:none}.ap-about summary::before{content:"+";font-weight:800}.ap-about[open] summary::before{content:"\\2212"}'
    + '.ap-about p{margin:.4rem 0}.ap-about b{display:block;font-size:.78rem;letter-spacing:.02em;color:#C9A75A;margin-top:.5rem}';
  document.head.appendChild(css);
  var DATA = null;
  function apply() {
    if (!DATA) return;
    var keys = {}; Object.keys(DATA).forEach(function (k) { keys[norm(k)] = DATA[k]; });
    [].forEach.call(document.querySelectorAll('h3, h4, .t b, b'), function (h) {
      var a = keys[norm(h.textContent.replace(/\u2713/g, ''))]; if (!a) return;
      var c = h.closest(CARDS) || h.parentNode; if (!c || c.querySelector('.ap-about')) return;
      var d = document.createElement('details'); d.className = 'ap-about';
      d.innerHTML = '<summary>About this</summary>'
        + (a.does ? '<b>What it can do for you</b><p>' + esc(a.does) + '</p>' : '')
        + (a.use ? '<b>How to use it</b><p>' + esc(a.use) + '</p>' : '')
        + (a.from ? '<b>Where this knowledge comes from</b><p>' + esc(a.from) + '</p>' : '')
        + (a.values ? '<b>The values it carries</b><p>' + esc(a.values) + '</p>' : '')
        + (a.opens ? '<p>' + esc(a.opens) + '</p>' : '')
        + (a.science ? '<b>The science</b><p>' + esc(a.science) + '</p>' : '');
      d.addEventListener('click', function (e) { e.stopPropagation(); });
      c.appendChild(d);
    });
  }
  fetch('/next/about-this-test.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { DATA = j; apply(); var n = 0, iv = setInterval(function () { apply(); if (++n > 14) clearInterval(iv); }, 2000); addEventListener('load', apply); }).catch(function () {});
})();
