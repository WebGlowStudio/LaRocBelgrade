(() => {
  // mobile menu
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-lock', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });

  // menu tabs
  const tabs = [...document.querySelectorAll('.tab')];
  const selectTab = (t) => {
    tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; selectTab(n); n.focus(); }
    });
  });

  // calendar
  const EV = {
    '2026-12-26': { type: 'svirka', time: '21:00', name: 'Muzika uživo', desc: 'Subotnje veče uz bend uživo. Rezervišite sto na vreme.' },
    '2026-12-31': { type: 'dj', time: '21:00', name: 'Novogodišnje veče', desc: 'Doček Nove godine uz muziku, večeru i dobro društvo. Rezervacije su obavezne.' },
    '2027-01-01': { type: 'dj', time: '13:00', name: 'Novogodišnji matinee', desc: 'Novogodišnji matinee uz DJ muziku i internacionalnu kuhinju.' },
    '2027-01-02': { type: 'svirka', time: '21:00', name: 'Muzika uživo', desc: 'Subota uz muziku uživo do 01:00.' },
    '2027-01-08': { type: 'dj', time: '21:00', name: 'DJ veče', desc: 'Petak uz DJ muziku i koktele sa šanka.' },
    '2027-01-09': { type: 'svirka', time: '21:00', name: 'Muzika uživo', desc: 'Subotnje veče uz nastup uživo.' },
    '2027-01-15': { type: 'dj', time: '20:00', name: 'Proslave i privatni događaji', desc: 'Petak rezervisan za proslave, rođendane i privatna okupljanja.' },
    '2027-01-16': { type: 'svirka', time: '21:00', name: 'Muzika uživo', desc: 'Subota uz bend uživo i internacionalnu kuhinju.' },
    '2027-01-23': { type: 'svirka', time: '21:00', name: 'Muzika uživo', desc: 'Subotnje veče uz muziku uživo do 01:00.' },
  };
  const MONTHS = ['Januar','Februar','Mart','April','Maj','Jun','Jul','Avgust','Septembar','Oktobar','Novembar','Decembar'];
  const DAYS = ['nedelja','ponedeljak','utorak','sreda','četvrtak','petak','subota'];
  const MON_GEN = ['januara','februara','marta','aprila','maja','juna','jula','avgusta','septembra','oktobra','novembra','decembra'];
  const range = [{ y: 2026, m: 11 }, { y: 2027, m: 0 }];
  let mi = 0, filter = 'sve', selected = '2026-12-31';
  const grid = document.getElementById('calGrid');
  const title = document.getElementById('calTitle');
  const detail = document.getElementById('calDetail');
  const prev = document.getElementById('calPrev');
  const next = document.getElementById('calNext');
  const list = document.getElementById('progList');
  const pad = n => String(n).padStart(2, '0');
  const key = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d);
  const todayKey = (() => { const t = new Date(); return key(t.getFullYear(), t.getMonth(), t.getDate()); })();
  const match = ev => filter === 'sve' || ev.type === filter;
  const fmtDate = k => { const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d); const dn = DAYS[dt.getDay()]; return dn.charAt(0).toUpperCase() + dn.slice(1) + ', ' + d + '. ' + MON_GEN[m - 1] + ' ' + y + '.'; };
  const icons = {
    dj: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.3 5.6 6 .5-4.6 3.9 1.4 5.9L12 15.6l-5.1 3.1 1.4-5.9-4.6-3.9 6-.5z" fill="currentColor"/></svg>',
    svirka: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    clock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5.3l3.4 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };
  function renderCal() {
    const { y, m } = range[mi];
    title.textContent = MONTHS[m] + ' ' + y;
    prev.disabled = mi === 0; next.disabled = mi === range.length - 1;
    grid.innerHTML = '';
    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < first; i++) { const e = document.createElement('span'); e.className = 'day empty'; grid.appendChild(e); }
    for (let d = 1; d <= days; d++) {
      const k = key(y, m, d);
      const ev = EV[k];
      const el = document.createElement(ev ? 'button' : 'span');
      el.className = 'day' + (ev ? ' ev ev-' + ev.type : '') + (k === todayKey ? ' today' : '') + (ev && k === selected ? ' sel' : '') + (ev && !match(ev) ? ' dim' : '');
      el.textContent = d;
      if (ev) {
        el.type = 'button';
        el.dataset.k = k;
        el.setAttribute('aria-label', fmtDate(k) + ', ' + ev.time + ', ' + ev.name);
        el.setAttribute('aria-pressed', String(k === selected));
        el.addEventListener('click', () => { selected = k; renderCal(); renderDetail(); });
      }
      grid.appendChild(el);
    }
  }
  function renderDetail() {
    const ev = EV[selected];
    if (!ev) { detail.innerHTML = ''; return; }
    const label = ev.type === 'dj' ? 'DJ i proslave' : 'Muzika uživo';
    detail.innerHTML = '<span class="cd-type">' + icons[ev.type] + label + '</span>' +
      '<p class="cd-date">' + fmtDate(selected) + '</p>' +
      '<h3>' + ev.name + '</h3>' +
      '<p class="cd-time">' + icons.clock + 'Početak u ' + ev.time + '</p>' +
      '<p>' + ev.desc + '</p>' +
      '<a class="btn btn-light" href="tel:+38163616226">Rezerviši · 063 616 226</a>';
  }
  function renderList() {
    const { y, m } = range[mi];
    const pref = y + '-' + pad(m + 1);
    const rows = Object.keys(EV).filter(k => k.startsWith(pref) && match(EV[k])).sort();
    list.innerHTML = rows.map(k => { const ev = EV[k]; const [yy, mm, dd] = k.split('-').map(Number); const dn = DAYS[new Date(yy, mm - 1, dd).getDay()];
      return '<button type="button" class="pl-row" data-k="' + k + '"><span class="d">' + dn + ' ' + dd + '. ' + pad(mm) + '.</span><span class="t">' + ev.time + '</span><span class="n">' + ev.name + '<small>' + ev.desc + '</small></span><span class="k">' + icons[ev.type] + (ev.type === 'dj' ? 'DJ / proslava' : 'Uživo') + '</span></button>'; }).join('') || '<p style="color:#CDBFC4;padding:16px 4px">Nema događaja za izabrani filter u ovom mesecu.</p>';
    list.querySelectorAll('.pl-row').forEach(b => b.addEventListener('click', () => { selected = b.dataset.k; renderCal(); renderDetail(); document.querySelector('.cal-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  }
  prev.addEventListener('click', () => { if (mi > 0) { mi--; afterMonth(); } });
  next.addEventListener('click', () => { if (mi < range.length - 1) { mi++; afterMonth(); } });
  function afterMonth() {
    const { y, m } = range[mi]; const pref = y + '-' + pad(m + 1);
    if (!selected.startsWith(pref)) { const f = Object.keys(EV).filter(k => k.startsWith(pref) && match(EV[k])).sort()[0]; if (f) selected = f; }
    renderCal(); renderDetail(); renderList();
  }
  document.querySelectorAll('.flt').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('.flt').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    const cur = EV[selected];
    if (cur && !match(cur)) { const { y, m } = range[mi]; const pref = y + '-' + pad(m + 1); const f = Object.keys(EV).filter(k => k.startsWith(pref) && match(EV[k])).sort()[0]; if (f) selected = f; }
    renderCal(); renderDetail(); renderList();
  }));
  renderCal(); renderDetail(); renderList();

  // floors
  const FL = {
    p: { num: '01', name: 'Prizemlje', tag: 'Šank, bina i muzika uživo', desc: 'Mesto za one koji žele da budu blizu bine i šanka: muzika uživo subotom, DJ večeri i piće na dohvat ruke.', tags: ['Bina', 'Šank', 'Muzika uživo', 'DJ večeri'], cta: 'Rezervišite u prizemlju' },
    s: { num: '02', name: 'Sprat', tag: 'Mirniji stolovi za društvo i večeru', desc: 'Sprat je mirniji deo restorana, sa stolovima i separeima za društvo, večeru uz pastu, picu ili burger i razgovor bez gužve.', tags: ['Mirniji stolovi', 'Separei', 'Društvo', 'Večera'], cta: 'Rezervišite na spratu' }
  };
  const flBtns = [...document.querySelectorAll('.fl')];
  const info = document.getElementById('floorInfo');
  function setFloor(b) {
    flBtns.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    const f = FL[b.dataset.fl];
    info.innerHTML = '<p class="floor-num">' + f.num + '</p><h4>' + f.name + '</h4><p class="floor-tag">' + f.tag + '</p><p>' + f.desc + '</p><ul class="floor-tags">' + f.tags.map(t => '<li>' + t + '</li>').join('') + '</ul><a class="btn btn-dark" href="tel:+381666464209">' + f.cta + '</a>';
  }
  flBtns.forEach((b, i) => {
    b.addEventListener('click', () => setFloor(b));
    b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = flBtns[(i + 1) % flBtns.length]; setFloor(n); n.focus(); } });
  });

  // mikrofon + kviz "Nastavi stih" — melodija, pevanje u mikrofon, preslušavanje (build: laroc-sing-playback-v1)
  const QS = [
    { song: 'Zdravko Čolić · „Ti si mi u krvi“', q: '„Pogledom me miluješ…“', opts: ['kao da me zaboravljaš', 'k’o da me dodiruješ', 'i pesma se ne završava'], a: 1,
      answer: 'k’o da me dodiruješ', bpm: 68,
      // vokalni početak: „Pogledom me miluješ, k’o da me dodiruješ“
      mel: [['E4',.25],['E4',.25],['E4',.25],['F#4',.25],['F#4',.5],['E4',.5],['E4',1.25],
            ['E4',.25],['E4',.25],['E4',.25],['F#4',.25],['F#4',.5],['E4',.5],['E4',1.25]],
      bass: [[0,'A2',3],[3,'E3',3]] },
    { song: 'Bajaga i Instruktori · „Moji drugovi“', q: '„Moji su drugovi biseri rasuti…“', opts: ['po celom svetu', 'po starom kraju', 'na morskoj obali'], a: 0,
      answer: 'po celom svetu', bpm: 150,
      // uvodni motiv
      mel: [['F#5',2],['B5',3],['A#5',.5],['B5',.5],['C#6',1],['A#5',1],['B5',3.5]],
      bass: [[0,'B2',6],[6,'F#2',5.5]] },
    { song: 'Queen · „Bohemian Rhapsody“', q: '„Is this the real life?…“', opts: ['Is this just a dream?', 'Or is it only me?', 'Is this just fantasy?'], a: 2,
      answer: 'Is this just fantasy?', bpm: 72,
      // „Is this the real life? Is this just fantasy?“
      mel: [['F4',.5],['F4',.5],['F4',.5],['F4',.5],['F4',1.25],['E4',.5],['E4',.5],['F4',.5],['E4',.5],['D4',.5],['C4',1.25]],
      bass: [[0,'Bb2',3.5],[3.5,'F2',3.5]] },
    { song: 'Halid Bešlić · „Miljacka“', q: '„Ko bi rek’o čuda da se dese…“', opts: ['pa Dunav mostove odnese', 'pa Miljacka mostove odnese', 'pa kiša ulice odnese'], a: 1,
      answer: 'pa Miljacka mostove odnese', bpm: 116,
      // uvodni motiv
      mel: [['B4',1],['C#5',1],['D#5',1],['F#5',1],['E5',.5],['E5',.5],['F#5',1],['E5',1.5],['D#5',.5],['C#5',.5],['B4',1.5]],
      bass: [[0,'E2',4],[4,'C#3',3],[7,'B2',3]] },
    { song: 'ABBA · „Dancing Queen“', q: '„You can dance, you can jive…“', opts: ['having the time of your life', 'dancing through the night', 'under the city lights'], a: 0,
      answer: 'having the time of your life', bpm: 100,
      // klavirski uvod
      mel: [['C#5',1.5],['B4',1],['D5',1.5],['C#5',.25],['B4',.25],['A4',.25],['B4',.75],['C#5',1],['C#5',1],['A5',1],['G#5',1],['F#5',.75]],
      bass: [[0,'A2',4],[4,'D3',4],[8,'A2',3.5]] }
  ];
  const zone = document.getElementById('micZone');
  const micBtn = document.getElementById('micBtn');
  const micLabel = document.getElementById('micLabel');
  const intro = document.getElementById('quizIntro');
  const play = document.getElementById('quizPlay');
  const result = document.getElementById('quizResult');
  const countEl = document.getElementById('quizCount');
  const dots = [...document.querySelectorAll('#quizDots i')];
  const songEl = document.getElementById('quizSong');
  const qEl = document.getElementById('quizQ');
  const optsEl = document.getElementById('quizOpts');
  const fb = document.getElementById('quizFeedback');
  const nextBtn = document.getElementById('quizNext');
  const melBtn = document.getElementById('melBtn');
  const melStatus = document.getElementById('melStatus');
  const singBtn = document.getElementById('singBtn');
  const recLive = document.getElementById('recLive');
  const recTimer = document.getElementById('recTimer');
  const stopBtn = document.getElementById('stopBtn');
  const recDone = document.getElementById('recDone');
  const recAudio = document.getElementById('recAudio');
  const listenBtn = document.getElementById('listenBtn');
  const reRecBtn = document.getElementById('reRecBtn');
  const revealBtn = document.getElementById('revealBtn');
  const lyricReveal = document.getElementById('lyricReveal');
  const selfCheck = document.getElementById('selfCheck');
  const selfOk = document.getElementById('selfOk');
  const selfNext = document.getElementById('selfNext');
  const micMsg = document.getElementById('micMsg');
  const eqBars = [...document.querySelectorAll('.eq i')];
  const LETTERS = ['A', 'B', 'C'];
  const MAX_REC_MS = 12000;
  let qi = 0, score = 0, answered = false;

  /* ---------- Web Audio: električni klavir ---------- */
  const NOTE_IX = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const freq = n => { const m = /^([A-G](?:#|b)?)(-?\d)$/.exec(n); const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE_IX[m[1]]; return 440 * Math.pow(2, (midi - 69) / 12); };
  let actx = null, master = null, melBus = null, melToken = 0, melNodes = [], melTimer = 0, melEndTimer = 0;
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!actx) {
        actx = new AC();
        master = actx.createGain();
        master.gain.value = 0.9;
        const comp = actx.createDynamicsCompressor ? actx.createDynamicsCompressor() : null;
        if (comp) { master.connect(comp); comp.connect(actx.destination); } else master.connect(actx.destination);
      }
      if (actx.state === 'suspended' || actx.state === 'interrupted') { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); }
      // tihi bafer otključava zvuk na iOS Safari-ju
      const b = actx.createBuffer(1, 1, 22050);
      const s = actx.createBufferSource();
      s.buffer = b; s.connect(actx.destination); s.start(0);
      return actx;
    } catch (e) { return null; }
  }
  function epNote(f, t, dur, vel, nodes) {
    const out = actx.createGain();
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(6000, f * 7), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(700, f * 2.2), t + Math.min(1.2, dur + 0.3));
    lp.Q.value = 0.6;
    out.connect(lp); lp.connect(melBus);
    const peak = 0.22 * vel;
    const attack = 0.012, decay = 0.28, sustain = 0.42, release = 0.38;
    const g = out.gain;
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(peak, t + attack);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak * sustain), t + attack + decay);
    const rel = t + Math.max(dur, attack + decay + 0.02);
    g.setTargetAtTime(0.0001, rel, release / 3);
    const stop = rel + release + 0.1;
    // osnovni ton (sinus) + meki trougao + tihi drugi i treći harmonik za topli zvuk električnog klavira
    [[f, 'sine', 1], [f, 'triangle', 0.28], [f * 2, 'sine', 0.16], [f * 3, 'sine', 0.035], [f * 1.003, 'sine', 0.35]].forEach(([fr, type, amp]) => {
      const o = actx.createOscillator();
      const og = actx.createGain();
      o.type = type; o.frequency.value = fr; og.gain.value = amp;
      o.connect(og); og.connect(out);
      o.start(t); o.stop(stop);
      nodes.push(o);
    });
    // mekani „tine“ udarac na početku
    const k = actx.createOscillator(); const kg = actx.createGain();
    k.type = 'sine'; k.frequency.value = f * 4;
    kg.gain.setValueAtTime(0.05 * vel, t); kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    k.connect(kg); kg.connect(out); k.start(t); k.stop(t + 0.12);
    nodes.push(k);
  }
  function stopMelody() {
    melToken++;
    clearTimeout(melTimer); clearTimeout(melEndTimer);
    melNodes.forEach(n => { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
    melNodes = [];
    if (melBus) {
      try {
        const now = actx.currentTime;
        melBus.gain.cancelScheduledValues(now);
        melBus.gain.setTargetAtTime(0.0001, now, 0.02);
        const old = melBus;
        setTimeout(() => { try { old.disconnect(); } catch (e) {} }, 200);
      } catch (e) {}
      melBus = null;
    }
    zone.classList.remove('melody');
    if (melStatus) melStatus.textContent = '';
  }
  function playMelody() {
    stopMelody();
    const ctx = unlockAudio();
    if (!ctx || play.hidden) return;
    const token = melToken;
    const q = QS[qi];
    const start = () => {
      if (token !== melToken || !actx) return;
      melBus = actx.createGain();
      melBus.gain.value = 0.85;
      melBus.connect(master);
      const nodes = melNodes;
      const beat = 60 / q.bpm;
      const t0 = actx.currentTime + 0.06;
      let b = 0;
      q.mel.forEach(([n, d]) => { epNote(freq(n), t0 + b * beat, d * beat * 0.92, 1, nodes); b += d; });
      (q.bass || []).forEach(([at, n, d]) => epNote(freq(n), t0 + at * beat, d * beat * 0.95, 0.42, nodes));
      const total = b * beat + 0.6;
      zone.classList.add('melody');
      melStatus.textContent = 'Svira melodija…';
      melBtn.textContent = 'Ponovi melodiju';
      melEndTimer = setTimeout(() => { if (token === melToken) { zone.classList.remove('melody'); melStatus.textContent = ''; } }, total * 1000);
    };
    if (ctx.state === 'running') start();
    else { const p = ctx.resume(); if (p && p.then) p.then(start).catch(() => {}); else start(); }
  }

  /* ---------- Snimanje pevanja ---------- */
  let recorder = null, recStream = null, recChunks = [], recUrl = null, recAutoTimer = 0, recTick = 0, recStartAt = 0;
  let analyser = null, micSource = null, rafId = 0, recPending = false, recSession = 0;
  const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  function pickMime() {
    const list = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg'];
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    for (const m of list) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} }
    return '';
  }
  function stopTracks() {
    if (recStream) { recStream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} }); recStream = null; }
    if (micSource) { try { micSource.disconnect(); } catch (e) {} micSource = null; }
    analyser = null;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    eqBars.forEach(b => { b.style.height = ''; });
    zone.classList.remove('recording');
  }
  function driveEq() {
    if (!analyser) return;
    const data = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
    const rms = Math.sqrt(sum / data.length);
    const level = Math.min(1, rms * 4.2);
    const shape = [0.55, 0.8, 1, 0.75, 0.5, 0.5, 0.75, 1, 0.8, 0.55];
    eqBars.forEach((bar, i) => {
      const wobble = 0.75 + 0.25 * Math.sin(performance.now() / 90 + i * 1.3);
      const h = 6 + level * 58 * shape[i % shape.length] * wobble;
      bar.style.height = h.toFixed(1) + 'px';
    });
    rafId = requestAnimationFrame(driveEq);
  }
  function fmtTime(ms) { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function micProblem() {
    micMsg.textContent = 'Mikrofon nije dozvoljen — možete nastaviti preko A/B/C izbora ispod.';
    micMsg.hidden = false;
    micLabel.textContent = 'Mikrofon nije dostupan. Izaberite nastavak ispod.';
  }
  function clearRecording() {
    if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} recUrl = null; }
    try { recAudio.pause(); } catch (e) {}
    recAudio.removeAttribute('src');
    recAudio.hidden = true;
    recDone.hidden = true;
    lyricReveal.hidden = true;
    selfCheck.hidden = true;
    revealBtn.hidden = false;
    listenBtn.textContent = 'Preslušaj svoj snimak';
  }
  async function startRecording() {
    if (recPending || (recorder && recorder.state === 'recording')) return;
    if (play.hidden || answered) return;
    stopMelody();
    micMsg.hidden = true;
    if (!canRecord) { micProblem(); return; }
    recPending = true;
    const session = ++recSession;
    singBtn.disabled = true;
    micLabel.textContent = 'Dozvolite pristup mikrofonu…';
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      recPending = false; singBtn.disabled = false;
      if (session === recSession) micProblem();
      return;
    }
    recPending = false;
    if (session !== recSession || play.hidden) { stream.getTracks().forEach(t => t.stop()); singBtn.disabled = false; return; }
    clearRecording();
    recStream = stream;
    recChunks = [];
    const mime = pickMime();
    try {
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (e) {
      try { recorder = new MediaRecorder(stream); } catch (e2) { stopTracks(); singBtn.disabled = false; micProblem(); return; }
    }
    const thisRec = recorder;
    thisRec.addEventListener('dataavailable', e => { if (e.data && e.data.size) recChunks.push(e.data); });
    thisRec.addEventListener('stop', () => finishRecording(thisRec));
    thisRec.addEventListener('error', () => { try { if (thisRec.state !== 'inactive') thisRec.stop(); } catch (e) { stopTracks(); } });
    try { thisRec.start(250); } catch (e) { stopTracks(); singBtn.disabled = false; micProblem(); return; }
    try {
      const ctx = unlockAudio();
      if (ctx && ctx.createAnalyser) {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        micSource = ctx.createMediaStreamSource(stream);
        micSource.connect(analyser);
        driveEq();
      }
    } catch (e) { analyser = null; }
    zone.dataset.state = 'live';
    zone.classList.add('recording');
    recStartAt = Date.now();
    recTimer.textContent = '0:00';
    recLive.hidden = false;
    singBtn.hidden = true;
    micLabel.textContent = 'Snimanje... Otpevajte nastavak!';
    clearInterval(recTick);
    recTick = setInterval(() => { recTimer.textContent = fmtTime(Date.now() - recStartAt); }, 200);
    clearTimeout(recAutoTimer);
    recAutoTimer = setTimeout(() => stopRecording(), MAX_REC_MS);
  }
  function stopRecording() {
    clearTimeout(recAutoTimer);
    if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) { finishRecording(recorder); } }
  }
  function finishRecording(thisRec) {
    if (thisRec !== recorder) return;
    clearInterval(recTick); clearTimeout(recAutoTimer);
    stopTracks();
    recLive.hidden = true;
    singBtn.disabled = false;
    const type = (thisRec.mimeType || (recChunks[0] && recChunks[0].type) || 'audio/webm');
    const blob = new Blob(recChunks, { type });
    recorder = null;
    if (!blob.size) { singBtn.hidden = false; micProblem(); return; }
    if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} }
    recUrl = URL.createObjectURL(blob);
    recAudio.src = recUrl;
    recDone.hidden = false;
    singBtn.hidden = true;
    micLabel.textContent = 'Snimak je sačuvan. Preslušajte se!';
  }
  function abortRecording() {
    recSession++;
    clearTimeout(recAutoTimer); clearInterval(recTick);
    if (recorder) { const r = recorder; recorder = null; try { if (r.state !== 'inactive') r.stop(); } catch (e) {} }
    recPending = false;
    stopTracks();
    recLive.hidden = true;
    singBtn.disabled = false;
  }

  /* ---------- Kviz ---------- */
  function lightMic(on) {
    zone.dataset.state = on ? 'live' : 'idle';
    micLabel.textContent = on ? 'Mikrofon je uključen, nastavite stih!' : 'Kliknite mikrofon i započnite kviz';
  }
  function resetSongUi() {
    abortRecording();
    clearRecording();
    micMsg.hidden = true;
    singBtn.hidden = false;
    melBtn.textContent = 'Pusti melodiju';
  }
  function showQuestion() {
    const q = QS[qi];
    answered = false;
    stopMelody();
    resetSongUi();
    countEl.textContent = 'Pesma ' + (qi + 1) + ' od ' + QS.length;
    dots.forEach((d, i) => { d.classList.toggle('done', i < qi); d.classList.toggle('now', i === qi); });
    songEl.textContent = q.song;
    qEl.textContent = '';
    const parts = q.q.split('…');
    qEl.append(document.createTextNode(parts[0]));
    const dotsSpan = document.createElement('span');
    dotsSpan.textContent = '…';
    qEl.append(dotsSpan, document.createTextNode(parts[1] || ''));
    optsEl.innerHTML = '';
    q.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-opt';
      b.dataset.i = String(i);
      const l = document.createElement('span');
      l.className = 'quiz-letter';
      l.setAttribute('aria-hidden', 'true');
      l.textContent = LETTERS[i];
      const t = document.createElement('span');
      t.textContent = o;
      b.append(l, t);
      b.addEventListener('click', () => answer(i));
      optsEl.append(b);
    });
    fb.textContent = '';
    fb.className = 'quiz-feedback';
    nextBtn.hidden = true;
    lightMic(true);
    playMelody();
  }
  function lockOptions(chosen) {
    const q = QS[qi];
    [...optsEl.children].forEach((b, k) => {
      b.disabled = true;
      if (k === q.a) b.classList.add('correct');
      else if (k === chosen) b.classList.add('wrong');
      else b.classList.add('dim');
    });
  }
  function showNext() {
    nextBtn.textContent = qi === QS.length - 1 ? 'Pogledaj rezultat' : 'Sledeća pesma';
    nextBtn.hidden = false;
  }
  function answer(i) {
    if (answered) return;
    answered = true;
    abortRecording();
    stopMelody();
    const q = QS[qi];
    lockOptions(i);
    if (i === q.a) { score++; fb.textContent = 'Tačno! Nastavak je pogođen.'; fb.classList.add('ok'); }
    else { fb.textContent = 'Netačno. Tačan nastavak: „' + q.opts[q.a] + '“'; fb.classList.add('bad'); }
    singBtn.hidden = true;
    recDone.hidden = true;
    showNext();
  }
  function revealLyric() {
    if (answered) return;
    const q = QS[qi];
    lyricReveal.textContent = '';
    const lead = document.createElement('span');
    lead.textContent = 'Tačan nastavak: ';
    const strong = document.createElement('b');
    strong.textContent = '„' + q.answer + '“';
    lyricReveal.append(lead, strong);
    lyricReveal.hidden = false;
    revealBtn.hidden = true;
    selfCheck.hidden = false;
    selfNext.textContent = qi === QS.length - 1 ? 'Pogledaj rezultat' : 'Sledeća pesma';
  }
  function selfJudge(correct) {
    if (answered) return;
    answered = true;
    if (correct) score++;
    lockOptions(-1);
    selfCheck.hidden = true;
    fb.textContent = correct ? 'Odlično otpevano! Stih je priznat.' : 'Nastavljamo dalje. Tačan nastavak: „' + QS[qi].answer + '“';
    fb.classList.add(correct ? 'ok' : 'bad');
    advance();
  }
  function advance() {
    if (qi < QS.length - 1) { qi++; showQuestion(); }
    else showResult();
  }
  function showResult() {
    stopMelody();
    abortRecording();
    clearRecording();
    play.hidden = true;
    result.hidden = false;
    document.getElementById('quizScore').innerHTML = score + '<span>/' + QS.length + '</span>';
    const t = document.getElementById('quizResultTitle');
    const m = document.getElementById('quizResultMsg');
    if (score === 5) { t.textContent = 'Savršeno! Vi ste zvezda subotnje večeri.'; m.textContent = 'Svih pet stihova ste nastavili bez greške. Zaslužili ste sto blizu bine u LaRoc-u.'; }
    else if (score >= 3) { t.textContent = 'Odlično! Hitove dobro poznajete.'; m.textContent = 'Još malo pa svih pet. Dođite u subotu na muziku uživo i otpevajte ostale stihove.'; }
    else { t.textContent = 'Dobar početak!'; m.textContent = 'Stihovi se najbolje uče uživo. Subotom u LaRoc-u svira se do 01:00, pa dođite da uvežbate.'; }
    micLabel.textContent = 'Kviz je završen. Hvala što ste pevali sa nama!';
  }
  function startQuiz() {
    qi = 0; score = 0;
    lightMic(true);
    intro.hidden = true;
    result.hidden = true;
    play.hidden = false;
    showQuestion();
  }
  function tapMic() {
    zone.classList.remove('tap');
    void zone.offsetWidth;
    zone.classList.add('tap');
    unlockAudio();
    if (!intro.hidden) { startQuiz(); return; }
    if (!result.hidden) { startQuiz(); return; }
    if (recorder && recorder.state === 'recording') { stopRecording(); return; }
    if (!answered && recDone.hidden) { startRecording(); return; }
    lightMic(true);
  }
  micBtn.addEventListener('click', tapMic);
  document.getElementById('quizStart').addEventListener('click', () => { unlockAudio(); startQuiz(); });
  melBtn.addEventListener('click', () => { unlockAudio(); playMelody(); });
  singBtn.addEventListener('click', () => { unlockAudio(); startRecording(); });
  stopBtn.addEventListener('click', stopRecording);
  reRecBtn.addEventListener('click', () => { unlockAudio(); startRecording(); });
  listenBtn.addEventListener('click', () => {
    stopMelody();
    recAudio.hidden = false;
    try { recAudio.currentTime = 0; } catch (e) {}
    const p = recAudio.play();
    if (p && p.catch) p.catch(() => {});
    listenBtn.textContent = 'Preslušaj ponovo';
  });
  revealBtn.addEventListener('click', revealLyric);
  selfOk.addEventListener('click', () => selfJudge(true));
  selfNext.addEventListener('click', () => selfJudge(false));
  nextBtn.addEventListener('click', () => { if (answered) advance(); });
  document.getElementById('quizAgain').addEventListener('click', () => { unlockAudio(); startQuiz(); });
  window.addEventListener('pagehide', () => { stopMelody(); abortRecording(); if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} recUrl = null; } });
})();
