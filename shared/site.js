/* ANCESTRAL PEAKS — shared engine — 2026-11-04
   Everything hangs off window.AP. Names are stable: add new ones, never rename or remove.
   Works with or without GSAP/ScrollTrigger/Lenis (vendor/): load them before this file to get smooth scroll,
   parallax and scrubbed line drawing; without them everything degrades to IntersectionObserver + CSS.
   See shared/README.md for every class and function. */
(function(){
'use strict';
const AP = window.AP = window.AP || {};
AP.version = '2026-11-04';
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const html = document.documentElement;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const ease  = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const breathe = x => (1 - Math.cos(Math.PI * clamp(x, 0, 1))) / 2;
AP.ease = ease; AP.clamp = clamp; AP.breathe = breathe;

/* ---------- modes ---------- */
AP.render = location.hash === '#render' || !!window.__render;   // frame renderer (render.js): deterministic, no smoothing
AP.flat   = location.hash === '#flat'   || !!window.__flat;     // full-page screenshots: no pinned scenes
AP.prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 12/10/2026, Tony: "Movement and sound. Always." The films and the gentle animations run on every phone, also one set to reduce
// motion (the waterfall and his animations had stopped on his iPhone). On such a phone only what moves with the scroll or zooms stays still:
// smooth scrolling, parallax and the opening film's slow drift (AP.calm).
AP.calm = !AP.render && AP.prefersReduced;
AP.motion = !AP.render;                                          // run continuous animation?
AP.fileMode = location.protocol === 'file:';                     // opened from a folder: Web Audio cannot read media elements
if (AP.render) html.classList.add('render');
if (AP.flat) html.classList.add('flat');
AP.root = html.dataset.root !== undefined ? html.dataset.root : '';   // path prefix for site links ('' on the live site, '..' in a preview folder)
AP.BEGIN = 'https://app.ancestralpeaks.com';
/* the membership doors (Payhip checkout). One place for every page.
   11/25: Tony's prices from the business plan of 11/24. A full year is $29. The first year with the Stone Breath ebook is
   $39, then $29 a year. The two plans were made in Payhip on 11/24 by the session that wrote the plan. */
AP.JOIN = {
  year:     'https://payhip.com/order?link=6bM8i&pricing_plan=QyBbmZq5zD',  // "A full year", $29 a year
  yearBook: 'https://payhip.com/order?link=6bM8i&pricing_plan=2VGJlDZgzD',  // "A full year, with Stone Breath", $39 the first year, then $29
  reader:  '/reader/',                                                      // book buyers
  free:    '/listen/#free'                                                  // the free quarter: what opens with a first name and an email
};
AP.JOIN.month = 'https://payhip.com/order?link=6bM8i&pricing_plan=w9B3LOlbGR';   // 12/8: "Monthly", $24 a month, for anyone new
/* ---------- the price from 12/8/2026 (Tony: "up the Membership from here on for anyone just showing up to $24 per month ...
   still the yearly discount option price for my current members through January 30") ----------
   Anyone new sees $24 a month. A current member still sees the year at $29 (and $39 with Stone Breath) through January 30:
   a device that signed up or signed in before the change (ap.free / ap.free.ended / ap.member carry the time), the early
   adopters' three-month pass, or anyone who opens a page once with ?yearly=fm1208 (the link in the members' letters).
   Elements marked for-new / for-yearly in the pages show by this; html.yearly-open is set here, before the page is drawn. */
AP.yearly = (function(){
  const CUT = Date.UTC(2026, 11, 9, 6), END = Date.UTC(2027, 0, 31, 7), now = Date.now();   // the end of January 30, Arizona (UTC-7)
  if (now >= END) return { open: false };
  let open = false;
  try {
    if (/[?&]yearly=fm1208\b/.test(location.search)) localStorage.setItem('ap.yearly', JSON.stringify({ at: now }));
    if (localStorage.getItem('ap.yearly')) open = true;
    ['ap.free', 'ap.free.ended', 'ap.member'].forEach(k => { const r = JSON.parse(localStorage.getItem(k) || 'null'); if (r && ((r.at && r.at < CUT) || r.plan === 'Half')) open = true; });
  } catch (e) {}
  return { open: open };
})();
if (AP.yearly.open) html.classList.add('yearly-open');
AP.JOIN.monthly = AP.yearly.open ? AP.JOIN.year : AP.JOIN.month; AP.JOIN.yearly = AP.JOIN.yearBook;   // older pages still ask by these two names

/* ---------- where a visitor came from (11/25), so an ad can be judged by what it brought ----------
   Read on arrival, on any page. js/peaks-capture.js adds the tag to the sign-up; the same few lines live there. */
(function(){
  try {
    const q = new URLSearchParams(location.search), s = q.get('utm_source'); if (!s) return;
    const old = JSON.parse(localStorage.getItem('ap.origin') || 'null'); if (old && Date.now() - old.at < 30 * 864e5) return;
    const tag = [s, q.get('utm_medium'), q.get('utm_campaign'), q.get('utm_content')].filter(Boolean).join('.').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 64);
    if (tag) localStorage.setItem('ap.origin', JSON.stringify({ tag: tag, at: Date.now() }));
  } catch (e) {}
})();

/* ---------- the free quarter lasts three months (the business plan of 11/24) ----------
   It is counted from the day of the sign-up, and from November 27 for anyone who came before that. When it ends the rooms
   close back to what is free for everyone, and the door to the full year stands beside them. Tony's own passes never end.
   This runs before any page script reads ap.free. */
(function(){
  try {
    const rec = JSON.parse(localStorage.getItem('ap.free') || 'null');
    if (!rec || rec.pass || rec.owner || !rec.at) return;
    const from = Math.max(rec.at, Date.UTC(2026, 10, 27, 7));
    if (Date.now() - from < 90 * 864e5) return;
    localStorage.setItem('ap.free.ended', JSON.stringify(rec)); localStorage.removeItem('ap.free');
  } catch (e) {}
})();

/* ---------- the founding season: Friday 11/27 through Thursday 12/31/2026 (the business plan of 11/24) ----------
   The deadline is real. The line across the top of every page shows from the first minute of November 27 to the last
   minute of December 31, Arizona time, and never after. Opening any page with ?founding shows it early on that device,
   so it can be looked at before the season opens. */
AP.founding = (function(){
  const start = Date.UTC(2026, 10, 27, 7), end = Date.UTC(2027, 0, 1, 7), now = Date.now();   // Arizona keeps UTC-7 all year
  let peek = false;
  try { if (/[?&]founding\b/.test(location.search)) sessionStorage.setItem('ap.founding.peek', '1'); peek = sessionStorage.getItem('ap.founding.peek') === '1'; } catch (e) {}
  return { open: peek || (now >= start && now < end), early: peek && now < start };
})();
if (AP.founding.open) html.classList.add('founding-open');
AP.season = function(){
  const host = document.querySelector('[data-ap-nav]');
  if (!AP.founding.open || !host || document.querySelector('.ap-season')) return;
  const a = document.createElement('a'); a.className = 'ap-season'; a.href = AP.href('/founding/');
  a.innerHTML = '<b>The founding season is open.</b><span>Through December 31</span>';
  document.body.insertBefore(a, document.body.firstChild);
  html.classList.add('has-season');
};

/* ---------- the pages (one source of truth for nav + footer) ---------- */
AP.pages = [
  // group: where it sits in the menu; bar: shown in the wide-screen bar (true = everyone, 'new' = until someone is a member, 'in' = members; short = its shorter name there); ic + desc: the menu tile (12/2 Tony: "better oranize this")
  // 12/10/2026, Tony: "I asked about major work on organizing the pages and menus", "a better way for someone to see the choices and know what they are fast".
  // The rooms are in the order of what a person comes to do: calm, move, listen and read, gather; the house keys (Home, Membership, Give a Year) close the list.
  // Every room is still here with the same address. The menu, the top bar, the floating bar and the footer all read this one list.
  { href: '/journey-west/', label: 'Meditation, Sound and Breath', n: '',   group: 'Calm and restore', bar: true, short: 'Meditation', ic: 'journey',  desc: 'Guided meditations, sound baths and the breath, with Freya and Nalu' },   // 12/3 Tony: "i agree to all of it"; the humble Journey West page
  { href: '/practice/', label: 'Practice',                 n: '04', group: 'Calm and restore', bar: true, ic: 'practice', desc: 'The stone breath over the creek' },
  { href: '/heal-the-healer/', label: 'Heal the Healer',     n: '',   group: 'Calm and restore', bar: false, ic: 'heart',    desc: 'For the people who carry others' },
  { href: '/mountain-within/', label: 'The Mountain Within', n: '', group: 'Calm and restore', bar: false, ic: 'mountain', desc: 'Three short films for hard days' },
  { href: '/workouts/', label: 'Workouts',                 n: '',   group: 'Move and train', bar: true,  ic: 'workout',  desc: 'The Push and the long workouts: music and a coach on the beat' },   // 12/5 Tony: "add to menu"
  { href: '/weeks/',    label: 'Eight Weeks',              n: '03', group: 'Move and train', bar: true,  ic: 'weeks',    desc: 'One training a week, in order' },
  { href: '/listen/#with-you', label: 'Move, Drive, Rest',  n: '',   group: 'Move and train', bar: false, ic: 'move',     desc: 'Sessions for a workout, the road, the night' },
  { href: '/listen/',   label: 'Listening Room',           n: '02', group: 'Listen, read and watch', bar: true,  ic: 'listen', desc: 'Every session and voice note' },
  { href: '/reading/',  label: 'Reading Room',             n: '05', group: 'Listen, read and watch', bar: true,  ic: 'reading', desc: 'The writings, the science, the research' },
  { href: '/films/',    label: 'Films from the books',     n: '06', group: 'Listen, read and watch', bar: true, short: 'Films', ic: 'films', desc: 'The novels as short films' },
  { href: '/books/',    label: 'The Books',                n: '08', group: 'Listen, read and watch', bar: true, ic: 'books', desc: 'The tools and deeper stories of the novels' },
  { href: '/stone-breath/', label: 'Stone Breath · Immersive Edition', n: '', group: 'Listen, read and watch', bar: true, short: 'Stone Breath Edition', ic: 'edition', desc: 'The book as twenty-two days, read aloud' },   // 12/2 Tony: "stone breath and far messenger interactives should also be on"
  // 12/10/2026, Tony: "other than stone breath the other immersieves have to buy thoruhg ancestral watch.. those other two shouldnt be on the menu ..
  // even though they are on the site they are purchased and activated through ancestralwatch". Their pages stay; they leave the bar, the menu and the footer.
  { href: '/far-messengers/', label: 'The Far Messengers · Immersive Edition', n: '', group: 'Listen, read and watch', bar: false, menu: false, short: 'Far Messengers Edition', ic: 'edition', desc: 'The whole book, read by a cast of voices' },
  { href: '/council-fire/', label: 'The Council Fire · Immersive Edition', n: '', group: 'Listen, read and watch', bar: false, menu: false, short: 'Council Fire Edition', ic: 'edition', desc: 'The whole book, read by a cast of voices' },   // 12/3 Tony: "lets put council fire on the website too"
  { href: '/play/',     label: 'Games & Fireside Stories', n: '07', group: 'Gather',       bar: true, short: 'Games & Stories', ic: 'play',     desc: 'Five games, and stories by the fire' },
  { href: '/work/',     label: 'For Your Work',            n: '09', group: 'Gather',       bar: true, ic: 'work',     desc: 'For teams, companies and boards' },
  { href: '/',          label: 'Home',                     n: '',   group: 'Home and membership',   bar: false, ic: 'home',     desc: 'Back to the front page' },
  { href: '/join/',     label: 'Membership',               n: '',   group: 'Home and membership',   bar: 'new', ic: 'key',      desc: AP.yearly.open ? 'Everything open in full, $29 a year' : 'Everything open in full, $24 a month' },
  { href: '/gift/',     label: 'Give a Year',              n: '10', group: 'Home and membership',   bar: false, ic: 'gift',     desc: 'A year of Peaks for someone carrying a lot' }
];
/* the icons for the menu tiles and the floating bar (12/2) */
AP.icons = {
  home: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 4.5l8 7"/><path d="M6 10v9h4.5v-5h3v5H18v-9"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17.5 12v3M20.5 12v2"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9C10.5 6 7 5.6 7 7.8 7 9 12 9 12 9zM12 9c1.5-3 5-3.4 5-1.2C17 9 12 9 12 9z"/></svg>',
  listen: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8.5" opacity=".55"/></svg>',
  workout: '<svg viewBox="0 0 24 24"><path d="M2.5 12.5h4l2.5-6 4.5 11 2.5-5h5.5"/></svg>',
  move: '<svg viewBox="0 0 24 24"><path d="M3 9.5c2.5-3 5-3 7.5 0s5 3 7.5 0 2.5-2 3-2"/><path d="M3 15.5c2.5-3 5-3 7.5 0s5 3 7.5 0 2.5-2 3-2"/></svg>',
  practice: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3.5M12 17v3.5M3.5 12H7M17 12h3.5"/></svg>',
  weeks: '<svg viewBox="0 0 24 24"><path d="M4 18h4v-4h4v-4h4V6h4"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  reading: '<svg viewBox="0 0 24 24"><path d="M3 6.5c3-1.3 6-1.3 9 .8 3-2.1 6-2.1 9-.8V19c-3-1.3-6-1.3-9 .8-3-2.1-6-2.1-9-.8z"/><path d="M12 7.3v12.5"/></svg>',
  films: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M10 9.3v5.4l4.6-2.7z"/></svg>',
  mountain: '<svg viewBox="0 0 24 24"><path d="M2.5 19.5 9 8.5l4 6.5 3-4 5.5 8.5z"/></svg>',
  books: '<svg viewBox="0 0 24 24"><path d="M5 4.5h4v15H5zM10 4.5h4v15h-4z"/><path d="M15.4 5.6l3.6-.9 3 14.6-3.6.9z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M12 3c1 3.2 4.5 4.7 4.5 9a4.5 4.5 0 0 1-9 0c0-2.3 1.4-3.5 2.2-5 .5 1.5 1.3 2.2 2.3 2.6C12.4 7.5 11.8 5.4 12 3z"/></svg>',
  journey: '<svg viewBox="0 0 24 24"><path d="M2.5 15h19"/><path d="M7 15a5 5 0 0 1 10 0"/><path d="M12 15l-2.5 6M12 15l2.5 6" opacity=".55"/></svg>',
  work: '<svg viewBox="0 0 24 24"><rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5v-2h6v2M3.5 12.5h17"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>',   // 12/10: Sleep, in the menu
  edition: '<svg viewBox="0 0 24 24"><path d="M3.5 5.8c2.6-1.1 5.2-1.1 8 .9v12.8c-2.8-2-5.4-2-8-.9z"/><path d="M15 9.6c.9.8.9 4 0 4.8M18.2 7.6c1.9 1.9 1.9 6.9 0 8.8"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>'
};
/* 12/10/2026, Tony: "as a world class website developer for only the best apps .. organize the menu on what a first time visitor
   sees and what a member sees". The menu opens with what a person needs, in their words, not with the names of the rooms.
   A first-time visitor: "What do you need today?", six doors, then every room as before, and the free start at the foot.
   A member (signed up or signed in on this device): a welcome by name, the room they were last in, the six doors, every room,
   and their membership at the foot. Nothing leaves the menu; every room keeps its address. */
AP.needs = [
  { href: '/journey-west/',        t: 'Steady',                d: 'Calm the body, clear the head',                  ic: 'journey' },
  { href: '/workouts/',            t: 'Move',                  d: 'The Push and whole workouts, 5 to 60 minutes',   ic: 'workout' },
  { href: '/heal-the-healer/#summit', t: 'Before the big moment', d: 'Settle in minutes, before the room that matters', ic: 'mountain' },
  { href: '/play/#bedtime',        t: 'Sleep',                 d: 'Bedtime stories, told by the fire',              ic: 'moon' },
  { href: '/heal-the-healer/',     t: 'Carry others',          d: 'For the ones who look after everyone',          ic: 'heart' },
  { href: '/weeks/',               t: 'Train the old way',     d: 'Eight weeks, one training a week',               ic: 'weeks' },
  // 12/10/2026, about 8:10 pm, Tony: "Add grounding, laughter elders family as one button.. under which the games will sit.. its gonna be
  // one of the early menu buttons"; then "Can u put at bottom": the last door, the full width; it opens the games and the stories by the fire.
  { href: '/play/',                t: 'Grounding, laughter, elders, family', d: 'The games, and stories by the fire', ic: 'play', wide: true }
];
AP.who = function(){
  try {
    const g = k => JSON.parse(localStorage.getItem(k) || 'null'), m = g('ap.member'), f = g('ap.free'), e = g('ap.free.ended');
    const nm = r => String((r && (r.first || r.name)) || '').trim().split(/\s+/)[0].slice(0, 24);
    if (m) return { kind: 'member', name: nm(m) || nm(f) };
    if (f) return { kind: 'free', name: nm(f) };
    if (e) return { kind: 'ended', name: nm(e) };
  } catch (x) {}
  return { kind: 'new', name: '' };
};
AP.menuBody = function(opts){
  const who = AP.who(), known = who.kind !== 'new'; let i = 0;
  const d = () => `transition-delay:${(.06 + Math.min(i++, 14) * .025).toFixed(3)}s`;
  const tile = (href, label, desc, ic, cls) => `<a href="${/^https?:/.test(href) ? href : AP.href(href)}"${href === opts.active ? ' aria-current="page"' : ''}${cls ? ` class="${cls}"` : ''} style="${d()}"><i>${AP.icons[ic] || ''}</i><span><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</span></a>`;
  let out = '';
  if (known) {
    out += `<p class="ap-hello">${who.name ? 'Welcome back, ' + AP.esc(who.name) + '.' : 'Welcome back.'}</p>`;
    let last = null; try { last = JSON.parse(localStorage.getItem('ap.lastRoom') || 'null'); } catch (x) {}
    const lp = last && AP.pages.find(p => p.href === last.href && p.href !== '/' && p.menu !== false);
    if (lp && lp.href !== opts.active) out += `<div class="grp ap-last"><p class="grp-h">Pick up where you left off</p><div class="grp-i">${tile(lp.href, lp.label, lp.desc, lp.ic, 'last')}</div></div>`;
  } else {
    // 12/10: a first-time visitor is met first: what this place is, and what membership opens. The free start is the button at the foot.
    const j = AP.pages.find(p => p.href === '/join/');
    out += `<p class="ap-hello">Welcome. Come in.</p><div class="grp ap-last ap-first"><p class="grp-h">New here? Start with these</p><div class="grp-i">${tile('/#welcome-film', 'See what Peaks is', 'The welcome film, three minutes', 'films', 'last')}${tile('/join/', 'Membership', j ? j.desc : '', 'key', 'last')}</div></div>`;
  }
  out += `<div class="grp ap-need"><p class="grp-h">What do you need today?</p><div class="grp-i">${AP.needs.map(n => tile(n.href, n.t, n.d, n.ic, n.wide ? 'need need-wide' : 'need')).join('')}</div></div>`;
  // every room, by what you come to do; a member no longer needs the Membership tile (their membership is the button at the foot)
  const groups = AP.menuGroups().map(g => ({ name: g.name, items: g.items.filter(p => !(p.href === '/join/' && who.kind === 'member')) }));
  out += `<div class="ap-every"><p class="ap-every-h">${known ? 'All your rooms' : 'Every room inside'}</p>` + groups.map(g => `<div class="grp">${g.name ? `<p class="grp-h">${who.kind === 'member' && g.name === 'Home and membership' ? 'Home and giving' : g.name}</p>` : ''}<div class="grp-i">${g.items.map(p => tile(p.href, p.label, p.desc, p.ic)).join('')}</div></div>`).join('') + `</div>`;
  return out;
};
AP.menuFoot = function(opts){
  const who = AP.who();
  if (who.kind === 'member') return `<a class="btn light" href="${AP.href('/member/')}">Your membership <span class="arrow">→</span></a><a class="ap-mlink" href="${AP.href('/gift/')}">Give a Year</a>`;
  if (who.kind === 'free') return `<a class="btn light" href="${AP.href('/join/')}">Open every room <span class="arrow">→</span></a><a class="ap-mlink" href="${AP.href('/member/')}">Members: sign in</a>`;
  return `<a class="btn light" href="${opts.begin}">Begin free <span class="arrow">→</span></a><a class="ap-mlink" href="${AP.href('/join/')}">Membership</a><a class="ap-mlink" href="${AP.href('/member/')}">Members: sign in</a>`;
};
AP.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* the menu, grouped: Start here / The practice / Explore (Tony, 11/10: "better organize the menu") */
AP.menuGroups = function(){
  const out = [];
  AP.pages.filter(p => p.menu !== false).forEach(p => {
    let g = out.find(x => x.name === (p.group || ''));
    if (!g) { g = { name: p.group || '', items: [] }; out.push(g); }
    g.items.push(p);
  });
  return out;
};
AP.markSVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 31 L15 11 L22 22 L27 15 L37 31 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="20" cy="34.5" rx="6" ry="2.3" fill="currentColor" opacity=".9"/></svg>';
AP.href = p => (AP.root || '') + p;

/* ---------- nav ---------- */
AP.fitBar = function(nav, host){
  if (!nav) return;
  const items = Array.from(nav.children);
  items.forEach(i => i.classList.remove('ap-off'));
  if (getComputedStyle(nav).display === 'none') return;
  const mark = host && host.querySelector('.ap-mark'), acts = host && host.querySelector('.acts');
  const shown = () => items.filter(i => !i.classList.contains('ap-off'));
  const rows = () => { const tops = []; shown().forEach(i => { const t = i.getBoundingClientRect().top; if (!tops.some(x => Math.abs(x - t) < 8)) tops.push(t); }); return tops.length; };
  const clear = () => { const r = nav.getBoundingClientRect(); const okL = !mark || mark.getBoundingClientRect().right + 14 <= r.left; const okR = !acts || r.right + 14 <= acts.getBoundingClientRect().left; return okL && okR; };
  const order = items.filter(i => +(i.dataset.pri || 1) > 1).sort((a, b) => (+b.dataset.pri - +a.dataset.pri) || (items.indexOf(b) - items.indexOf(a)));
  for (const it of order) { if (rows() <= 2 && clear()) break; it.classList.add('ap-off'); }   // two rows (12/2 Tony: "i lke the double line"); what does not fit waits in Menu
};
AP.nav = function(host, opts){
  host = typeof host === 'string' ? $(host) : (host || $('[data-ap-nav]'));
  if (!host) return null;
  opts = Object.assign({ active: host.dataset.active || '', light: host.dataset.light === '1', begin: AP.BEGIN, menuImage: host.dataset.menuImage || '' }, opts || {});
  host.classList.add('ap-bar'); if (opts.light) host.classList.add('on-light');
  // 12/3 Tony: "we can never ever do this" (a third row of links over the page). The bar holds at most two rows: the
  // Immersive Editions sit together in one item that opens, and AP.fitBar moves the least-used links into Menu when a
  // screen is too narrow for two rows. Every page stays in the full menu and the floating bar.
  // 12/10 (the menus job): the bar keeps its two rows (12/2 Tony: "i lke the double line"), now in the order of what you come to do,
  // with Meditation added. A member has no use for Membership on it; everyone else sees it last. Every room is also in Menu.
  const PRI = { '/journey-west/': 1, '/workouts/': 1, '/listen/': 1, '/join/': 1, '/weeks/': 2, '/books/': 2, '/films/': 2, '/stone-breath/': 2, '/reading/': 3, '/play/': 3, '/work/': 3 };
  const isIn = AP.who().kind === 'member';
  const barPages = AP.pages.filter(p => p.bar === true || p.bar === (isIn ? 'in' : 'new')).sort((x, y) => (x.href === '/join/') - (y.href === '/join/'));
  const eds = barPages.filter(p => p.ic === 'edition');
  let edsDone = false;
  const links = barPages.map(p => {
    if (p.ic === 'edition' && eds.length > 1) {   // 12/10: with one edition on the bar it is a plain link, not an item that opens
      if (edsDone) return '';
      edsDone = true;
      const on = eds.some(e => e.href === opts.active);
      return `<div class="ap-drop" data-pri="1"><button class="ap-drop-b${on ? ' on' : ''}" type="button" aria-expanded="false" aria-haspopup="true">Immersive Editions</button><div class="ap-dd">${eds.map(e => `<a href="${AP.href(e.href)}"${e.href === opts.active ? ' aria-current="page"' : ''}>${e.label.replace(' · Immersive Edition', '')}<small>Immersive Edition</small></a>`).join('')}</div></div>`;
    }
    return `<a href="${AP.href(p.href)}" data-pri="${PRI[p.href] || 2}"${p.href === opts.active ? ' aria-current="page"' : ''}>${p.short || p.label}</a>`;
  }).join('');
  host.innerHTML = `<a class="ap-mark" href="${AP.href('/')}" aria-label="Ancestral Peaks">${AP.markSVG}Ancestral Peaks</a>
    <nav class="ap-nav" aria-label="Pages">${links}</nav>
    <div class="acts">
      <button class="ap-sound" type="button" aria-pressed="false" title="Turn the sound layer on"><i><b></b><b></b><b></b></i><span class="lbl"></span></button>
      <a class="btn light" href="${opts.begin}">Begin <span class="arrow">→</span></a>
      <button class="ap-burger" type="button" aria-expanded="false" aria-controls="apMenu" aria-label="Menu"><span></span><span></span><span></span><b>Menu</b></button>
    </div>`;
  // phone menu
  let menu = $('#apMenu');
  if (!menu) {
    menu = document.createElement('div'); menu.className = 'ap-menu'; menu.id = 'apMenu'; menu.setAttribute('aria-hidden', 'true'); menu.setAttribute('data-lenis-prevent', '');   // 12/2: the smooth-scroll layer must not hold the menu still
    menu.innerHTML = `${opts.menuImage ? `<div class="bg"><img src="${opts.menuImage}" alt=""></div>` : ''}
      <nav aria-label="Pages">${AP.menuBody(opts)}</nav>
      <div class="foot">${AP.menuFoot(opts)}</div>`;
    document.body.appendChild(menu);
  }
  // 12/10: the room a member was last in, for "Pick up where you left off" (kept on this device only; saved after the menu is drawn, so it names the room before this one)
  try { if (opts.active && opts.active !== '/' && AP.pages.some(p => p.href === opts.active && p.menu !== false)) localStorage.setItem('ap.lastRoom', JSON.stringify({ href: opts.active, at: Date.now() })); } catch (x) {}
  const burger = $('.ap-burger', host);
  const setOpen = o => { burger.setAttribute('aria-expanded', String(o)); menu.classList.toggle('open', o); menu.setAttribute('aria-hidden', String(!o)); host.classList.toggle('menu-open', o); if (AP.lenis) { o ? AP.lenis.stop() : AP.lenis.start(); } document.body.style.overflow = o ? 'hidden' : ''; };
  burger.addEventListener('click', () => { setOpen(burger.getAttribute('aria-expanded') !== 'true'); AP.sound.tick(); });
  $$('a', menu).forEach(a => a.addEventListener('click', () => setOpen(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  // the Immersive Editions item: opens on hover or focus, and on a tap or click; Escape or a click outside closes it
  const drop = $('.ap-drop', host);
  if (drop) {
    const db = $('.ap-drop-b', drop);
    const setDrop = o => { drop.classList.toggle('open', o); db.setAttribute('aria-expanded', String(o)); };
    db.addEventListener('click', e => { e.stopPropagation(); setDrop(!drop.classList.contains('open')); });
    document.addEventListener('click', e => { if (!drop.contains(e.target)) setDrop(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') { setDrop(false); if (drop.contains(document.activeElement)) document.activeElement.blur(); } });
  }
  // two rows at most, never touching the name or the buttons
  const navEl = $('.ap-nav', host);
  const fit = () => AP.fitBar(navEl, host);
  fit(); addEventListener('resize', () => { clearTimeout(fit.t); fit.t = setTimeout(fit, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener('load', fit);
  // sound toggle
  const sb = $('.ap-sound', host);
  sb.addEventListener('click', () => AP.sound.toggle());
  AP.sound._buttons.push(sb);
  // solid after the first screen
  const onScroll = () => host.classList.toggle('solid', (window.scrollY || html.scrollTop) > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // light bar over light sections ([data-bar="light"])
  const lights = $$('[data-bar="light"]');
  if (lights.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) host.classList.add('on-light'); else if (!opts.light) host.classList.remove('on-light'); }); }, { rootMargin: `0px 0px -${Math.max(0, innerHeight - 72)}px 0px`, threshold: 0 });
    lights.forEach(el => io.observe(el));
  }
  $$('.ap-nav a', host).forEach(a => a.addEventListener('pointerenter', () => AP.sound.tick(0.012)));
  return host;
};

/* ---------- the floating bar at the bottom, on every page (Tony, 11/10): Home, Listen, 8 Weeks, Play, Menu ---------- */
AP.thumb = function(){
  if (document.querySelector('.ap-thumb') || !document.querySelector('[data-ap-nav]')) return;
  const host = document.querySelector('[data-ap-nav]'), active = host.dataset.active || '';
  const ico = {
    home: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 4.5l8 7"/><path d="M6 10v9h4.5v-5h3v5H18v-9"/></svg>',
    listen: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8.5" opacity=".55"/></svg>',
    weeks: '<svg viewBox="0 0 24 24"><path d="M4 18h4v-4h4v-4h4V6h4"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M12 3c1 3.2 4.5 4.7 4.5 9a4.5 4.5 0 0 1-9 0c0-2.3 1.4-3.5 2.2-5 .5 1.5 1.3 2.2 2.3 2.6C12.4 7.5 11.8 5.4 12 3z"/></svg>',
    reading: '<svg viewBox="0 0 24 24"><path d="M3 6.5c3-1.3 6-1.3 9 .8 3-2.1 6-2.1 9-.8V19c-3-1.3-6-1.3-9 .8-3-2.1-6-2.1-9-.8z"/><path d="M12 7.3v12.5"/></svg>',
    practice: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3.5M12 17v3.5M3.5 12H7M17 12h3.5"/></svg>',
    books: '<svg viewBox="0 0 24 24"><path d="M5 4.5h4v15H5zM10 4.5h4v15h-4z"/><path d="M15.4 5.6l3.6-.9 3 14.6-3.6.9z"/></svg>',
    workout: '<svg viewBox="0 0 24 24"><path d="M2.5 12.5h4l2.5-6 4.5 11 2.5-5h5.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',
    key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17.5 12v3M20.5 12v2"/></svg>',
    films: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M10 9.3v5.4l4.6-2.7z"/></svg>'
  };
  // 11/10 (Tony): two rows, with the Reading Room in it, on phones and laptops
  // 12/2 Tony: "the floatining menu bar has to have everything": Games & Fireside back (it left on 11/27), and Join; Menu opens every page
  // 12/10 (the menus job): twelve places, six over six, no empty corner. Top row = what you come to DO (Home, Meditate, Workouts, 8 Weeks,
  // Practice, Listen); bottom row = read, watch, gather (Reading, Films, Books, Games), then the one that depends on who you are, then Menu.
  // A first-time visitor and a free sign-up get Join, in gold. A member has no use for Join: that place holds their Stone Breath edition.
  // Meditation, the most asked-for room, was not on the bar before; it is now. Menu, always bottom right, opens every page.
  ico.journey = AP.icons.journey; ico.edition = AP.icons.edition;
  const member = AP.who().kind === 'member';
  const items = [['/', 'Home', 'home'], ['/journey-west/', 'Meditate', 'journey'], ['/workouts/', 'Workouts', 'workout'], ['/weeks/', '8 Weeks', 'weeks'], ['/practice/', 'Practice', 'practice'], ['/listen/', 'Listen', 'listen'],
                 ['/reading/', 'Reading', 'reading'], ['/films/', 'Films', 'films'], ['/books/', 'Books', 'books'], ['/play/', 'Games', 'play'],
                 member ? ['/stone-breath/', 'Edition', 'edition'] : ['/join/', 'Join', 'key', 'join']];   // 11/27 Tony: "the films are hard to find"
  const bar = document.createElement('nav'); bar.className = 'ap-thumb ap-thumb-12' + (member ? ' is-member' : ''); bar.setAttribute('aria-label', 'Quick links');
  bar.innerHTML = items.map(([h, t, k, c]) => `<a href="${AP.href(h)}"${h === active ? ' aria-current="page"' : ''}${c ? ` class="${c}"` : ''}>${ico[k]}<span>${t}</span></a>`).join('')
    + `<button type="button" class="menu" aria-label="Menu: every page">${ico.menu}<span>Menu</span></button>`;
  bar.style.gridTemplateColumns = 'repeat(6,minmax(0,1fr))'; bar.style.width = 'min(760px,calc(100vw - 20px))';   // 12/5: six across keeps it to two rows
  bar.querySelector('button').addEventListener('click', () => { const b = document.querySelector('.ap-burger'); if (b) b.click(); });
  document.body.appendChild(bar);
  document.documentElement.classList.add('has-thumb');
};

/* ---------- footer ---------- */
AP.footer = function(host, opts){
  host = typeof host === 'string' ? $(host) : (host || $('[data-ap-foot]'));
  if (!host) return null;
  opts = Object.assign({ tag: 'A place to practice. The companion to the books.' }, opts || {});
  host.classList.add('ap-foot');
  host.innerHTML = `<div class="row"><div><b>${AP.markSVG}Ancestral Peaks</b><p class="tag">${opts.tag}</p></div>
    <nav aria-label="Pages">${AP.pages.filter(p => p.menu !== false).map(p => `<a href="${AP.href(p.href)}">${p.label}</a>`).join('')}<a href="${AP.BEGIN}">Begin</a><a href="${AP.href('/member/')}">Members: sign in</a></nav></div>
    <p class="maker">Created by Tony Skrel&#363;nas, MBA, PhD candidate in human performance and resilience, and author of the <a href="https://ancestralwatch.com">Ancestral Watch</a> novels.</p>
    <div class="fine"><span>© 2026 Ancestral Peaks</span><span>The practice, one calm session at a time.</span></div>`;
  return host;
};

/* ---------- motion: the slow push-in clock, reveal, words, counts ---------- */
let kb0 = performance.now();
// 11/26 (Tony: "the laptop version slows down as you scroll down"): this clock used to rewrite --kb on <html> every frame,
// which restyled the whole page 60 times a second and let the pictures zoom without end. The slow push-in is now a CSS
// animation on each picture (shared/site.css, ap-kb), which the graphics card runs on its own. --kb stays 0.
function kbLoop(){ html.style.setProperty('--kb', '0'); }

AP.reveal = function(root){
  const els = $$('.reveal, [data-words]', root);
  if (AP.render || AP.prefersReduced) { els.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  els.forEach(el => io.observe(el));
};
AP.words = function(root){
  $$('[data-words]', root).forEach(el => {
    if (el.dataset.wordsDone) return; el.dataset.wordsDone = '1';
    const step = Number(el.dataset.words) || 70;
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; s.style.transitionDelay = (i++ * step) + 'ms'; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
  });
};
AP.counts = function(root){
  const els = $$('[data-count]', root);
  const run = el => {
    const to = Number(el.dataset.count) || 0, suf = el.dataset.suffix || '', dur = Number(el.dataset.dur) || 1600, t0 = performance.now();
    const f = now => { const p = ease(clamp((now - t0) / dur, 0, 1)); el.textContent = Math.round(to * p).toLocaleString('en-US') + suf; if (p < 1) requestAnimationFrame(f); };
    if (!AP.motion) { el.textContent = to.toLocaleString('en-US') + suf; return; }
    requestAnimationFrame(f);
  };
  if (!('IntersectionObserver' in window) || !AP.motion || AP.flat) { els.forEach(run); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .4 });
  els.forEach(el => io.observe(el));
};

/* ---------- GSAP + ScrollTrigger + Lenis ---------- */
AP.gsap = window.gsap || null;
AP.ST = window.ScrollTrigger || null;
AP.lenis = null;
AP.smooth = function(){
  if (!AP.gsap || !AP.ST) return;
  AP.gsap.registerPlugin(AP.ST);
  if (window.Lenis && AP.motion && !AP.calm && !AP.flat) {
    AP.lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    AP.lenis.on('scroll', AP.ST.update);
    AP.gsap.ticker.add(time => AP.lenis.raf(time * 1000));
    AP.gsap.ticker.lagSmoothing(0);
    html.classList.add('lenis');
  }
  if (AP.render) AP.ST.config({ autoRefreshEvents: 'load,resize' });
};
AP.scrollTo = function(target, opts){
  const el = typeof target === 'string' ? $(target) : target; if (!el) return;
  if (AP.lenis) AP.lenis.scrollTo(el, Object.assign({ offset: -8, duration: 1.4 }, opts || {})); else el.scrollIntoView({ behavior: AP.motion ? 'smooth' : 'auto', block: 'start' });
};
// [data-parallax="0.25"] moves the element against the scroll by that fraction of its parent's travel
AP.parallax = function(root){
  const els = $$('[data-parallax]', root); if (!els.length) return;
  if (!AP.gsap || !AP.ST || !AP.motion || AP.calm) return;
  els.forEach(el => {
    const p = Number(el.dataset.parallax) || .2, trig = el.closest('[data-parallax-trigger]') || el.parentElement;
    AP.gsap.fromTo(el, { yPercent: -p * 50 }, { yPercent: p * 50, ease: 'none', scrollTrigger: { trigger: trig, start: 'top bottom', end: 'bottom top', scrub: AP.render ? true : 0.6 } });
  });
};
// svg path.draw draws itself as it comes into view
AP.draw = function(root){
  $$('svg path.draw, svg polyline.draw, svg circle.draw', root).forEach(p => {
    let L = 1; try { L = p.getTotalLength(); } catch (e) {}
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    const trig = p.closest('[data-draw-trigger]') || p.closest('section') || p.ownerSVGElement;
    if (AP.gsap && AP.ST && AP.motion) {
      AP.gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: trig, start: p.dataset.start || 'top 80%', end: p.dataset.end || 'top 20%', scrub: AP.render ? true : 0.5 } });
    } else if (AP.render || AP.prefersReduced) { p.style.strokeDashoffset = 0; }
    else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { p.style.transition = 'stroke-dashoffset 2.4s ease'; p.style.strokeDashoffset = 0; io.unobserve(p); } }), { threshold: .2 }); io.observe(p); }
  });
};

/* ---------- looping video component ---------- */
/* <div class="ap-loop" data-src="clip.mp4" data-poster="clip.jpg" [data-audio="1"]></div> */
AP.loops = [];
AP.loop = function(el){
  if (el.dataset.loopDone) return el._loop; el.dataset.loopDone = '1';
  const poster = el.dataset.poster;
  if (poster) { const im = document.createElement('img'); im.className = 'poster'; im.src = poster; im.alt = ''; im.loading = 'lazy'; el.appendChild(im); }
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = AP.render ? 'auto' : 'none'; v.disableRemotePlayback = true;
  if (poster) v.poster = poster;
  el.appendChild(v);
  const api = { el, video: v, loaded: false,
    load(){ if (api.loaded) return; api.loaded = true; v.src = el.dataset.src; v.load(); },
    play(){ if (!AP.motion && !AP.render) return; api.want = true; api.load(); v.play().then(() => el.classList.add('playing')).catch(() => {}); },
    pause(){ api.want = false; v.pause(); },
    seek(t){ return seekVideo(v, t); } };
  v.addEventListener('playing', () => el.classList.add('playing'));
  if (AP.render) { api.load(); v.pause(); el.classList.add('playing'); }
  // 12/10/2026, Tony: "Movement and sound. Always.", "especially the animated phone and water falls": the looping clips (the animated
  // phone among them) run on every phone, also one set to reduce motion. The line that held them to their poster is gone.
  else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) api.play(); else api.pause(); }), { rootMargin: '25% 0px 25% 0px', threshold: 0.01 });
    io.observe(el);
    // 12/10/2026, Tony, of the animated phone: "The animation takes time we dont have to start". A clip marked data-eager is fetched a moment
    // after the page opens, so it is already moving when it comes into view.
    if (el.dataset.eager) setTimeout(() => { try { v.preload = 'auto'; api.load(); } catch (e) {} }, 900);
  } else api.play();
  el._loop = api; AP.loops.push(api); return api;
};
/* 12/10/2026, Tony: "Movement and sound. Always." A phone in Low Power Mode holds every self-playing film still. A tap anywhere on the
   page starts the ones that should be moving at that moment; nothing else is touched. */
AP.wake = function(){ try { AP.loops.forEach(a => { if (a.want && a.video.paused) a.play(); }); } catch (e) {} };
['touchend', 'click', 'keydown'].forEach(n => addEventListener(n, AP.wake, { capture: true, passive: true }));
function seekVideo(v, t){
  return new Promise(res => {
    if (!v.src || v.readyState < 1) { const once = () => { v.removeEventListener('loadedmetadata', once); seekVideo(v, t).then(res); }; v.addEventListener('loadedmetadata', once); if (!v.src && v.parentElement && v.parentElement.dataset.src) v.src = v.parentElement.dataset.src; setTimeout(res, 1200); return; }
    v.pause(); const d = v.duration || 10; const tt = ((t % d) + d) % d;
    if (Math.abs(v.currentTime - tt) < .02) return res();
    const done = () => { v.removeEventListener('seeked', done); res(); };
    v.addEventListener('seeked', done); v.currentTime = tt; setTimeout(res, 600);
  });
}
AP.seekVideos = function(t){
  const vids = $$('video').filter(v => { const r = v.getBoundingClientRect(); return r.bottom > -innerHeight && r.top < innerHeight * 2 && v.offsetParent !== null; });
  return Promise.all(vids.map(v => seekVideo(v, t)));
};

/* ---------- cinematic cut: shots crossfading on a timeline ---------- */
/* <div class="ap-cut" data-fade="1.8"><div class="shot" data-dur="6"><video …></div><div class="shot" data-dur="5"><img …></div>…</div> */
AP.cut = function(el, opts){
  opts = Object.assign({ fade: Number(el.dataset.fade) || 1.8, zoom: 0.08, loop: true }, opts || {});
  const shots = $$('.shot', el);
  const durs = shots.map(s => Number(s.dataset.dur) || 6);
  const starts = []; let acc = 0; durs.forEach(d => { starts.push(acc); acc += d; });
  const DUR = acc;
  shots.forEach(s => { const lp = $('.ap-loop', s); if (lp) AP.loop(lp); });
  const vids = shots.map(s => $('video', s));
  let running = false, t0 = 0, raf = 0, last = -1;
  function seek(t){
    const tt = opts.loop ? ((t % DUR) + DUR) % DUR : clamp(t, 0, DUR);
    let active = -1;
    shots.forEach((s, i) => {
      const a = starts[i], b = a + durs[i], f = opts.fade;
      // visible from a - f (fading in under the previous) to b (the next fades in over us)
      let o = 0;
      if (tt >= a - f && tt < b) o = tt < a ? breathe((tt - (a - f)) / f) : 1;
      // the first shot also shows at the very end so the loop closes
      if (i === 0 && opts.loop && tt >= DUR - f) o = breathe((tt - (DUR - f)) / f);
      if (i === shots.length - 1 && tt >= b - f && tt < b && opts.loop) o = 1 - breathe((tt - (b - f)) / f);
      s.style.opacity = o.toFixed(3);
      s.style.zIndex = o > 0 ? (i === 0 && tt >= DUR - f ? 5 : 2) : 1;
      const local = clamp((tt - a + f) / (durs[i] + f), 0, 1);
      s.style.transform = `scale(${(1 + opts.zoom * local).toFixed(4)})`;
      if (o > 0.02 && active < 0) active = i;
    });
    if (active !== last) { last = active; if (!AP.render) vids.forEach((v, i) => { if (!v) return; const lp = shots[i]._loopApi || (shots[i].querySelector('.ap-loop') || {})._loop; if (Math.abs(i - active) <= 1 || (active === 0 && i === shots.length - 1) || (active === shots.length - 1 && i === 0)) { if (lp) lp.play(); else v.play().catch(() => {}); } else { if (lp) lp.pause(); else v.pause(); } }); }
    return tt;
  }
  function loop(now){ seek((now - t0) / 1000); raf = requestAnimationFrame(loop); }
  const api = { el, DUR, seek, shots,
    start(){ if (running || !AP.motion) { seek(0); return; } running = true; t0 = performance.now(); raf = requestAnimationFrame(loop); },
    stop(){ running = false; cancelAnimationFrame(raf); } };
  if (AP.render) { shots.forEach(s => { const v = $('video', s); if (v) { v.preload = 'auto'; if (!v.src && v.dataset.src) v.src = v.dataset.src; } }); }
  seek(0);
  AP.registerSeek(t => { seek(t); });
  el._cut = api; return api;
};

/* ---------- the site-wide sound layer ---------- */
/* Beds: real files (AP.sound.register('creek', 'media/bed-creek.mp3')) or synthesized in Web Audio (dawn, wind/desert, ocean, hearth/fire, creek).
   Sections carry data-scene="creek|dawn|wind|ocean|hearth"; AP.scenes() crossfades the bed as each section crosses the middle of the screen. */
AP.sound = {
  on: false, scene: null, ctx: null, master: null, _buttons: [], files: {}, _bed: null, _fileBed: null, _level: 1, _duck: 1, _noise: null, _started: false,
  register(scene, url){ AP.sound.files[scene] = url; },
  // 12/3 Tony: "There is a water sound the whole time" / "Yes match them". Every scene plays a real recording of its own
  // (the made-up noise beds all read as rushing water). A page may still register its own file; these are the defaults.
  defaults: (function(){ const b = '/media/beds/bed-', m = { creek: 'creek', water: 'creek', dawn: 'dawn', morning: 'dawn', wind: 'desert', desert: 'desert', mesa: 'desert', ocean: 'ocean', sea: 'ocean', hearth: 'hearth', fire: 'hearth', council: 'hearth', night: 'night' }; const o = {}; Object.keys(m).forEach(k => { o[k] = b + m[k] + '.mp3?v=1203'; }); return o; })(),
  ensure(){
    const S = AP.sound; if (S.ctx) { if (S.ctx.state === 'suspended') S.ctx.resume(); return S.ctx; }
    try { S.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    S.master = S.ctx.createGain(); S.master.gain.value = 0; S.master.connect(S.ctx.destination);
    S.fx = S.ctx.createGain(); S.fx.gain.value = 1; S.fx.connect(S.ctx.destination);
    return S.ctx;
  },
  noise(){ const S = AP.sound; if (S._noise) return S._noise; const n = S.ctx.sampleRate * 2, b = S.ctx.createBuffer(2, n, S.ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } S._noise = b; return b; },
  toggle(){ AP.sound.on ? AP.sound.stop() : AP.sound.start(); },
  start(){
    const S = AP.sound; if (!S.ensure()) return;
    S.on = true; S._started = true; html.classList.add('sound-on');
    S._buttons.forEach(b => b.setAttribute('aria-pressed', 'true'));
    S.master.gain.cancelScheduledValues(S.ctx.currentTime); S.master.gain.setTargetAtTime(0.5, S.ctx.currentTime, 0.8);
    S.set(S.scene || html.dataset.scene || 'creek', true);
    try { localStorage.setItem('ap.sound', '1'); } catch (e) {}
    S.tick(0.02);
    dispatchEvent(new CustomEvent('ap:sound', { detail: { on: true } }));
  },
  stop(){
    const S = AP.sound; S.on = false; html.classList.remove('sound-on');
    S._buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));
    if (S.ctx) { S.master.gain.cancelScheduledValues(S.ctx.currentTime); S.master.gain.setTargetAtTime(0, S.ctx.currentTime, 0.5); }
    if (S._fileBed) S._fadeEl(S._fileBed, 0, 1500, true);
    S._fileBed = null;
    setTimeout(() => { if (!S.on && S._bed) { S._bed.stop(); S._bed = null; } }, 2600);
    try { localStorage.setItem('ap.sound', '0'); } catch (e) {}
    dispatchEvent(new CustomEvent('ap:sound', { detail: { on: false } }));
  },
  level(v){ const S = AP.sound; S._level = v; if (S.ctx && S.on) S.master.gain.setTargetAtTime(0.5 * v, S.ctx.currentTime, 0.6); if (S._fileBed) S._fadeEl(S._fileBed, 0.55 * v * S._duck, 700); },
  duck(d){ const S = AP.sound; S._duck = d ? 0.3 : 1; if (S.ctx && S.on) S.master.gain.setTargetAtTime(0.5 * S._level * S._duck, S.ctx.currentTime, d ? 0.4 : 1.2); if (S._fileBed) S._fadeEl(S._fileBed, 0.55 * S._level * S._duck, d ? 500 : 1500); },
  set(scene, force){
    const S = AP.sound; if (!scene) return; if (scene === S.scene && !force) return; S.scene = scene;
    if (!S.on || !S.ctx) return;
    // fade out whatever plays
    if (S._bed) { const old = S._bed; old.out.gain.setTargetAtTime(0, S.ctx.currentTime, 1.1); setTimeout(() => old.stop(), 3200); S._bed = null; }
    if (S._fileBed) { S._fadeEl(S._fileBed, 0, 2800, true); S._fileBed = null; }
    const url = S.files[scene] || S.defaults[scene];
    if (url) {
      const a = new Audio(); a.src = url; a.loop = true; a.preload = 'auto'; a.volume = 0; a.crossOrigin = 'anonymous';
      a.play().then(() => S._fadeEl(a, 0.55 * S._level * S._duck, 2600)).catch(() => {});
      S._fileBed = a;
    } else {
      const bed = S._synth(scene); if (bed) { bed.out.gain.setValueAtTime(0, S.ctx.currentTime); bed.out.gain.setTargetAtTime(1, S.ctx.currentTime, 1.4); S._bed = bed; }
    }
    dispatchEvent(new CustomEvent('ap:scene', { detail: { scene } }));
  },
  _fadeEl(a, to, ms, stopAfter){
    const from = a.volume, t0 = performance.now();
    const f = now => { const p = clamp((now - t0) / ms, 0, 1); a.volume = from + (to - from) * p; if (p < 1) requestAnimationFrame(f); else if (stopAfter) { a.pause(); a.src = ''; } };
    requestAnimationFrame(f);
  },
  // synthesized beds, the same recipes as the session masters (peaks_master.py)
  _synth(scene){
    const S = AP.sound, c = S.ctx, now = c.currentTime; if (!c) return null;
    const out = c.createGain(); out.gain.value = 0; out.connect(S.master);
    const nodes = [], timers = [];
    const src = () => { const s = c.createBufferSource(); s.buffer = S.noise(); s.loop = true; s.start(); nodes.push(s); return s; };
    const bp = (lo, hi) => { const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = lo; h.Q.value = .5; const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = hi; l.Q.value = .5; h.connect(l); return { i: h, o: l }; };
    const lfo = (period, base, depth, shape) => { // returns an AudioParam-driving node: base + depth*(0.5+0.5 sin)
      const o = c.createOscillator(); o.frequency.value = 1 / period; o.start(now); nodes.push(o);
      const g = c.createGain(); g.gain.value = depth * .5; o.connect(g);
      const k = c.createConstantSource(); k.offset.value = base + depth * .5; k.start(now); nodes.push(k);
      const sum = c.createGain(); g.connect(sum); k.connect(sum);
      if (shape) { // shaped swell: base + depth * ((0.5+0.5 sin)^shape), mapped through a curve on the raw oscillator
        const ws = c.createWaveShaper(); const cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; cv[i] = base + depth * Math.pow((x + 1) / 2, shape); } ws.curve = cv; ws.oversample = 'none'; o.connect(ws); return ws; }
      return sum;
    };
    const mod = (node, ctl) => { const g = c.createGain(); g.gain.value = 0; ctl.connect(g.gain); node.connect(g); return g; };
    const mix = (node, gain) => { const g = c.createGain(); g.gain.value = gain; node.connect(g); g.connect(out); return g; };
    const burstBuf = (len, decay) => { const n = Math.max(8, Math.floor(len * c.sampleRate)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n / decay)); return b; };
    if (scene === 'creek' || scene === 'water') {
      const a = bp(450, 5000); src().connect(a.i); mix(a.o, .55);
      const b = bp(900, 7000); src().connect(b.i); mix(mod(b.o, lfo(0.95, .4, .6)), .22);
      out.gain.value = 0; mix(out, 0); out._base = .9;
    } else if (scene === 'dawn' || scene === 'morning') {
      const a = bp(120, 1400); src().connect(a.i); const m1 = mod(a.o, lfo(9.5, 0, 1)); const m2 = mod(m1, lfo(23, 0, 1)); mix(m2, .65 * .9); mix(a.o, .35 * .9);
      // distant birds
      const birds = bp(1800, 4000); mix(birds.o, .9);
      const chirp = () => { if (!S.on) return; const f0 = 2300 + Math.random() * 1100, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 - 500, t + .22); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .08); g.gain.linearRampToValueAtTime(0, t + .22); o.connect(g); g.connect(birds.i); o.start(t); o.stop(t + .25); timers.push(setTimeout(chirp, (7 + Math.random() * 9) * 1000)); };
      timers.push(setTimeout(chirp, 4000));
    } else if (scene === 'wind' || scene === 'desert' || scene === 'mesa') {
      const a = bp(300, 3200); src().connect(a.i); let m = mod(a.o, lfo(11, 0, 1)); m = mod(m, lfo(5.3, 0, 1)); m = mod(m, lfo(31, 0, 1)); mix(m, .75 * .75); mix(a.o, .25 * .75);
      const b = bp(60, 300); src().connect(b.i); mix(mod(b.o, lfo(17, 0, 1)), .25);
    } else if (scene === 'ocean' || scene === 'sea') {
      const sw = lfo(7.2, 0, 1, 2.2), sw3 = lfo(7.2, 0, 1, 6.6);
      const a = bp(80, 700); src().connect(a.i); mix(mod(a.o, sw), .75 * .9); mix(a.o, .25 * .9);
      const b = bp(1500, 7000); src().connect(b.i); mix(mod(b.o, sw3), .35);
    } else if (scene === 'hearth' || scene === 'fire' || scene === 'council') {
      const a = bp(60, 500); src().connect(a.i); mix(mod(a.o, lfo(3.1, .7, .3)), .35);
      const cr = bp(800, 6000); mix(cr.o, 1.0);
      const bufs = [burstBuf(.006, 4), burstBuf(.012, 4), burstBuf(.02, 4), burstBuf(.009, 3)];
      const crackle = () => { if (!S.on) return; const s = c.createBufferSource(); s.buffer = bufs[Math.floor(Math.random() * bufs.length)]; const g = c.createGain(); g.gain.value = .05 + Math.random() * .2; s.connect(g); g.connect(cr.i); s.start(); timers.push(setTimeout(crackle, -Math.log(1 - Math.random()) * 350)); };
      timers.push(setTimeout(crackle, 200));
    } else { return S._synth('creek'); }
    return { out, stop(){ nodes.forEach(n => { try { n.stop(); } catch (e) {} }); timers.forEach(clearTimeout); try { out.disconnect(); } catch (e) {} } };
  },
  // soft interaction sounds (only when the layer is on)
  tone(f, dur, gain){ const S = AP.sound; if (!S.on || !S.ctx) return; const c = S.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(S.fx); const n = c.currentTime; g.gain.linearRampToValueAtTime(gain, n + .04); g.gain.exponentialRampToValueAtTime(.0001, n + dur); o.start(n); o.stop(n + dur + .05); },
  tick(g){ AP.sound.tone(1320, .12, g || .02); },
  chime(){ AP.sound.tone(392, 1.6, .05); setTimeout(() => AP.sound.tone(587, 1.4, .035), 180); }
};
// remembered preference: arm on the first gesture (browsers need one)
AP.onFirstGesture = function(fn){ const h = () => { removeEventListener('pointerdown', h); removeEventListener('keydown', h); fn(); }; addEventListener('pointerdown', h, { once: true }); addEventListener('keydown', h, { once: true }); };

/* ---------- scenes: data-scene sections drive the sound layer and <html data-scene> ---------- */
AP.scenes = function(root){
  const secs = $$('[data-scene]', root); if (!secs.length) return;
  let chip = $('.ap-scene-chip'); if (!chip) { chip = document.createElement('div'); chip.className = 'ap-scene-chip'; chip.innerHTML = '<i></i><span></span>'; document.body.appendChild(chip); }
  const apply = el => { const sc = el.dataset.scene; html.dataset.scene = sc; $('span', chip).textContent = el.dataset.sceneLabel || ({ creek: 'the creek', dawn: 'first light on the mesa', wind: 'wind on the mesa', desert: 'wind over sand', ocean: 'the Pacific', hearth: 'the fire' })[sc] || sc; AP.sound.set(sc); };
  if (AP.render || !('IntersectionObserver' in window)) { apply(secs[0]); return; }
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) apply(e.target); }); }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  secs.forEach(s => io.observe(s));
};

/* ---------- audio-reactive visuals (shared by players and voice lines) ---------- */
/* bands come from an AnalyserNode when the page is served over http(s); from a sidecar envelope file (name.env.json,
   made by shared/tools/make_env.py) when opened from a folder; from a slow breath when idle. */
AP.Visual = function(canvas, kind, opts){
  opts = Object.assign({ color: '#44665A', color2: '#D1A63C', bg: 'transparent' }, opts || {});
  const ctx = canvas.getContext('2d'); let W = 0, H = 0, dpr = 1;
  function resize(){ dpr = Math.min(2, window.devicePixelRatio || 1); const r = canvas.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  const sm = { low: 0, mid: 0, high: 0, level: 0 };
  const ripples = [];
  function draw(b, t){
    // smooth the bands so the picture breathes instead of jittering
    for (const k in sm) sm[k] += ((b[k] || 0) - sm[k]) * (b[k] > sm[k] ? .35 : .08);
    ctx.clearRect(0, 0, W, H);
    const c1 = opts.color, c2 = opts.color2;
    if (kind === 'horizon') {
      // a breathing horizon line, like the ridge of the Peaks
      const base = H * .62, n = 48; ctx.beginPath(); ctx.moveTo(0, H);
      for (let i = 0; i <= n; i++) { const x = i / n * W; const k = i / n; const hill = Math.sin(k * Math.PI * 1.1 + t * .15) * .5 + Math.sin(k * 6.3 + t * .4) * .25 + Math.sin(k * 13 + t * .9) * .12; const y = base - hill * H * .22 * (0.25 + sm.low * 1.1) - Math.sin(k * 31 + t * 3) * H * .06 * sm.high; ctx.lineTo(x, y); }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = hexA(c1, .18 + sm.mid * .3); ctx.fill();
      ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = i / n * W; const k = i / n; const hill = Math.sin(k * Math.PI * 1.1 + t * .15) * .5 + Math.sin(k * 6.3 + t * .4) * .25 + Math.sin(k * 13 + t * .9) * .12; const y = base - hill * H * .22 * (0.25 + sm.low * 1.1) - Math.sin(k * 31 + t * 3) * H * .06 * sm.high; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = c2; ctx.lineWidth = 1.6; ctx.globalAlpha = .7 + sm.level * .3; ctx.stroke(); ctx.globalAlpha = 1;
      // the sun: a disc that brightens with the voice
      ctx.beginPath(); ctx.arc(W * .78, base - H * .3, 4 + sm.level * 9, 0, Math.PI * 2); ctx.fillStyle = hexA(c2, .35 + sm.level * .6); ctx.fill();
    } else if (kind === 'ripples') {
      const cx = W / 2, cy = H * .5, R = Math.max(W, H) * .6;
      if (sm.level > .22 && (ripples.length === 0 || t - ripples[ripples.length - 1].t > .18 - sm.level * .1)) ripples.push({ t, a: .5 + sm.level * .5 });
      while (ripples.length && t - ripples[0].t > 2.8) ripples.shift();
      ripples.forEach(r => { const age = (t - r.t) / 2.8; ctx.beginPath(); ctx.ellipse(cx, cy, 6 + age * R, (6 + age * R) * .36, 0, 0, Math.PI * 2); ctx.strokeStyle = hexA(c1, (1 - age) * .55 * r.a); ctx.lineWidth = 1.5 + (1 - age) * 1.5; ctx.stroke(); });
      ctx.beginPath(); ctx.ellipse(cx, cy, 5 + sm.low * 14, (5 + sm.low * 14) * .36, 0, 0, Math.PI * 2); ctx.fillStyle = hexA(c2, .5 + sm.level * .5); ctx.fill();
      // resting water lines
      for (let i = 0; i < 3; i++) { const y = cy + (i - 1) * H * .28 + Math.sin(t * .7 + i) * 2; ctx.beginPath(); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, y + Math.sin(x * .05 + t * 1.3 + i * 2) * (1.2 + sm.mid * 3)); ctx.strokeStyle = hexA(c1, .18); ctx.lineWidth = 1; ctx.stroke(); }
    } else if (kind === 'bars') {
      const n = Math.max(8, Math.floor(W / 5)); for (let i = 0; i < n; i++) { const k = i / n; const v = (k < .33 ? sm.low : k < .66 ? sm.mid : sm.high) * (0.6 + 0.4 * Math.sin(i * 1.7 + t * 4)) + .08; const h = Math.max(2, v * H * .9); ctx.fillStyle = hexA(c1, .6 + .4 * v); ctx.fillRect(i * (W / n) + 1, H / 2 - h / 2, Math.max(1, W / n - 2), h); }
    } else { // rings
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .42 + Math.max(0, (W - H)) * .08;
      for (let i = 5; i >= 0; i--) { const k = i / 5; const r = R * (0.18 + k * .95) * (1 + sm.low * .18 * (1 - k * .5)) + Math.sin(t * .9 + i) * 1.2; ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.9, r * .62, 0, 0, Math.PI * 2); ctx.strokeStyle = hexA(i % 2 ? c1 : c2, .12 + (1 - k) * .3 + sm.mid * .3); ctx.lineWidth = 1 + (1 - k) * 1.2 + sm.high * 1.5; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(cx, cy, 6 + sm.level * 16, (6 + sm.level * 16) * .5, 0, 0, Math.PI * 2); ctx.fillStyle = hexA(c2, .55 + sm.level * .45); ctx.fill();
    }
  }
  return { draw, resize, canvas };
};
function hexA(hex, a){ if (hex[0] !== '#') return hex; const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a, 0, 1).toFixed(3)})`; }
AP.hexA = hexA;

/* band source for an <audio>: analyser (http) → envelope sidecar (file://) → idle breath */
function BandSource(audio, envUrl){
  const S = { bands: { low: 0, mid: 0, high: 0, level: 0 }, env: null, an: null, data: null, tainted: false };
  const useEnv = j => { if (j && j.data) { S.env = j; S.env.bytes = Uint8Array.from(atob(j.data), ch => ch.charCodeAt(0)); } };
  if (envUrl) {
    const key = envUrl.split('/').pop().replace(/\.env\.(json|js)$/, '');
    if (window.AP_ENV && window.AP_ENV[key]) useEnv(window.AP_ENV[key]);
    else if (AP.fileMode) { // fetch() is refused on file:// pages, so load the sidecar as a script (make_env.py writes name.env.js beside name.env.json)
      const sc = document.createElement('script'); sc.src = envUrl.replace(/\.env\.json$/, '.env.js'); sc.onload = () => { if (window.AP_ENV && window.AP_ENV[key]) useEnv(window.AP_ENV[key]); }; document.head.appendChild(sc);
    } else fetch(envUrl).then(r => r.ok ? r.json() : null).then(useEnv).catch(() => {});
  }
  S.attach = () => {
    // 11/8: on iPhone and iPad a voice routed through Web Audio is silenced by the ring/silent switch, so the voice
    // plays straight from the element there and the picture moves from the prepared envelope instead
    if (S.an || AP.fileMode || (/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)) || !AP.sound.ensure()) return;
    try { const c = AP.sound.ctx; const srcNode = c.createMediaElementSource(audio); S.an = c.createAnalyser(); S.an.fftSize = 512; S.an.smoothingTimeConstant = .6; srcNode.connect(S.an); S.an.connect(c.destination); S.data = new Uint8Array(S.an.frequencyBinCount); } catch (e) { S.an = null; }
  };
  S.read = t => {
    const b = S.bands;
    if (S.an && !S.tainted) {
      S.an.getByteFrequencyData(S.data); const n = S.data.length; let lo = 0, mi = 0, hi = 0; const a = Math.floor(n * .06), bq = Math.floor(n * .25);
      for (let i = 1; i < a; i++) lo += S.data[i]; for (let i = a; i < bq; i++) mi += S.data[i]; for (let i = bq; i < n * .7; i++) hi += S.data[i];
      lo /= (a - 1) * 255; mi /= (bq - a) * 255; hi /= (n * .7 - bq) * 255;
      if (!audio.paused && audio.currentTime > .7 && lo + mi + hi === 0) S.tainted = true;
      else { b.low = Math.min(1, lo * 1.6); b.mid = Math.min(1, mi * 2.2); b.high = Math.min(1, hi * 3.5); b.level = Math.min(1, (lo * 1.2 + mi * 1.6 + hi * 1.2) / 1.6); return b; }
    }
    if (S.env && S.env.bytes) {
      const i = Math.floor(audio.currentTime * S.env.rate) * 3; const E = S.env.bytes;
      if (i + 2 < E.length) { b.low = E[i] / 255; b.mid = E[i + 1] / 255; b.high = E[i + 2] / 255; b.level = Math.min(1, (b.low + b.mid + b.high) / 2.2); return b; }
    }
    // idle: a slow breath, faintly alive
    const s = .06 + .05 * (0.5 + 0.5 * Math.sin(t * .7)); b.low = s; b.mid = s * .6; b.high = s * .3; b.level = s; return b;
  };
  return S;
}

/* ---------- the audio player ---------- */
/* <div class="ap-player" data-src="x.mp3" data-title="…" data-sub="…" data-visual="rings|horizon|ripples|bars" [data-env="x.env.json"] [data-masked="1"] [data-color="#44665A"]
       [data-preview="member|free" data-full="6 min"]></div>
   data-preview: the file is a 30-second preview. "member" adds the door to the membership; "free" adds the door to the free sign-up. */
AP.players = []; AP.current = null;
AP.player = function(el, opts){
  if (el.dataset.playerDone) return el._player; el.dataset.playerDone = '1';
  opts = Object.assign({ src: el.dataset.src, title: el.dataset.title || '', sub: el.dataset.sub || '', visual: el.dataset.visual || 'rings', env: el.dataset.env || (el.dataset.src ? el.dataset.src.replace(/\.(mp3|m4a|wav|ogg)$/i, '.env.json') : ''), masked: el.dataset.masked !== '0', color: el.dataset.color || getComputedStyle(el).getPropertyValue('--pc').trim() || '#44665A', color2: el.dataset.color2 || '#D1A63C', duration: Number(el.dataset.duration) || 0, preview: el.dataset.preview || '', full: el.dataset.full || '' }, opts || {});
  const door = opts.preview === 'free'
    ? `<p class="door"><span>30-second preview${opts.full ? ` of ${opts.full}` : ''}</span><a href="${AP.href(AP.JOIN.free)}">Free in full with a sign-up <span class="arrow">→</span></a></p>`
    : opts.preview ? `<p class="door"><span>30-second preview${opts.full ? ` of ${opts.full}` : ''}</span><a href="${AP.JOIN.monthly}">Members listen in full <span class="arrow">→</span></a></p>` : '';
  if (opts.preview) el.classList.add('is-preview');
  el.innerHTML = `<button class="play" type="button" aria-label="Play ${opts.preview ? 'a preview of ' : ''}${opts.title}"><svg class="ic-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="ic-pause" viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>
    <div class="meta"><h3 class="t">${opts.title}</h3>${opts.sub ? `<p>${opts.sub}</p>` : ''}</div>
    <div class="vis"><canvas aria-hidden="true"></canvas></div>
    <div class="bar"><span class="cur">0:00</span><div class="meter" role="slider" aria-label="Position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i></div><span class="dur">${opts.duration ? fmt(opts.duration) : '–:––'}</span></div>
    ${door}`;
  const audio = new Audio(); audio.preload = 'none'; audio.src = opts.src;
  const canvas = $('canvas', el), vis = AP.Visual(canvas, opts.visual, { color: opts.color, color2: opts.color2 });
  const bands = BandSource(audio, opts.env);
  const meter = $('.meter', el), fill = $('.meter i', el), cur = $('.cur', el), dur = $('.dur', el), btn = $('.play', el);
  let raf = 0, t0 = performance.now(), visible = true;
  function frame(now){ const t = (now - t0) / 1000; if (visible || !audio.paused) vis.draw(bands.read(t), t); raf = requestAnimationFrame(frame); }
  if (AP.motion) raf = requestAnimationFrame(frame); else { vis.draw(bands.read(0), 0); AP.registerSeek(t => vis.draw(bands.read(t), t)); } // the renderer still sees the picture breathe
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { threshold: 0 }).observe(el);
  const api = { el, audio, opts,
    play(){ if (AP.current && AP.current !== api) AP.current.pause(); AP.current = api; bands.attach(); audio.play().then(() => { el.classList.add('playing'); AP.sound.duck(true); dispatchEvent(new CustomEvent('ap:play', { detail: api })); }).catch(() => {}); },
    pause(){ audio.pause(); el.classList.remove('playing'); if (AP.current === api) AP.sound.duck(false); },
    toggle(){ audio.paused ? api.play() : api.pause(); },
    seek(frac){ if (audio.duration) audio.currentTime = clamp(frac, 0, 1) * audio.duration; } };
  btn.addEventListener('click', () => { api.toggle(); AP.sound.tick(0.015); });
  audio.addEventListener('timeupdate', () => { const d = audio.duration || opts.duration || 1; fill.style.width = (100 * audio.currentTime / d) + '%'; cur.textContent = fmt(audio.currentTime); meter.setAttribute('aria-valuenow', Math.round(100 * audio.currentTime / d)); });
  audio.addEventListener('loadedmetadata', () => { dur.textContent = fmt(audio.duration); });
  audio.addEventListener('ended', () => { el.classList.remove('playing'); AP.sound.duck(false); AP.sound.chime(); dispatchEvent(new CustomEvent('ap:ended', { detail: api })); });
  audio.addEventListener('pause', () => el.classList.remove('playing'));
  meter.addEventListener('click', e => { const r = meter.getBoundingClientRect(); api.seek((e.clientX - r.left) / r.width); });
  meter.addEventListener('keydown', e => { if (e.key === 'ArrowRight') audio.currentTime += 15; if (e.key === 'ArrowLeft') audio.currentTime -= 15; });
  el._player = api; AP.players.push(api); return api;
};
function fmt(s){ s = Math.max(0, Math.round(s || 0)); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); }
AP.fmt = fmt;

/* ---------- "hear him say it": a short line, words arriving with the voice ---------- */
/* <button class="ap-say" data-src="snip.mp3" data-text="…" [data-who="Week one"] [data-auto="1"]></button> */
AP.says = [];
AP.say = function(el){
  if (el.dataset.sayDone) return el._say; el.dataset.sayDone = '1';
  const text = el.dataset.text || el.textContent.trim(), who = el.dataset.who || '';
  const words = text.split(/\s+/);
  el.innerHTML = `<span class="ic"><canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="txt">${words.map(w => `<span class="w">${w}</span>`).join(' ')}</span>${who ? `<span class="who">${who}</span>` : ''}`;
  el.classList.add('armed'); el.setAttribute('aria-label', `Hear it said: ${text}`);
  const audio = new Audio(); audio.preload = 'none'; audio.src = el.dataset.src;
  const canvas = $('canvas', el), vis = AP.Visual(canvas, 'bars', { color: '#100B0D', color2: '#100B0D' });
  const bands = BandSource(audio, el.dataset.env || el.dataset.src.replace(/\.(mp3|m4a|wav)$/i, '.env.json'));
  const W = $$('.txt .w', el);
  let raf = 0, t0 = 0, played = false;
  function frame(now){ const t = (now - t0) / 1000; vis.draw(bands.read(t), t); const d = audio.duration || Number(el.dataset.duration) || words.length * .38; const lead = .25; const k = (audio.currentTime + lead) / d; W.forEach((w, i) => w.classList.toggle('on', i / W.length <= k)); if (!audio.paused) raf = requestAnimationFrame(frame); }
  const api = { el, audio, play(){ if (AP.current && AP.current.audio !== audio) AP.current.pause(); AP.says.forEach(s => { if (s !== api) s.stop(); }); bands.attach(); W.forEach(w => w.classList.remove('on')); el.classList.remove('done'); audio.currentTime = 0; audio.play().then(() => { played = true; el.classList.add('playing'); AP.sound.duck(true); t0 = performance.now(); raf = requestAnimationFrame(frame); }).catch(() => {}); }, stop(){ audio.pause(); el.classList.remove('playing'); cancelAnimationFrame(raf); } };
  el.addEventListener('click', () => { audio.paused ? api.play() : api.stop(); });
  audio.addEventListener('ended', () => { el.classList.remove('playing'); el.classList.add('done'); W.forEach(w => w.classList.add('on')); AP.sound.duck(false); cancelAnimationFrame(raf); });
  audio.addEventListener('pause', () => { if (AP.current !== api) AP.sound.duck(false); });
  // auto: say it once when it scrolls into view, if the visitor has the sound on
  if (el.dataset.auto && AP.motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && AP.sound.on && !played && !(AP.current && !AP.current.audio.paused)) { api.play(); io.unobserve(el); } }), { rootMargin: '-30% 0px -30% 0px', threshold: 0 });
    io.observe(el);
  }
  el._say = api; AP.says.push(api); return api;
};

/* ---------- particle fields (deterministic in t, so the renderer can seek them) ---------- */
/* <canvas class="ap-particles" data-kind="ripples|sand|embers|stars|pollen" [data-n="120"] [data-color="#fff"]></canvas> */
AP.particles = function(canvas, kind, opts){
  kind = kind || canvas.dataset.kind || 'pollen';
  opts = Object.assign({ n: Number(canvas.dataset.n) || ({ ripples: 7, sand: 140, embers: 80, stars: 260, pollen: 70 })[kind] || 80, color: canvas.dataset.color || ({ ripples: '#FFFFFF', sand: '#E8D9B8', embers: '#F0A24A', stars: '#FFF6DE', pollen: '#FFE9B8' })[kind], speed: Number(canvas.dataset.speed) || 1, pivot: (canvas.dataset.pivot || '50,110').split(',').map(Number), opacity: Number(canvas.dataset.opacity) || 1 }, opts || {});
  const ctx = canvas.getContext('2d'); let W = 0, H = 0, dpr = 1;
  function resize(){ dpr = Math.min(2, window.devicePixelRatio || 1); const r = canvas.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  // seeded particles
  let s = 7 + kind.length * 31; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const P = []; for (let i = 0; i < opts.n; i++) P.push({ x: rnd(), y: rnd(), z: rnd(), ph: rnd() * Math.PI * 2, w: .5 + rnd(), v: .4 + rnd() * .8, r: rnd() });
  const col = opts.color;
  function seek(t){
    t = t * opts.speed; ctx.clearRect(0, 0, W, H); ctx.globalAlpha = opts.opacity;
    if (kind === 'embers') {
      P.forEach(p => { const life = 14 + p.w * 10; const k = ((t * p.v / life) + p.y) % 1; const y = H * (1.08 - k * 1.2); const x = W * (p.x + .06 * Math.sin(t * (.4 + p.v * .3) + p.ph) + .02 * Math.sin(t * 1.7 + p.ph * 2)); const a = (1 - k) * (.45 + .55 * (0.5 + 0.5 * Math.sin(t * (3 + p.v * 4) + p.ph))) * (k < .08 ? k / .08 : 1); const r = .8 + p.z * 2.2 * (1 - k * .5); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = hexA(p.r > .7 ? '#FFE08A' : col, a); ctx.fill(); if (p.z > .8) { ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fillStyle = hexA(col, a * .12); ctx.fill(); } });
    } else if (kind === 'sand') {
      ctx.lineCap = 'round';
      P.forEach(p => { const span = 6 + p.w * 6; const k = ((t * p.v / span) + p.x) % 1.2 - .1; const x = W * k; const gust = .5 + .5 * Math.sin(t * .35 + p.ph) * Math.sin(t * .11); const y = H * (p.y + .03 * Math.sin(t * .9 + p.ph) + .015 * Math.sin(t * 2.3 + p.ph * 3)); const len = 6 + p.z * 22 * (0.4 + gust); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y - len * .08); ctx.strokeStyle = hexA(col, .08 + p.z * .22 * (0.3 + gust)); ctx.lineWidth = .6 + p.z * .9; ctx.stroke(); });
    } else if (kind === 'pollen') {
      P.forEach(p => { const x = W * (p.x + .04 * Math.sin(t * (.18 + p.v * .12) + p.ph) + .015 * Math.sin(t * .9 + p.ph * 2)); const y = H * (((p.y - t * .006 * p.v) % 1 + 1) % 1 + .02 * Math.cos(t * (.22 + p.v * .1) + p.ph)); const a = .25 + .5 * (0.5 + 0.5 * Math.sin(t * (.6 + p.v) + p.ph)); const r = .7 + p.z * 2.6; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, hexA(col, a)); g.addColorStop(.35, hexA(col, a * .35)); g.addColorStop(1, hexA(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); });
    } else if (kind === 'stars') {
      const cx = W * opts.pivot[0] / 100, cy = H * opts.pivot[1] / 100, R = Math.hypot(W, H) * 1.1, rot = t * .0045;
      P.forEach(p => { const a = p.ph + rot, r = R * Math.sqrt(p.z); const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); if (x < -4 || y < -4 || x > W + 4 || y > H + 4) return; const tw = .55 + .45 * Math.sin(t * (1.1 + p.v * 2) + p.ph * 7); const sz = p.r > .93 ? 1.6 : p.r > .7 ? 1.1 : .7; ctx.beginPath(); ctx.arc(x, y, sz, 0, Math.PI * 2); ctx.fillStyle = hexA(col, (0.35 + p.r * .65) * tw); ctx.fill(); if (p.r > .96) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = hexA(col, .08 * tw); ctx.fill(); } });
      // faint star roads: short arcs behind the brightest
      ctx.strokeStyle = hexA(col, .06); ctx.lineWidth = 1; P.slice(0, 18).forEach(p => { const r = R * Math.sqrt(p.z); ctx.beginPath(); ctx.arc(cx, cy, r, p.ph + rot - .25, p.ph + rot); ctx.stroke(); });
    } else { // ripples
      P.forEach(p => { const per = 5 + p.w * 4; const cx = W * (.1 + p.x * .8), cy = H * (.15 + p.y * .7); for (let j = 0; j < 3; j++) { const k = ((((t / per) + p.ph / 6.283 + j / 3) % 1) + 1) % 1; const r = 4 + k * (40 + p.z * 90); /* k stays in 0..1 even when the first frame's clock reads a hair before t0 */ ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .42, 0, 0, Math.PI * 2); ctx.strokeStyle = hexA(col, (1 - k) * (1 - k) * .45); ctx.lineWidth = 1 + (1 - k) * 1.4; ctx.stroke(); } });
    }
    ctx.globalAlpha = 1;
  }
  let raf = 0, running = false, t0 = performance.now(), visible = true;
  function loop(now){ if (visible) seek((now - t0) / 1000); raf = requestAnimationFrame(loop); }
  const api = { canvas, kind, seek, resize, start(){ if (running || !AP.motion) { seek(3); return; } running = true; t0 = performance.now(); raf = requestAnimationFrame(loop); }, stop(){ running = false; cancelAnimationFrame(raf); } };
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { rootMargin: '10% 0px', threshold: 0 }).observe(canvas);
  AP.registerSeek(t => seek(t));
  api.start(); canvas._particles = api; return api;
};

/* ---------- the breath ring: in four, hold four, out six, hold four ---------- */
AP.breathRing = function(host, opts){
  opts = Object.assign({ rounds: 3, legend: true, tones: true, size: 600, rest: ['Breathe', 'with the water'], onFinish: null, onStart: null }, opts || {});
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const STEPS = [['In', 4], ['Hold', 4], ['Out', 6], ['Hold', 4]], ROUND = 18, ROUNDS = opts.rounds, SESSION = ROUND * ROUNDS, R0 = 120, R1 = 215;
  host.classList.add('ap-ring');
  const svg = el('svg', { viewBox: '0 0 600 600', role: 'img', 'aria-label': 'The stone breath: a ring that grows for four, holds four, settles for six, holds four' }, host);
  el('circle', { cx: 300, cy: 300, r: 190, fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1.5 }, svg);
  const halo = el('circle', { cx: 300, cy: 300, r: 140, fill: 'none', stroke: '#D9A84C', 'stroke-width': 28, opacity: .14 }, svg);
  const disc = el('circle', { cx: 300, cy: 300, r: 140, fill: '#D9A84C', 'fill-opacity': .06, stroke: '#D9A84C', 'stroke-width': 5 }, svg);
  const dotsG = el('g', {}, svg);
  for (let i = 0; i < ROUNDS; i++) el('circle', { cx: 300 + (i - (ROUNDS - 1) / 2) * 34, cy: 380, r: 7, fill: '#D9A84C', 'fill-opacity': 0, stroke: '#fff', 'stroke-opacity': .6, 'stroke-width': 2 }, dotsG);
  const word = el('text', { class: 'word', x: 300, y: 292, 'text-anchor': 'middle' }, svg); word.textContent = opts.rest[0];
  const count = el('text', { class: 'count', x: 300, y: 342, 'text-anchor': 'middle' }, svg); count.textContent = opts.rest[1];
  if (opts.legend) { const lg = el('text', { class: 'legend', x: 300, y: 560, 'text-anchor': 'middle' }, svg); lg.textContent = 'IN 4 · HOLD 4 · OUT 6 · HOLD 4'; }
  function stepAt(t){ const tr = ((t % ROUND) + ROUND) % ROUND; let u = tr, i = 0; while (u >= STEPS[i][1]) { u -= STEPS[i][1]; i++; } return { i, name: STEPS[i][0], n: STEPS[i][1], u, round: Math.floor(t / ROUND) }; }
  function draw(t, active){
    const s = stepAt(t); const k = s.i === 0 ? breathe(s.u / 4) : s.i === 1 ? 1 : s.i === 2 ? 1 - breathe(s.u / 6) : 0; const r = R0 + (R1 - R0) * k;
    disc.setAttribute('r', r); halo.setAttribute('r', r); disc.setAttribute('fill-opacity', .05 + .09 * k); halo.setAttribute('opacity', .1 + .12 * k);
    if (active) { word.textContent = s.name; count.textContent = String(Math.min(s.n, Math.floor(s.u) + 1)); Array.from(dotsG.childNodes).forEach((c, i) => c.setAttribute('fill-opacity', i < s.round ? 1 : (i === s.round ? .5 : 0))); }
    return s;
  }
  let active = false, t0 = 0, lastStep = -1, raf = 0, running = false;
  function tone(f, d, g){ if (!opts.tones) return; const S = AP.sound; if (!S.ensure()) return; const c = S.ctx, o = c.createOscillator(), gn = c.createGain(); o.type = 'sine'; o.frequency.value = f; gn.gain.value = 0; o.connect(gn); gn.connect(S.fx); const n = c.currentTime; gn.gain.linearRampToValueAtTime(g, n + .05); gn.gain.exponentialRampToValueAtTime(.0001, n + d); o.start(n); o.stop(n + d + .05); }
  function loop(){
    const t = (performance.now() - t0) / 1000;
    if (!active) { draw(t, false); raf = requestAnimationFrame(loop); return; }
    if (t < SESSION) { const s = draw(t, true); if (s.i !== lastStep) { lastStep = s.i; tone(s.i === 0 ? 330 : s.i === 2 ? 262 : 294, s.i === 2 ? 1.2 : .8, .05); } raf = requestAnimationFrame(loop); }
    else if (t < SESSION + 6) { word.textContent = 'Settle'; count.textContent = 'listen to the water'; draw(SESSION, false); raf = requestAnimationFrame(loop); }
    else finish();
  }
  function finish(){ active = false; t0 = performance.now(); word.textContent = opts.rest[0]; count.textContent = opts.rest[1]; Array.from(dotsG.childNodes).forEach(c => c.setAttribute('fill-opacity', 0)); tone(392, 1.6, .05); if (opts.onFinish) opts.onFinish(); }
  const api = { svg, STEPS, ROUND, ROUNDS, SESSION, DUR: SESSION + 6, draw, stepAt,
    seek(t, act){ draw(t, !!act); },
    start(){ if (active) return; AP.sound.ensure(); active = true; t0 = performance.now(); lastStep = -1; if (opts.onStart) opts.onStart(); if (!running) api.rest(); },
    rest(){ if (running || !AP.motion) { draw(0, false); return; } running = true; t0 = performance.now(); raf = requestAnimationFrame(loop); },
    stop(){ active = false; running = false; cancelAnimationFrame(raf); },
    get active(){ return active; } };
  api.rest();
  AP.registerSeek(t => { if (!active) draw(t, false); });
  return api;
};

/* ---------- render mode: deterministic seek for the frame renderer ---------- */
AP.seekers = [];
AP.registerSeek = fn => { AP.seekers.push(fn); };
AP.seekAll = function(t){ html.style.setProperty('--kb', t.toFixed(2)); AP.seekers.forEach(fn => { try { fn(t); } catch (e) {} }); };
// standard scroll-through: hold at the top, scroll the page with an eased curve, hold at the bottom
AP.scrollThrough = function(t, o){
  o = Object.assign({ hold: 4, end: (window.DURATION || 30) - 3, dur: window.DURATION || 30, from: 0, to: 1, curve: null }, o || {});
  const H = html.scrollHeight - innerHeight;
  let p = t <= o.hold ? 0 : t >= o.end ? 1 : (1 - Math.cos(Math.PI * (t - o.hold) / (o.end - o.hold))) / 2;
  if (o.curve) p = o.curve(p);
  const y = Math.round(H * (o.from + (o.to - o.from) * p));
  window.scrollTo(0, y);
  return y;
};
AP.seekPage = async function(t, o){
  AP.scrollThrough(t, o);
  if (AP.ST) AP.ST.update();
  AP.seekAll(t);
  $$('.reveal, [data-words]').forEach(el => el.classList.add('in'));
  await AP.seekVideos(t);
  return true;
};

/* ---------- init ---------- */
/* ---------- the sign-up wall (Tony, 11/10: "on ancestral peaks.. 30 sec max.. have to sign up.. no matter what") ----------
   45 seconds after a visitor first arrives (counted across pages and visits; 30 until 11/19), a sign-up covers the page until they join.
   Joining stores ap.free (the same key the Listening Room uses, so its two free sessions open) and sends through
   PeaksCapture: an email to the team via Web3Forms, plus the tribeawaken-capture list. The partner copy never asks. */
AP.gate = function(){
  if (AP.render || AP.fileMode || /partners/.test(location.hostname)) return;
  if (window.AP_NO_GATE) return;   // a page that is itself the sign-up (the begin page that ads lead to) does not ask twice
  // 11/19, Tony: "no require signup still but lets make to 45 seconds now" (it was 30)
  // 12/9, Tony: "at the very least they need to sign up.. maybe its 30 secs and they sign up" (it was 45)
  const WAIT = 30000;
  // The Mountain Within (free films for hard days): the sign-up still comes, and it carries the help lines
  const mw = /^\/mountain-within(\/|$)/.test(location.pathname);
  // 11/26: a button may open this same sign-up at once (the home page's Begin free); it does nothing for someone already in
  AP.gateOpen = show;
  let joined = null; try { joined = JSON.parse(localStorage.getItem('ap.free') || 'null'); } catch (e) {}
  if (joined) return;
  // 11/26: a member signed in on this device (js/peaks-members.js) is never asked to sign up
  try { if (JSON.parse(localStorage.getItem('ap.member') || 'null')) return; } catch (e) {}
  let ended = null; try { ended = JSON.parse(localStorage.getItem('ap.free.ended') || 'null'); } catch (e) {}
  if (ended) {
    try { if (sessionStorage.getItem('ap.ended.seen')) return; sessionStorage.setItem('ap.ended.seen', '1'); } catch (e) {}
    const c = document.createElement('div'); c.className = 'ap-ended'; c.setAttribute('role', 'status');
    c.innerHTML = `<p><b>Your three free months have ended${ended.name && ended.name !== 'Member' ? ', ' + String(ended.name).replace(/[<>&"]/g, '') : ''}.</b> What is free for everyone stays open. The whole of it is ${AP.yearly.open ? '$29 for a full year' : '$24 a month'}.</p>
      <div>${AP.yearly.open ? `<a class="btn earth" href="${AP.JOIN.yearBook}">$39 with Stone Breath</a><a class="btn ghost" href="${AP.JOIN.year}">$29 a full year</a>` : `<a class="btn earth" href="${AP.JOIN.month}">$24 a month</a>`}<button type="button" aria-label="Close">Not now</button></div>`;
    c.querySelector('button').addEventListener('click', () => c.remove());
    setTimeout(() => document.body.appendChild(c), 2500);
    return;
  }
  // Tony's own pass, like tribeawaken.com/?member: open any page with ?member once on a device and it never asks there
  if (/[?&]member\b/.test(location.search)) { try { localStorage.setItem('ap.free', JSON.stringify({ name: 'Member', at: Date.now(), pass: true })); } catch (e) {} return; }
  // 12/20, Tony: "we let them linger a bit longer in the featured room": in that day's featured room the sign-up waits two minutes
  const here = Date.now(); let feat = false;
  try { const q = (location.search.match(/[?&]fdate=(\d{4}-\d\d-\d\d)/) || [])[1], day = q || new Date(Date.now() - 7 * 36e5).toISOString().slice(0, 10);
    fetch('/next/featured.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { const f = (j.rooms || []).find(r => r.start <= day && day <= r.end); if (!f) return;
      const p = location.pathname.replace(/\/+$/, '/'); if (p === f.href.split('#')[0] || (f.test && p === f.test)) feat = true; }).catch(() => {}); } catch (e) {}
  // the home page (11/10, Tony): the opening and the welcome film are free to watch; the 30 seconds start only once the
  // visitor has scrolled past the section after the welcome film. Every other page counts from the visitor's first page.
  const after = document.querySelector('#welcome-film + section');
  if (after) {
    const past = () => after.getBoundingClientRect().bottom < innerHeight * 0.5;
    const arm = () => { if (!past()) return; removeEventListener('scroll', arm); setTimeout(due, WAIT); };
    addEventListener('scroll', arm, { passive: true }); setTimeout(arm, 1200);
    return;
  }
  let first = Date.now();
  try { const f = +localStorage.getItem('ap.first'); if (f) first = f; else localStorage.setItem('ap.first', String(first)); } catch (e) {}
  setTimeout(due, Math.max(0, WAIT - (Date.now() - first)));
  // never over a film or a session someone is watching or hearing (the welcome film above all): wait until it stops
  function busy(){ try { if (AP.current && AP.current.audio && !AP.current.audio.paused) return true;
    // Tony 11/14: the stone breath on /practice/ is free and whole: never stop someone mid-breath (or on its "done")
    if (document.querySelector('.breath.running, #done.show')) return true;
    // 11/25: nor over someone filling in the First Light form on the home page
    if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.fl-form')) return true;
    return [...document.querySelectorAll('video,audio')].some(m => !m.paused && !m.ended && !m.muted); } catch (e) { return false; } }
  function due(){ if (feat && Date.now() - here < 120000) { setTimeout(due, 120000 - (Date.now() - here)); return; } if (busy()) { setTimeout(due, 3000); return; } show(); }
  function capture(){ return new Promise(res => { if (window.PeaksCapture) return res(window.PeaksCapture);
    const sc = document.createElement('script'); sc.src = AP.href('/js/peaks-capture.js?v=1125c'); sc.onload = () => res(window.PeaksCapture || null); sc.onerror = () => res(null); document.head.appendChild(sc); }); }
  function show(){
    if (document.querySelector('.ap-gate')) return;
    // 11/25: someone who has just joined on this page (the First Light form on the home page) is not asked again
    try { if (JSON.parse(localStorage.getItem('ap.free') || 'null')) return; } catch (e) {}
    const g = document.createElement('div'); g.className = 'ap-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'apGateH');
    g.innerHTML = `<form class="ap-gate-card" novalidate>
      <div class="mk">${AP.markSVG}<span>Ancestral Peaks</span></div>
      <h2 id="apGateH">Come in free for three months.</h2>
      <p style="margin:0;font-weight:600;color:#F3D488">“Sit. Eat first. Then we’ll talk.” <span style="display:block;margin-top:.15rem;font-weight:500;font-size:.82rem;color:rgba(255,255,255,.6)">Ona, in Stone Breath</span></p>
      <p>Your first name and email open about a quarter of every room for three months, and First Light each weekday morning.</p>
      <fieldset class="why"><legend>What brings you here?</legend>
        <label><input type="radio" name="why" value="hard-season"><span>A hard season</span></label>
        <label><input type="radio" name="why" value="calm-under-pressure"><span>Calm under pressure</span></label>
        <label><input type="radio" name="why" value="stories-books"><span>Stories and books</span></label>
        <label><input type="radio" name="why" value="my-work"><span>My work</span></label>
      </fieldset>
      <label><span>First name</span><input name="name" autocomplete="given-name" required></label>
      <label><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" required></label>
      <input class="hp" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn earth" type="submit">Join free <span class="arrow">→</span></button>
      <p class="err" aria-live="polite"></p>
      <p class="fine">Members: use the email you joined with. Nothing to pay here.</p>${mw ? `
      <p class="fine">Struggling right now? Call or text 988 in the United States and Canada, call Samaritans free on 116 123 in the United Kingdom and Ireland, or find a free line in your country at findahelpline.com.</p>` : ''}
    </form>`;
    document.body.appendChild(g); document.documentElement.classList.add('gated');
    try { document.querySelectorAll('audio,video').forEach(m => { if (!m.muted) m.pause(); }); if (AP.sound && AP.sound.on) AP.sound.stop(); } catch (e) {}
    const form = g.querySelector('form'), err = g.querySelector('.err');
    setTimeout(() => { try { form.name.focus({ preventScroll: true }); } catch (e) {} }, 60);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = form.name.value.trim(), email = form.email.value.trim();
      if (!name) { err.textContent = 'Your first name, please.'; form.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'That email does not look complete.'; form.email.focus(); return; }
      const btn = form.querySelector('button'); btn.disabled = true; err.textContent = '';
      try { localStorage.setItem('ap.free', JSON.stringify({ name: name.split(' ')[0].slice(0, 40), at: Date.now() })); } catch (e2) {}
      const C = await capture();
      // what brought them travels with the sign-up, so the team can see what people came for (the plan: ask before the price, and keep the answer)
      const why = (form.querySelector('input[name=why]:checked') || {}).value || '';
      if (C && !form.botcheck.checked) { try { await C.send({ name, email, source: 'peaks-signup-wall' + location.pathname.replace(/\/$/, '').replace(/\//g, '-') + (why ? '-' + why : ''), subject: 'Ancestral Peaks — a new sign-up' }); } catch (e3) {} }
      g.remove(); document.documentElement.classList.remove('gated');
      if (/\/listen\//.test(location.pathname)) location.reload();
    });
  }
};

AP.init = function(root){
  AP.smooth();
  AP.nav(); AP.season(); AP.footer(); AP.thumb(); AP.gate();
  AP.words(root); AP.reveal(root); AP.counts(root);
  $$('.ap-loop[data-src]', root).forEach(el => { if (!el.closest('.ap-cut')) AP.loop(el); });
  $$('.ap-cut', root).forEach(el => AP.cut(el).start());
  $$('.ap-player[data-src]', root).forEach(el => AP.player(el));
  $$('.ap-say[data-src]', root).forEach(el => AP.say(el));
  $$('canvas.ap-particles', root).forEach(c => AP.particles(c));
  AP.parallax(root); AP.draw(root); AP.scenes(root);
  if (AP.motion) requestAnimationFrame(kbLoop);
  // remembered sound preference: start on the first gesture
  // 11/10 (Tony): sound starts only when the visitor presses the button, never by itself on a later tap.
  // The old line, kept: try { if (localStorage.getItem('ap.sound') === '1' && AP.motion) AP.onFirstGesture(() => { if (!AP.sound._started) AP.sound.start(); }); } catch (e) {}
  // 12/10/2026, Tony: "Movement and sound. Always.", "add in the animations.. all and the sounds", "for phone". A visitor who turned the sound
  // on before gets it back on their first touch of the page (a phone never lets sound start before a touch). Someone who never chose
  // sound still hears nothing until they press Sound on.
  try { if (localStorage.getItem('ap.sound') === '1' && AP.motion) AP.onFirstGesture(() => { if (!AP.sound._started) AP.sound.start(); }); } catch (e) {}
  dispatchEvent(new CustomEvent('ap:ready'));
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { if (!html.dataset.noinit) AP.init(); });
else if (!html.dataset.noinit) AP.init();
})();
