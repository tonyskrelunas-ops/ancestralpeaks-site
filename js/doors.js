/* THE FOUR DOORS, a test site (12/17/2026). The menu, header and footer are the site's own (shared/site.js); on these pages
   the menu holds the four doors and the membership only. Every room it leads to keeps its own address. */
(function(){
  var $ = function(s, r){ return (r || document).querySelector(s); };
  // the menu and the floating bar live in /js/doors-menu.js (one place); this file runs the page: the film, the breath, First Light
  AP.season = function(){};   // no dated banner at the top; the founding line sits in the membership card (Tony's decision on dates is pending)

  // the opening: one slow, silent film, the tall cut on a phone and the wide cut on a wider screen
  var film = $('.film[data-l]');
  if (film) {
    var wide = matchMedia('(min-aspect-ratio: 1/1)').matches;
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disableRemotePlayback = true;
    v.poster = wide ? film.dataset.pl : film.dataset.pp; v.src = wide ? film.dataset.l : film.dataset.p;
    film.appendChild(v); var p = v.play(); if (p && p.catch) p.catch(function(){});
    addEventListener('pointerdown', function(){ if (v.paused) v.play().catch(function(){}); }, { once: true });
  }

  // one breath: in four, hold four, out six, hold four, five rounds (the stone breath of the Practice)
  var pacer = $('.pacer');
  if (pacer) {
    var ring = $('.ring b', pacer), word = $('.ring span', pacer), count = $('.ring small', pacer), go = $('.btn', pacer), done = $('.done', pacer);
    var PH = [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 6, .62], ['Hold', 4, .62]], ROUNDS = 5, timer = null, running = false;
    var stop = function(msg){
      running = false; clearTimeout(timer); ring.style.transitionDuration = '1.2s'; ring.style.transform = 'scale(.62)';
      word.textContent = msg ? 'Well done' : '4 \u00b7 4 \u00b7 6 \u00b7 4'; count.textContent = ''; go.textContent = msg ? 'Once more' : 'Begin the breath';
      if (msg) done.hidden = false;
    };
    var step = function(r, i, left){
      if (!running) return;
      if (left === undefined) {
        var ph = PH[i]; left = ph[1];
        ring.style.transitionDuration = (ph[2] === 1 && i === 0) || (ph[2] === .62 && i === 2) ? ph[1] + 's' : '0s';
        ring.style.transform = 'scale(' + ph[2] + ')'; ring.style.filter = 'brightness(' + (ph[2] === 1 ? 1.05 : .75) + ')'; ring.style.transitionProperty = 'transform, filter'; word.textContent = ph[0];
      }
      count.textContent = 'Round ' + (r + 1) + ' of ' + ROUNDS + '  –  ' + left;
      timer = setTimeout(function(){
        if (left > 1) return step(r, i, left - 1);
        if (i < PH.length - 1) return step(r, i + 1);
        if (r < ROUNDS - 1) return step(r + 1, 0);
        stop(true);
      }, 1000);
    };
    go.addEventListener('click', function(){
      if (running) return stop(false);
      running = true; done.hidden = true; go.textContent = 'Stop'; step(0, 0);
    });
  }

  // the close: this morning's First Light (Arizona's date), from the same list the morning letters come from
  var fl = $('[data-first-light]');
  if (fl) {
    var today = new Date(Date.now() - 7 * 3600e3).toISOString().slice(0, 10);
    fetch('/first-light/days.json', { cache: 'no-cache' }).then(function(r){ return r.json(); }).then(function(days){
      var past = days.filter(function(d){ return d.date <= today; });
      var d = past[past.length - 1]; if (!d) return;
      var paras = d.text.split(/\n\s*\n/).map(function(x){ return x.trim(); }).filter(Boolean);
      $('.fl-title', fl).textContent = d.title;
      $('.morning', fl).textContent = paras.slice(0, 2).join(' ');
      $('.fl-when', fl).textContent = d.date === today ? 'This morning’s First Light' : 'The latest First Light';
      fl.hidden = false;
    }).catch(function(){});
  }

  AP.init();
})();
