/* আবর্তন – Freshers' welcome | interactions */
(() => {
  'use strict';

  /* ---- Config: edit these ---- */
  const EVENT_START = new Date('2026-12-18T00:00:00+05:30'); // 18 December 2026. Add a time (e.g. T10:00:00+05:30) once it is fixed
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
    resetBones();
    beginBtn.disabled = false; dawn.classList.remove('gone'); beginBtn.focus();
  });

  /* ---- Know your bones ---- */
  const BONES = {
    skull:    { find: 'skull', name: 'Skull', tag: 'Protects the brain', text: 'The adult skull has 22 bones, most locked together by joints called sutures. The mandible, or jawbone, is the only one that moves.' },
    clavicle: { find: 'clavicle', name: 'Clavicle', tag: 'Collarbone', text: 'The S-shaped bone between the sternum and the shoulder. It is the only bony link between the arm and the trunk, and one of the most commonly broken bones.' },
    sternum:  { find: 'sternum', name: 'Sternum', tag: 'Breastbone', text: 'A flat bone in the middle of the chest. CPR compressions are delivered over the lower half of it.' },
    ribs:     { find: 'ribs', name: 'Ribs', tag: '12 pairs', text: 'Seven pairs are true ribs, three are false ribs and two are floating. Together they guard the heart and lungs and move with every breath.' },
    spine:    { find: 'spine', name: 'Spine', tag: '33 vertebrae', text: '7 cervical, 12 thoracic, 5 lumbar, 5 sacral and 4 coccygeal. The sacral and coccygeal ones fuse, so an adult spine has 26 separate bones.' },
    humerus:  { find: 'humerus', name: 'Humerus', tag: 'Upper arm', text: 'The longest bone of the arm. Its rounded head sits in the shoulder socket and its lower end forms part of the elbow.' },
    forearm:  { find: 'radius and ulna', name: 'Radius and ulna', tag: 'Forearm', text: 'The radius lies on the thumb side and the ulna on the little-finger side. They cross over each other to turn the palm up or down.' },
    hand:     { find: 'hand', name: 'Hand', tag: '27 bones each', text: 'Eight carpals, five metacarpals and fourteen phalanges give the hand its fine control.' },
    pelvis:   { find: 'pelvis', name: 'Pelvis', tag: 'Hip girdle', text: 'Two hip bones joined to the sacrum. The pelvis carries the weight of the upper body and passes it on to the legs.' },
    femur:    { find: 'femur', name: 'Femur', tag: 'Largest bone', text: 'The thigh bone is the longest, heaviest and strongest bone in the body, roughly a quarter of a person’s height.' },
    patella:  { find: 'patella', name: 'Patella', tag: 'Kneecap', text: 'The largest sesamoid bone, which means it grows inside a tendon. It protects the knee and improves the pull of the thigh muscles.' },
    tibia:    { find: 'tibia', name: 'Tibia', tag: 'Shinbone', text: 'The second longest bone in the body. It takes most of the body’s weight below the knee.' },
    fibula:   { find: 'fibula', name: 'Fibula', tag: 'Slim lower-leg bone', text: 'It runs beside the tibia and steadies the ankle, but carries very little body weight.' },
    foot:     { find: 'foot', name: 'Foot', tag: '26 bones each', text: 'Seven tarsals, five metatarsals and fourteen phalanges form the arches that carry us through every shift.' }
  };
  const boneEls = $$('#skeleton .bone'), tagEl = $('#boneTag'), nameEl = $('#boneName'), textEl = $('#boneText'), nextBtn = $('#boneNext');
  let mode = 'learn', queue = [], qn = 0, target = null, tries = 0, score = 0, locked = false;
  const TEST_LEN = 8;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  const mark = id => boneEls.forEach(b => b.classList.toggle('sel', b.dataset.id === id));
  const show = (tag, name, text) => { tagEl.textContent = tag; nameEl.textContent = name; textEl.textContent = text; };

  function learn(id) { const b = BONES[id]; mark(id); show(b.tag, b.name, b.text); nextBtn.hidden = true; }
  function nextQ() {
    mark(null); nextBtn.hidden = true; locked = false;
    if (qn >= queue.length) {
      const msg = score >= 7 ? 'Brilliant. You already know your way around the skeleton.' : score >= 4 ? 'Good start. Switch to Learn mode and revise the ones you missed.' : 'Every technologist starts here. Try Learn mode, then come back.';
      show('Finished', `${score} of ${queue.length} on the first try`, msg);
      nextBtn.textContent = 'Play again'; nextBtn.hidden = false; target = null; return;
    }
    target = queue[qn]; tries = 0;
    show(`Question ${qn + 1} of ${queue.length}`, `Find the ${BONES[target].find}`, 'Tap it on the skeleton.');
  }
  function startTest() { queue = shuffle(Object.keys(BONES)).slice(0, TEST_LEN); qn = 0; score = 0; nextBtn.textContent = 'Next bone'; nextQ(); }
  function answer(id) {
    if (locked || !target) return;
    const el = boneEls.find(b => b.dataset.id === id);
    if (id === target) {
      if (tries === 0) score++; locked = true; mark(id);
      show('Correct', BONES[id].name, BONES[id].text);
      qn++; nextBtn.textContent = qn >= queue.length ? 'See my score' : 'Next bone'; nextBtn.hidden = false;
    } else {
      tries++; el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 500);
      textEl.textContent = `That is the ${BONES[id].find}. Try again.`;
    }
  }
  nextBtn.addEventListener('click', () => (target === null && qn >= queue.length && nextBtn.textContent === 'Play again') ? startTest() : nextQ());
  boneEls.forEach(b => {
    const go = () => (mode === 'learn' ? learn(b.dataset.id) : answer(b.dataset.id));
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  function setMode(m) {
    mode = m; $$('.tabs button[data-mode]').forEach(t => t.setAttribute('aria-selected', t.dataset.mode === m));
    m === 'learn' ? learn('femur') : startTest();
  }
  $$('.tabs button[data-mode]').forEach(t => t.addEventListener('click', () => setMode(t.dataset.mode)));
  function resetBones() { setMode('learn'); }
  resetBones();

  /* ---- Event details, countdown, calendar ---- */
  $('#evWhere').textContent = VENUE;
  if (EVENT_START) {
    $('#evWhen').textContent = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }).format(EVENT_START);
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
      const day = new Date(EVENT_START.getTime() + 5.5 * 3600e3), nxt = new Date(day.getTime() + 864e5);
      const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Abartan//Freshers//EN', 'BEGIN:VEVENT',
        `UID:abartan-fresh-${ymd(day)}@welcome`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
        `DTSTART;VALUE=DATE:${ymd(day)}`, `DTEND;VALUE=DATE:${ymd(nxt)}`,
        'SUMMARY:আবর্তন – Welcome for the first-year batch', `LOCATION:${VENUE}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'abartan-welcome.ics' });
      document.body.appendChild(a); a.click(); a.remove();
    });
  }
})();
