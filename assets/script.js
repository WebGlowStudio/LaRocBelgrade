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

  // mikrofon + kviz "Nastavi stih"
  const QS = [
    { song: 'Zdravko Čolić · „Ti si mi u krvi“', q: '„Pogledom me miluješ…“', opts: ['kao da me zaboravljaš', 'k’o da me dodiruješ', 'i pesma se ne završava'], a: 1 },
    { song: 'Bajaga i Instruktori · „Moji drugovi“', q: '„Moji su drugovi biseri rasuti…“', opts: ['po celom svetu', 'po starom kraju', 'na morskoj obali'], a: 0 },
    { song: 'Queen · „Bohemian Rhapsody“', q: '„Is this the real life?…“', opts: ['Is this just a dream?', 'Or is it only me?', 'Is this just fantasy?'], a: 2 },
    { song: 'Halid Bešlić · „Miljacka“', q: '„Ko bi rek’o čuda da se dese…“', opts: ['pa Dunav mostove odnese', 'pa Miljacka mostove odnese', 'pa kiša ulice odnese'], a: 1 },
    { song: 'ABBA · „Dancing Queen“', q: '„You can dance, you can jive…“', opts: ['having the time of your life', 'dancing through the night', 'under the city lights'], a: 0 }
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
  const LETTERS = ['A', 'B', 'C'];
  let qi = 0, score = 0, answered = false;

  function lightMic(on) {
    zone.dataset.state = on ? 'live' : 'idle';
    micLabel.textContent = on ? 'Mikrofon je uključen, nastavite stih!' : 'Kliknite mikrofon i započnite kviz';
  }
  function showQuestion() {
    const q = QS[qi];
    answered = false;
    countEl.textContent = 'Pitanje ' + (qi + 1) + ' od ' + QS.length;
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
  }
  function answer(i) {
    if (answered) return;
    answered = true;
    const q = QS[qi];
    const btns = [...optsEl.children];
    btns.forEach((b, k) => {
      b.disabled = true;
      if (k === q.a) b.classList.add('correct');
      else if (k === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    if (i === q.a) { score++; fb.textContent = 'Tačno! Nastavak je pogođen.'; fb.classList.add('ok'); }
    else { fb.textContent = 'Netačno. Tačan nastavak: „' + q.opts[q.a] + '“'; fb.classList.add('bad'); }
    nextBtn.textContent = qi === QS.length - 1 ? 'Pogledaj rezultat' : 'Sledeće pitanje';
    nextBtn.hidden = false;
  }
  function showResult() {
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
    if (intro.hidden === false) { startQuiz(); optsEl.querySelector('button')?.focus({ preventScroll: true }); return; }
    lightMic(zone.dataset.state !== 'live');
    if (zone.dataset.state !== 'live') micLabel.textContent = 'Mikrofon je isključen. Kliknite ga ponovo.';
    else if (!result.hidden) micLabel.textContent = 'Kviz je završen. Hvala što ste pevali sa nama!';
  }
  micBtn.addEventListener('click', tapMic);
  document.getElementById('quizStart').addEventListener('click', () => { startQuiz(); });
  nextBtn.addEventListener('click', () => {
    if (!answered) return;
    if (qi < QS.length - 1) { qi++; showQuestion(); optsEl.querySelector('button')?.focus({ preventScroll: true }); }
    else showResult();
  });
  document.getElementById('quizAgain').addEventListener('click', () => { startQuiz(); optsEl.querySelector('button')?.focus({ preventScroll: true }); });
})();
