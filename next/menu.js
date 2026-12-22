/* THE MENU, IN ONE PLACE (12/17/2026). DeepSeek's menu, chosen by Tony through Austėja:
     phone bar:   The Story · For You · Start Free (gold, centre) · Sessions · Join   (12/19: Tony, "I own the site and even for me .. what is this?";
                  the council: Fable's five tabs, named by what you get, Gemini's flush dock; More came off the bar, the menu at the top holds every room)
     laptop bar:  the mark (Home) · The Story · For You · Start Free (gold) · Sessions · Join · More, and "First Light" on the right (same order as the phone)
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
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  if (AP.icons) {
    AP.icons.ground = '<svg viewBox="0 0 24 24"><path d="M3 13h18"/><path d="M12 13V6"/><path d="M12 9c-1.6-2.2-3.8-2.6-5.2-1.6 1.2 1.9 3.3 2.3 5.2 1.6zM12 8c1.5-2.4 3.7-3 5.2-2 -1.1 2-3.2 2.6-5.2 2z"/><path d="M12 13v6M12 15l-3 3M12 15l3 3M9.5 13.5 7 16M14.5 13.5 17 16" opacity=".7"/></svg>';
    AP.icons.song = '<svg viewBox="0 0 24 24"><path d="M9 17.5V6l10-2.5v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/><path d="M9 9.5l10-2.5"/></svg>';
    AP.icons.steam = '<svg viewBox="0 0 24 24"><path d="M8 4c-1.4 1.7 1.4 2.8 0 4.5s1.4 2.8 0 4.5M12 3c-1.4 1.7 1.4 2.8 0 4.5s1.4 2.8 0 4.5M16 4c-1.4 1.7 1.4 2.8 0 4.5s1.4 2.8 0 4.5"/><path d="M4 20h16"/><path d="M6 20a2 2 0 0 1 4 0M10 20a2 2 0 0 1 4 0M14 20a2 2 0 0 1 4 0"/></svg>';
  }
  (function(){ var st=document.createElement('style'); st.textContent='@media (max-width:599px){.ap-menu nav .ap-every a small{white-space:normal;overflow:visible;text-overflow:clip;text-wrap:pretty}}'; (document.head||document.documentElement).appendChild(st); })();

  // the menu: the four doors first, then every room as the site already lists them; only the doors and Membership sit on the laptop bar
  var doors = [
    { href: DOORS.story,    label: 'The vitality of a Far Messenger', short: 'The Story', group: 'The four doors', bar: true, ic: 'journey',  desc: 'How they crossed desert and ocean, and arrived whole.' },
    { href: DOORS.change,   label: 'How it can transform your life',  short: 'For You', group: 'The four doors', bar: true, ic: 'mountain', desc: 'For the hard day, the night before, leaving home, and your work.' },
    { href: DOORS.practice, label: 'Purpose and resilience',          short: 'Start Free', group: 'The four doors', bar: true, ic: 'practice', desc: 'First Light each morning, and Morning Water when you sign up. Free.' },
    { href: DOORS.tools,    label: 'Far Messenger tools for the day', short: 'Tools for the day', group: 'The four doors', bar: true, ic: 'listen',   desc: 'For tonight or the hour before: sound, meditation, recovery, workouts.' }
  ];
  // 12/18 Tony: "The menu too doesnt seem to evoke wnating to learn more.. and they dont do the content justice", then "we still keep it to a few but better explain".
  // STUDY 20 (DeepSeek, Gemini, Fable): the same rooms, names and order; only each room's line names what is really inside. Test site only.
  var DESC = {
    '/journey-west/':    'Guided meditations, sound baths and walking journeys, with Nalu.',
    '/practice/':        'The stone breath over the creek, a minute and a half. Start here.',
    '/heal-the-healer/': 'For those who carry others: six guides, laid out as one day.',
    '/mountain-within/': 'Three short films: for leaving home, the hard day, and stress.',
    '/workouts/':        'The Push and the long workouts, with music and a coach on the beat.',
    '/weeks/':           'One training a week, in order. Week one is waiting.',
    '/listen/#with-you': 'A coach in your ear for the workout, the long road and the night.',
    '/listen/':          'Every session and voice note. Press play and put the phone down.',
    '/reading/':         'Why it works: the writings, the science and the research.',
    '/films/':           'The novels as short films. Begin with Settle Yourself First.',
    '/books/':           'Three ways in: The Walk Home, Sit at the Fire, Arrive Whole.',
    '/stone-breath/':    'The book as twenty-two days, read aloud. One day at a sitting.',
    '/play/':            'Koi-Koi, Vakaronė, The Elders’ Table, and a story to end the day.',
    '/work/':            'Tony and his team, for your team, company or board.',
    '/':                 'The front door.',
    '/gift/':            'A year of Peaks for someone carrying a lot.'
  };
  var rooms = (AP.pages || []).filter(function(p){ return !doors.some(function(d){ return d.href === p.href; }) && p.href !== '/stone-breath/'; }).map(function(p){
    var q = {}; for (var k in p) q[k] = p[k];
    if (DESC[p.href]) q.desc = DESC[p.href];
    q.bar = p.href === DOORS.join ? 'new' : false;          // Membership stays on the bar until someone is a member
    if (p.href === DOORS.join) q.short = 'Join';            // 12/19 Gemini: one word on phone and laptop
    return q;
  });
  // 12/19 Tony: "Stories and games are critical .. elders a story teller laughter teasing": stories by the fire and the games sit right after the Listening Room
  (function(){ var pi=-1, li=-1; rooms.forEach(function(r,i){ if(r.href==='/play/') pi=i; }); if(pi<0) return;
    var play=rooms.splice(pi,1)[0]; rooms.forEach(function(r,i){ if(r.href==='/listen/') li=i; }); if(li<0){ rooms.splice(pi,0,play); return; }
    var fire={}; for (var k in play) fire[k]=play[k];
    fire.href='/play/fireside/'; fire.label='Stories by the fire'; fire.desc='Stories told by the fire, and bedtime stories for the end of the day.';
    play.desc='\u201cThe humor was the training.\u201d The family tables and The Crossing.'; fire.group=play.group=rooms[li].group;
    rooms.splice(li+1,0,fire,play);
    // and high in the menu: the three right under the four doors, as their own group
    var three=rooms.splice(li,3); three.forEach(function(r){ r.group='Listen, stories and games'; }); three[2].label='The Game Room'; three[0].label='The Listening Room';
    Array.prototype.unshift.apply(rooms,three);
    // 12/19 night: the Grounding Room, then the Song Room (Tony: "This being a whole new area .. songs"), first in the group   GO-LIVE: '/grounding/', '/songs/'
    rooms.unshift({ href: '/next/r/grounding/', label: 'The Grounding Room', group: 'Listen, stories and games', bar: false, ic: 'ground', desc: 'Back to the earth: the ground, the sky, the birds, wind and water.' },
                  { href: '/next/r/songs/', label: 'The Song Room', group: 'Listen, stories and games', bar: false, ic: 'song', desc: 'Sing and breathe: old songs of Japan and Lithuania, sung together.' });
    // 12/20: The Steam in Calm and restore, right after Heal the Healer   GO-LIVE: '/steam/'
    var hh=-1; rooms.forEach(function(r,i){ if(r.href==='/heal-the-healer/') hh=i; });
    var steam={ href: '/next/r/steam/', label: 'The Steam', group: 'Calm and restore', bar: false, ic: 'steam', desc: 'Heat, cool water, a breath and an old song, the old way.' };
    if (hh>-1) rooms.splice(hh+1,0,steam); else rooms.push(steam); })();
  // 12/19 Tony: "We also need to guide how the icon can be on their phone": the guide sits in the menu beside Home and Membership
  rooms.push({ href: '/next/phone/', label: 'Put Peaks on your phone', group: 'Home and membership', bar: false, ic: 'home', desc: 'Three taps, and Peaks sits on your home screen like an app.' });   // GO-LIVE: '/phone/'
  // 12/20: Home at the very top of the menu too, so a reader who never taps the mark still finds it; it leaves the foot group
  rooms = rooms.filter(function(r){ return r.href !== '/'; });
  var homeTile = { href: DOORS.home, label: 'Home', group: '', bar: false, ic: 'home', desc: 'The front door.' };
  AP.pages = [homeTile].concat(doors, rooms);

  // the laptop bar: "Start free" on the right, More in place of Menu, and the mark leads home
  var nav = AP.nav;
  AP.nav = function(host, opts){
    var h = nav.call(AP, host, opts);
    if (!h) return h;
    var mark = h.querySelector('.ap-mark'); if (mark) mark.href = AP.href(DOORS.home);
    var btn = h.querySelector('.acts .btn'); if (btn) { btn.href = AP.href(DOORS.start); btn.innerHTML = 'First Light <span class="arrow">&rarr;</span>'; btn.classList.add('ap-start'); }
    var more = h.querySelector('.ap-burger b'); if (more) more.textContent = 'More';
    // 12/19 Gemini: on the laptop too, Start Free is the one gold link, as on the phone
    [].forEach.call(h.querySelectorAll('a'), function(a){ if (a.getAttribute('href') === AP.href(DOORS.practice)) a.classList.add('ap-free'); });
    return h;
  };

  // on a page that opens with a film, the opening holds one button: the bar's "Start free" waits for the first scroll (the bar turns solid)
  if (document.querySelector('[data-bar-wait]') || document.readyState === 'loading') {
    var st = document.createElement('style');
    st.textContent = '.bar-wait .ap-bar:not(.solid) .ap-start{visibility:hidden}.nx .ap-bar .acts{margin-top:0;flex-wrap:nowrap}';
    document.head.appendChild(st);
    document.addEventListener('DOMContentLoaded', function(){ if (document.querySelector('[data-bar-wait]')) document.documentElement.classList.add('bar-wait'); });
  }

  // the phone bar (12/19): The Story · For You · Start Free (gold, centre) · Sessions · Join; docked flush to the foot on a phone (next.css)
  AP.thumb = function(){
    if (document.querySelector('.ap-thumb') || !document.querySelector('[data-ap-nav]')) return;
    var active = document.querySelector('[data-ap-nav]').dataset.active || '', I = AP.icons || {};
    var member = AP.who && AP.who().kind === 'member';
    // 12/20 Tony: "shud we also have a home button at bottom.. 6 is still not crowded", then "Im ok w the join button too": six, Home first, Join kept
    var items = [[DOORS.home, 'Home', I.home], [DOORS.story, 'The Story', I.journey], [DOORS.change, 'For You', I.mountain], [DOORS.practice, 'Start Free', I.practice, 'join'],
                 [DOORS.tools, 'Tools for <br>the day', I.listen], [DOORS.join, 'Join', I.key, 'key']];   // 12/20 Tony: "we can do two lines.. far messenger tools for the day"
    var bar = document.createElement('nav'); bar.className = 'ap-thumb ap-doors-bar six'; bar.setAttribute('aria-label', 'Home and the four doors');
    bar.innerHTML = items.map(function(x){ return '<a href="' + AP.href(x[0]) + '"' + (x[0] === active ? ' aria-current="page"' : '') + (x[3] ? ' class="' + x[3] + '"' : '') + '>' + (x[2] || '') + '<span>' + x[1] + '</span></a>'; }).join('');
    bar.style.gridTemplateColumns = 'repeat(6,minmax(0,1fr))';
    if (!document.getElementById('ap-six')) { var sx = document.createElement('style'); sx.id = 'ap-six';   // the tabs: every label on one line, every tap at least 44px, down to 320px
      sx.textContent = '.ap-thumb.ap-doors-bar.six a{white-space:nowrap;min-width:0;justify-content:flex-start;padding-top:7px;padding-bottom:4px}'
        + '.ap-thumb.ap-doors-bar.six a span{display:block;min-height:2.3em;line-height:1.15;text-align:center}'   // every label room for two lines, all on one line under the icons
        + '@media (min-width:981px){.ap-thumb.ap-doors-bar.six a{justify-content:center;padding-top:0;padding-bottom:0}.ap-thumb.ap-doors-bar.six a span{min-height:0}.ap-thumb.ap-doors-bar.six a span br{display:none}'
        + '.ap-thumb.ap-doors-bar.six{width:max-content;max-width:calc(100vw - 48px);grid-template-columns:repeat(6,auto)!important;padding:6px 8px}.ap-thumb.ap-doors-bar.six a{padding:0 13px}}'   // 12/21 Tony, "a little squashed on peaks macbook": on a laptop the six tabs sit side by side, so the bar is as wide as they are
        + '@media (max-width:420px){.ap-thumb.ap-doors-bar.six{padding:5px 4px;gap:0}.ap-thumb.ap-doors-bar.six a{font-size:.6rem;letter-spacing:-.01em;min-height:46px}.ap-thumb.ap-doors-bar.six svg{width:19px;height:19px}}'
        + '@media (max-width:350px){.ap-thumb.ap-doors-bar.six{width:calc(100vw - 12px)}.ap-thumb.ap-doors-bar.six a{font-size:.56rem;letter-spacing:-.02em}}';
      document.head.appendChild(sx); }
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
  // 12/20 THE WINTER SOLSTICE CARD. Tony: "an announcement that pops up introducing the totally upgraded user friendly website ... for a week or so..
  // some thing that pops up for like 10 seconds", and the words: "Its grounded, acknowledged of our surroundings, shares teachings and song".
  // Calm, not blocking: 3 s after the first page, 10 s, then it leaves; an x; once per device; through Sun Jan 10, 2027 (Arizona days; Tony: "Make it through jan 5", then "Make it thru jan 10").
  // Never with the sign-up box or the featured card, never over the bar. ?solstice=1 shows it for a check.
  (function(){
    var force = /[?&]solstice=1/.test(location.search), day = new Date(Date.now() - 7 * 36e5).toISOString().slice(0, 10);
    if (!force && (day < '2026-12-20' || day > '2027-01-10' || ls('ap.solstice.seen'))) return;
    var tries = 0;
    function busy() { return document.querySelector('.ap-gate') || document.documentElement.classList.contains('gated') || document.documentElement.classList.contains('menu-open') || document.querySelector('.ap-feat.on'); }
    function place(c) { var bar = document.querySelector('.ap-thumb'), b = innerWidth < 900 ? 14 : 24;
      if (bar) { var r = bar.getBoundingClientRect(), st = getComputedStyle(bar); if (st.display !== 'none' && st.opacity !== '0' && r.height && r.top < innerHeight) b = Math.max(b, innerHeight - r.top + 12); }
      c.style.bottom = b + 'px'; }
    function show() {
      if (busy()) { if (++tries < 15) setTimeout(show, 2000); return; }
      var css = document.createElement('style');
      css.textContent = '.ap-sol{position:fixed;z-index:9001;left:12px;right:12px;bottom:14px;padding:15px 46px 15px 18px;border-radius:18px;background:#F1E6D0 repeating-linear-gradient(0deg,rgba(59,78,56,.07) 0 1px,transparent 1px 6px);color:#2a211b;border:1px solid rgba(184,144,47,.55);box-shadow:0 22px 50px -18px rgba(0,0,0,.6);font-family:var(--text,Figtree,Arial,sans-serif);transform:translateY(24px);opacity:0;transition:transform .6s cubic-bezier(.2,.7,.2,1),opacity .6s,bottom .3s}'
        + '.ap-sol.on{transform:none;opacity:1}'
        + '.ap-sol .k{margin:0;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#8a6a1f}'
        + '.ap-sol hr{border:0;height:1px;width:48px;background:#B8902F;margin:7px 0 8px}'
        + '.ap-sol b{display:block;font-family:var(--display,"Bricolage Grotesque",sans-serif);font-weight:800;font-size:1.22rem;line-height:1.1;color:#1d1712}'
        + '.ap-sol .l{margin:.4rem 0 .55rem;font-size:.9rem;line-height:1.45;color:#3b3029}'
        + '.ap-sol a{color:#6b4f12;font-weight:700;font-size:.92rem;text-decoration:none;border-bottom:1px solid rgba(107,79,18,.45)}'
        + '.ap-sol .x{position:absolute;top:6px;right:6px;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:#5a4a3c;font-size:22px;line-height:1;cursor:pointer}'
        + '@media (min-width:900px){.ap-sol{left:auto;right:24px;width:380px}}'
        + '@media (prefers-reduced-motion:reduce){.ap-sol{transition:none}}';
      document.head.appendChild(css);
      var c = document.createElement('aside'); c.className = 'ap-sol'; c.setAttribute('aria-label', 'For the winter solstice');
      c.innerHTML = '<p class="k">For the winter solstice</p><hr><b>Ancestral Peaks, made new.</b>'
        + '<p class="l">Grounded, giving thanks to the land around us, and sharing the old teachings and song. Every room is easier to find.</p>'
        + '<a href="' + AP.href(DOORS.tools) + '#solstice">Take a look &rarr;</a><button class="x" type="button" aria-label="Close">&times;</button>';
      document.body.appendChild(c); place(c); ls('ap.solstice.seen', day);
      var mv = function(){ place(c); }; addEventListener('scroll', mv, { passive: true }); addEventListener('resize', mv);
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.add('on'); }); });
      var gone = false; function done() { if (gone) return; gone = true; c.classList.remove('on'); removeEventListener('scroll', mv); setTimeout(function(){ c.remove(); }, 700); }
      c.querySelector('.x').addEventListener('click', done); setTimeout(done, 10000);
    }
    var start = function(){ setTimeout(show, 3000); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
})();
