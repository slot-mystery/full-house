// The title screen, starting up, and switching off the browser gestures that
// get in the way on a tablet.

const Main = (() => {
  const { $ } = UI;

  function showTitle() {
    const s = Game.state;
    $('name-input').value = s.name;
    $('btn-play').textContent = s.introSeen ? 'Continue' : 'Play';
    $('btn-reset').disabled = !s.introSeen;
    $('btn-story').classList.toggle('hidden', !s.introSeen);
    UI.show('title');
  }

  async function play() {
    Sound.start(); // sound has to begin from a tap on an iPad
    Sound.tap();
    $('name-input').blur();
    Game.state.name = $('name-input').value.trim();
    Game.save();
    if (!Game.state.introSeen) {
      await UI.showStory(INTRO);
      Game.state.introSeen = true;
      Game.save();
    }
    World.openMap();
  }

  async function reset() {
    Sound.tap();
    const answer = await UI.showCard({
      kicker: 'Start over?',
      title: 'Wipe the saved game',
      body: ['This clears your chips, clues and name and starts the mystery again from the beginning. It cannot be undone.'],
      buttons: [{ label: 'Keep my game', value: false }, { label: 'Yes, start over', value: true, plain: true }]
    });
    if (answer) { Game.reset(); UI.showMuted(); showTitle(); }
  }

  function tameBrowser() {
    const stop = e => e.preventDefault();
    // Pinch zoom (Safari)
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, stop, { passive: false }));
    // Rubber-band scrolling and two-finger zoom
    document.addEventListener('touchmove', stop, { passive: false });
    // Double-tap zoom
    document.addEventListener('dblclick', stop, { passive: false });
    // Long-press menu
    document.addEventListener('contextmenu', stop);
    // Wake the sound again if the tablet paused it
    document.addEventListener('pointerdown', () => Sound.wake());
  }

  function init() {
    Game.load();
    tameBrowser();
    [UI, Slots, Notebook, Bingo, Finale].forEach(part => part.init());
    UI.showMuted();
    showTitle();

    $('btn-play').addEventListener('click', play);
    $('btn-reset').addEventListener('click', reset);
    $('btn-story').addEventListener('click', async () => {
      Sound.start(); Sound.tap();
      await UI.showStory(INTRO, 'Back');
      showTitle();
    });
    $('name-input').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
    $('name-input').addEventListener('blur', () => setTimeout(() => {
      window.scrollTo(0, 0); // Safari can leave the page nudged up after the keyboard closes
      UI.fit();
    }, 300));

    // Offline play: the service worker keeps a copy of every file on the device.
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  return { init, showTitle };
})();

Main.init();
