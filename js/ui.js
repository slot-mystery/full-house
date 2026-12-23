// Shared building blocks: switching screens, the top bar, cards, story cards,
// chips, sound button, and fitting the game to the screen.

const UI = (() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let current = 'title';
  let cardIsOpen = false;
  let onBack = null;
  let shownChips = 0, chipTimer = null;

  // Makes an element: el('div', 'class-name', 'text')
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // A picture address for CSS that works whatever folder the game is served from.
  const bgUrl = path => 'url("' + new URL(path, document.baseURI).href + '")';

  // Shows a screen. `top` sets up the bar along the top: {title, back, onBack}.
  // Leave it out for screens without the bar (title, story cards, the ending).
  function show(name, top) {
    current = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    $('topbar').classList.toggle('hidden', !top);
    if (top) {
      $('place').textContent = top.title;
      $('btn-back').textContent = '‹ ' + top.back;
      onBack = top.onBack;
      setChips(Game.state.chips);
    }
    fit();
  }

  function setChips(value, animate) {
    if (chipTimer) { clearInterval(chipTimer); chipTimer = null; }
    if (!animate) { shownChips = value; $('chip-count').textContent = value; return; }
    const from = shownChips, steps = 20;
    let i = 0;
    chipTimer = setInterval(() => {
      i++;
      shownChips = Math.round(from + (value - from) * i / steps);
      $('chip-count').textContent = shownChips;
      if (i >= steps) { clearInterval(chipTimer); chipTimer = null; }
    }, 30);
  }

  // Shows a card and waits for a button. `body` is a list of paragraphs;
  // {shows: '...'} is the green "what this shows" line. `art` adds a portrait,
  // `drawing` one of the drawn icons.
  function showCard(opts) {
    return new Promise(resolve => {
      cardIsOpen = true;
      $('modal-kicker').textContent = opts.kicker || '';
      $('modal-title').textContent = Game.fill(opts.title || '');
      const art = opts.drawing ? 'data:image/svg+xml,' + encodeURIComponent(opts.drawing) : opts.art;
      $('modal-art').classList.toggle('hidden', !art);
      $('modal-art').classList.toggle('drawing', !!opts.drawing);
      if (art) $('modal-art').src = art;

      const body = $('modal-body');
      body.innerHTML = '';
      (opts.body || []).forEach(part => {
        body.appendChild(part.shows ? el('p', 'shows', Game.fill(part.shows)) : el('p', '', Game.fill(part)));
      });

      const row = $('modal-buttons');
      row.innerHTML = '';
      (opts.buttons || [{ label: 'Continue' }]).forEach((b, i) => {
        const btn = el('button', 'btn' + (b.plain ? '' : ' btn-primary'), b.label);
        btn.addEventListener('click', () => {
          if (!cardIsOpen) return;
          Sound.tap();
          $('modal').classList.add('hidden');
          cardIsOpen = false;
          resolve(b.value !== undefined ? b.value : i);
        });
        row.appendChild(btn);
      });
      $('modal').classList.remove('hidden');
    });
  }

  // Adds a clue to the notebook and shows its card.
  async function giveClue(id, art) {
    const c = CLUES[id];
    Game.addClue(id);
    Game.save();
    Sound.clue();
    await showCard({
      kicker: 'Clue ' + c.number + ' found', title: c.title, art,
      body: [c.text, { shows: c.shows }],
      buttons: [{ label: 'Into the notebook' }]
    });
  }

  // Constable Pike steps in when she runs low.
  const PIKE_TOP_UPS = [
    'Running a bit low, I see. Here, have these. Petty cash, strictly speaking, but I shan’t tell the Sergeant if you don’t.',
    'Oh dear. Take these, I found them down the back of the station sofa. Along with a sandwich, which I am keeping.',
    'Don’t worry, the Colonel’s been losing on that machine since 1987. Have some chips on His Majesty’s Constabulary.',
    'Chips, not evidence, thankfully. I’ve a whole drawer of them. Do carry on.'
  ];
  async function showTopUp() {
    await showCard({
      kicker: 'Constable Pike', title: 'A little top-up', art: PEOPLE.pike.art,
      body: ['“' + PIKE_TOP_UPS[Math.floor(Math.random() * PIKE_TOP_UPS.length)] + '”',
             'He tops you up to ' + Game.TOP_UP_TO + ' chips.'],
      buttons: [{ label: 'Thank you, Constable' }]
    });
    Sound.coins();
    setChips(Game.state.chips, true);
  }

  // Story cards with a picture: the intro and the ending. Resolves at the end.
  let storyNext = null, storyBack = null;
  function showStory(cards, lastLabel) {
    return new Promise(resolve => {
      let at = 0;
      const draw = () => {
        const card = cards[at];
        $('intro-art').src = card.art;
        $('intro-art').alt = card.title;
        $('intro-kicker').textContent = 'Part ' + (at + 1) + ' of ' + cards.length;
        $('intro-title').textContent = card.title;
        $('intro-body').innerHTML = '';
        card.text.forEach(line => $('intro-body').appendChild(el('p', '', Game.fill(line))));
        $('intro-dots').innerHTML = cards.map((c, i) => '<span' + (i === at ? ' class="on"' : '') + '></span>').join('');
        $('btn-intro-back').style.visibility = at === 0 ? 'hidden' : 'visible';
        $('btn-intro-next').textContent = at < cards.length - 1 ? 'Next ›' : (lastLabel || cards[at].button);
      };
      storyNext = () => {
        if (at < cards.length - 1) { at++; draw(); return; }
        storyNext = storyBack = null;
        resolve();
      };
      storyBack = () => { if (at > 0) { at--; draw(); } };
      draw();
      show('intro');
    });
  }

  // ---------- Fitting the stage to the screen ----------
  // The stage is always 720 units tall. Its width stretches between an iPad's
  // shape (4:3) and a wide tablet's, then the whole thing is scaled to fit.
  const STAGE_H = 720, MIN_W = 960, MAX_W = 1500;
  let lastWidth = 0;

  function fit() {
    const vw = window.innerWidth, vh = window.innerHeight;
    // The on-screen keyboard shrinks the window; don't shrink the game with it.
    if (document.activeElement === $('name-input') && vw === lastWidth) return;
    lastWidth = vw;
    if (vh > vw) return; // upright: the "please turn" card is showing
    const w = Math.max(MIN_W, Math.min(MAX_W, Math.round(STAGE_H * vw / vh)));
    const scale = Math.min(vw / w, vh / STAGE_H);
    const stage = $('stage');
    stage.style.width = w + 'px';
    stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
    // Search rounds sit on a 1280 x 720 picture that always fills the stage.
    stage.style.setProperty('--scene-scale', Math.max(1, w / 1280));
  }

  // ---------- Sound on / off ----------
  const ICON_SOUND_ON = '<svg viewBox="0 0 40 40"><path d="M6 15h7l9-8v26l-9-8H6z" fill="#2b2118"/><path d="M27 13c4 4 4 10 0 14M31 9c7 6 7 16 0 22" stroke="#2b2118" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  const ICON_SOUND_OFF = '<svg viewBox="0 0 40 40"><path d="M6 15h7l9-8v26l-9-8H6z" fill="#2b2118"/><path d="M27 14l10 12M37 14L27 26" stroke="#8f2029" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';

  function showMuted() {
    const m = Game.state.muted;
    $('btn-mute').innerHTML = m ? ICON_SOUND_OFF : ICON_SOUND_ON;
    $('btn-sound').textContent = 'Sound: ' + (m ? 'Off' : 'On');
    Sound.setMuted(m);
  }
  function toggleMute() {
    Game.state.muted = !Game.state.muted;
    Game.save();
    showMuted();
    if (!Game.state.muted) { Sound.start(); Sound.tap(); }
  }

  // True while something is going on that shouldn't be interrupted.
  const busy = () => cardIsOpen || Slots.isSpinning();

  function init() {
    $('btn-back').addEventListener('click', () => { if (!busy() && onBack) { Sound.tap(); onBack(); } });
    $('btn-notebook').addEventListener('click', () => { if (!busy()) { Sound.tap(); Notebook.open(); } });
    $('btn-intro-next').addEventListener('click', () => { Sound.tap(); if (storyNext) storyNext(); });
    $('btn-intro-back').addEventListener('click', () => { Sound.tap(); if (storyBack) storyBack(); });
    $('btn-sound').addEventListener('click', toggleMute);
    $('btn-mute').addEventListener('click', toggleMute);
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', () => setTimeout(fit, 250));
  }

  return {
    $, el, sleep, bgUrl, init, show, showCard, giveClue, showTopUp, showStory, setChips, showMuted, fit, busy,
    current: () => current, cardOpen: () => cardIsOpen
  };
})();
