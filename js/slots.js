// The slot machines: three reels of three symbols, played on one, three or
// five lines (the rows, then the diagonals), one machine per location.
// Winning lines fill the prize meter; a prize given away brings a clue.

const Slots = (() => {
  const { $, sleep } = UI;
  const CELL = 90;             // height of one symbol on the reel (matches .cell in style.css)
  const WILD = 'mag';          // the magnifying glass matches anything
  // Which row each line crosses on reels 1, 2 and 3 (0 top, 1 middle, 2 bottom).
  // One line plays the first, three lines the first three, and so on.
  const LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
  const SLIVER = 5;            // what every spin adds to the prize meter, win or lose
  const LUCKY_BONUS = 100;     // a full meter pays this once a location's prizes are won

  const PIKE_CHAT = {
    pub: [
      'Three in a row, that’s what we want. It fills the prize meter a treat.',
      'The Colonel says this machine owes him money. I think it’s the other way round.',
      'Bev says the magnifying glasses are lucky. They match anything, you see.',
      'Maude never played the machines, you know. Said bingo was a game of skill.'
    ],
    pier: [
      'I’m only here to keep an eye on the seagull. It has a record.',
      'Dotty says the sticks of rock have “Little Wickham” all the way through. I have eaten nine to make sure.',
      'My nan won a goldfish in here. It outlived two of her husbands.',
      'Three magnifying glasses fill the meter in one go. I’m just saying.'
    ],
    hall: [
      'The roof’s dripping on my notebook. I’ve lost Tuesday.',
      'The vicar says the corgi is his favourite. He says it isn’t gambling if it’s a corgi.',
      'The vicar and Nigel have both offered me a biscuit. I’ve written down who had the better biscuits.',
      'It’s a funny feeling, being in here. Take your time.'
    ]
  };

  let M = MACHINES.pub;    // the machine being played
  let pool = [];           // its symbols to draw from, e.g. five cherries, one magnifying glass
  let reels = [];          // [{strip, showing:[above, middle, below]}]
  let spinning = false;

  const pick = () => pool[Math.floor(Math.random() * pool.length)];

  // ---------- Working out a result ----------

  // Three symbols along one line. All three matching pays the table; just the
  // first two matching gives that line's bet back.
  function evaluate(line) {
    const same = syms => {
      const real = syms.filter(s => s !== WILD);
      return real.every(s => s === real[0]) ? real[0] || WILD : null;
    };
    const three = same(line);
    if (three) return { kind: 'three', sym: three, mult: M.three[three] };
    const two = same(line.slice(0, 2));
    if (two) return { kind: 'pair', sym: two, mult: M.pair };
    return { kind: 'none', sym: null, mult: 0 };
  }

  // Every winning line on a grid of [reel][row], best first.
  function winningLines(grid, count) {
    return LINES.slice(0, count)
      .map((rows, i) => Object.assign({ line: i, rows }, evaluate(rows.map((row, reel) => grid[reel][row]))))
      .filter(r => r.mult > 0)
      .sort((a, b) => b.mult - a.mult);
  }

  // Works out one line's long-run payback, and how often it makes three in a
  // row, from the pay table. Every line is the same, however many are played.
  function theoreticalReturn(id) {
    const was = M;
    M = MACHINES[id];
    const syms = Object.keys(M.weights), total = syms.reduce((t, s) => t + M.weights[s], 0);
    let payback = 0, threeChance = 0;
    syms.forEach(a => syms.forEach(b => syms.forEach(c => {
      const p = (M.weights[a] * M.weights[b] * M.weights[c]) / (total * total * total);
      const r = evaluate([a, b, c]);
      payback += p * r.mult;
      if (r.kind === 'three') threeChance += p;
    })));
    M = was;
    return { payback, threeChance };
  }

  const stake = () => Game.state.bet * Game.state.lines;

  // Never lets a spin cost more than she has: brings the bet down first, or the
  // number of lines if it was the bet she just chose. True if it changed anything.
  function fitStake(keepBet) {
    const s = Game.state, before = stake();
    const lower = (key, steps) => {
      while (stake() > s.chips && s[key] > steps[0]) s[key] = steps[steps.indexOf(s[key]) - 1];
    };
    if (keepBet) lower('lines', Game.LINE_CHOICES);
    lower('bet', Game.BET_CHOICES);
    lower('lines', Game.LINE_CHOICES);
    return stake() !== before;
  }

  // Decides the whole spin and saves it straight away, so closing the game
  // mid-spin can never lose (or dodge) a result. The animation then catches up.
  function commitSpin() {
    const s = Game.state, loc = M.id, bet = s.bet, cost = stake();
    const grid = reels.map(() => [pick(), pick(), pick()]);
    const wins = winningLines(grid, s.lines);
    const win = wins.reduce((t, w) => t + w.mult * bet, 0);
    s.chips += win - cost;
    s.spins++;
    const chipsAfterWin = s.chips;

    // Three in a row fills the prize meter, and better symbols fill it more.
    // Every spin adds a sliver too, so bad luck can never leave her stuck.
    const before = s.meters[loc], threes = wins.filter(w => w.kind === 'three');
    const meter = Math.min(100, before + SLIVER + threes.reduce((t, w) => t + M.fill[w.sym], 0));

    // A full meter wins the prize, and stays full until she hands it over. When
    // both prizes have gone it pays bonus chips instead.
    let event = null;
    s.meters[loc] = meter;
    if (meter === 100) {
      if (Game.prize(loc)) event = 'prize';
      else { event = 'bonus'; s.meters[loc] = 0; s.chips += LUCKY_BONUS; }
    }
    const topUp = Game.topUp();
    Game.save();
    return { cost, grid, wins, threes, win, meter, event, chipsAfterWin, topUp };
  }

  // ---------- Drawing ----------

  const cellHTML = sym => '<div class="cell">' + SYMBOLS[sym].svg + '</div>';

  function drawReel(reel) {
    reel.strip.style.transition = 'none';
    reel.strip.style.transform = 'translateY(0)';
    reel.strip.innerHTML = reel.showing.map(cellHTML).join('');
  }

  // Spins one reel so it ends showing `final` (above, middle, below).
  function spinReel(reel, index, final) {
    const fillers = [];
    const count = 14 + index * 7;
    for (let i = 0; i < count; i++) fillers.push(pick());
    const all = final.concat(fillers, reel.showing);
    const duration = 1100 + index * 480;

    reel.strip.style.transition = 'none';
    reel.strip.innerHTML = all.map(cellHTML).join('');
    reel.strip.style.transform = 'translateY(' + (-(all.length - 3) * CELL) + 'px)';
    void reel.strip.offsetHeight; // make the browser notice the start position
    reel.strip.style.transition = 'transform ' + duration + 'ms cubic-bezier(.12,.6,.25,1)';
    reel.strip.style.transform = 'translateY(0)';

    return sleep(duration).then(() => {
      reel.showing = final;
      drawReel(reel);
      Sound.reelStop();
    });
  }

  function setMeter(percent) {
    $('meter-fill').style.width = percent + '%';
    $('meter').classList.toggle('full', percent >= 100);
  }

  // The chosen lines and bet, what a spin costs, and the lines on the reels.
  function showBet() {
    document.querySelectorAll('.bet').forEach(b => b.classList.toggle('selected', Number(b.dataset.bet) === Game.state.bet));
    document.querySelectorAll('.lines').forEach(b => b.classList.toggle('selected', Number(b.dataset.lines) === Game.state.lines));
    $('spin-cost').textContent = stake() + ' chips';
    showLines([]);
  }

  // Faint lines for the ones being played; after a win, just the
  // winners: three in a row is bright, money back is thinner.
  function showLines(wins) {
    document.querySelectorAll('#lines line').forEach((el, i) => {
      const win = wins.find(w => w.line === i);
      el.classList.toggle('on', !wins.length && i < Game.state.lines);
      el.classList.toggle('won', !!win && win.kind === 'three');
      el.classList.toggle('back', !!win && win.kind === 'pair');
    });
  }

  function setControls(on) {
    $('btn-spin').disabled = !on;
    $('btn-lead').disabled = !on;
    document.querySelectorAll('.bet, .lines').forEach(b => { b.disabled = !on; });
  }

  function setPike(text) { $('pike-says').textContent = Game.fill(text); }

  // The prize on the shelf, and the button under Constable Pike for the search.
  function showLead() {
    const prize = Game.prize(M.id);
    const stage = Game.stage(M.id);
    $('btn-lead').classList.toggle('hidden', stage !== 'search' && stage !== 'bingo');
    $('btn-lead').textContent = stage === 'bingo' ? 'Play bingo' : 'Look around';
    $('meter-label').textContent = prize ? 'Prize meter' : 'Lucky meter';
    $('meter-prize').innerHTML = prize ? PRIZE_ART[prize.art] : '';
    $('meter-prize').classList.toggle('hidden', !prize);
  }

  function winMessage(o) {
    if (!o.threes.length) return 'Two matching: ' + o.win + ' back';
    const what = 'Three ' + SYMBOLS[o.threes[0].sym].plural;
    return o.wins.length === 1 ? what + ' win ' + o.win + '!' : what + '! You win ' + o.win;
  }

  function buildPaytable() {
    let html = '<h3>Three in a row</h3>';
    M.order.forEach(sym => {
      const icon = SYMBOLS[sym].svg;
      html += '<div class="pay-row"><span class="pay-icons">' + icon + icon + icon + '</span>' +
              '<span class="pay-mult">×' + M.three[sym] + '</span></div>';
    });
    html += '<p class="pay-note"><b>First two</b> the same on a line: that line’s bet back.</p>' +
            '<p class="pay-note"><b>Magnifying glasses</b> match anything. Three fill the meter.</p>';
    $('paytable').innerHTML = html;
  }

  function bigWinShow(amount) {
    return new Promise(resolve => {
      $('bigwin-amount').textContent = '+' + amount + ' chips';
      let chips = '';
      for (let i = 0; i < 28; i++) {
        chips += '<div class="falling-chip" style="left:' + (Math.random() * 96) + '%;' +
                 'animation-duration:' + (1.4 + Math.random() * 1.4).toFixed(2) + 's;' +
                 'animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's"></div>';
      }
      $('bigwin-chips').innerHTML = chips;
      $('bigwin').classList.remove('hidden');
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        $('bigwin').classList.add('hidden');
        $('bigwin-chips').innerHTML = '';
        $('bigwin').removeEventListener('click', finish);
        resolve();
      };
      $('bigwin').addEventListener('click', finish);
      setTimeout(finish, 3200);
    });
  }

  // ---------- A spin, start to finish ----------

  async function spin() {
    if (spinning || UI.cardOpen()) return;
    spinning = true;
    fitStake();
    showBet();
    setControls(false);
    Sound.start();

    const chipsBefore = Game.state.chips;
    const o = commitSpin();

    UI.setChips(chipsBefore - o.cost);
    $('win-text').classList.remove('flash');
    $('win-text').textContent = 'Good luck!';
    Sound.spinStart();

    await Promise.all(reels.map((reel, i) => spinReel(reel, i, o.grid[i])));
    Sound.spinStop();

    if (o.win > 0) {
      showLines(o.wins);
      o.wins.forEach(w => w.rows.forEach((row, i) => {
        if (w.kind === 'three' || i < 2) reels[i].strip.children[row].classList.add('win');
      }));
      $('win-text').textContent = winMessage(o);
      void $('win-text').offsetWidth;
      $('win-text').classList.add('flash');
      if (o.wins[0].mult >= M.bigWinAt) {
        Sound.bigWin();
        await bigWinShow(o.win);
      } else if (o.threes.length) {
        Sound.smallWin();
      }
      UI.setChips(o.chipsAfterWin, true);
    } else {
      $('win-text').textContent = 'No win this time';
    }

    setMeter(o.meter);
    await sleep(o.event ? 900 : 350);

    if (o.event === 'prize') {
      $('win-text').textContent = 'You’ve won the prize!';
    } else if (o.event === 'bonus') {
      Sound.coins();
      $('win-text').textContent = 'Lucky meter! ' + LUCKY_BONUS + ' bonus chips';
      if (!o.topUp) UI.setChips(Game.state.chips, true);
      setMeter(0);
    } else if (!o.event && o.win === 0 && Game.state.spins % 4 === 0) {
      setPike(PIKE_CHAT[M.id][Math.floor(Math.random() * PIKE_CHAT[M.id].length)]);
    }

    if (o.topUp) await UI.showTopUp();

    if (fitStake()) {
      showBet();
      Game.save();
      if (!o.event) setPike('We’re running a bit low, so I’ve brought the bet down for you.');
    }
    showLead();
    spinning = false;
    setControls(true);
    if (o.event === 'prize') World.handOver(M.id);
  }

  // ---------- Setting up ----------

  function init() {
    reels = Array.from(document.querySelectorAll('.reel .strip')).map(strip => ({ strip, showing: [] }));
    $('btn-spin').addEventListener('click', spin);
    $('btn-lead').addEventListener('click', () => {
      if (UI.busy()) return;
      Sound.tap();
      World.nextThing(M.id);
    });
    document.querySelectorAll('.bet, .lines').forEach(b => b.addEventListener('click', () => {
      if (spinning) return;
      Sound.tap();
      const isBet = !!b.dataset.bet;
      if (isBet) Game.state.bet = Number(b.dataset.bet);
      else Game.state.lines = Number(b.dataset.lines);
      if (fitStake(isBet)) $('win-text').textContent = 'That’s all your chips will stretch to';
      showBet();
      Game.save();
    }));
  }

  // Sets the screen up as the machine at `id`, showing what the save says.
  function enter(id) {
    M = MACHINES[id];
    pool = [];
    Object.keys(M.weights).forEach(sym => { for (let i = 0; i < M.weights[sym]; i++) pool.push(sym); });
    // Never start on a line that looks like a win: draw them all until it isn't.
    do { reels.forEach(r => { r.showing = [pick(), pick(), pick()]; }); }
    while (winningLines(reels.map(r => r.showing), LINES.length).length);
    reels.forEach(drawReel);

    $('screen-slot').style.setProperty('--bg', UI.bgUrl(LOCATIONS[id].bg));
    $('cabinet').className = 'cabinet theme-' + id;
    $('nameplate').textContent = M.name;
    $('spin-label').textContent = M.spinLabel;
    buildPaytable();
    setMeter(Game.state.meters[id]);
    $('win-text').classList.remove('flash');
    $('win-text').textContent = 'Good luck!';
    refresh();
    setControls(true);
  }

  // Brings Constable Pike and the button under him up to date.
  function refresh() {
    const prize = Game.prize(M.id);
    if (fitStake()) Game.save();
    showBet();
    showLead();
    setMeter(Game.state.meters[M.id]);
    setPike(prize ? prize.pike
      : Game.stage(M.id) === 'bingo' ? 'Dotty’s starting a game of bingo, {name}. Go on, I’ll watch your coat.'
      : Game.stage(M.id) === 'search' ? 'Now’s our chance, {name}. Have a look around!'
      : 'Nothing left to find here, {name}, so this one’s just for fun. The meter pays a bonus now.');
  }

  return { init, enter, refresh, evaluate, winningLines, theoreticalReturn, stake, isSpinning: () => spinning };
})();
