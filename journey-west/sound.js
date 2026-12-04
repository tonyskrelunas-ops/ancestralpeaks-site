/* THE SOUND SESSIONS: the small things beside the reader. One file for both pages.
   It fills:  [data-snd-today]            the opening's play button: today's session, chosen by the day of the week
              [data-snd-meta="id"]        a session card's line: Free or Members, the voice, the length (or "Ready tonight")
              [data-snd-clip="flute"]     an instrument's own short clip
              #sndMsg                     the far messenger message for the day, chosen by the day of the month
   sound.json (written by sound_sessions.py) says which clips and messages are here. One that is not here yet reads
   "Ready tonight" and no file is asked for. */
(function () {
  'use strict';
  var SND = window.SND = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var az = function () { return new Date(Date.now() - 7 * 3600e3); };          // Arizona keeps UTC-7 all year
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };

  SND.start = function (c) {
    var a = new Audio(), cur = null, raf = 0, flat = [];
    a.preload = 'none';
    a.hidden = true; a.setAttribute('aria-hidden', 'true'); document.body.appendChild(a);   // the sign-up wall waits while a clip plays

    /* ----- today's session, and the cards ----- */
    function sessions() {
      if (!window.JP || !JP.pieces.length) return;
      // seven names: by the day of the week, Sunday first; any other number: each in turn, one a day (12/3: the eight of the sound room)
      var list = c.today || [], day = az(), k = list.length === 7 ? day.getUTCDay() : Math.floor(day.getTime() / 864e5) % (list.length || 1);
      var id = list[k], p = id && JP.byId[id];
      $$('[data-snd-today]').forEach(function (b) {
        if (!p) return;
        b.setAttribute('data-jp-play', p.id);
        var t = $('[data-snd-today-title]', b); if (t) t.textContent = p.title;
      });
      // 12/4: each session's level chip (on its picture), its length, and a button name that says both
      $$('[data-snd-meta],[data-ms-chip]').forEach(function (el) {
        var q = JP.byId[el.dataset.sndMeta || el.dataset.msChip]; if (!q) return;
        var li = el.closest('.snd-card,.ms-step');
        if (c.site === 'peaks' && JP.chip) {
          var ch = JP.chip(q), lv = ch.k === 'signup is-open' ? 'signup-open' : ch.k;
          el.innerHTML = (ch.i ? '<span class="snd-lock">' + ch.i + '</span>' : '<i class="ms-dot" aria-hidden="true"></i>') + '<span class="t">' + esc(ch.t) + '</span>';
          el.setAttribute('data-level', lv);
          if (li) li.setAttribute('data-level', lv);
        } else {
          var open = q.access === 'free' ? 'Free' : 'Members';
          var len = q.tonight ? (q.shown || '') : JP.len(q);
          el.textContent = [q.tonight ? 'Ready tonight' : open, JP.who(q), len].filter(Boolean).join(' · ');
        }
        if (li) { li.classList.toggle('is-locked', !!q.locked); li.classList.toggle('is-tonight', !!q.tonight); li.classList.toggle('is-free', !!q.free); li.classList.toggle('is-signup', !!q.signup); }
      });
      $$('[data-snd-len]').forEach(function (el) {
        var q = JP.byId[el.dataset.sndLen]; if (!q || !JP.mins) return;
        el.textContent = q.tonight ? (q.shown || '') : JP.mins(el.hasAttribute('data-len-play') ? q.total : (q.length || q.total));
      });
      if (c.site === 'peaks' && JP.chip) $$('.snd-card [data-jp-play],.ms-step [data-jp-play]').forEach(function (b) {
        var q = JP.byId[b.dataset.jpPlay]; if (!q) return;
        var play = b.closest('.ms-step') ? q.total : (q.length || q.total);
        b.setAttribute('aria-label', (b.dataset.jpName || q.title) + ', ' + JP.mins(play) + ', ' + JP.chip(q).t.toLowerCase());
      });
    }
    document.addEventListener('jp:access', sessions);
    document.addEventListener('jp:ready', function () {
      sessions();
      if (JP.audio) JP.audio.addEventListener('play', function () { a.pause(); });
    });
    sessions();

    /* ----- one small player for the clips and the message ----- */
    function mark() {
      var on = !a.paused && !a.ended;
      $$('.snd-clip,.snd-msg__play').forEach(function (b) { b.classList.toggle('is-playing', on && b === cur); });
      cancelAnimationFrame(raf); if (on && cur && cur.id === 'sndMsgPlay') loop();
    }
    function wait(b) {
      if (!b) return; b.classList.add('is-wait'); b.classList.toggle('is-playing', false); b.setAttribute('aria-disabled', 'true');
      var l = $('.l', b) || $('small', b); if (l) l.textContent = 'Ready tonight';
    }
    function go(b, src) {
      if (b.classList.contains('is-wait')) return;
      if (cur === b) { if (a.paused) a.play().catch(function () {}); else a.pause(); return; }
      cur = b; if (window.JP && JP.audio) JP.audio.pause();
      a.src = src; a.play().catch(function () {});
    }
    ['play', 'pause', 'ended'].forEach(function (e) { a.addEventListener(e, mark); });
    a.addEventListener('error', function () { if (cur && a.getAttribute('src')) wait(cur); });

    function loop() {
      var t = a.currentTime, k = -1;
      for (var i = 0; i < flat.length; i++) { if (flat[i].s <= t + 0.04) k = i; else break; }
      for (i = 0; i < flat.length; i++) flat[i].el.className = i < k ? 'w r' : i === k ? 'w c' : 'w';
      raf = requestAnimationFrame(loop);
    }

    fetch(c.data).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (d) {
      var clips = d.clips || {}, msgs = d.messages || {};
      $$('[data-snd-clip]').forEach(function (b) {
        var id = b.dataset.sndClip;
        if (!(clips[id] && clips[id].ready)) return wait(b);
        b.addEventListener('click', function () { go(b, c.media + 'showcase-' + id + '.mp4'); });
      });

      var box = $('#sndMsg'); if (!box) return;
      var now = az(), day = now.getUTCDate(), nn = (day < 10 ? '0' : '') + day, m = msgs[nn] || {};
      var date = $('[data-snd-date]', box), btn = $('#sndMsgPlay'), words = $('[data-snd-words]', box);
      if (date) date.textContent = MONTHS[now.getUTCMonth()] + ' ' + day;
      if (!m.ready) return wait(btn);
      $('small', btn).textContent = 'Nalu · message ' + day + ' of 31';
      btn.addEventListener('click', function () { go(btn, c.media + 'message-' + nn + '.mp4'); });
      if (m.words && words) fetch(c.words + 'message-' + nn + '.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (j) {
        var lines = j && (j.lines || j); if (!lines || !lines.length) return;
        lines.forEach(function (l) {
          var p = document.createElement('p');
          (l.w || []).forEach(function (w, i) {
            var s = document.createElement('span'); s.className = 'w'; s.textContent = w[0]; p.appendChild(s);
            if (i < l.w.length - 1) p.appendChild(document.createTextNode(' '));
            flat.push({ el: s, s: w[1] });
          });
          words.appendChild(p);
        });
        words.hidden = false;
      });
    });
  };
})();
