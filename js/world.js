// Getting about: the village map, the three locations, prizes, search rounds
// and the notebook.

const World = (() => {
  const { $, el } = UI;

  // ---------- The village map (and, after the ending, the free play menu) ----------

  function openMap() {
    const s = Game.state, ask = Game.followUp();
    UI.show('map', { title: s.solved ? 'Free play' : 'Little Wickham', back: 'Menu', onBack: showTitle });
    const row = $('map-places');
    row.innerHTML = '';
    LOCATION_ORDER.forEach(id => {
      const loc = LOCATIONS[id], open = Game.unlocked(id), stage = Game.stage(id);
      const found = loc.clues.filter(Game.has).length;
      const b = el('button', 'place-card' + (open ? '' : ' locked') + ((open && stage !== 'done') || (ask && ask.loc === id) ? ' next' : ''));
      const pic = el('div', 'place-pic');
      pic.style.backgroundImage = UI.bgUrl(loc.bg);
      b.appendChild(pic);
      b.appendChild(el('div', 'place-name', loc.name));
      b.appendChild(el('div', 'place-note', s.solved ? MACHINES[id].name : !open ? 'Not yet' : ask && ask.loc === id ? ask.note : stage === 'done' ? 'All clues found' : found + ' of 3 clues'));
      b.disabled = !open;
      b.addEventListener('click', () => {
        if (UI.busy()) return;
        Sound.tap();
        if (s.solved) openSlot(id); else openLocation(id);
      });
      row.appendChild(b);
    });

    const beach = el('button', 'place-card');
    const view = el('div', 'place-pic');
    view.style.backgroundImage = UI.bgUrl(BEACH.bg);
    beach.appendChild(view);
    beach.appendChild(el('div', 'place-name', BEACH.name));
    beach.appendChild(el('div', 'place-note', 'Have a wander'));
    beach.addEventListener('click', () => { if (!UI.busy()) { Sound.tap(); openBeach(); } });
    row.appendChild(beach);

    const ready = Game.bingoReady();
    const poster = $('btn-poster');
    poster.disabled = !ready;
    poster.classList.toggle('locked', !ready);
    poster.classList.toggle('next', ready && !s.solved);
    $('poster-note').textContent = s.solved ? 'Play a game!' : ready ? 'Eyes down!' : s.clues.length + ' of ' + (CLUE_ORDER.length - 1) + ' clues';
    $('btn-replay').classList.toggle('hidden', !s.solved);

    const next = LOCATION_ORDER.find(id => Game.stage(id) !== 'done');
    $('map-pike').textContent = Game.fill(s.solved ? '“Case closed, {name}! Everything’s open. Play whatever you fancy.”'
      : ask ? ask.map
      : ready ? '“It’s bingo night, {name}. Keep your eyes on those numbers.”'
      : '“Let’s try ' + LOCATIONS[next].short + ', {name}.”');
  }

  // ---------- A location ----------

  function openLocation(id) {
    const loc = LOCATIONS[id], prize = Game.prize(id), ask = Game.followUp();
    UI.show('location', { title: loc.name, back: 'Map', onBack: openMap });
    $('screen-location').style.setProperty('--bg', UI.bgUrl(loc.bg));

    const row = $('location-row');
    row.innerHTML = '';
    loc.people.forEach(pid => {
      const p = PEOPLE[pid];
      const wants = prize && prize.for === pid;
      const asking = ask && ask.loc === id && ask.who === pid;
      const b = el('button', 'person-card' + (asking ? ' next' : ''));
      const img = el('img');
      img.src = p.art; img.alt = p.name;
      b.appendChild(img);
      b.appendChild(el('div', 'person-name', p.short));
      b.appendChild(el('div', 'person-note', asking ? ask.note : wants ? 'Wants the ' + prize.name.toLowerCase().split(' ').pop() + '!' : 'Tap to talk'));
      b.addEventListener('click', () => { if (!UI.busy()) { Sound.tap(); talk(id, pid); } });
      row.appendChild(b);
    });

    const m = el('button', 'machine-card theme-' + id + (prize ? ' next' : ''));
    m.appendChild(el('div', 'machine-name', MACHINES[id].name));
    const icons = el('div', 'machine-icons');
    icons.innerHTML = MACHINES[id].order.slice(0, 3).map(s => '<span>' + SYMBOLS[s].svg + '</span>').join('');
    m.appendChild(icons);
    if (prize) {
      const shelf = el('div', 'machine-prize');
      shelf.innerHTML = PRIZE_ART[prize.art];
      shelf.appendChild(el('span', '', 'Prize: ' + inSentence(prize.name)));
      m.appendChild(shelf);
    }
    m.appendChild(el('div', 'machine-play', 'Play'));
    m.addEventListener('click', () => { if (!UI.busy()) { Sound.tap(); openSlot(id); } });
    row.appendChild(m);

    if (searchReady(id) || Game.stage(id) === 'bingo') {
      const b = el('button', 'btn btn-primary btn-search', searchReady(id) ? 'Look around' : 'Play Dotty’s bingo');
      b.addEventListener('click', () => { if (!UI.busy()) { Sound.tap(); nextThing(id); } });
      row.appendChild(b);
    }

    if (!Game.state.visited[id]) {
      Game.state.visited[id] = true;
      Game.save();
      UI.showCard({
        kicker: 'Constable Pike', title: loc.name, art: PEOPLE.pike.art,
        body: [loc.welcome], buttons: [{ label: 'Let’s have a look' }]
      }).then(() => { if (Game.prize(id) && !Game.prizeWon(id)) askForPrize(id); else if (Game.prizeWon(id)) handOver(id); });
    } else if (Game.prizeWon(id)) handOver(id);
  }

  const searchReady = id => Game.stage(id) === 'search';
  // What follows the prizes: the search, with Dotty's bingo first on the pier.
  const nextThing = id => (Game.stage(id) === 'bingo' ? Bingo.openPier() : openSearch(id));

  // ---------- Prizes ----------

  const inSentence = name => name.startsWith('Toby') ? name : name.toLowerCase();

  // The seagull can't ask for itself, so Dotty does it.
  function askForPrize(id) {
    const prize = Game.prize(id), p = PEOPLE[prize.for === 'gull' ? 'dotty' : prize.for];
    return UI.showCard({
      kicker: p.name, title: 'Prize: ' + inSentence(prize.name), art: p.art,
      body: [prize.ask], buttons: [{ label: 'I’ll see what I can do' }]
    });
  }

  // She has won a prize: give it to whoever wanted it, and get the clue. Nothing
  // is saved until the clue is, so closing the game part way just starts it again.
  async function handOver(id) {
    const prize = Game.prize(id), gull = prize.for === 'gull', p = PEOPLE[prize.for];
    Sound.clue();
    await UI.showCard({
      kicker: 'You’ve won a prize!', title: prize.name, drawing: PRIZE_ART[prize.art],
      body: [prize.won], buttons: [{ label: prize.give }]
    });
    await UI.showCard({
      kicker: gull ? 'The seagull' : p.name, art: gull ? null : p.art, drawing: gull ? SYMBOLS.gull.svg : null,
      body: prize.given, buttons: [{ label: 'Continue' }]
    });
    Game.state.meters[id] = 0;
    await UI.giveClue(prize.clue, prize.last ? p.art : null);
    if (prize.last) return nextThing(id);
    if (UI.current() === 'slot') Slots.refresh(); else openLocation(id);
    await askForPrize(id);
  }

  // Going back with one more question.
  async function followUp(ask) {
    const p = PEOPLE[ask.who];
    await UI.showCard({ kicker: p.name, art: p.art, body: ask.given, buttons: [{ label: 'Go on' }] });
    await UI.giveClue(ask.clue, p.art);
    await UI.showCard({
      kicker: 'Constable Pike', title: Game.bingoReady() ? 'It’s bingo night!' : 'One more question', art: PEOPLE.pike.art,
      body: [ask.done], buttons: [{ label: 'To the map' }]
    });
    openMap();
  }

  // Conversation. Whoever wants the prize asks for it first, then chats.
  const talked = {}; // how many times she has chatted to each person this session
  const asked = {};  // the prizes she has been asked for this session
  function talk(id, pid) {
    const prize = Game.prize(id), ask = Game.followUp();
    if (ask && ask.loc === id && ask.who === pid) return followUp(ask);
    if (prize && prize.for === pid && !asked[prize.clue]) { asked[prize.clue] = true; return askForPrize(id); }
    const p = PEOPLE[pid];
    const lines = p.talk.filter(t => (!t.has || Game.has(t.has)) && (!t.until || !Game.has(t.until)));
    const n = talked[pid] || 0;
    talked[pid] = n + 1;
    return UI.showCard({ kicker: p.name, art: p.art, body: [lines[n % lines.length].text], buttons: [{ label: 'Goodbye' }] });
  }

  // ---------- The slot machine screen ----------

  async function openSlot(id) {
    const s = Game.state;
    UI.show('slot', s.solved
      ? { title: 'Free play', back: 'Back', onBack: openMap }
      : { title: LOCATIONS[id].name, back: 'Back', onBack: () => openLocation(id) });
    Slots.enter(id);
    if (Game.prizeWon(id)) return handOver(id);
    if (!s.helpSeen) {
      s.helpSeen = true;
      Game.save();
      await UI.showCard({
        kicker: 'Constable Pike', title: 'How to investigate', art: PEOPLE.pike.art,
        body: [
          '“Here are 500 chips, {name}. Choose how many lines to play and how much to bet on each. More lines cost more, but there are more ways to win.”',
          '“Winning lines fill the prize meter. Fill it up and the prize is yours to give away. If you run short of chips, I’ll see you right.”'
        ],
        buttons: [{ label: 'Leave it with me' }]
      });
    }
  }

  // ---------- Search rounds ----------

  const PROPS = {
    till: '<svg viewBox="0 0 100 100"><rect x="8" y="58" width="84" height="34" rx="5" fill="#b8862b" stroke="#5e4210" stroke-width="4"/>' +
      '<path d="M20 58 L28 26 H72 L80 58 Z" fill="#d9a938" stroke="#5e4210" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="30" y="8" width="40" height="19" rx="3" fill="#fbf5e6" stroke="#5e4210" stroke-width="4"/>' +
      '<text x="50" y="23" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#8f2029">£50</text>' +
      '<g fill="#fbf5e6" stroke="#5e4210" stroke-width="2"><circle cx="38" cy="38" r="5"/><circle cx="50" cy="38" r="5"/><circle cx="62" cy="38" r="5"/><circle cx="35" cy="50" r="5"/><circle cx="50" cy="50" r="5"/><circle cx="65" cy="50" r="5"/></g>' +
      '<circle cx="50" cy="75" r="5" fill="#5e4210"/></svg>'
  };
  const SEARCH_PRIZE = 25;

  function openSearch(id) {
    const loc = LOCATIONS[id], tapped = Game.state.searched[id];
    if (!searchReady(id)) return openLocation(id);
    UI.show('search', { title: 'Look around ' + loc.short, back: 'Back', onBack: () => openLocation(id) });
    const scene = $('scene');
    scene.style.backgroundImage = UI.bgUrl(loc.bg);
    scene.innerHTML = '';
    $('search-text').textContent = loc.searchIntro;
    loc.spots.forEach((spot, i) => {
      const b = addSpot(spot, PROPS[spot.prop], () => tapSpot(id, i, b));
      b.classList.toggle('used', tapped.includes(i));
    });
  }

  // A glowing ring on the scene, with a drawing in it if there is one.
  function addSpot(spot, drawing, onTap) {
    const b = el('button', 'spot' + (drawing ? ' has-prop' : ''));
    b.style.left = spot.x + '%';
    b.style.top = spot.y + '%';
    const ring = el('span', 'spot-ring');
    if (drawing) ring.innerHTML = drawing;
    b.appendChild(ring);
    b.appendChild(el('span', 'spot-label', spot.label));
    b.addEventListener('click', onTap);
    $('scene').appendChild(b);
    return b;
  }

  async function tapSpot(id, i, b) {
    const loc = LOCATIONS[id], spot = loc.spots[i], s = Game.state;
    if (UI.busy() || s.searched[id].includes(i) || Game.stage(id) !== 'search') return;
    if (!spot.clue) {
      s.searched[id].push(i);
      s.chips += SEARCH_PRIZE;
      Game.save();
      b.classList.add('used');
      Sound.coins();
      UI.setChips(s.chips, true);
      $('search-text').textContent = spot.text + ' +' + SEARCH_PRIZE + ' chips!';
      return;
    }
    s.meters[id] = 0;
    b.classList.add('found');
    await UI.giveClue(loc.clues[2]);
    await UI.showCard({
      kicker: 'Constable Pike', title: 'That’s everything here', art: PEOPLE.pike.art,
      body: [loc.done], buttons: [{ label: 'To the map' }]
    });
    openMap();
  }

  // ---------- The beach ----------

  const beachTaps = {}; // how often she has looked at each thing this visit
  let skimming = false;

  function openBeach() {
    UI.show('search', { title: BEACH.name, back: 'Map', onBack: openMap });
    $('scene').style.backgroundImage = UI.bgUrl(BEACH.bg);
    $('scene').innerHTML = '';
    $('search-text').textContent = BEACH.intro;
    skimming = false;
    BEACH.spots.forEach(spot => {
      const b = addSpot(spot, BEACH_ART[spot.art], () => {
        if (UI.busy() || skimming) return;
        if (spot.id === 'herring') return findHerring(b);
        if (spot.id === 'stones') return skimStone(spot);
        Sound.tap();
        const n = beachTaps[spot.id] || 0, lines = BEACH[spot.id];
        beachTaps[spot.id] = n + 1;
        $('search-text').textContent = lines[n % lines.length];
      });
      if (spot.id === 'herring') b.classList.toggle('used', Game.state.beach.herring);
    });
  }

  async function findHerring(b) {
    const h = BEACH.herring;
    if (Game.state.beach.herring) { Sound.tap(); $('search-text').textContent = h.gone; return; }
    Game.state.beach.herring = true;
    Game.save();
    Sound.clue();
    await UI.showCard({
      kicker: 'A clue!', title: 'A red herring', drawing: BEACH_ART.herring,
      body: [h.text, { shows: h.shows }], buttons: [{ label: 'Show Constable Pike' }]
    });
    await UI.showCard({
      kicker: 'Constable Pike', art: PEOPLE.pike.art, body: [h.pike], buttons: [{ label: 'If you say so' }]
    });
    b.classList.add('used');
    $('search-text').textContent = h.gone;
  }

  // A stone hops out across the bay, a little less far each time. Mostly a few
  // skips; about one throw in 20 beats Maude's record.
  async function skimStone(from) {
    const scene = $('scene'), skips = Math.floor(Math.pow(Math.random(), 1.5) * (BEACH.record + 2));
    const stone = el('div', 'stone');
    skimming = true;
    $('search-text').textContent = 'You pick a nice flat one...';
    scene.appendChild(stone);
    let x = from.x, y = from.y - 6, step = 9;
    for (let i = 0; i <= skips && stone.isConnected; i++) {
      const nx = x + step * 0.3, ny = y - step * 0.62;
      const at = (px, py, size) => ({ left: px + '%', top: py + '%', transform: 'translate(-50%, -50%) scale(' + size + ')' });
      const big = 1 - (from.y - y) / 70;
      const hop = stone.animate([at(x, y, big), at((x + nx) / 2, (y + ny) / 2 - step * 0.7, big), at(nx, ny, big)], { duration: 170 + step * 16, fill: 'forwards' });
      await UI.sleep(170 + step * 16);
      hop.cancel();
      x = nx; y = ny; step *= 0.84;
      Object.assign(stone.style, at(x, y, big));
      const ripple = el('div', 'ripple');
      ripple.style.left = x + '%';
      ripple.style.top = y + '%';
      scene.appendChild(ripple);
      Sound.reelStop();
      setTimeout(() => ripple.remove(), 900);
    }
    if (!stone.isConnected) return; // she has gone back to the map
    stone.remove();
    skimming = false;

    const mine = Game.state.beach, best = mine.best;
    mine.best = Math.max(best, skips);
    Game.save();
    if (skips > BEACH.record) Sound.bigWin(); else if (skips > best) Sound.smallWin();
    const count = skips + (skips === 1 ? ' skip' : ' skips');
    $('search-text').textContent = skips === 0 ? 'Plop. The sea wins that one.'
      : skips > BEACH.record ? count + '! You’ve beaten Maude’s village record. She would have demanded a recount.'
      : skips === BEACH.record ? count + '! That equals the village record, set by Maude Thistlewood.'
      : skips > best ? count + '! Your best yet. The village record is ' + BEACH.record + ', set by Maude Thistlewood.'
      : count + '. Your best is ' + mine.best + '.';
  }

  function showTitle() { Main.showTitle(); }

  return { openMap, openLocation, openSlot, openSearch, openBeach, nextThing, handOver };
})();

// ---------- The notebook ----------
// Opens on top of whatever she was doing, and closes back to it.
const Notebook = (() => {
  const { $, el } = UI;
  let suspect = 'colonel';

  function open() {
    $('notebook').classList.remove('hidden');
    showClues();
  }
  function close() { $('notebook').classList.add('hidden'); }

  function setTab(which) {
    $('tab-clues').classList.toggle('on', which === 'clues');
    $('tab-suspects').classList.toggle('on', which === 'suspects');
    $('notebook-page').innerHTML = '';
    $('notebook-count').textContent = Game.state.clues.length + ' of ' + CLUE_ORDER.length + ' clues found';
  }

  function showClues() {
    setTab('clues');
    const grid = el('div', 'clue-grid');
    CLUE_ORDER.forEach(id => {
      const c = CLUES[id], has = Game.has(id);
      const b = el('button', 'clue-slot' + (has ? '' : ' empty'));
      b.appendChild(el('span', 'clue-num', c.number));
      b.appendChild(el('span', 'clue-title', has ? c.title : 'Not found yet'));
      b.disabled = !has;
      b.addEventListener('click', () => {
        if (UI.busy()) return;
        Sound.tap();
        UI.showCard({ kicker: 'Clue ' + c.number, title: c.title, body: [c.text, { shows: c.shows }], buttons: [{ label: 'Close' }] });
      });
      grid.appendChild(b);
    });
    $('notebook-page').appendChild(grid);
    $('notebook-page').appendChild(el('p', 'notebook-hint', Game.state.clues.length ? 'Tap a clue to read it again.' : 'Nothing yet. Win a prize for somebody and see what they tell you.'));
    if (Game.state.beach.herring) $('notebook-page').appendChild(el('p', 'notebook-hint', 'Also in evidence: one herring (red).'));
  }

  function status(id) {
    const s = SUSPECTS[id];
    if (Game.state.solved && id === 'nigel') return ['Guilty!', 'bad'];
    if (s.clearedBy && Game.has(s.clearedBy)) return ['In the clear', 'good'];
    if (s.accusedBy && Game.has(s.accusedBy)) return ['Hiding something', 'bad'];
    return ['Under suspicion', ''];
  }

  function showSuspects() {
    setTab('suspects');
    const wrap = el('div', 'suspects');
    const list = el('div', 'suspect-list');
    SUSPECT_ORDER.forEach(id => {
      const b = el('button', 'suspect-tab' + (id === suspect ? ' on' : ''));
      const img = el('img'); img.src = PEOPLE[id].art; img.alt = '';
      b.appendChild(img);
      b.appendChild(el('span', '', PEOPLE[id].short));
      b.addEventListener('click', () => { Sound.tap(); suspect = id; showSuspects(); });
      list.appendChild(b);
    });
    const page = el('div', 'suspect-page');
    const p = PEOPLE[suspect], s = SUSPECTS[suspect], [word, cls] = status(suspect);
    const img = el('img', 'suspect-photo'); img.src = p.art; img.alt = p.name;
    page.appendChild(img);
    page.appendChild(el('h2', '', p.name));
    page.appendChild(el('span', 'stamp ' + cls, word));
    page.appendChild(el('p', 'suspect-role', s.role));
    const ul = el('ul');
    const known = s.notes.filter(n => Game.has(n.has));
    known.forEach(n => ul.appendChild(el('li', '', n.text)));
    if (!known.length) page.appendChild(el('p', '', 'Nothing in the notebook yet.'));
    page.appendChild(ul);
    wrap.appendChild(list);
    wrap.appendChild(page);
    $('notebook-page').appendChild(wrap);
  }

  function init() {
    $('btn-notebook-close').addEventListener('click', () => { if (!UI.cardOpen()) { Sound.tap(); close(); } });
    $('tab-clues').addEventListener('click', () => { Sound.tap(); showClues(); });
    $('tab-suspects').addEventListener('click', () => { Sound.tap(); showSuspects(); });
  }

  return { init, open, close, isOpen: () => !$('notebook').classList.contains('hidden') };
})();
