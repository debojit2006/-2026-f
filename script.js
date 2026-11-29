/* আবর্তন – Freshers' 2026 invitation | countdown + bone match */
(() => {
  'use strict';

  /* ---- Config: edit these ---- */
  const EVENT_START = new Date('2026-12-18T09:00:00+05:30'); // 18 Dec 2026, 9:00 AM IST
  const VENUE = 'Charnock Healthcare Institute';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];

  /* ================= Intro: switch on the light box ================= */
  const intro = $('#intro'), site = $('#site'), onBtn = $('#onBtn');
  onBtn.addEventListener('click', () => {
    onBtn.disabled = true; intro.classList.add('on');
    timers.push(setTimeout(() => {
      site.hidden = false; intro.classList.add('gone'); document.body.classList.remove('locked');
      scrollTo(0, 0);
    }, reduce ? 200 : 2300));
  });

  /* ================= Countdown ================= */
  const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') }, pad = n => String(n).padStart(2, '0');
  function tick() {
    const diff = EVENT_START - new Date();
    if (diff <= 0) { $('#countdown').innerHTML = '<p style="font:800 1.8rem var(--disp);color:var(--glow)">The welcome has begun. See you there.</p>'; return clearInterval(iv); }
    const s = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400)); cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
    cd.m.textContent = pad(Math.floor(s % 3600 / 60)); cd.s.textContent = pad(s % 60);
  }
  const iv = setInterval(tick, 1000); tick();

  /* ================= Bone match game ================= */
  const POOL = [
    ['Femur', 'The longest, strongest bone in the body', 'It is roughly a quarter of your height.'],
    ['Clavicle', 'The collarbone', 'The only bony link between the arm and the trunk.'],
    ['Stapes', 'The smallest bone, deep in the ear', 'It is only about 3 mm long.'],
    ['Patella', 'The kneecap', 'The largest sesamoid bone, one that grows inside a tendon.'],
    ['Sternum', 'The breastbone', 'CPR compressions are delivered over its lower half.'],
    ['Mandible', 'The jawbone', 'The only movable bone of the skull.'],
    ['Humerus', 'The upper arm bone', 'The longest bone of the arm.'],
    ['Tibia', 'The shinbone', 'It takes most of your weight below the knee.'],
    ['Scapula', 'The shoulder blade', 'A flat, triangular bone on the back of the chest.'],
    ['Radius', 'Forearm bone on the thumb side', 'It crosses the ulna to turn your palm up or down.']
  ];
  const BONE_ICON = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M13 27 L27 13"/><circle cx="9" cy="27" r="4"/><circle cx="13" cy="31" r="4"/><circle cx="27" cy="9" r="4"/><circle cx="31" cy="13" r="4"/></svg>';
  const grid = $('#gGrid'), fact = $('#gFact'), result = $('#gResult');
  let first = null, lock = false, moves = 0, pairs = 0, secs = 0, clock = null;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  const fmtT = s => Math.floor(s / 60) + ':' + pad(s % 60);

  function newRound() {
    clearInterval(clock); clock = null; secs = 0; moves = 0; pairs = 0; first = null; lock = false;
    $('#gMoves').textContent = 0; $('#gTime').textContent = '0:00'; $('#gPairs').textContent = 0;
    fact.textContent = 'Your first match will show a bone fact here.'; result.hidden = true; grid.innerHTML = '';
    const pick = shuffle([...POOL]).slice(0, 6);
    const cards = shuffle(pick.flatMap((p, i) => [{ i, text: p[0], name: true, p }, { i, text: p[1], name: false, p }]));
    cards.forEach(c => {
      const b = document.createElement('button'); b.className = 'gc'; b.dataset.i = c.i; b.setAttribute('aria-label', 'Face-down card');
      b.innerHTML = `<span class="gc-in"><span class="gc-face gc-front">${BONE_ICON}</span><span class="gc-face gc-back ${c.name ? 'name' : ''}"></span></span>`;
      $('.gc-back', b).textContent = c.text; b.onclick = () => flip(b, c); grid.appendChild(b);
    });
  }
  function flip(b, c) {
    if (lock || b.classList.contains('flip') || b.classList.contains('done')) return;
    if (!clock) clock = setInterval(() => { secs++; $('#gTime').textContent = fmtT(secs); }, 1000);
    b.classList.add('flip'); b.setAttribute('aria-label', c.text);
    if (!first) { first = { b, c }; return; }
    moves++; $('#gMoves').textContent = moves;
    if (first.c.i === c.i) {
      [first.b, b].forEach(x => { x.classList.remove('flip'); x.classList.add('done'); });
      fact.textContent = `${c.p[0]}: ${c.p[1].toLowerCase()}. ${c.p[2]}`; first = null; pairs++; $('#gPairs').textContent = pairs;
      if (pairs === 6) {
        clearInterval(clock); const stars = moves <= 10 ? 3 : moves <= 14 ? 2 : 1;
        result.hidden = false;
        result.innerHTML = `<b>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</b><p></p>`;
        $('p', result).textContent = `All six bones matched in ${moves} moves and ${fmtT(secs)}. ${stars === 3 ? 'You already think like an anatomist.' : 'Play another round and beat your score.'}`;
      }
    } else {
      lock = true; const a = first; first = null;
      setTimeout(() => { [a.b, b].forEach(x => { x.classList.remove('flip'); x.setAttribute('aria-label', 'Face-down card'); }); lock = false; }, reduce ? 300 : 900);
    }
  }
  $('#gReset').addEventListener('click', newRound); newRound();

  /* ================= Replay: switch the light box off ================= */
  $('#replayBtn').addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = [];
    scrollTo(0, 0); site.hidden = true; document.body.classList.add('locked');
    newRound(); intro.classList.remove('on', 'gone'); onBtn.disabled = false; onBtn.focus();
  });
})();
