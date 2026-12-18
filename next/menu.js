/* THE MENU, IN ONE PLACE (12/17/2026). DeepSeek's menu, chosen by Tony through Austėja:
     phone bar:   Begin · Tools · Change · Story · Join · More   (DeepSeek's final, STUDY 10)   (hidden on the opening film; it rises after the first scroll)
     laptop bar:  the mark (Home) · Story · Change · Begin · Tools · Membership · More, and "First Light" on the right (12/18; it leads to the same free start, /begin/)
   It keeps the site's own menu machinery in /shared/site.js unchanged: the visitor and member welcome, "What do you need today?",
   every room, and the foot. The four doors are added to it as the first group.
   Load it right after /shared/site.js. TO GO LIVE: change the addresses in DOORS below (see "GO LIVE — the exact steps" in Dropbox). */
(function(){
  if (!window.AP) return;
  var DOORS = window.AP_DOORS = {
    home:     '/next/',          // live: '/'
    story:    '/next/story/',    // live: '/story/'
    change:   '/next/you/',      // live: '/change/'
    practice: '/next/begin/',    // live: '/path/'
    tools:    '/next/now/',      // live: '/now/'
    join:     '/join/',
    start:    '/begin/'          // "Start free": First Light, the free start
  };

  AP.BEGIN = DOORS.start;

  // the menu: the four doors first, then every room as the site already lists them; only the doors and Membership sit on the laptop bar
  var doors = [
    { href: DOORS.story,    label: 'The vitality of a Far Messenger', short: 'Story',    group: 'The four doors', bar: true, ic: 'journey',  desc: 'Who they were, what they carried, how they lived' },
    { href: DOORS.change,   label: 'How it can transform your life',  short: 'Change',   group: 'The four doors', bar: true, ic: 'mountain', desc: 'For the hard day, for leaving home, for your work' },
    { href: DOORS.practice, label: 'Purpose and resilience',          short: 'Begin', group: 'The four doors', bar: true, ic: 'practice', desc: 'Begin free with First Light, then go deeper' },
    { href: DOORS.tools,    label: 'Tools for the moment',            short: 'Tools',    group: 'The four doors', bar: true, ic: 'listen',   desc: 'Sound, meditation, recovery and workouts, right now' }
  ];
  var rooms = (AP.pages || []).filter(function(p){ return !doors.some(function(d){ return d.href === p.href; }); }).map(function(p){
    var q = {}; for (var k in p) q[k] = p[k];
    q.bar = p.href === DOORS.join ? 'new' : false;          // Membership stays on the bar until someone is a member
    if (p.href === DOORS.join) q.short = 'Membership';
    return q;
  });
  AP.pages = doors.concat(rooms);

  // the laptop bar: "Start free" on the right, More in place of Menu, and the mark leads home
  var nav = AP.nav;
  AP.nav = function(host, opts){
    var h = nav.call(AP, host, opts);
    if (!h) return h;
    var mark = h.querySelector('.ap-mark'); if (mark) mark.href = AP.href(DOORS.home);
    var btn = h.querySelector('.acts .btn'); if (btn) { btn.href = AP.href(DOORS.start); btn.innerHTML = 'First Light <span class="arrow">&rarr;</span>'; btn.classList.add('ap-start'); }
    var more = h.querySelector('.ap-burger b'); if (more) more.textContent = 'More';
    return h;
  };

  // on a page that opens with a film, the opening holds one button: the bar's "Start free" waits for the first scroll (the bar turns solid)
  if (document.querySelector('[data-bar-wait]') || document.readyState === 'loading') {
    var st = document.createElement('style');
    st.textContent = '.bar-wait .ap-bar:not(.solid) .ap-start{visibility:hidden}.nx .ap-bar .acts{margin-top:0;flex-wrap:nowrap}';
    document.head.appendChild(st);
    document.addEventListener('DOMContentLoaded', function(){ if (document.querySelector('[data-bar-wait]')) document.documentElement.classList.add('bar-wait'); });
  }

  // the phone bar: Begin · Tools · Change · Story · Join (gold; a member's place holds their Stone Breath edition) · More
  AP.thumb = function(){
    if (document.querySelector('.ap-thumb') || !document.querySelector('[data-ap-nav]')) return;
    var active = document.querySelector('[data-ap-nav]').dataset.active || '', I = AP.icons || {};
    var member = AP.who && AP.who().kind === 'member';
    var items = [[DOORS.practice, 'Begin', I.practice], [DOORS.tools, 'Tools', I.listen], [DOORS.change, 'Change', I.mountain], [DOORS.story, 'Story', I.journey],
                 member ? ['/stone-breath/', 'Edition', I.edition] : [DOORS.join, 'Join', I.key, 'join']];
    var bar = document.createElement('nav'); bar.className = 'ap-thumb ap-doors-bar'; bar.setAttribute('aria-label', 'The four doors');
    bar.innerHTML = items.map(function(x){ return '<a href="' + AP.href(x[0]) + '"' + (x[0] === active ? ' aria-current="page"' : '') + (x[3] ? ' class="' + x[3] + '"' : '') + '>' + (x[2] || '') + '<span>' + x[1] + '</span></a>'; }).join('')
      + '<button type="button" class="menu" aria-label="More: every room">' + (I.menu || '') + '<span>More</span></button>';
    bar.style.gridTemplateColumns = 'repeat(6,minmax(0,1fr))'; bar.style.width = 'min(560px,calc(100vw - 20px))';
    bar.querySelector('button').addEventListener('click', function(){ var b = document.querySelector('.ap-burger'); if (b) b.click(); });
    document.body.appendChild(bar); document.documentElement.classList.add('has-thumb');
    // on a page that opens with a film ([data-bar-wait] on the opening), the bar waits for the first scroll, so the opening holds one button
    // on a laptop-width screen the header already holds the menu, so the floating bar waits for the first scroll on every page (it sat on the first heading)
    var wait = document.querySelector('[data-bar-wait]') || (window.matchMedia && matchMedia('(min-width: 900px)').matches);
    if (wait) {
      bar.style.transition = 'transform .45s ease, opacity .45s ease';
      var show = function(){ var on = (window.scrollY || document.documentElement.scrollTop) > Math.min(innerHeight * .35, 260);
        bar.style.transform = on ? '' : 'translate(-50%, 140%)'; bar.style.opacity = on ? '' : '0'; bar.style.pointerEvents = on ? '' : 'none'; };
      addEventListener('scroll', show, { passive: true }); show();
    }
  };
})();
