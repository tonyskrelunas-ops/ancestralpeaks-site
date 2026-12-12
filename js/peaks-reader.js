/* Ancestral Peaks — /reader/: book buyers come in with their own reader code (12/12/2026).
   Tony: "Yes $12 a month for book buyers", then "We got to figure out a way in .. maybe they share their reciept or some way".

   - A reader code (READ-XXXX-XXXX-XXXX) goes to the members' server (POST /api/reader). Payhip hands one out with every e-book sale;
     the receipt helper sends one by email once it has seen a store receipt. A code belongs to the first email that uses it. Only after a
     right code does the server answer with the Book Reader checkout (the first month free, then $12 a month): its address is not in
     this page any more.
   - The word printed on the last page of the books still works as the first step: it names the book and asks for one picture (the
     receipt, the order email, the book in a library, or the reader with the book) sent to far-messenger@ancestralpeaks.com. Each lock
     here is the SHA-256 of one lowercased word; the words themselves are not in this file.

   The reader's email goes to the team through the same capture as the free sign-up (js/peaks-capture.js), with source
   "peaks-reader-code" or "peaks-reader-<word>", so the team knows who came in and how. */
(function(){
  'use strict';
  const WORDS = {
    'c2b2e5ddebda4dc3cfa79a51077bf86a1db4b6113760643153f6eeaf768f5864': 'Stone Breath',
    'ebb3de8a3d9a40366132eb5deb5af44e4c96c11696f8fc34ea2c1d8bd8399171': 'The Council Fire',
    'cf44886e54f424ce136dc38e4d9ef5b4b556d06060705262d6fcce02b4322539': 'The Far Messengers'
  };
  const host = location.hostname;
  const API = window.AP_MEMBERS_API || (/^(localhost|127\.0\.0\.1)$/.test(host) ? 'http://' + host + ':8788' : 'https://members.ancestralpeaks.com');
  const BOX = 'far-messenger@ancestralpeaks.com';

  const $ = s => document.querySelector(s);
  const enc = new TextEncoder();
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  const valid = s => window.PeaksCapture ? PeaksCapture.validEmail(s) : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());

  async function bookOfWord(raw){
    const word = String(raw || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!word || !(window.crypto && crypto.subtle)) return null;
    const h = hex(await crypto.subtle.digest('SHA-256', enc.encode(word)));
    return WORDS[h] ? { word, book: WORDS[h] } : null;
  }
  // a Payhip buyer's code comes as a link (ancestralpeaks.com/reader/?code=READ-…): the page fills it in, and a pasted link works too
  const fromLink = s => { const m = /[?&]code=([0-9A-Za-z-]{12,24})/.exec(String(s || '')); return m ? m[1] : String(s || ''); };
  function looksLikeCode(raw){
    const s = String(raw || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    return (s.length === 16 && s.startsWith('READ')) || s.length === 12;
  }

  const form = $('#readerForm'); if (!form) return;
  const wordIn = $('#rdWord'), mailIn = $('#rdEmail'), btn = $('#rdBtn'), status = $('#rdStatus'), done = $('#rdDone'), proof = $('#rdProof');
  const say = (t, bad) => { status.textContent = t; status.classList.toggle('bad', !!bad); };
  const busy = on => { btn.disabled = on; btn.classList.toggle('busy', on); };
  const team = (email, source, subject) => { try { if (window.PeaksCapture) return PeaksCapture.send({ email, source, subject, botcheck: form.botcheck && form.botcheck.checked }); } catch (e) {} return Promise.resolve(); };
  const show = el => { form.hidden = true; [done, proof].forEach(x => { x.hidden = x !== el; }); const f = el.querySelector('a.btn, button'); if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) {} }, 60); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const raw = fromLink(wordIn.value.trim()), email = mailIn.value.trim();
    if (!raw) { say('Type your reader code, or the word from the last page of your book.', true); wordIn.focus(); return; }
    if (!valid(email)) { say('Your email, please. Your code works with it, and it is how we reach you.', true); mailIn.focus(); return; }
    busy(true); say('Checking…');

    // the printed word: the book is named, and one picture opens the reader's price
    let w = null; try { w = await bookOfWord(raw); } catch (err) {}
    if (w) {
      await team(email, 'peaks-reader-' + w.word, 'Ancestral Peaks — reader asked for a code (' + w.book + ')');
      busy(false); say('');
      $('#rdProofBook').textContent = w.book;
      $('#rdProofMail').textContent = email;
      const subject = 'My receipt for ' + w.book;
      const body = 'Hello,\n\nHere is my receipt for ' + w.book + '. Please send my reader code to this email: ' + email + '\n\nThank you.';
      $('#rdMailGo').href = 'mailto:' + BOX + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      show(proof); return;
    }

    // a reader code: the members' server checks it, and answers with the checkout
    if (!looksLikeCode(raw)) {
      busy(false);
      say('That does not match a reader code or the word yet. A code looks like READ-7K4M-Q9TX-2HPC; the word is printed on the last page of your book, after the story ends.', true);
      wordIn.select(); return;
    }
    let r = null, j = null;
    try {
      r = await fetch(API + '/api/reader', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: raw, email }) });
      j = await r.json();
    } catch (err) {
      busy(false); say('We could not reach the members’ service just now. Please try again in a minute.', true); return;
    }
    if (!j || !j.ok || !/^https:\/\/payhip\.com\//.test(String(j.url || ''))) {
      busy(false);
      const why = j && j.reason;
      if (why === 'used') say('This code has already opened a month with another email. If it is yours, write to ' + BOX + ' and we will sort it out with you.', true);
      else if (why === 'slow') say('A few too many tries from here just now. Please wait a little and try again.', true);
      else if (why === 'email') { say('That email does not look complete.', true); mailIn.focus(); return; }
      else say('That code does not match. Check it letter by letter against your receipt, and try once more.', true);
      wordIn.select(); return;
    }
    await team(email, 'peaks-reader-code', 'Ancestral Peaks — Book Reader code used' + (j.book ? ' (' + j.book + ')' : ''));
    busy(false); say('');
    $('#rdBook').textContent = j.book ? 'Welcome, reader of ' + j.book + '.' : 'Welcome, reader.';
    $('#rdGo').href = j.url;
    show(done);
  });
  wordIn.addEventListener('input', () => { if (status.classList.contains('bad')) say(''); });
  try {
    const given = new URLSearchParams(location.search).get('code');
    if (given && /^[0-9A-Za-z-]{12,24}$/.test(given)) {
      wordIn.value = given.toUpperCase();
      say('Your code is filled in. Add your email, and your first month opens.');
      setTimeout(() => { try { mailIn.focus({ preventScroll: true }); } catch (e) {} }, 400);
    }
  } catch (e) {}

  // the address, to copy where a mail app does not open by itself
  const copy = $('#rdCopy');
  if (copy) copy.addEventListener('click', () => {
    const done = () => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1800); };
    const pick = () => { const r = document.createRange(); r.selectNodeContents($('#rdBox')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(BOX).then(done, pick); else pick();
  });
  const back = $('#rdBack');
  if (back) back.addEventListener('click', e => { e.preventDefault(); proof.hidden = true; form.hidden = false; wordIn.value = ''; wordIn.focus(); });
})();
