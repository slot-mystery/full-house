// The saved game. Everything worth remembering lives in Game.state and is
// written to the device (localStorage) after every spin, clue and bingo number.

const Game = (() => {
  const SAVE_KEY = 'fullhouse-save-v1';
  const LOW_CHIPS = 50;    // below this, Constable Pike tops her up...
  const TOP_UP_TO = 250;   // ...to this
  const LINE_CHOICES = [1, 3, 5];   // lines she can play on a machine
  const BET_CHOICES = [5, 10, 20];  // chips on each line

  function fresh() {
    return {
      version: 2,
      name: '',
      introSeen: false,   // has she read the opening story cards?
      helpSeen: false,    // has Constable Pike explained the machine?
      muted: false,
      voice: true,        // bingo numbers read aloud
      chips: 500,
      lines: 3,           // lines played on the machines
      bet: 5,             // chips on each line
      spins: 0,
      clues: [],          // ids of clues found, in order
      visited: {},        // locations she has been welcomed to
      meters: { pub: 0, pier: 0, hall: 0 },         // prize meters, 0 to 100
      searched: { pub: [], pier: [], hall: [] },    // search spots already tapped
      finale: { stage: 'bingo', calls: 0, daubed: [], lines: 0 }, // stage: bingo, cheat, accuse, ending
      beach: { herring: false, best: 0 }, // the red herring found, and her best stone
      pierBingo: { done: false, game: null }, // Dotty's game, and where it has got to
      solved: false
    };
  }

  // Brings an older save up to date, and quietly repairs anything missing.
  function tidy(old) {
    const s = Object.assign(fresh(), old);
    const f = fresh();
    ['meters', 'searched', 'finale', 'visited', 'beach', 'pierBingo'].forEach(k => { s[k] = Object.assign(f[k], old[k]); });
    if (old.version === 1) {
      s.meters.pub = old.meter || 0;
      delete s.meter; delete s.meterFills; delete s.started;
    }
    if (!LINE_CHOICES.includes(s.lines)) s.lines = 3;
    if (!BET_CHOICES.includes(s.bet)) s.bet = s.bet > 10 ? 20 : 5;
    s.version = 2;
    s.clues = CLUE_ORDER.filter(id => s.solved || (old.clues || []).includes(id));
    return s;
  }

  const api = {
    state: fresh(),
    TOP_UP_TO, LINE_CHOICES, BET_CHOICES,

    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        const old = raw && JSON.parse(raw);
        if (old && typeof old === 'object') api.state = tidy(old);
      } catch (e) { api.state = fresh(); }
    },

    save() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(api.state)); } catch (e) { /* private mode etc. */ }
    },

    reset() {
      const { muted, voice } = api.state;
      api.state = fresh();
      Object.assign(api.state, { muted, voice });
      api.save();
    },

    playerName() { return api.state.name || 'Detective'; },
    fill(text) { return text.replace(/\{name\}/g, api.playerName()); },

    has(clue) { return api.state.clues.includes(clue); },
    addClue(clue) { if (!api.has(clue)) api.state.clues.push(clue); },

    // Where a location has got to: 'first' and 'gossip' (win the first or second
    // prize for somebody), 'bingo' (Dotty's game, only on the pier), 'search' (look
    // around for the last clue) or 'done'.
    stage(loc) {
      const c = LOCATIONS[loc].clues;
      return !api.has(c[0]) ? 'first' : !api.has(c[1]) ? 'gossip' : api.has(c[2]) ? 'done'
        : loc === 'pier' && !api.state.pierBingo.done ? 'bingo' : 'search';
    },
    // The prize being played for at a location, or null once both are given away.
    prize(loc) {
      const i = ['first', 'gossip'].indexOf(api.stage(loc));
      return i < 0 ? null : Object.assign({ clue: LOCATIONS[loc].clues[i], last: i === 1 }, LOCATIONS[loc].prizes[i]);
    },
    // Won, but not handed over yet (she may have closed the game in between).
    prizeWon(loc) { return !!api.prize(loc) && api.state.meters[loc] >= 100; },
    unlocked(loc) {
      const i = LOCATION_ORDER.indexOf(loc);
      return i === 0 || api.stage(LOCATION_ORDER[i - 1]) === 'done';
    },
    // The next question to go back and ask, once all three places are done.
    followUp() {
      if (api.state.solved || !LOCATION_ORDER.every(l => api.stage(l) === 'done')) return null;
      return FOLLOW_UPS.find(f => !api.has(f.clue)) || null;
    },
    bingoReady() { return LOCATION_ORDER.every(l => api.stage(l) === 'done') && !api.followUp(); },

    // Never stuck: true if Constable Pike has just topped her up.
    topUp() {
      if (api.state.chips >= LOW_CHIPS) return false;
      api.state.chips = TOP_UP_TO;
      return true;
    }
  };
  return api;
})();
