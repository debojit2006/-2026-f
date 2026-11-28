/* আবর্তন – Freshers' welcome | interactions */
(() => {
  'use strict';

  /* ---- Config: edit these ---- */
  const EVENT_START = null;   // e.g. new Date('2027-01-10T10:00:00+05:30')  (null = "to be announced")
  const EVENT_HOURS = 3;      // calendar length, used only when EVENT_START is set
  const VENUE = 'Charnock Healthcare Institute';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];

  /* ---- Dawn intro ---- */
  const dawn = $('#dawn'), site = $('#site'), hint = $('#dawnHint'), beginBtn = $('#beginBtn');
  beginBtn.addEventListener('click', () => {
    beginBtn.disabled = true;
    hint.textContent = 'Here it comes.';
    dawn.classList.add('up');
    timers.push(setTimeout(() => {
      site.hidden = false; dawn.classList.add('gone'); document.body.classList.remove('locked'); scrollTo(0, 0);
    }, reduce ? 300 : 5200));
  });
  $('#replayBtn').addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = [];
    scrollTo(0, 0); site.hidden = true; document.body.classList.add('locked');
    dawn.classList.remove('up'); hint.textContent = 'It is still dark. Every first day begins before sunrise.';
    quizStart(); matchStart();
    beginBtn.disabled = false; dawn.classList.remove('gone'); beginBtn.focus();
  });

  /* ---- Orbit explorer ---- */
  const YEARS = [
    { tag: 'You are here', title: 'Foundations', text: 'Learn the language of the hospital, the basics of the body, and how to carry yourself in scrubs.' },
    { tag: 'Up next', title: 'Skills', text: 'Hands-on practice starts to feel natural. Procedures, equipment and teamwork begin to click.' },
    { tag: 'Coming soon', title: 'Clinical depth', text: 'More time in wards, theatres and cardiac units, working beside the team and learning from every case.' },
    { tag: 'The circle closes', title: 'Internship', text: 'You carry real responsibility. And then you welcome the next batch of freshers, just like we welcomed you.' }
  ];
  function pickYear(i) {
    $$('#orbits .orbit').forEach(o => o.classList.toggle('active', +o.dataset.y === i));
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', +b.dataset.y === i));
    const y = YEARS[i];
    $('#orbTag').textContent = y.tag; $('#orbTitle').textContent = y.title; $('#orbText').textContent = y.text;
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => pickYear(+b.dataset.y)));
  $$('#orbits .orbit').forEach(o => o.addEventListener('click', () => pickYear(+o.dataset.y)));

  /* ---- Role quiz ---- */
  const TYPES = {
    steady: ['The Steady Hand', 'Careful, precise and calm. Every theatre needs someone who gets the details right, every single time.'],
    quick: ['The Quick Thinker', 'Fast on your feet and calm when things speed up. When a situation changes, you are already one step ahead.'],
    heart: ['The Team Heart', 'You keep people together. Patients and colleagues feel safer simply because you are in the room.'],
    reader: ['The Rhythm Reader', 'You notice patterns and small changes that others miss. A glance at a screen tells you the whole story.']
  };
  const QS = [
    ['On day one you are lost in a long corridor. You…', [['Check the map and work it out calmly', 'steady'], ['Follow the sound of activity', 'quick'], ['Ask the first friendly face', 'heart'], ['Read the signs and spot the pattern', 'reader']]],
    ['Your group assignment is due tomorrow. You take charge of…', [['Checking every detail', 'steady'], ['Fixing last-minute problems', 'quick'], ['Keeping everyone’s spirits up', 'heart'], ['Spotting what is missing', 'reader']]],
    ['Your favourite moment in a skills lab is…', [['Getting the technique exactly right', 'steady'], ['Practising against the clock', 'quick'], ['Working as a pair', 'heart'], ['Watching the equipment readings', 'reader']]],
    ['A friend is nervous before an exam. You…', [['Share a clear revision plan', 'steady'], ['Quiz them quickly', 'quick'], ['Sit with them and listen', 'heart'], ['Notice what is really bothering them', 'reader']]],
    ['What would your seniors say about you?', [['“So careful.”', 'steady'], ['“Never panics.”', 'quick'], ['“Everyone’s friend.”', 'heart'], ['“Sees what others miss.”', 'reader']]]
  ];
  const qBox = $('#quizBox'); let qi = 0, score = {};
  function quizStart() { qi = 0; score = { steady: 0, quick: 0, heart: 0, reader: 0 }; quizShow(); }
  function quizShow() {
    qBox.innerHTML = '';
    if (qi >= QS.length) {
      const top = Object.keys(score).reduce((a, b) => score[b] > score[a] ? b : a), [name, text] = TYPES[top];
      const d = document.createElement('div'); d.className = 'q-result';
      d.innerHTML = '<p class="q-count">Your role</p><h3></h3><p></p><p>The team is a circle, and it needs all four of you.</p>';
      d.querySelector('h3').textContent = name; d.querySelectorAll('p')[1].textContent = text;
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Try again'; b.onclick = quizStart; d.appendChild(b);
      qBox.appendChild(d); return;
    }
    const [q, opts] = QS[qi];
    qBox.innerHTML = `<div class="q-prog"><i style="width:${qi / QS.length * 100}%"></i></div><p class="q-count">Question ${qi + 1} of ${QS.length}</p><h3 class="q-text"></h3><div class="q-opts"></div>`;
    $('.q-text', qBox).textContent = q;
    opts.forEach(([label, type]) => {
      const b = document.createElement('button'); b.textContent = label;
      b.onclick = () => { score[type]++; qi++; quizShow(); }; $('.q-opts', qBox).appendChild(b);
    });
  }
  quizStart();

  /* ---- Match the tool ---- */
  const PAIRS = [
    ['Scalpel', 'Makes the first cut'], ['ECG', 'Records the heart’s rhythm'], ['Autoclave', 'Sterilises instruments'],
    ['Pulse oximeter', 'Measures oxygen in the blood'], ['Forceps', 'Holds and lifts tissue'], ['Defibrillator', 'Shocks the heart back into rhythm']
  ];
  const grid = $('#matchGrid'); let first = null, lock = false, moves = 0, pairs = 0;
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function matchStart() {
    grid.innerHTML = ''; first = null; lock = false; moves = 0; pairs = 0;
    $('#mvCount').textContent = 0; $('#pairCount').textContent = 0; $('#matchDone').hidden = true;
    const cards = shuffle(PAIRS.flatMap(([t, u], i) => [{ id: i, text: t, tool: true }, { id: i, text: u, tool: false }]));
    cards.forEach(c => {
      const b = document.createElement('button'); b.className = 'mc'; b.dataset.id = c.id; b.setAttribute('aria-label', 'Face-down card');
      b.innerHTML = `<span class="mc-in"><span class="mc-face mc-front"></span><span class="mc-face mc-back ${c.tool ? 'tool' : ''}"><span><small>${c.tool ? 'Tool' : 'What it does'}</small></span></span></span>`;
      $('.mc-back span', b).appendChild(document.createTextNode(c.text));
      b.onclick = () => flip(b, c); grid.appendChild(b);
    });
  }
  function flip(b, c) {
    if (lock || b.classList.contains('flip') || b.classList.contains('done')) return;
    b.classList.add('flip'); b.setAttribute('aria-label', c.text);
    if (!first) { first = b; return; }
    moves++; $('#mvCount').textContent = moves;
    if (first.dataset.id === b.dataset.id) {
      [first, b].forEach(x => { x.classList.remove('flip'); x.classList.add('done'); });
      first = null; pairs++; $('#pairCount').textContent = pairs;
      if (pairs === PAIRS.length) {
        const m = $('#matchDone'); m.hidden = false;
        m.textContent = moves <= 9 ? `All six matched in ${moves} moves. Sharp memory, future colleague.` : `All six matched in ${moves} moves. Now you know six tools you will use for years.`;
      }
    } else {
      lock = true; const a = first; first = null;
      setTimeout(() => { [a, b].forEach(x => { x.classList.remove('flip'); x.setAttribute('aria-label', 'Face-down card'); }); lock = false; }, reduce ? 300 : 900);
    }
  }
  $('#mvReset').addEventListener('click', matchStart);
  matchStart();

  /* ---- Event details, countdown, calendar ---- */
  $('#evWhere').textContent = VENUE;
  if (EVENT_START) {
    $('#evWhen').textContent = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(EVENT_START);
    $('#countdown').hidden = false; $('#calBtn').hidden = false;
    const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') }, pad = n => String(n).padStart(2, '0');
    const tick = () => {
      const diff = EVENT_START - new Date();
      if (diff <= 0) { $('#countdown').innerHTML = '<p style="font:800 2rem var(--disp);color:var(--sun)">The morning is here. See you there.</p>'; return clearInterval(iv); }
      const s = Math.floor(diff / 1000);
      cd.d.textContent = pad(Math.floor(s / 86400)); cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
      cd.m.textContent = pad(Math.floor(s % 3600 / 60)); cd.s.textContent = pad(s % 60);
    };
    const iv = setInterval(tick, 1000); tick();
    $('#calBtn').addEventListener('click', () => {
      const fmt = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const end = new Date(EVENT_START.getTime() + EVENT_HOURS * 3600e3);
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Abartan//Freshers//EN', 'BEGIN:VEVENT',
        `UID:abartan-fresh-${EVENT_START.getTime()}@welcome`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(EVENT_START)}`, `DTEND:${fmt(end)}`,
        'SUMMARY:আবর্তন – Welcome morning for the first-year batch', `LOCATION:${VENUE}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'abartan-welcome.ics' });
      document.body.appendChild(a); a.click(); a.remove();
    });
  }
})();
