/* NEW THIS WEEK (test, 12/25/2026): the week's new session. Anyone hears the first two minutes; when they end, the members' door.
   One player, in the page, so the site's sign-up box waits while it plays. Nothing starts under something already playing. */
(function () {
  'use strict';
  var c = document.getElementById('nwCard'); if (!c) return;
  var door = document.getElementById('nwDoor'), a = new Audio(); a.preload = 'none'; a.src = c.getAttribute('data-src'); c.appendChild(a);
  var b = c.querySelector('.sp'), i = c.querySelector('.bar i'), at = c.querySelector('.at');
  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function quiet() {
    try { if (window.AP) { if (AP.current && AP.current.pause) AP.current.pause(); if (AP.sound && AP.sound.on) AP.sound.stop(); } } catch (e) {}
    try { [].forEach.call(document.querySelectorAll('audio,video'), function (m) { if (m !== a && !m.paused && !m.muted) m.pause(); }); } catch (e) {}
  }
  b.addEventListener('click', function () { if (a.paused) { quiet(); if (a.ended) a.currentTime = 0; door.hidden = true; var p = a.play(); if (p && p.catch) p.catch(function () {}); } else a.pause(); });
  a.addEventListener('play', function () { c.classList.add('on'); });
  a.addEventListener('pause', function () { c.classList.remove('on'); });
  a.addEventListener('timeupdate', function () { if (a.duration) { i.style.width = (a.currentTime / a.duration * 100) + '%'; at.textContent = fmt(a.currentTime); } });
  a.addEventListener('ended', function () { c.classList.remove('on'); door.hidden = false; try { door.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} });
  c.querySelector('.bar').addEventListener('click', function (e) { if (!a.duration) return; var r = this.getBoundingClientRect(); a.currentTime = (e.clientX - r.left) / r.width * a.duration; });
  try { if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: 'The Long Breath Out', artist: 'Ancestral Peaks', album: 'New this week' }); } catch (e) {}
})();
