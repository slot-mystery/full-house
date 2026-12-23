// Bingo on two 5 x 5 cards, with British calls. There are 90 balls (the story
// needs number 88), so each column covers 18 numbers: B is 1-18, up to O, 73-90.
// Three kinds of game share this screen:
//   the finale - a scripted draw in which Nigel cheats and she catches him
//   the pier   - Dotty's fair little game on one card, part of the story
//   free play  - a fair, random game against four villagers

const Bingo = (() => {
  const { $, el } = UI;
  const CALL_EVERY = 4200;       // milliseconds between numbers in the story
  const FREE_CALL_EVERY = 3400;  // and in free play, where the draw is longer
  const LETTERS = 'BINGO';
  const FREE_PRIZES = [50, 100, 500]; // one line, two lines, full house
  const PRIZE_NAMES = ['one line', 'two lines', 'a full house'];

  // The 12 ways to make a line, as squares 0 to 24: rows, columns, diagonals.
  const FIVE = [0, 1, 2, 3, 4];
  const LINES = FIVE.map(r => FIVE.map(c => r * 5 + c))
    .concat(FIVE.map(c => FIVE.map(r => r * 5 + c)), [[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]);

  let g = null;        // the game in progress (null when there isn't one)
  let timer = null;

  // ---------- Cards ----------

  // `count` random cards with no number in common. A card is five rows of five,
  // with 0 for the free square in the middle.
  function randomCards(count) {
    const columns = FIVE.map(c => randomDraw().filter(n => Math.ceil(n / 18) === c + 1));
    return Array.from({ length: count }, (_, k) =>
      FIVE.map(r => FIVE.map(c => (r === 2 && c === 2 ? 0 : columns[c][k * 5 + r]))));
  }
  function randomDraw() {
    const d = [];
    for (let n = 1; n <= 90; n++) d.splice(Math.floor(Math.random() * (d.length + 1)), 0, n);
    return d;
  }

  const letterOf = n => LETTERS[Math.ceil(n / 18) - 1];
  const linesOn = (card, marked) => {
    const flat = card.flat();
    return LINES.filter(line => line.every(i => !flat[i] || marked.has(flat[i])));
  };
  // How many prizes a set of cards has earned: 1 for a line, 2 for two lines (on
  // either card), 3 for a full card.
  function earned(cards, marked) {
    const lines = cards.map(card => linesOn(card, marked).length);
    return lines.includes(LINES.length) ? 3 : Math.min(2, lines.reduce((a, b) => a + b));
  }

  // ---------- Starting ----------

  function openFinale() {
    const f = Game.state.finale;
    if (f.stage === 'accuse') return Finale.openAccuse();
    if (f.stage === 'ending') return Finale.playEnding();
    g = {
      finale: true, prizes: [FINALE.linePrize, FINALE.twoLinesPrize, 'the jackpot'], cards: FINALE.cards, draw: FINALE.draw, calls: f.calls,
      marked: new Set(f.daubed), won: f.lines, paused: false
    };
    start('Bingo night');
    if (f.stage === 'cheat') { showCheat(); return; }
    if (g.calls === 0) {
      say('Tap each number on your cards when it is called.');
      UI.showCard({
        kicker: 'Bingo night', title: 'Eyes down!', art: PEOPLE.nigel.art,
        body: [
          'The whole village is here. Nigel is calling the numbers in Maude’s place, and “Mrs. Dobbs” is in the back row in her big hat.',
          'You have two cards. When one of your numbers is called, tap it. Five in a line wins a prize, in any direction. Then it’s two lines, then a full house (a whole card) for the jackpot.'
        ],
        buttons: [{ label: 'Eyes down' }]
      }).then(() => queue(1200));
    } else {
      say('Where were we? Eyes down!');
      queue(2500);
    }
  }

  function openFree() {
    g = {
      prizes: FREE_PRIZES, cards: randomCards(2), draw: randomDraw(), calls: 0, marked: new Set(), won: 0, paused: false,
      rivals: ['colonel', 'dotty', 'vicar', 'bev'].map(id => ({ name: PEOPLE[id].short, cards: randomCards(1) }))
    };
    start('Free play bingo');
    say('Constable Pike is calling tonight. Tap each number on your cards when it comes up.');
    queue(2500);
  }

  // Dotty's game. It is saved after every number, so it can be left and picked up.
  function openPier() {
    const old = Game.state.pierBingo.game, P = PIER_BINGO;
    g = Object.assign({ pier: true, prizes: P.prizes, paused: false }, old || {
      cards: randomCards(1), draw: randomDraw(), calls: 0, won: 0, gull: 'coming',
      rivals: P.rivals.map(name => ({ name, cards: randomCards(1) }))
    });
    g.marked = new Set(old ? old.marked : []);
    start('Dotty’s bingo');
    if (g.gull === 'here') landGull();
    if (g.calls) {
      if (g.gull !== 'here') say(P.resume);
      queue(2500);
      return;
    }
    say(P.start);
    UI.showCard({
      kicker: 'Dotty Pemberton', title: 'Dotty’s bingo', art: PEOPLE.dotty.art,
      body: P.invite, buttons: [{ label: 'Eyes down' }]
    }).then(() => queue(1200));
  }

  function savePier() {
    const { cards, draw, calls, won, gull, rivals } = g;
    Game.state.pierBingo.game = { cards, draw, calls, won, gull, rivals, marked: Array.from(g.marked) };
    Game.save();
  }

  function finishPier() {
    g.over = true;
    clearTimeout(timer);
    Game.state.pierBingo = { done: true, game: null };
    Game.save();
  }

  async function pierOver(title, text, gull) {
    const mine = g;
    await UI.showCard({
      kicker: 'Two lines!', title, art: gull ? null : PEOPLE.dotty.art, drawing: gull ? SYMBOLS.gull.svg : null,
      body: [text], buttons: [{ label: 'Carry on' }]
    });
    if (g === mine) g = null;
    World.openSearch('pier');
  }

  // The seagull sits on her card, and the game waits until she shoos it off.
  function landGull() {
    g.gull = 'here';
    savePier();
    const b = el('button', 'gull');
    b.innerHTML = SYMBOLS.gull.svg;
    b.setAttribute('aria-label', 'Shoo the seagull');
    b.addEventListener('click', () => {
      if (!g || g.gull !== 'here' || UI.cardOpen()) return;
      g.gull = 'gone';
      savePier();
      Sound.daub();
      b.classList.add('off');
      setTimeout(() => b.remove(), 700);
      say(PIER_BINGO.shooed);
      queue(2500);
    });
    $('cards').appendChild(b);
    say(PIER_BINGO.gull);
  }

  function start(title) {
    UI.show('bingo', { title, back: g.finale ? 'Map' : 'Back', onBack: leave });
    $('btn-hangon').classList.add('hidden');
    if (g.pier) $('screen-bingo').style.setProperty('--bg', UI.bgUrl(LOCATIONS.pier.bg));
    else $('screen-bingo').style.removeProperty('--bg');
    const caller = g.finale ? PEOPLE.nigel : g.pier ? PEOPLE.dotty : PEOPLE.pike;
    $('caller-art').src = caller.art;
    $('caller-name').textContent = caller.short || caller.name;
    drawCards();
    drawBoard();
    showCall();
    showGoal();
    showButtons();
  }

  function leave() {
    clearTimeout(timer);
    Sound.hush();
    const pier = g && g.pier;
    g = null;
    if (pier) World.openLocation('pier'); else World.openMap();
  }

  // ---------- Drawing ----------

  const called = () => new Set(g.draw.slice(0, g.calls));
  function say(text) { $('bingo-say').textContent = Game.fill(text); }

  function drawCards() {
    const wrap = $('cards');
    wrap.innerHTML = '';
    wrap.classList.toggle('one', g.cards.length === 1);
    g.cards.forEach(card => {
      const box = el('div', 'bingo-card');
      LETTERS.split('').forEach(l => box.appendChild(el('div', 'bingo-letter', l)));
      card.flat().forEach(n => {
        const c = el(n ? 'button' : 'div', n ? 'tk' : 'tk free daubed', n || 'FREE');
        if (n) {
          c.dataset.n = n;
          if (g.marked.has(n)) c.classList.add('daubed');
          c.addEventListener('click', () => daub(n, c));
        }
        box.appendChild(c);
      });
      wrap.appendChild(box);
    });
    showLines();
    showNudges();
  }

  // Finished lines turn gold.
  function showLines() {
    document.querySelectorAll('.bingo-card').forEach((box, k) => {
      const squares = box.querySelectorAll('.tk');
      linesOn(g.cards[k], g.marked).forEach(line => line.forEach(i => squares[i].classList.add('line')));
    });
  }

  // Numbers she has missed for a couple of calls start to glow.
  function showNudges() {
    const old = new Set(g.draw.slice(0, Math.max(0, g.waiting ? g.calls : g.calls - 2)));
    document.querySelectorAll('#cards .tk[data-n]').forEach(c => {
      const n = Number(c.dataset.n);
      c.classList.toggle('missed', old.has(n) && !g.marked.has(n));
    });
  }

  // Every number, in five rows like the hall's own board: B, I, N, G, O.
  function drawBoard() {
    const b = $('board'), done = called();
    b.innerHTML = '';
    for (let n = 1; n <= 90; n++) {
      if (n % 18 === 1) b.appendChild(el('b', '', letterOf(n)));
      const s = el('span', done.has(n) ? 'on' : '', n);
      s.dataset.n = n;
      b.appendChild(s);
    }
  }

  function showCall() {
    const n = g.calls ? g.draw[g.calls - 1] : 0;
    $('call-ball').innerHTML = n ? '<small>' + letterOf(n) + '</small>' + n : '';
    $('call-ball').classList.toggle('empty', !n);
    $('call-words').textContent = n ? callWords(n) : 'Eyes down...';
    $('call-count').textContent = g.calls ? 'Call ' + g.calls : '';
    document.querySelectorAll('#board span').forEach(s => s.classList.toggle('now', Number(s.dataset.n) === n));
  }
  const callWords = n => BINGO_CALLS[n] + (n < 10 ? ', number ' : ', ') + n;
  const spoken = n => letterOf(n) + '. ' + callWords(n);

  function showGoal() {
    const prize = g.prizes[g.won];
    $('bingo-goal').textContent = !prize ? '' : 'Playing for: ' + PRIZE_NAMES[g.won] + ' (' + prize + (typeof prize === 'number' ? ' chips)' : ')');
  }

  function showButtons() {
    $('btn-pause').textContent = g.paused ? 'Carry on' : 'Pause';
    $('btn-pause').classList.remove('hidden');
    $('btn-voice').classList.remove('hidden');
    $('btn-voice').textContent = 'Voice: ' + (Game.state.voice ? 'On' : 'Off');
  }

  // ---------- Calling numbers ----------

  function queue(ms) {
    clearTimeout(timer);
    timer = setTimeout(tick, ms);
  }

  function tick() {
    if (!g || g.over || g.stopped) return;
    if (g.paused || UI.cardOpen() || Notebook.isOpen()) return queue(700); // wait politely
    if (g.finale) {
      // The story needs her lines finished before it goes on, so hold the draw
      // and light up anything she has missed.
      const need = g.calls >= FINALE.twoLinesAt ? 2 : g.calls >= FINALE.lineAt ? 1 : 0;
      if (g.won < need) {
        g.waiting = true;
        showNudges();
        say('“Has everybody checked their cards?” calls the vicar. Tap the glowing numbers.');
        return queue(1000);
      }
      g.waiting = false;
    } else if (g.gull === 'here') {
      return queue(1000);
    } else if (rivalWins()) {
      return;
    } else if (g.gull === 'coming' && g.calls >= PIER_BINGO.gullAt) {
      landGull();
      return queue(1000);
    }
    g.calls++;
    const n = g.draw[g.calls - 1];
    if (g.finale) { Game.state.finale.calls = g.calls; Game.save(); }
    if (g.pier) {
      savePier();
      if (PIER_BINGO.chatter[g.calls]) say(PIER_BINGO.chatter[g.calls]);
    }
    if (g.finale && g.calls === g.draw.length) return theCheat();
    Sound.ball();
    drawBoard();
    showCall();
    showNudges();
    Sound.speak(spoken(n));
    queue(g.finale || g.pier ? CALL_EVERY : FREE_CALL_EVERY);
  }

  // ---------- Daubing and prizes ----------

  async function daub(n, cell) {
    if (!g || g.over || g.stopped || UI.cardOpen() || g.gull === 'here' || g.marked.has(n)) return;
    if (!called().has(n)) {
      Sound.nope();
      cell.classList.remove('shake');
      void cell.offsetWidth;
      cell.classList.add('shake');
      say('Number ' + n + ' hasn’t been called yet.');
      return;
    }
    g.marked.add(n);
    cell.classList.add('daubed');
    cell.classList.remove('missed');
    showLines();
    Sound.daub();
    if (g.finale) { Game.state.finale.daubed = Array.from(g.marked); Game.save(); }
    if (g.pier) savePier();

    const mine = g;
    while (g === mine && !g.over && earned(g.cards, g.marked) > g.won) await prize();
  }

  async function prize() {
    const level = g.won++;
    const s = Game.state;
    const amount = g.prizes[level];
    s.chips += amount;
    if (g.finale) s.finale.lines = g.won;
    if (g.pier) { if (g.won === g.prizes.length) finishPier(); else savePier(); }
    else if (!g.finale && level === 2) { g.over = true; clearTimeout(timer); }
    Game.save();
    showGoal();
    Sound.hush();
    if (level === g.prizes.length - 1) Sound.bigWin(); else Sound.smallWin();
    UI.setChips(s.chips, true);
    if (g.finale) {
      await UI.showCard(level === 0 ? {
        kicker: 'One line!', title: 'You win ' + amount + ' chips', art: PEOPLE.colonel.art,
        body: ['“Good show!” booms the Colonel, spilling his tea. “Rather nerve-racking, all this. I keep thinking somebody is going to be arrested. Not me, I trust?”'],
        buttons: [{ label: 'Carry on' }]
      } : {
        kicker: 'Two lines!', title: 'You win ' + amount + ' chips', art: PEOPLE.nigel.art,
        body: ['“Two lines. Well done,” says Nigel. He is mopping his forehead, and his other hand has gone into his pocket. “Full house next. Could be anybody’s.”'],
        buttons: [{ label: 'Keep watching' }]
      });
    } else if (g.pier) {
      if (g.over) await pierOver('You win ' + amount + ' chips', PIER_BINGO.won);
      else say(PIER_BINGO.line + ' +' + amount + ' chips!');
    } else if (level < 2) {
      say('“' + (level ? 'Two lines' : 'A line') + ' for {name}!” shouts Constable Pike. +' + amount + ' chips!');
    } else {
      await gameOver('House!', 'You win ' + amount + ' chips', '“It’s a full house for {name}!” cries Constable Pike. “I’ve checked the card. And I’ve counted the balls.”');
    }
  }

  // In free play the villagers win too. She always gets until the next number
  // to finish a line first, so a tie goes to her.
  function rivalWins() {
    const done = called();
    const winner = g.rivals.find(r => earned(r.cards, done) > g.won);
    if (!winner) return false;
    const level = g.won++;
    Sound.shout();
    if (g.pier) {
      const i = g.rivals.indexOf(winner);
      if (g.won === g.prizes.length) {
        finishPier();
        showGoal();
        pierOver(winner.name + ' wins', PIER_BINGO.lost[i], i === 1);
        return true;
      }
      savePier();
      showGoal();
      say(PIER_BINGO.shouts[i] + ' Now it’s two lines.');
      queue(3500);
      return true;
    }
    if (level === 2) {
      g.over = true;
      gameOver('House!', winner.name + ' wins this one', '“That’s a full house for ' + winner.name.replace('The', 'the') + '!” says Constable Pike. “Bad luck, {name}. Another game?”');
      return true;
    }
    showGoal();
    say(winner.name + ' shouts for ' + PRIZE_NAMES[level] + '! Now playing for ' + PRIZE_NAMES[level + 1] + '.');
    queue(3500);
    return true;
  }

  async function gameOver(kicker, title, text) {
    const again = await UI.showCard({
      kicker, title, art: PEOPLE.pike.art, body: [text],
      buttons: [{ label: 'Play again', value: true }, { label: 'Finish', value: false, plain: true }]
    });
    if (again) openFree(); else leave();
  }

  // ---------- The cheat ----------

  function theCheat() {
    Game.state.finale.stage = 'cheat';
    Game.save();
    showCheat();
    Sound.ball();
    Sound.speak(spoken(88));
    const mine = g;
    setTimeout(() => { if (g === mine && !g.hungOn) Sound.shout(); }, 2200);
  }

  function showCheat() {
    g.stopped = true;
    g.calls = g.draw.length;
    drawBoard();
    showCall();
    showNudges();
    $('btn-pause').classList.add('hidden');
    $('btn-voice').classList.add('hidden');
    $('bingo-goal').textContent = '';
    say('“Two fat ladies, 88!” calls Nigel. “HOUSE!” shrieks Mrs. Dobbs from the back row. But hasn’t 88 been called already?');
    document.querySelectorAll('#cards .tk[data-n="88"]').forEach(c => c.classList.add('missed'));
    $('btn-hangon').classList.remove('hidden');
  }

  async function hangOn() {
    if (UI.busy() || !g || g.hungOn) return;
    g.hungOn = true;
    Sound.hush();
    Sound.tap();
    $('btn-hangon').classList.add('hidden');
    await UI.showCard({
      kicker: 'Hang on a minute!', title: 'The game stops', art: PEOPLE.pike.art,
      body: [
        'You stand up. “88 has already been called. It’s here on my card.” Every head in the hall turns round.',
        '“Nobody move!” says Constable Pike, and knocks over a chair. “I am going to count the balls.”'
      ],
      buttons: [{ label: 'Count them' }]
    });
    Game.state.finale.stage = 'accuse';
    await UI.giveClue('bingo1');
    g = null;
    Finale.openAccuse();
  }

  function init() {
    $('btn-pause').addEventListener('click', () => {
      if (!g || UI.cardOpen()) return;
      Sound.tap();
      g.paused = !g.paused;
      showButtons();
      if (!g.paused) queue(800);
    });
    $('btn-voice').addEventListener('click', () => {
      if (UI.cardOpen()) return;
      Game.state.voice = !Game.state.voice;
      Game.save();
      Sound.hush();
      Sound.tap();
      showButtons();
    });
    $('btn-hangon').addEventListener('click', hangOn);
  }

  return { init, openFinale, openFree, openPier, randomCards, randomDraw, earned };
})();

// ---------- The accusation and the ending ----------
const Finale = (() => {
  const { $, el } = UI;

  function openAccuse() {
    UI.show('accuse', { title: 'The accusation', back: 'Map', onBack: World.openMap });
    const row = $('accuse-row');
    row.innerHTML = '';
    SUSPECT_ORDER.forEach(id => {
      const b = el('button', 'person-card');
      const img = el('img'); img.src = PEOPLE[id].art; img.alt = PEOPLE[id].name;
      b.appendChild(img);
      b.appendChild(el('div', 'person-name', PEOPLE[id].short));
      b.addEventListener('click', () => accuse(id));
      row.appendChild(b);
    });
  }

  async function accuse(id) {
    if (UI.busy()) return;
    Sound.tap();
    if (id !== 'nigel') {
      await UI.showCard({
        kicker: 'Constable Pike', title: 'Are you quite sure?', art: PEOPLE.pike.art,
        body: [SUSPECTS[id].wrong, 'Your notebook might help.'], buttons: [{ label: 'Let me think again' }]
      });
      return;
    }
    Game.state.finale.stage = 'ending';
    Game.save();
    Sound.clue();
    await UI.showCard({
      kicker: 'You point across the hall', title: 'It was Nigel Crane', art: PEOPLE.nigel.art,
      body: ['“You said you went home at nine,” you tell him. “But you were in the pub at 10:40, out of breath, paying with a £50 note. Your sister is Mrs. Dobbs. And the spare 88 came out of your pocket.”'],
      buttons: [{ label: 'Well, Nigel?' }]
    });
    playEnding();
  }

  async function playEnding() {
    await UI.showStory(ENDING);
    Game.state.solved = true;
    Game.save();
    Sound.bigWin();
    const name = Game.state.name;
    $('christmas-name').textContent = name ? 'Merry Christmas, ' + name + '!' : 'Merry Christmas!';
    let snow = '';
    for (let i = 0; i < 50; i++) {
      const size = 5 + Math.random() * 9, time = 7 + Math.random() * 8;
      snow += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;width:' + size.toFixed(0) + 'px;height:' + size.toFixed(0) + 'px;' +
        'animation-duration:' + time.toFixed(1) + 's;animation-delay:-' + (Math.random() * time).toFixed(1) + 's"></i>';
    }
    $('snow').innerHTML = snow;
    UI.show('christmas');
  }

  function init() {
    $('btn-freeplay').addEventListener('click', () => { Sound.tap(); $('snow').innerHTML = ''; World.openMap(); });
    $('btn-replay').addEventListener('click', () => { if (!UI.busy()) { Sound.tap(); playEnding(); } });
    $('btn-poster').addEventListener('click', () => {
      if (UI.busy()) return;
      Sound.tap();
      if (Game.state.solved) Bingo.openFree(); else Bingo.openFinale();
    });
  }

  return { init, openAccuse, playEnding };
})();
