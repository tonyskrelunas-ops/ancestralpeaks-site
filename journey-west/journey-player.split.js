/* THE JOURNEY: the reader-style player. One engine for both pages (unlostcode.com/journey/ and ancestralpeaks.com/journey-west/).
   Everything it shows comes from journey.json: a new session appears by adding an entry there.
   A page starts it with JP.start({ site:'unlost' | 'peaks', data:'journey.json', artBase:'img/' }).
   It fills:  #jpReader (the player: picture, title, the line, keys, the words lit as they are spoken)
              #jpBar    (the bar that stays at the foot of the screen while something plays)
              [data-jp-list]  lists of pieces:  data-piece="journey-west" (its stations) · data-kind="sound,bath" · data-route="east"
              [data-jp-play="id"] (+ data-jp-at="seconds")  any button that starts a piece
   unlostcode.com: "Members" is shown, never enforced there.
   ancestralpeaks.com (12/3, Meditation, Sound and Breath): the members' lock of the whole site (js/peaks-members.js).
     A piece marked free plays its own file here. A members' piece plays the whole file only for a signed-in member,
     from the members' library (members.ancestralpeaks.com) by its library id "jw-<id>", with a signed link that lasts
     a few hours; everyone else meets a warm invitation, never an error. The Journey West plays station I to everyone.
     On this Mac only (localhost, 127.0.0.1), ?preview opens everything from the local files, for review.
   12/4 (Tony: "lets offer 1/3 of them for reg signup members"): a third kind, peaks.signup. Such a piece plays whole, from the
     page's own file, on a device that has joined free (the site's own sign-up: localStorage ap.free, the same flag the 45-second
     wall and First Light set) or for a member. Anyone else meets a warm sign-up sheet in the page: first name and email, one
     button; it sets ap.free, sends the sign-up the site's one way (js/peaks-capture.js) and the session plays at once.
     A device whose three free months have ended (ap.free.ended) meets the members' invitation instead. */
(function () {
  'use strict';
  var JP = window.JP = { pieces: [], byId: {}, cur: null };
  // the review pass of the working copy: never on a real address
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), preview = false;
  if (LOCAL) { try { if (/[?&]preview\b/.test(location.search)) sessionStorage.setItem('jw.preview', '1'); preview = sessionStorage.getItem('jw.preview') === '1'; } catch (e) { preview = /[?&]preview\b/.test(location.search); } }
  var member = JP.member = function () { var m = stored('ap.member'); if (m && /^(Third|Half)$/.test(String(m.plan || ''))) return preview; return !!(window.PeaksMembers && window.PeaksMembers.on) || preview; };   // 12/21: a gift or half pass hears its share, not everything
  if (preview) document.documentElement.classList.add('is-member');
  // 12/4: the free sign-up, read from the device exactly as the site keeps it
  var stored = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var joined = JP.joined = function () { return !!stored('ap.free'); };
  var ended = function () { return !joined() && !!stored('ap.free.ended'); };
  // 12/9 (Tony: "meditations to 1/4 too"): four sessions that opened with the sign-up are members' sessions now (peaks.until129).
  // They stay open on a device that joined free before the change, and on the early adopters' three-month pass: those were promised eight.
  var CUT129 = Date.UTC(2026, 11, 9, 17, 30);
  // 12/11 (Tony: "most of the key meditations, sound, for paying"): the members' sessions that play from the page now play from a private folder,
  // sealed for a member's key, so only the three-month pass keeps its eight (a device that joined free before 12/9 holds no key).
  // 12/11 (Tony: "No not half"): the three-month pass keeps no extra sessions now; it opens what a third opens.
  var early = JP.early = function () { return false; };
  // 12/12/2026 (Tony: "lets make one of the longer meditations free for the current members that already have signed up"): The Long Flight
  // opens, as our thanks, on a device that signed up before the change (free, or a friend's, three-month or one-month invitation; each saves
  // ap.free with its day). It plays from its own folder (peaks.gift), so the sealed rooms stay private. New sign-ups meet the members' door.
  var CUT1212 = Date.UTC(2026, 11, 13, 7, 0);   // the end of 12/12 in Arizona (Tony: "to today")
  // 12/13: a gift can carry its own date (peaks.gift.before): signed up before it, the whole session is theirs (Tony: "The current ones who
  // already singed up as regular get the full of both"). Without one, the 12/12 gifts keep the end of 12/12.
  // 12/21/2026 (Tony: "1/3 only for my gifts.. 1/4 for signups", "I would say my rule for everything"): his gift (the three-month and friend
  // links, plan Third) hears about a third: the sign-up sessions and the ones marked peaks.gift3, from the page's own files. TEST COPY.
  var giftDevice = JP.giftDevice = function () { var m = stored('ap.member'); return !!(m && m.s && /^(Third|Half)$/.test(String(m.plan || ''))); };
  var thanked = JP.thanked = function (cut) { var f = stored('ap.free'); return !!f && (!f.at || f.at < (cut || CUT1212)); };
  JP.level = function () { return member() ? 'member' : joined() ? 'joined' : ended() ? 'ended' : 'visitor'; };
  function levelClasses() {
    var c = document.documentElement.classList, l = JP.level();
    c.toggle('is-joined', l === 'joined'); c.toggle('is-ended', l === 'ended');
    var f = stored('ap.free'), n = f && !f.pass && f.name && f.name !== 'Member' && f.name !== 'Visitor' ? String(f.name) : '';
    Array.prototype.forEach.call(document.querySelectorAll('[data-jw-name]'), function (el) { el.textContent = n ? ', ' + n : ''; });
  }
  var cfg, data, audio, R = {}, B = {}, raf = 0, wordsCache = {}, flat = [], lineEls = [], lastW = -1, lastSt = null, pendingSeek = null, userScrollAt = 0;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var clock = function (t) { t = Math.max(0, Math.floor(t)); var m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s; };
  var mins = function (t) { return t < 90 ? Math.round(t) + ' sec' : Math.round(t / 60) + ' min'; };
  var far = function (a) { return /^(\.\.\/|\/|https?:)/.test(a); };
  var art = function (a) { if (!a) return ''; return a.indexOf('./') === 0 ? a.slice(2) : far(a) ? a : (cfg.artBase || '') + a; };
  // a page that sits beside the Journey page (the sound page) reads the Journey's own files through cfg.base
  var url = function (a) { return !a || far(a) ? a : (cfg.base || '') + a; };
  var ICON = {
    play: '<svg class="ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg><svg class="ic-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
    back: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 7A10 10 0 1 1 7.4 12.4"/><path d="M19.5 4 16.5 7l3 3"/></g><text x="16" y="21.2" text-anchor="middle" font-size="9.5" fill="currentColor">15</text></svg>',
    fwd: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="matrix(-1 0 0 1 32 0)"><path d="M16.5 7A10 10 0 1 1 7.4 12.4"/><path d="M19.5 4 16.5 7l3 3"/></g><text x="16" y="21.2" text-anchor="middle" font-size="9.5" fill="currentColor">15</text></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M19 5.5v13L9 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5v14M5 5.5v13L15 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  /* ---------- what this site plays of each piece ---------- */
  function prepare(p) {
    var onPeaks = cfg.site === 'peaks';
    if (onPeaks && !p.peaks) return null;
    if (!onPeaks && p.only === 'peaks') return null;
    var q = Object.assign({}, p);
    if (onPeaks) {
      var k = p.peaks, full = k.full || (k.whole ? { src: k.src, length: k.length, words: k.words } : null);
      q.lib = k.lib || 'jw-' + p.id;                       // its id in the members' library
      var keep = !!k.until129 && early();                  // 12/9: still open with the sign-up for the ones promised eight
      q.signup = !!k.signup || keep || (!!k.gift3 && giftDevice());   // 12/4: free with the site's sign-up; 12/21: and his gift's third
      q.free = !!k.whole && !k.members && !k.signup;       // open to everyone, whole
      q.taste = !k.whole;                                  // a free part here (station I), the whole for members
      q.mem = !!k.members && !keep && !(k.gift3 && giftDevice());                                 // members only
      q.note = k.note || '';
      q.whole = q.free || ((member() || (q.signup && (joined() || keep))) && !!full);
      // 12/13: or the page's own gift link, which opens its gift file for everyone who holds it, members too (Tony's phone, a member, met
      // the members' route on his gift link and it gave the player nothing to play: "It doesn't load here I gave it out")
      q.gift = !!k.gift && ((cfg.gifts || []).indexOf(p.id) > -1 || (!member() && thanked(k.gift.before)));
      q.tasteLabel = k.tasteLabel || ''; q.tasteNote = k.tasteNote || '';
      if (q.gift) {
        q.whole = true; q.mem = false; q.signup = true; q.parts = [{ src: k.gift.src || '', thanks: k.gift.thanks || null, giftLink: (cfg.gifts || []).indexOf(p.id) > -1, start: 0, length: k.gift.length }]; q.total = k.gift.length; q.words = null; q.length = k.gift.length;
      } else if (q.free) {
        q.parts = [{ src: k.src, start: 0, length: k.length }]; q.total = k.length; q.words = k.words || null;
      } else if (q.whole) {
        q.parts = [{ src: full.src, lib: q.signup ? null : q.lib, sealed: (k.gift3 && giftDevice()) ? null : (k.sealed || null), fallback: (k.gift && k.gift.src) || '', thanks: (k.gift && k.gift.thanks) || null, start: 0, length: full.length }]; q.total = full.length; q.words = full.words || null; q.length = full.length;
      } else if (q.taste) {
        q.parts = [{ src: k.src, start: 0, length: k.length }]; q.total = k.length; q.words = k.words || null;
        if (full) q.length = full.length;
      } else {
        q.locked = true; q.parts = []; q.total = k.length || p.length || 0; q.words = null;
        q.gate = q.signup && !ended() ? 'signup' : 'members';   // the sign-up sheet, or the members' invitation
      }
      if (q.stations) q.stations = q.stations.filter(function (s) { return s.start < q.total - 1; });
    } else {
      q.parts = p.parts || (p.src ? [{ src: p.src, start: 0, length: p.length }] : []);
      q.total = p.length || 0;
    }
    q.tonight = p.status === 'tonight';   // made and on its way: shown calm, with no request for a file that is not here yet
    q.ready = p.status === 'ready' && (q.parts.length > 0 || !!q.locked);
    return q;
  }
  /* 12/11/2026 (Tony: "once folks see this they will attempt to copy"): seven sessions play from a private folder on the members' server.
     Their addresses are sealed here and open with a key made from a members' folder that only the members' service hands to a member's
     device (the three-month pass included). The friend link and an edition reader stay at the door. */
  var SEALED = 'eHRCJkgH2TZkId1GkJVQnLBLw+2NwQblZmQanXv/LHOLWAbOayk77FCqI90Egh6/psvZ4PMSskJQhXaBsrgE6B/cI5mCTdL38vqJKbclry+ZYIPrStrPxkM1GIHcU4BqeDoyl2sYipZjDbslEb7aOiyZfBT/teCgL4/qK1dQQcaZ1pao/pFYWoKqU3LkMCfCUnEnCRPBSblF9BsANBJzyx51YWumsXC8VoQhll5YXxDGd5TKcP+egaP8wm/e+pDGROF/uGrHrKHGj/cUsH381XGaohEy7JWu1VHzaHnngwLTUVMOIlBoiGvUPlZ0omy1bLewmVFFnPDB6mKXXtwMv6Cra/CnlOyXCOzltP4HY5/nHiRaeswwmtlHk89EHckAGmMtzfa4WB5MMQE+vTeaXZAhkNeHaMSkMad93h5OH+n+AFHryS37Htef1VfoAFYjhJ/PC0+Ta4nAj7719ZUTxgpeL0MLb7jHJBXdIRWR6uCyP9BJoVJWIBWa9FoRmrc1t3VMDMbhFUeMmCuH+6NWvZRzgdn6kuiH4tPHWS5zrJhkDtybw172WF7fwtCMfGZZj8+YwoOq3VK01UOxdIw1AzTAarUDlh2kSdzhTk9o+wZG3cLZw7bx7qS4CVri7Es8dOTt36vkg6LSkdK0BmkkbECPsojpGwwlvugS3SZiihq98QtKixAio586KmpiWXi/f2KCtsp29gGHYJ1qb1aatPorhQMyQXZD/WGv/nHAht7JbLVAByBWCxaaFab2ugXSwGmOMSayGcGJFfwL1t82TOKo+eMKcoGZ/1F8YvrfLYV8hrzWGcVMKklTOJXL7xl3V/LlgxzufIjPXuAu7rt4emBOWh+2LfulGse24Rc5dIuRklTPmCjUqsr8PQUya5DSsDoq/dYXASNPha6s7xn8Iapxp782VWcotO8oBDp9ubqLYq0EfgIusyy5V4BvxpqqgiOVx9X/uCaoTbZ6oXYfExJoVxeFKaEflLtfRiuztKEZb1VRKgpDw4JunphZ4tEBT1SNJzoqqRwq4coSc1YeJ6OQnTPFraL+UgxoZdcBqvs/8LsKnx+tUvY5vUX0Pm2uvThqE5ho28dKqfZn2VXMVdsXMOUI6wbBcupZqc6w69lym1VIwEQwExovVUFmyNrsoyZUXYrVAVx672JXSqd9onLPmaqa4M5tWR3PaI7x7ToHfdQa3bZ5tWBT8uBMd1Z1W3XdRPYnrIHYce2N5dZ1PKVqU7xSsJShyIK0Ztqw6aGwzaNqYY+6rc8muOm0LHNapF0iij294wF1b5eFrDAiw591Dbhk1nPzTDtVGfuWuL+tvdt/KH977216j/JKZk7cFOBH+6b4', sealedMap = null, sealing = null;
  function unseal() {
    if (sealedMap) return Promise.resolve(sealedMap);
    if (sealing) return sealing;
    var M = window.PeaksMembers, me = stored('ap.member'), plan = String((me && me.plan) || '');
    if (!me || !me.s || /^(third|half)$/i.test(plan) || /edition/i.test(plan) || !window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve(null);
    var link = function () { var c = stored('ap.member.urls'); return (c && c.urls && c.urls['workout-the-push']) || ''; };
    sealing = Promise.resolve(link() || (M && M.refresh ? M.refresh().then(link) : '')).then(function (u) {
      var m = /\/a\/([0-9a-f]{16,64})\//.exec(String(u || '')); if (!m) throw 0;
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode('ap-rooms-v1|' + m[1]));
    }).then(function (h) { return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['decrypt']); })
    .then(function (k) { var b = atob(SEALED), d = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) d[i] = b.charCodeAt(i); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12) }, k, d.subarray(12)); })
    .then(function (buf) { sealedMap = JSON.parse(new TextDecoder().decode(buf)); return sealedMap; })
    .catch(function () { sealing = null; return null; });
    return sealing;
  }
  JP.unseal = unseal;
  /* 12/18/2026 THE FULL RECORDINGS STAY PROTECTED (Tony: "well figure out how to protect the full recordings"; "accept the early
     signups"; "only early signups have a bit more access yes .. but from today on .. its limited unless i give you a special link").
     A thank-you session marked {thanks: id} in journey.json has no address on the site any more. The device asks the members' service
     with what it already holds (its sign-up day, its member sign-in, or the Museum of Proof gift link it opened) and is handed a link
     from the members' library that ends in eight hours, as a member's does. Who hears what is exactly as before. */
  var thanksGot = {};
  function thanksApi() { return ((window.PeaksMembers && window.PeaksMembers.API) || 'https://members.ancestralpeaks.com') + '/api/thanks'; }
  function thanksLink(piece, giftLink) {
    var g = thanksGot[piece];
    if (g && g.exp - Date.now() > 45 * 60000) return Promise.resolve(g.url);
    var f = stored('ap.free'), me = stored('ap.member'), h = { 'Content-Type': 'application/json' };
    if (me && me.s) h.Authorization = 'Bearer ' + me.s;
    return fetch(thanksApi(), { method: 'POST', headers: h, credentials: 'omit',
                               body: JSON.stringify({ piece: piece, at: (f && f.at) || 0, gift: !!giftLink }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok && j.url) { thanksGot[piece] = j; return j.url; } return ''; }, function () { return ''; });
  }
  /* the file to play: a sealed session from the private folder; a members' piece from the members' library (a signed link); else the page's own file */
  function source(part) {
    var M = window.PeaksMembers;
    // 12/13: if the members' route gives nothing on this device, a session that has a gift file plays from it (the same recording)
    if (part.sealed) return unseal().then(function (m) {
      var u = m && m[part.sealed]; if (u) return u;
      return part.thanks ? thanksLink(part.thanks).then(function (t) { return t || part.fallback || ''; }) : (part.fallback || '');   // 12/18
    });
    if (part.lib && M && M.on && M.get) return M.get(part.lib).then(function (u) { return u || url(part.src); }, function () { return url(part.src); });
    if (part.thanks) return thanksLink(part.thanks, part.giftLink).then(function (u) { return u || (part.src ? url(part.src) : ''); });   // 12/18
    return Promise.resolve(url(part.src));
  }
  function stationAt(p, t) { var s = null; (p.stations || []).forEach(function (x) { if (t >= x.start - 0.05) s = x; }); return s; }

  /* ---------- lists ---------- */
  function tag(p, st) {
    if (p.tonight) return '<em class="jp-tag is-coming">Ready tonight</em>';
    if (p.status !== 'ready') return '<em class="jp-tag is-coming">Coming</em>';
    var free = (st ? st.access : p.access) === 'free';
    if (cfg.site === 'peaks') return '<em class="' + (p.free ? 'jp-tag is-free' : 'jp-tag is-mem') + '">' + (p.free || p.whole ? '' : ICON.lock) + esc(access(p)) + '</em>';
    return free ? '<em class="jp-tag is-free">Free</em>' : '<em class="jp-tag is-mem">' + ICON.lock + 'Members</em>';
  }
  /* Peaks: how a piece opens to the one looking at it */
  function access(p) {
    if (p.tonight) return 'Ready tonight';
    if (p.free) return 'Free to everyone';
    if (p.gift) return 'Yours, as our thanks';
    if (p.signup && p.whole && !member()) return 'Free with sign-up';
    if (p.whole) return 'Yours in full';
    if (p.taste) return p.tasteLabel || 'Station I free';
    if (p.gate === 'signup') return 'Free with sign-up';
    return 'Members';
  }
  /* 12/4: the small level chip on a session's picture: Free / Free with sign-up / Members (and, once it is open to the one
     looking: a check with "Free with sign-up" on a joined device, "Yours in full" for a member) */
  JP.chip = function (p) {
    if (p.tonight) return { t: 'Ready tonight', k: 'tonight', i: '' };
    if (p.free) return { t: 'Free', k: 'free', i: '' };
    if (p.whole && member()) return { t: 'Yours in full', k: 'yours', i: ICON.check };
    if (p.gift) return { t: 'Yours, as our thanks', k: 'signup is-open', i: ICON.check };
    if (p.whole && p.signup) return { t: 'Free with sign-up', k: 'signup is-open', i: ICON.check };
    if (p.taste) return { t: p.tasteLabel || 'Station I free', k: 'taste', i: '' };
    if (p.gate === 'signup') return { t: 'Free with sign-up', k: 'signup', i: '' };
    return { t: 'Members', k: 'members', i: ICON.lock };
  };
  JP.mins = function (t) { return mins(t || 0); };
  function who(p) { return (p.voices && p.voices.length) ? p.voices.join(' and ') : ''; }
  JP.who = who; JP.len = function (p) { return lengthOf(p); }; JP.tag = function (p) { return tag(p); }; JP.access = access; JP.lock = ICON.lock;
  function lengthOf(p) {
    if (p.status !== 'ready') return p.shown || '';
    return clock(p.length || p.total);
  }
  function rowPiece(p) {
    var meta = [who(p), lengthOf(p)].filter(Boolean).join(' · ');
    var inner = '<span class="jp-r-art"><img src="' + esc(art(p.art)) + '" alt="" loading="lazy"></span>' +
      '<span class="jp-r-t"><b>' + esc(p.title) + '</b><small>' + esc(p.line || '') + '</small><i>' + esc(meta) + '</i></span>' +
      '<span class="jp-r-m">' + tag(p) + '</span>';
    return '<li class="jp-row' + (p.ready ? '' : p.tonight ? ' is-tonight' : ' is-coming') + '" data-id="' + esc(p.id) + '">' +
      (p.ready || p.tonight ? '<button type="button" data-jp-play="' + esc(p.id) + '" aria-label="Play ' + esc(p.title) + '">' + inner + '</button>' : '<div class="jp-r-in">' + inner + '</div>') + '</li>';
  }
  function rowStation(p, s) {
    var marks = (s.monsters || []).map(function (m) { return '<u class="jp-mon">' + esc(m) + '</u>'; }).join('') + (s.eagle ? '<u class="jp-mon is-eagle">the eagle</u>' : '');
    return '<li class="jp-row jp-st" data-id="' + esc(p.id) + '" data-st="' + esc(s.n) + '"><button type="button" data-jp-play="' + esc(p.id) + '" data-jp-at="' + s.start + '" aria-label="Play station ' + esc(s.n) + ', ' + esc(s.title) + '">' +
      '<span class="jp-r-n">' + esc(s.n) + '</span>' +
      '<span class="jp-r-t"><b>' + esc(s.title) + '</b><small>' + esc(s.line || '') + '</small>' + (marks ? '<i class="jp-r-marks">' + marks + '</i>' : '') + '</span>' +
      '<span class="jp-r-m">' + tag(p, s) + '<i>' + clock(s.length) + '</i></span></button></li>';
  }
  function fillLists() {
    $$('[data-jp-list]').forEach(function (ul) {
      var html = '';
      if (ul.dataset.piece) {
        var p = JP.byId[ul.dataset.piece]; if (!p) return;
        html = (p.stations || []).map(function (s) { return rowStation(p, s); }).join('');
      } else {
        var kinds = (ul.dataset.kind || '').split(',').filter(Boolean), routes = (ul.dataset.route || '').split(',').filter(Boolean), not = (ul.dataset.not || '').split(',');
        html = JP.pieces.filter(function (p) {
          return (!kinds.length || kinds.indexOf(p.kind) > -1) && (!routes.length || routes.indexOf(p.route) > -1) && not.indexOf(p.id) < 0;
        }).map(rowPiece).join('');
      }
      ul.innerHTML = html;
      var sec = ul.closest('[data-jp-hide-empty]'); if (sec && !html) sec.hidden = true;
    });
    $$('[data-jp-count]').forEach(function (el) {
      var k = el.dataset.jpCount, n = JP.pieces.filter(function (p) { return p.kind === k && p.ready; }).length; el.textContent = n;
    });
  }

  /* ---------- the reader ---------- */
  function buildReader() {
    var el = $('#jpReader'); if (!el) return;
    el.classList.add('jp');
    el.innerHTML =
      '<div class="jp-amb" aria-hidden="true"></div>' +
      '<div class="jp-left">' +
        '<div class="jp-art" aria-hidden="true"><img alt=""><img alt=""></div>' +
        '<div class="jp-head"><div class="jp-meta"><p class="jp-kick"></p><h3 class="jp-title" id="jpTitle"></h3><p class="jp-sub"></p></div><span class="jp-eq" aria-hidden="true"><i></i><i></i><i></i></span></div>' +
        '<div class="jp-track" role="slider" tabindex="0" aria-label="Place in the recording" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="jp-ticks"></div><i class="jp-fill"></i><i class="jp-thumb"></i></div>' +
        '<div class="jp-times"><span class="jp-gone">0:00</span><span class="jp-mid"></span><span class="jp-all"></span></div>' +
        '<div class="jp-keys">' +
          '<button type="button" class="jp-k jp-prev" aria-label="The part before">' + ICON.prev + '</button>' +
          '<button type="button" class="jp-k jp-b15" aria-label="Back 15 seconds">' + ICON.back + '</button>' +
          '<button type="button" class="jp-pp" aria-label="Play">' + ICON.play + '</button>' +
          '<button type="button" class="jp-k jp-f15" aria-label="Forward 15 seconds">' + ICON.fwd + '</button>' +
          '<button type="button" class="jp-k jp-next" aria-label="The next part">' + ICON.next + '</button>' +
        '</div>' +
        '<p class="jp-safe"></p>' +
      '</div>' +
      '<div class="jp-right">' +
        '<div class="jp-spk" aria-live="polite"><span class="jp-dot" aria-hidden="true"></span><b class="jp-who"></b><i class="jp-part"></i></div>' +
        '<div class="jp-wbox" tabindex="0" aria-label="The words, lit as they are spoken"><article class="jp-book"></article></div>' +
        '<button class="jp-follow" type="button" hidden>Back to the reading ↓</button>' +
        '<div class="jp-end" hidden></div>' +
      '</div>';
    R = { el: el, amb: $('.jp-amb', el), imgs: $$('.jp-art img', el), artBox: $('.jp-art', el), kick: $('.jp-kick', el), title: $('.jp-title', el), sub: $('.jp-sub', el),
      track: $('.jp-track', el), ticks: $('.jp-ticks', el), fill: $('.jp-fill', el), thumb: $('.jp-thumb', el), gone: $('.jp-gone', el), mid: $('.jp-mid', el), all: $('.jp-all', el),
      pp: $('.jp-pp', el), safe: $('.jp-safe', el), who: $('.jp-who', el), part: $('.jp-part', el), wbox: $('.jp-wbox', el), book: $('.jp-book', el), follow: $('.jp-follow', el), end: $('.jp-end', el),
      prev: $('.jp-prev', el), next: $('.jp-next', el) };
    R.safe.textContent = data.safe;
    R.pp.addEventListener('click', toggle);
    $('.jp-b15', el).addEventListener('click', function () { seek(now() - 15); });
    $('.jp-f15', el).addEventListener('click', function () { seek(now() + 15); });
    R.prev.addEventListener('click', function () { step(-1); });
    R.next.addEventListener('click', function () { step(1); });
    // the line: drag or tap anywhere on it
    var drag = false;
    var at = function (e) { var r = R.track.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * JP.cur.total; };
    R.track.addEventListener('pointerdown', function (e) { if (!JP.cur) return; drag = true; R.track.classList.add('drag'); try { R.track.setPointerCapture(e.pointerId); } catch (x) {} paint(at(e)); });
    R.track.addEventListener('pointermove', function (e) { if (drag) paint(at(e)); });
    var up = function (e) { if (!drag) return; drag = false; R.track.classList.remove('drag'); seek(at(e)); };
    R.track.addEventListener('pointerup', up); R.track.addEventListener('pointercancel', function () { drag = false; R.track.classList.remove('drag'); });
    R.track.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { seek(now() - 15); e.preventDefault(); } if (e.key === 'ArrowRight') { seek(now() + 15); e.preventDefault(); } if (e.key === ' ' || e.key === 'Enter') { toggle(); e.preventDefault(); } });
    // a reader who scrolls the words by hand is left alone for a while
    ['wheel', 'touchmove'].forEach(function (ev) { R.wbox.addEventListener(ev, function () { userScrollAt = Date.now(); R.follow.hidden = false; }, { passive: true }); });
    R.follow.addEventListener('click', function () { userScrollAt = 0; R.follow.hidden = true; lastW = -1; tick(true); });
    R.book.addEventListener('click', function (e) { var w = e.target.closest('.w'); if (w && w.dataset.t) { seek(parseFloat(w.dataset.t)); if (audio.paused) play(); } });
  }
  function buildBar() {
    var el = $('#jpBar'); if (!el) return;
    el.classList.add('jp-bar'); el.hidden = true;
    el.innerHTML = '<i class="jp-bar-line"><b></b></i><button type="button" class="jp-bar-open" aria-label="Show the reader"><img alt=""><span><b></b><small></small></span></button>' +
      '<button type="button" class="jp-bar-pp" aria-label="Play">' + ICON.play + '</button>';
    B = { el: el, line: $('.jp-bar-line b', el), img: $('img', el), title: $('.jp-bar-open b', el), sub: $('.jp-bar-open small', el), pp: $('.jp-bar-pp', el) };
    B.pp.addEventListener('click', toggle);
    $('.jp-bar-open', el).addEventListener('click', function () { toReader(); });
    // while the reader's own play button is on the screen, the bar steps aside
    if ('IntersectionObserver' in window && R.pp) new IntersectionObserver(function (e) { document.documentElement.classList.toggle('jp-reader-in', e[0].isIntersecting); }, { threshold: .6 }).observe(R.pp);
  }
  function toReader() { if (R.el) { var y = R.el.getBoundingClientRect().top + window.pageYOffset - (cfg.topGap || 84); window.scrollTo({ top: y, behavior: 'smooth' }); } }

  function setArt(src) {
    if (!R.imgs || !src || R.artSrc === src) return; R.artSrc = src;
    var on = R.imgs[0].classList.contains('on') ? 0 : 1, nx = R.imgs[1 - on];
    var show = function () { nx.classList.add('on'); R.imgs[on].classList.remove('on'); };
    nx.onload = show; nx.onerror = show; nx.src = src; if (nx.complete) show();   // the line 'on' is flipped when the picture has arrived
    R.amb.style.backgroundImage = 'url("' + src + '")';
    if (B.img) B.img.src = src;
  }

  /* ---------- the words ---------- */
  function loadWords(p) {
    if (!p.words) return Promise.resolve(null);
    if (wordsCache[p.words]) return Promise.resolve(wordsCache[p.words]);
    return fetch(url(p.words)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { wordsCache[p.words] = j.lines || j; return wordsCache[p.words]; }).catch(function () { return null; });
  }
  function renderWords(p, lines, st) {
    flat = []; lineEls = []; lastW = -1; R.book.innerHTML = ''; R.end.hidden = true;
    R.el.classList.toggle('no-words', !lines);
    if (!lines) {
      R.book.innerHTML = '<p class="jp-quiet">Close your eyes and listen.</p>' +
        (p.line ? '<p class="jp-quiet2">' + esc(p.line) + '</p>' : '');
      R.who.textContent = p.title; R.part.textContent = ''; return;
    }
    var rows = lines.filter(function (l) { return !st || l.st === st.n; });
    var frag = document.createDocumentFragment(), lastWho = null;
    rows.forEach(function (l) {
      if (l.who && l.who !== lastWho) { var h = document.createElement('p'); h.className = 'jp-voice'; h.textContent = l.who; frag.appendChild(h); lastWho = l.who; }
      var pEl = document.createElement('p'); pEl.className = 'jp-line';
      l.w.forEach(function (w, i) {
        var s = document.createElement('span'); s.className = 'w'; s.textContent = w[0]; s.dataset.t = w[1];
        pEl.appendChild(s); if (i < l.w.length - 1) pEl.appendChild(document.createTextNode(' '));
        flat.push({ el: s, s: w[1], e: w[2], who: l.who, line: pEl });
      });
      frag.appendChild(pEl); lineEls.push(pEl);
    });
    R.book.appendChild(frag); R.wbox.scrollTop = 0;
  }
  function light(t, force) {
    if (!flat.length) return;
    // the last word that has begun
    var lo = 0, hi = flat.length - 1, k = -1;
    while (lo <= hi) { var m = (lo + hi) >> 1; if (flat[m].s <= t + 0.04) { k = m; lo = m + 1; } else hi = m - 1; }
    if (k === lastW && !force) return;
    var i;
    if (k < lastW || force) { for (i = 0; i < flat.length; i++) flat[i].el.className = i < k ? 'w r' : 'w'; }
    else { for (i = Math.max(0, lastW); i < k; i++) flat[i].el.className = 'w r'; }
    if (k >= 0) {
      var f = flat[k]; f.el.className = (t <= f.e + 0.6) ? 'w c' : 'w r';
      if (R.who.textContent !== (f.who || '')) R.who.textContent = f.who || '';
      if (Date.now() - userScrollAt > 6000) {
        R.follow.hidden = true;
        var box = R.wbox, top = f.line.offsetTop - box.clientHeight * 0.32;
        if (Math.abs(box.scrollTop - top) > 6) box.scrollTo({ top: Math.max(0, top), behavior: force ? 'auto' : 'smooth' });
      }
    }
    lastW = k;
  }

  /* ---------- playing ---------- */
  function partAt(p, t) { var k = 0; p.parts.forEach(function (x, i) { if (t >= x.start - 0.01) k = i; }); return k; }
  function now() { var p = JP.cur; if (!p) return 0; if (pendingSeek != null) return pendingSeek; return p.parts[JP.part].start + (audio.currentTime || 0); }
  var partTok = 0;
  function setPart(k, offset, thenPlay) {
    var p = JP.cur; JP.part = k; pendingSeek = p.parts[k].start + offset;
    var tok = ++partTok;
    source(p.parts[k]).then(function (u) {
      if (tok !== partTok || JP.cur !== p) return;          // a newer choice was made while the link was fetched
      audio.src = u;
      var go = function () { audio.removeEventListener('loadedmetadata', go); try { audio.currentTime = pendingSeek != null ? pendingSeek - p.parts[k].start : offset; } catch (e) {} pendingSeek = null; if (thenPlay) play(); tick(true); };
      audio.addEventListener('loadedmetadata', go); audio.load();
    });
  }
  function seek(t) {
    var p = JP.cur; if (!p) return; t = Math.min(Math.max(0, t), Math.max(0, p.total - 0.25));
    R.end.hidden = true;
    var k = partAt(p, t), off = t - p.parts[k].start;
    if (k !== JP.part) setPart(k, off, !audio.paused);
    else if (pendingSeek != null) pendingSeek = t;           // the part is still arriving: it opens at this second
    else { try { audio.currentTime = off; } catch (e) {} }
    lastW = -1; tick(true);
  }
  function step(d) {
    var p = JP.cur; if (!p) return;
    if (p.stations && p.stations.length > 1) {
      var s = stationAt(p, now()), i = p.stations.indexOf(s);
      if (d < 0 && now() - s.start > 4) return seek(s.start);
      var n = p.stations[i + d]; if (n) seek(n.start); return;
    }
    var list = JP.pieces.filter(function (x) { return x.ready && !x.locked; }), j = list.indexOf(p) + d;
    if (list[j]) JP.play(list[j].id, 0);
  }
  function play() { var pr = audio.play(); if (pr && pr.catch) pr.catch(function () { state(); }); }
  function toggle() { if (JP.wait) return; if (!JP.cur) return JP.play(JP.first, 0); if (audio.paused) { if (now() >= JP.cur.total - 0.5) seek(0); play(); } else audio.pause(); }
  function state() {
    var on = !audio.paused && !audio.ended;
    document.documentElement.classList.toggle('jp-playing', on);
    [R.pp, B.pp].forEach(function (b) { if (b) b.setAttribute('aria-label', on ? 'Pause' : 'Play'); });
    if (R.el) R.el.classList.toggle('playing', on);
    cancelAnimationFrame(raf); if (on) loop();
    marks();
  }
  function loop() { tick(); raf = requestAnimationFrame(loop); }
  function marks() {
    var p = JP.cur, st = p && stationAt(p, now());
    $$('.jp-row').forEach(function (li) {
      var on = !!p && li.dataset.id === p.id && (!li.dataset.st || (st && li.dataset.st === st.n));
      li.classList.toggle('is-on', on); li.classList.toggle('is-playing', on && !audio.paused);
    });
    // 12/4: the session card of what is playing shows its pause sign
    $$('.snd-card').forEach(function (li) {
      var b = li.querySelector('[data-jp-play]'), on = !!p && !!b && b.dataset.jpPlay === p.id;
      li.classList.toggle('is-on', on); li.classList.toggle('is-playing', on && !audio.paused);
    });
  }
  function paint(t) {
    var p = JP.cur, f = p.total ? Math.min(1, t / p.total) : 0;
    R.fill.style.width = (f * 100) + '%'; R.thumb.style.left = (f * 100) + '%';
    R.gone.textContent = clock(t); R.track.setAttribute('aria-valuenow', Math.round(f * 100));
    if (B.line) B.line.style.width = (f * 100) + '%';
  }
  function tick(force) {
    var p = JP.cur; if (!p) return; var t = now();
    if (!R.track.classList.contains('drag')) paint(t);
    var st = stationAt(p, t);
    if (st !== lastSt || force === 'piece') {
      lastSt = st; head(p, st);
      if (p._lines !== undefined) { renderWords(p, p._lines, st); }
      marks();
    }
    R.mid.textContent = st ? clock(Math.max(0, st.start + st.length - t)) + (p.kind === 'journey' ? ' left in this station' : ' left in this part') : '';
    light(t, force === true || force === 'piece');
    if (Math.floor(t) % 5 === 0) { try { localStorage.setItem('jp.place.' + cfg.site, JSON.stringify({ id: p.id, t: Math.floor(t) })); } catch (e) {} }
  }
  function head(p, st) {
    var memb = p.tonight ? 'Ready tonight' : cfg.site === 'peaks' ? access(p) : ((st ? st.access : p.access) === 'free' ? 'Free' : 'Members');
    R.kick.innerHTML = esc(st ? p.title + ' · ' + (p.kind === 'journey' ? 'station ' : 'part ') + st.n + ' of ' + (JP.byId[p.id]._all || p.stations.length) : (p.sub || '')) + ' <em>' + esc(memb) + '</em>';
    R.title.textContent = st ? st.title : p.title;
    R.sub.textContent = who(p) || p.sub || '';
    R.part.textContent = st ? st.n + ' · ' + st.title : p.title;
    setArt(art(st ? st.art : p.art));
    if (B.title) { B.title.textContent = st ? st.title : p.title; B.sub.textContent = st ? p.title + ' · ' + st.n : (who(p) || p.sub || ''); }
    if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: st ? st.title : p.title, artist: who(p) || 'The Journey', album: p.title }); } catch (e) {} }
  }
  /* a piece that is made and on its way: its picture, its name, and a calm line. Never an error. */
  function rest(p) {
    try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {}
    cancelAnimationFrame(raf); JP.cur = null; JP.wait = p; JP.part = -1; pendingSeek = null; lastSt = null; flat = [];
    R.el.classList.remove('is-door', 'is-signup');
    R.el.classList.add('has-piece', 'is-tonight', 'one-part', 'no-words'); R.el.classList.toggle('playing', false);
    document.documentElement.classList.toggle('jp-playing', false); document.documentElement.classList.toggle('jp-has-bar', false); if (B.el) B.el.hidden = true;
    head(p, null); R.who.textContent = p.title; R.part.textContent = '';
    R.fill.style.width = '0%'; R.thumb.style.left = '0%'; R.gone.textContent = '0:00'; R.mid.textContent = ''; R.all.textContent = p.shown || ''; R.ticks.innerHTML = '';
    R.pp.disabled = true; R.end.hidden = true;
    R.book.innerHTML = '<p class="jp-quiet">Ready tonight.</p><p class="jp-quiet2">' + esc(p.line || '') + '</p><p class="jp-quiet2">It is being finished now. Come back this evening and it will be here, with the words lit as they are spoken.</p>';
    $$('.jp-row').forEach(function (li) { li.classList.toggle('is-on', li.dataset.id === p.id); li.classList.toggle('is-playing', false); });
    document.dispatchEvent(new CustomEvent('jp:rest'));
  }
  JP.rest = rest;
  /* Peaks: a members' piece, met by someone who is not signed in here. Its picture, its name, and a warm way in. Never an error. */
  function door(p) {
    rest(p);
    R.el.classList.remove('is-tonight'); R.el.classList.add('is-door');
    R.all.textContent = clock(p.total || p.length || 0) || '';
    R.book.innerHTML = '<p class="jp-quiet">Yours in full with a membership.</p>' +
      '<p class="jp-quiet2">' + esc(p.line || '') + '</p>' +
      '<p class="jp-door"><a class="jp-join" href="' + esc(cfg.join || '#members') + '">' + ICON.lock + '<span>Join for ' + (window.AP && AP.yearly && AP.yearly.open ? '$29 a year' : '$24 a month') + '</span> <span aria-hidden="true">→</span></a></p>' +
      '<p class="jp-quiet2">Every meditation, sound bath and breath session here, in full, with the Listening Room and Heal the Healer. ' +
      'Already a member? <a href="' + esc(cfg.signin || '../member/') + '">Sign in once on this device</a> and it plays right here.</p>';
    document.dispatchEvent(new CustomEvent('jp:door'));
  }
  JP.door = door;
  /* 12/4: a sign-up session, met by someone who has not joined here: its picture, its name, and the sheet. Never an error.
     Closing the sheet leaves this calm way back to it in the reader. */
  function signupDoor(p, open, opener) {
    rest(p);
    R.el.classList.remove('is-tonight'); R.el.classList.add('is-door', 'is-signup');
    R.all.textContent = clock(p.total || p.length || 0) || '';
    R.book.innerHTML = '<p class="jp-quiet">Free with your first name and email.</p>' +
      '<p class="jp-quiet2">' + esc(p.line || '') + '</p>' +
      '<p class="jp-door"><button type="button" class="jp-join" data-jp-signup="' + esc(p.id) + '"><span>Open it free</span> <span aria-hidden="true">→</span></button></p>' +
      '<p class="jp-quiet2">One session opens this way, free for three months. Already a member? <a href="' + esc(cfg.signin || '../member/') + '">Sign in once on this device</a> and every session plays right here.</p>';
    document.dispatchEvent(new CustomEvent('jp:door'));
    if (open) sheet(p, opener);
  }
  JP.signupDoor = signupDoor;

  /* ---------- 12/4: the sign-up sheet, and the one way every sign-up on this page is sent ---------- */
  function capture() {
    return new Promise(function (res) {
      if (window.PeaksCapture) return res(window.PeaksCapture);
      var sc = document.createElement('script');
      sc.src = (window.AP && AP.href ? AP.href('/js/peaks-capture.js?v=1125c') : '/js/peaks-capture.js?v=1125c');
      sc.onload = function () { res(window.PeaksCapture || null); }; sc.onerror = function () { res(null); }; document.head.appendChild(sc);
    });
  }
  /* the same road as the site's own sign-ups (the 45-second wall, First Light): ap.free on this device, then PeaksCapture.send.
     The class fl-form on a form tells the site's wall that someone is filling in a sign-up, so it waits. */
  JP.join = function (form, source, done) {
    var f = form.elements, nameEl = f.namedItem('name'), mailEl = f.namedItem('email'), bot = f.namedItem('botcheck');
    var err = form.querySelector('.err'), btn = form.querySelector('[type=submit]');
    var name = nameEl.value.trim(), email = mailEl.value.trim();
    nameEl.removeAttribute('aria-invalid'); mailEl.removeAttribute('aria-invalid');
    if (!name) { err.textContent = 'Your first name, please.'; nameEl.setAttribute('aria-invalid', 'true'); nameEl.focus(); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'That email does not look complete.'; mailEl.setAttribute('aria-invalid', 'true'); mailEl.focus(); return false; }
    btn.disabled = true; err.textContent = '';
    var first = name.split(' ')[0].slice(0, 40), isBot = !!(bot && bot.checked);
    try { localStorage.setItem('ap.free', JSON.stringify({ name: first, at: Date.now() })); } catch (e) {}
    JP.refresh();
    if (done) done(first);
    capture().then(function (C) { return (C && !isBot) ? C.send({ name: name, email: email, source: source, subject: 'Ancestral Peaks — a new sign-up' }) : null; })
      .catch(function () {}).then(function () { btn.disabled = false; });
    return true;
  };
  var S = null, SF = null, sheetOpener = null, wallTimer = 0, sheetOn = false;
  function focusables(root) {
    return $$('a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),[tabindex]:not([tabindex="-1"])', root)
      .filter(function (el) { return el.offsetWidth || el.offsetHeight || el.getClientRects().length; });
  }
  function buildSheet() {
    if (S) return S;
    S = document.createElement('dialog'); S.className = 'jw-sheet'; S.id = 'jwSheet';
    S.setAttribute('aria-labelledby', 'jwSheetH'); S.setAttribute('aria-describedby', 'jwSheetP');
    S.innerHTML = '<form class="jw-sheet__card fl-form" novalidate>' +
      '<button type="button" class="jw-sheet__x" aria-label="Close">' + ICON.close + '</button>' +
      '<div class="jw-sheet__top"><span class="jw-sheet__art"><img alt="" width="120" height="90"></span>' +
        '<span class="jw-sheet__what"><b class="jw-sheet__title"></b><small class="jw-sheet__sub"></small></span></div>' +
      '<p class="jw-sheet__k">Free with sign-up</p>' +
      '<h2 id="jwSheetH">This one is free with your name.</h2>' +
      '<p id="jwSheetP">Your first name and email, and it begins now. One session opens with it, free for three months, and First Light comes each weekday morning.</p>' +
      '<div class="jw-sheet__fields">' +
        '<label><span>First name</span><input name="name" autocomplete="given-name" required></label>' +
        '<label><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" required></label>' +
      '</div>' +
      '<input class="hp" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button class="btn earth jw-sheet__go" type="submit">Begin, free <span class="arrow" aria-hidden="true">→</span></button>' +
      '<p class="err" aria-live="polite"></p>' +
      '<p class="fine">Nothing to pay. Already a member? <a href="' + esc(cfg.signin || '../member/') + '">Sign in once on this device</a>.</p>' +
    '</form>';
    document.body.appendChild(S);
    SF = S.querySelector('form');
    $('.jw-sheet__x', S).addEventListener('click', function () { closeSheet(); });
    // a tap outside the card closes it
    S.addEventListener('click', function (e) { if (e.target === S) closeSheet(); });
    // the keys stay inside while it is open; Escape closes it (the browser's own, and this for older ones)
    S.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(S); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || !S.contains(document.activeElement))) { z.focus(); e.preventDefault(); }
      else if (!e.shiftKey && (document.activeElement === z || !S.contains(document.activeElement))) { a.focus(); e.preventDefault(); }
    });
    S.addEventListener('cancel', function (e) { e.preventDefault(); closeSheet(); });
    S.addEventListener('close', afterClose);
    SF.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = S.dataset.id;
      JP.join(SF, 'peaks-journey-west-' + id, function (first) {
        closeSheet(true);
        JP.play(id, 0);
        toReader();
        toast('You are in, ' + first + '. One session is open on this device.');
      });
    });
    return S;
  }
  function sheet(p, opener) {
    buildSheet();
    if (S.open) return;
    sheetOn = true;
    S.dataset.id = p.id;
    sheetOpener = opener || (document.activeElement !== document.body ? document.activeElement : null);
    var img = $('.jw-sheet__art img', S); img.src = art(p.art);
    $('.jw-sheet__title', S).textContent = p.title;
    $('.jw-sheet__sub', S).textContent = [who(p), mins(p.total || p.length || 0)].filter(Boolean).join(' · ');
    $('.err', S).textContent = '';
    SF.querySelector('[type=submit]').disabled = false;
    if (typeof S.showModal === 'function') { try { S.showModal(); } catch (e) { S.setAttribute('open', ''); } } else S.setAttribute('open', '');
    document.documentElement.classList.add('jw-sheet-open');
    if (window.AP && AP.lenis) { try { AP.lenis.stop(); } catch (e) {} }
    var nameEl = SF.elements.namedItem('name');
    setTimeout(function () { try { (nameEl.value ? SF.elements.namedItem('email') : nameEl).focus({ preventScroll: true }); } catch (e) {} }, 30);
    // the site's 45-second wall waits while a sign-up is being filled in; should it come all the same, this sheet steps aside
    // for it, and the session plays the moment the wall's own sign-up is done
    clearInterval(wallTimer);
    wallTimer = setInterval(function () {
      if (!S.open) return clearInterval(wallTimer);
      if (document.querySelector('.ap-gate')) {
        var id = S.dataset.id; closeSheet(true);
        var t = setInterval(function () {
          if (joined()) { clearInterval(t); JP.refresh(); JP.play(id, 0); }
          else if (!document.querySelector('.ap-gate')) clearInterval(t);
        }, 500);
      }
    }, 700);
    document.dispatchEvent(new CustomEvent('jp:sheet', { detail: { open: true, id: p.id } }));
  }
  JP.sheet = function (id, opener) { var p = typeof id === 'string' ? JP.byId[id] : id; if (p) sheet(p, opener); };
  var keepScroll = false;
  function closeSheet(stay) { if (!S) return; keepScroll = !!stay; if (S.open) { try { S.close(); } catch (e) { S.removeAttribute('open'); afterClose(); } } else afterClose(); }
  JP.closeSheet = closeSheet;
  function afterClose() {
    if (!sheetOn) return;
    sheetOn = false;
    clearInterval(wallTimer);
    document.documentElement.classList.remove('jw-sheet-open');
    if (window.AP && AP.lenis) { try { AP.lenis.start(); } catch (e) {} }
    // focus goes back to what opened it (unless the session is now playing: then the reader has it)
    if (!keepScroll && sheetOpener && document.contains(sheetOpener)) { try { sheetOpener.focus({ preventScroll: true }); } catch (e) {} }
    else if (keepScroll && R.pp) { try { R.pp.focus({ preventScroll: true }); } catch (e) {} }
    keepScroll = false;
    document.dispatchEvent(new CustomEvent('jp:sheet', { detail: { open: false } }));
  }
  /* a quiet line that comes and goes (a joined device, a session opened) */
  var toastEl = null, toastT = 0;
  function toast(msg) {
    // the live region is in the page a moment before its words, so a screen reader says them
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'jw-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    clearTimeout(toastT);
    setTimeout(function () { toastEl.textContent = msg; toastEl.classList.add('on'); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 5200); }, 60);
  }
  JP.toast = toast;
  /* the access of every piece, worked out again (a sign-up just made, a sign-in or sign-out in another tab) */
  JP.refresh = function () {
    if (!data) return;
    JP.pieces.forEach(function (q) {
      var n = prepare(q._raw); if (!n) return;
      var keep = { _all: q._all, _raw: q._raw };
      if (JP.cur === q && n.words === q.words) keep._lines = q._lines;
      Object.keys(q).forEach(function (k) { delete q[k]; });
      Object.assign(q, n, keep);
    });
    levelClasses(); fillLists(); marks();
    document.dispatchEvent(new CustomEvent('jp:access'));
  };
  JP.play = function (id, t, quiet) {
    var p = JP.byId[id]; if (!p) return;
    if (p.tonight) return rest(p);
    if (p.locked) return p.gate === 'signup' ? signupDoor(p, !quiet) : door(p);
    if (!p.ready) return;
    if (JP.wait) { JP.wait = null; R.el.classList.remove('is-tonight', 'is-door', 'is-signup'); R.pp.disabled = false; }
    var same = JP.cur === p;
    if (!same) {
      JP.cur = p; lastSt = null; p._lines = undefined; R.artSrc = R.artSrc;
      R.all.textContent = clock(p.total) + (p.taste && !p.whole ? (p.tasteNote || ' · station I') : '');
      R.ticks.innerHTML = (p.stations || []).slice(1).map(function (s) { return '<span style="left:' + (s.start / p.total * 100) + '%"></span>'; }).join('');
      R.el.classList.toggle('one-part', !(p.stations && p.stations.length > 1));
      R.el.classList.add('has-piece'); if (B.el) B.el.hidden = false; document.documentElement.classList.add('jp-has-bar');
      R.safe.textContent = p.moving ? 'Made for the run and the walk. Not while driving.' : data.safe;
      loadWords(p).then(function (lines) { if (JP.cur !== p) return; p._lines = lines; lastSt = null; tick('piece'); });
      JP.part = -1;
    }
    if (t == null) t = same ? now() : 0;
    var k = partAt(p, t), off = t - p.parts[k].start;
    if (k !== JP.part) setPart(k, off, !quiet); else { try { audio.currentTime = off; } catch (e) {} if (!quiet) play(); }
    R.end.hidden = true; tick('piece');
  };
  function ended() {
    var p = JP.cur; if (!p) return;
    if (JP.part < p.parts.length - 1) return setPart(JP.part + 1, 0, true);   // the parts follow on
    state();
    var html = '';
    if (cfg.site === 'peaks') {
      html = p.taste && !p.whole ? '<p><b>' + esc(p.note || 'The whole road is for members.') + '</b></p><p><a href="' + esc(cfg.join || '#members') + '">Walk the whole road with a membership, ' + (window.AP && AP.yearly && AP.yearly.open ? '$29 a year' : '$24 a month') + ' →</a></p><p><a href="' + esc(cfg.signin || '../member/') + '">Already a member? Sign in once on this device →</a></p>'
        : '<p><b>' + (p.id === 'journey-west' ? 'Welcome back, messenger.' : 'Carry the steadiness with you.') + '</b></p>';
    } else {
      var list = JP.pieces.filter(function (x) { return x.ready; }), n = list[list.indexOf(p) + 1];
      html = '<p><b>' + (p.id === 'journey-west' ? 'Welcome back, messenger.' : 'Carry the steadiness with you.') + '</b></p>' + (n ? '<p><button type="button" data-jp-play="' + esc(n.id) + '">Next: ' + esc(n.title) + ' →</button></p>' : '');
    }
    R.end.innerHTML = html; R.end.hidden = false;
  }

  JP.start = function (c) {
    cfg = c;
    return fetch(cfg.data || 'journey.json').then(function (r) { return r.json(); }).then(function (j) {
      data = JP.data = j;
      j.pieces.forEach(function (p) { var q = prepare(p); if (q) { q._all = (p.stations || []).length; q._raw = p; JP.pieces.push(q); JP.byId[q.id] = q; } });
      levelClasses();
      JP.first = cfg.first || (JP.pieces.filter(function (p) { return p.ready; })[0] || {}).id;
      audio = JP.audio = new Audio(); audio.preload = 'metadata';
      // 12/3: in the page (unseen), so the site's sign-up wall knows someone is listening and never comes over a session
      audio.hidden = true; audio.setAttribute('aria-hidden', 'true'); document.body.appendChild(audio);
      ['play', 'playing', 'pause', 'waiting'].forEach(function (e) { audio.addEventListener(e, state); });
      audio.addEventListener('ended', ended);
      // a file that has not arrived is met calmly; a members' link that ran out while paused is renewed at the same second
      audio.addEventListener('error', function () {
        if (!JP.cur || !audio.getAttribute('src')) return;
        var p = JP.cur, part = p.parts[JP.part] || {}, M = window.PeaksMembers;
        if (part.lib && M && M.on && M.renew && M.renew(audio, part.lib)) return;
        p.tonight = true; p.ready = false; rest(p);
      });
      audio.addEventListener('timeupdate', function () { if (audio.paused) tick(); });
      buildReader(); buildBar(); fillLists();
      document.addEventListener('click', function (e) {
        var s = e.target.closest('[data-jp-signup]');
        if (s) { e.preventDefault(); var sp = JP.byId[s.dataset.jpSignup]; if (sp && sp.locked && sp.gate === 'signup') sheet(sp, s); else if (sp) JP.play(sp.id, 0); return; }
        var b = e.target.closest('[data-jp-play]'); if (!b) return;
        e.preventDefault();
        var id = b.dataset.jpPlay, t = b.dataset.jpAt != null ? parseFloat(b.dataset.jpAt) : null, p = JP.byId[id];
        if (!p || !(p.ready || p.tonight)) return;
        if (p.tonight) { rest(p); }
        else if (JP.cur === p && t == null && !b.closest('.jp-end')) { toggle(); }
        else if (JP.cur === p && t != null && stationAt(p, now()) === stationAt(p, t) && b.closest('.jp-st')) { toggle(); }
        else JP.play(id, t == null ? 0 : t);
        if (S && S.open) return;   // 12/4: the sign-up sheet opened over the page: the page stays where the reader was looking
        if (!b.closest('.jp-row') || b.dataset.jpScroll || window.innerWidth < 900) { if (!b.closest('.jp-bar')) toReader(); }
      });
      if ('mediaSession' in navigator) { try {
        navigator.mediaSession.setActionHandler('play', play); navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
        navigator.mediaSession.setActionHandler('seekbackward', function () { seek(now() - 15); }); navigator.mediaSession.setActionHandler('seekforward', function () { seek(now() + 15); });
        navigator.mediaSession.setActionHandler('previoustrack', function () { step(-1); }); navigator.mediaSession.setActionHandler('nexttrack', function () { step(1); });
      } catch (e) {} }
      // the reader opens on the first piece, ready and silent, so the page never shows an empty player
      var place = null; try { place = JSON.parse(localStorage.getItem('jp.place.' + cfg.site) || 'null'); } catch (e) {}
      var back = place && JP.byId[place.id];
      if (cfg.fresh && JP.first) JP.play(JP.first, 0, true); else if (back && back.ready && !back.locked && place.t < back.total - 5) JP.play(place.id, place.t, true); else if (JP.first) JP.play(JP.first, 0, true);
      if (B.el) { B.el.hidden = true; document.documentElement.classList.remove('jp-has-bar'); }
      audio.addEventListener('play', function () { if (B.el) { B.el.hidden = false; document.documentElement.classList.add('jp-has-bar'); } });
      // 12/4: a sign-up or a sign-in made in another tab, or a membership that changed, opens or closes the sessions here too
      addEventListener('storage', function (e) { if (!e.key || /^ap\.(free|member)/.test(e.key)) JP.refresh(); });
      addEventListener('ap:member', function () { JP.refresh(); });
      document.dispatchEvent(new CustomEvent('jp:ready'));
      return JP;
    });
  };
})();
