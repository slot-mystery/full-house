// Slot symbols (drawn as simple vector icons) and each machine's payout table.

function svgIcon(inner) {
  return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
}

const SYMBOLS = {
  cherry: {
    plural: 'cherries',
    svg: svgIcon(
      '<path d="M52 16 C42 30 33 44 31 56" stroke="#3d7a2a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M52 16 C59 30 66 44 68 58" stroke="#3d7a2a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M52 16 C63 5 78 8 86 17 C75 26 62 25 52 16Z" fill="#4c9a34"/>' +
      '<circle cx="30" cy="70" r="19" fill="#d42a3a"/>' +
      '<circle cx="69" cy="72" r="19" fill="#bd1e2e"/>' +
      '<circle cx="23" cy="63" r="5" fill="#fff" opacity=".5"/>' +
      '<circle cx="62" cy="65" r="5" fill="#fff" opacity=".5"/>')
  },
  lemon: {
    plural: 'lemons',
    svg: svgIcon(
      '<g transform="rotate(-25 50 52)">' +
      '<ellipse cx="50" cy="52" rx="37" ry="27" fill="#f6d32d" stroke="#c9a514" stroke-width="3"/>' +
      '<ellipse cx="89" cy="52" rx="6" ry="6" fill="#f6d32d" stroke="#c9a514" stroke-width="3"/>' +
      '<path d="M26 44 C36 33 52 30 66 35" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      '<path d="M20 30 C14 18 22 8 34 8 C36 20 30 28 20 30Z" fill="#4c9a34"/>')
  },
  bell: {
    plural: 'bells',
    svg: svgIcon(
      '<circle cx="50" cy="13" r="6" fill="#a87812"/>' +
      '<circle cx="50" cy="86" r="8" fill="#a87812"/>' +
      '<path d="M50 14 C32 14 26 30 26 48 C26 62 20 68 14 74 L86 74 C80 68 74 62 74 48 C74 30 68 14 50 14Z" fill="#e8b430" stroke="#a87812" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="10" y="71" width="80" height="9" rx="4.5" fill="#c9951c"/>' +
      '<path d="M38 26 C34 34 33 44 33 54" stroke="#fff" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/>')
  },
  pint: {
    plural: 'pints',
    svg: svgIcon(
      '<path d="M29 22 L71 22 L65 92 L35 92 Z" fill="#d98a1c" stroke="#7a4a0c" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M27 10 h46 a8 8 0 0 1 0 16 h-46 a8 8 0 0 1 0 -16z" fill="#fff8e7" stroke="#cdbf9e" stroke-width="2.5"/>' +
      '<circle cx="34" cy="28" r="5" fill="#fff8e7"/>' +
      '<path d="M39 38 L42 82" stroke="#fff" stroke-width="5" opacity=".4" stroke-linecap="round"/>')
  },
  bar: {
    plural: 'BARs',
    svg: svgIcon(
      '<rect x="5" y="29" width="90" height="42" rx="9" fill="#1d1d24" stroke="#e8b430" stroke-width="4"/>' +
      '<text x="50" y="61" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="30" fill="#f4d26b" letter-spacing="2">BAR</text>')
  },
  mag: {
    plural: 'magnifying glasses',
    svg: svgIcon(
      '<line x1="62" y1="62" x2="88" y2="88" stroke="#6b4423" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="42" cy="42" r="28" fill="#cfeaf5" stroke="#3a3a44" stroke-width="7"/>' +
      '<path d="M26 40 C27 30 35 23 45 22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>')
  },

  // ---- Seaside Sevens (the pier) ----
  seven: {
    plural: 'sevens',
    svg: svgIcon(
      '<path d="M20 14 H82 V30 C64 48 54 66 50 90 H28 C32 66 42 48 58 34 H34 V42 H20 Z" fill="#d42a3a" stroke="#f4d26b" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M28 21 H72" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/>')
  },
  gull: {
    plural: 'seagulls',
    svg: svgIcon(
      '<path d="M42 78 V92 M55 78 V92 M36 93 H46 M50 93 H60" stroke="#e08a1c" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M22 32 C22 16 46 12 50 30 C52 42 62 46 90 58 C78 80 46 86 32 70 C22 58 24 46 22 32Z" fill="#fff" stroke="#8b97a3" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M44 52 C58 48 74 52 94 62 C78 72 54 72 44 52Z" fill="#8d9aa8"/>' +
      '<path d="M23 30 L5 36 L24 39 Z" fill="#f0a41e" stroke="#b87410" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="33" cy="28" r="3.5" fill="#1d1d24"/>')
  },
  icecream: {
    plural: 'ice creams',
    svg: svgIcon(
      '<path d="M32 50 L50 95 L68 50 Z" fill="#e0a550" stroke="#a56f22" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M39 54 L55 80 M61 54 L45 80" stroke="#a56f22" stroke-width="2"/>' +
      '<rect x="60" y="4" width="10" height="36" rx="2" transform="rotate(20 65 22)" fill="#7a4a2a"/>' +
      '<path d="M26 48 C22 34 36 32 36 26 C36 14 52 10 58 22 C60 30 76 32 74 48 C70 56 30 56 26 48Z" fill="#fff6dc" stroke="#d3bf8e" stroke-width="3"/>' +
      '<path d="M36 40 C46 45 56 45 66 38" stroke="#d3bf8e" stroke-width="3" fill="none" stroke-linecap="round"/>')
  },
  deckchair: {
    plural: 'deckchairs',
    svg: svgIcon(
      '<path d="M20 14 L78 90 M84 34 L24 90 M20 90 H84" stroke="#8a5a2c" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<path d="M18 16 L38 10 C42 40 58 58 88 60 L80 74 C46 72 26 50 18 16Z" fill="#fff" stroke="#8a5a2c" stroke-width="2"/>' +
      '<path d="M24 14 L31 12 C36 44 54 62 85 65 L82 70 C50 68 30 46 24 14Z" fill="#2f7fc1"/>')
  },
  rock: {
    plural: 'sticks of rock',
    svg: svgIcon(
      '<g transform="rotate(-35 50 50)">' +
      '<rect x="8" y="38" width="84" height="24" rx="11" fill="#f0679c" stroke="#b93a6c" stroke-width="3"/>' +
      '<path d="M28 39 L20 61 M46 39 L38 61 M64 39 L56 61" stroke="#fff" stroke-width="7"/>' +
      '<ellipse cx="85" cy="50" rx="8" ry="12" fill="#fff" stroke="#b93a6c" stroke-width="3"/>' +
      '<circle cx="85" cy="50" r="4" fill="#d42a3a"/>' +
      '</g>')
  },

  // ---- The Jubilee Bandit (the hall) ----
  crown: {
    plural: 'crowns',
    svg: svgIcon(
      '<path d="M14 76 L8 32 L30 52 L50 20 L70 52 L92 32 L86 76 Z" fill="#edb92e" stroke="#a87812" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="13" y="74" width="74" height="14" rx="4" fill="#8f2029" stroke="#a87812" stroke-width="3"/>' +
      '<circle cx="8" cy="30" r="6" fill="#d42a3a"/><circle cx="50" cy="17" r="7" fill="#2f7fc1"/><circle cx="92" cy="30" r="6" fill="#d42a3a"/>' +
      '<circle cx="32" cy="81" r="3.5" fill="#fff"/><circle cx="50" cy="81" r="3.5" fill="#fff"/><circle cx="68" cy="81" r="3.5" fill="#fff"/>')
  },
  teapot: {
    plural: 'teapots',
    svg: svgIcon(
      '<path d="M72 44 C96 36 98 72 70 72" stroke="#2d6f9e" stroke-width="7" fill="none"/>' +
      '<path d="M30 50 C16 48 16 36 6 32 L4 40 C10 46 10 68 30 72Z" fill="#5ea3cf" stroke="#2d6f9e" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M26 56 C26 38 38 32 50 32 C64 32 76 38 76 56 C76 76 66 86 50 86 C36 86 26 76 26 56Z" fill="#7fbde2" stroke="#2d6f9e" stroke-width="3"/>' +
      '<path d="M34 34 C40 24 60 24 68 34Z" fill="#5ea3cf" stroke="#2d6f9e" stroke-width="3"/><circle cx="51" cy="20" r="5" fill="#2d6f9e"/>' +
      '<circle cx="51" cy="58" r="9" fill="#fff"/><circle cx="51" cy="58" r="4" fill="#e85c86"/>')
  },
  rose: {
    plural: 'roses',
    svg: svgIcon(
      '<path d="M50 56 C52 72 48 84 50 96" stroke="#3d7a2a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 80 C64 64 78 68 84 74 C74 86 60 88 50 80Z M50 86 C38 72 26 74 20 80 C28 92 42 94 50 86Z" fill="#4c9a34"/>' +
      '<circle cx="50" cy="36" r="28" fill="#d42a3a" stroke="#8f1723" stroke-width="3"/>' +
      '<path d="M50 36 C46 30 56 26 60 33 C65 43 50 50 41 44 C29 34 43 17 57 20 C73 24 74 44 64 53 M30 26 C24 38 30 52 42 58" stroke="#8f1723" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
  },
  corgi: {
    plural: 'corgis',
    svg: svgIcon(
      '<path d="M22 46 L16 8 L44 26 Z M78 46 L84 8 L56 26 Z" fill="#d98436" stroke="#9a551a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M25 34 L22 18 L36 27 Z M75 34 L78 18 L64 27 Z" fill="#f4b9a2"/>' +
      '<path d="M18 48 C18 28 34 22 50 22 C66 22 82 28 82 48 C82 72 66 90 50 90 C34 90 18 72 18 48Z" fill="#d98436" stroke="#9a551a" stroke-width="3"/>' +
      '<path d="M50 24 C56 36 54 46 64 58 C70 74 60 88 50 88 C40 88 30 74 36 58 C46 46 44 36 50 24Z" fill="#fff"/>' +
      '<circle cx="33" cy="48" r="5" fill="#1d1d24"/><circle cx="67" cy="48" r="5" fill="#1d1d24"/>' +
      '<ellipse cx="50" cy="62" rx="8" ry="6" fill="#1d1d24"/><path d="M50 68 V73 M41 73 C44 79 50 78 50 73 C50 78 56 79 59 73" stroke="#1d1d24" stroke-width="3" fill="none" stroke-linecap="round"/>')
  },
  postbox: {
    plural: 'postboxes',
    svg: svgIcon(
      '<rect x="24" y="84" width="52" height="11" rx="2" fill="#1d1d24"/>' +
      '<rect x="28" y="24" width="44" height="62" fill="#d42a3a" stroke="#8f1723" stroke-width="3"/>' +
      '<path d="M22 26 C22 8 78 8 78 26Z" fill="#d42a3a" stroke="#8f1723" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="36" y="34" width="28" height="7" rx="3" fill="#1d1d24"/>' +
      '<rect x="40" y="50" width="20" height="24" rx="2" fill="#fff"/><path d="M44 57 H56 M44 63 H56 M44 69 H52" stroke="#8b97a3" stroke-width="2"/>' +
      '<path d="M33 29 V80" stroke="#fff" stroke-width="3" opacity=".35"/>')
  }
};

// The prizes on the machines' shelves (see LOCATIONS in story.js).
const PRIZE_ART = {
  port: svgIcon(
    '<rect x="41" y="4" width="18" height="12" rx="3" fill="#8f2029" stroke="#5a1219" stroke-width="3"/>' +
    '<path d="M42 16 H58 V34 C58 42 72 44 72 56 V88 C72 93 69 96 64 96 H36 C31 96 28 93 28 88 V56 C28 44 42 42 42 34Z" fill="#4a1524" stroke="#2b0a13" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="28" y="58" width="44" height="26" fill="#fbf5e6" stroke="#b8862b" stroke-width="3"/>' +
    '<text x="50" y="76" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#8f2029">PORT</text>' +
    '<path d="M35 52 C37 47 42 46 46 42" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/>'),
  jug: svgIcon(
    '<path d="M74 40 C98 36 98 78 72 76" stroke="#7a4a1e" stroke-width="8" fill="none"/>' +
    '<path d="M22 34 C20 60 20 80 30 94 H70 C80 80 80 60 78 34Z" fill="#f0c49a" stroke="#7a4a1e" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M24 78 C38 88 62 88 76 78 L70 95 H30Z" fill="#2f6f9e" stroke="#1d4666" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M6 30 C22 36 32 14 50 6 C68 14 78 36 94 30 C84 46 16 46 6 30Z" fill="#8f2029" stroke="#5a1219" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="38" cy="52" r="4" fill="#2b2118"/><circle cx="62" cy="52" r="4" fill="#2b2118"/>' +
    '<path d="M30 46 L42 44 M70 46 L58 44" stroke="#7a4a1e" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="50" cy="59" r="6" fill="#e58b74"/><circle cx="30" cy="62" r="5" fill="#e58b74" opacity=".6"/><circle cx="70" cy="62" r="5" fill="#e58b74" opacity=".6"/>' +
    '<path d="M37 69 C44 77 56 77 63 69" stroke="#7a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  fish: svgIcon(
    '<path d="M40 44 C28 34 28 18 36 6 C46 16 50 30 48 44Z" fill="#9fc3d6" stroke="#4d7c95" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M58 46 C54 32 60 16 72 8 C78 20 76 36 66 48Z" fill="#86aec4" stroke="#4d7c95" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="38" cy="19" r="3" fill="#1d1d24"/><circle cx="68" cy="20" r="3" fill="#1d1d24"/>' +
    '<path d="M18 38 L30 44 L42 36 L54 44 L68 36 L82 42 L74 94 H26Z" fill="#f3e3bd" stroke="#a88a4e" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M34 72 C40 62 54 62 62 72 C54 82 40 82 34 72Z M61 72 L70 64 V80Z" fill="#4d7c95"/><circle cx="42" cy="70" r="2.5" fill="#fff"/>'),
  bear: svgIcon(
    '<circle cx="26" cy="20" r="12" fill="#c98b4a" stroke="#7a4a1e" stroke-width="3"/><circle cx="74" cy="20" r="12" fill="#c98b4a" stroke="#7a4a1e" stroke-width="3"/>' +
    '<ellipse cx="50" cy="75" rx="27" ry="22" fill="#c98b4a" stroke="#7a4a1e" stroke-width="3"/><ellipse cx="50" cy="78" rx="15" ry="14" fill="#ecc88f"/>' +
    '<ellipse cx="19" cy="68" rx="10" ry="14" transform="rotate(35 19 68)" fill="#c98b4a" stroke="#7a4a1e" stroke-width="3"/><ellipse cx="81" cy="68" rx="10" ry="14" transform="rotate(-35 81 68)" fill="#c98b4a" stroke="#7a4a1e" stroke-width="3"/>' +
    '<circle cx="50" cy="35" r="27" fill="#c98b4a" stroke="#7a4a1e" stroke-width="3"/>' +
    '<ellipse cx="50" cy="44" rx="13" ry="10" fill="#ecc88f"/><ellipse cx="50" cy="39" rx="5" ry="4" fill="#2b2118"/><circle cx="39" cy="31" r="3.5" fill="#2b2118"/><circle cx="61" cy="31" r="3.5" fill="#2b2118"/>' +
    '<path d="M44 46 C47 50 53 50 56 46" stroke="#2b2118" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M50 63 L34 55 V71Z M50 63 L66 55 V71Z" fill="#d42a3a" stroke="#8f1723" stroke-width="3" stroke-linejoin="round"/>'),
  torch: svgIcon(
    '<path d="M44 38 L4 6 V84Z" fill="#ffe27a" opacity=".55"/>' +
    '<path d="M32 22 L52 32 V58 L32 68Z" fill="#d42a3a" stroke="#8f1723" stroke-width="3" stroke-linejoin="round"/>' +
    '<ellipse cx="32" cy="45" rx="6" ry="23" fill="#fff3c4" stroke="#8f1723" stroke-width="3"/>' +
    '<rect x="52" y="33" width="44" height="24" rx="5" fill="#d42a3a" stroke="#8f1723" stroke-width="3"/>' +
    '<rect x="62" y="28" width="14" height="8" rx="3" fill="#1d1d24"/><path d="M84 34 V56 M90 34 V56" stroke="#8f1723" stroke-width="3"/>'),
  teapot: svgIcon(
    '<path d="M74 44 C98 38 98 74 72 74" stroke="#4a2412" stroke-width="7" fill="none"/>' +
    '<path d="M28 54 C16 50 16 36 5 34 L4 42 C10 48 10 70 30 74Z" fill="#7a3f1f" stroke="#4a2412" stroke-width="3" stroke-linejoin="round"/>' +
    '<ellipse cx="50" cy="60" rx="29" ry="27" fill="#8f4b25" stroke="#4a2412" stroke-width="3"/>' +
    '<path d="M33 38 C38 26 62 26 67 38Z" fill="#7a3f1f" stroke="#4a2412" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="24" r="6" fill="#4a2412"/>' +
    '<path d="M31 52 C34 44 40 41 46 40" stroke="#fff" stroke-width="5" opacity=".45" fill="none" stroke-linecap="round"/>' +
    '<path d="M36 88 H64" stroke="#4a2412" stroke-width="5" stroke-linecap="round"/>')
};

// Things to find on the beach.
const BEACH_ART = {
  herring: svgIcon(
    '<path d="M70 50 L95 30 C90 44 90 58 95 72Z" fill="#c4202f" stroke="#7d0f1a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M5 52 C20 26 52 26 76 50 C52 76 20 78 5 52Z" fill="#e0394a" stroke="#7d0f1a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M34 33 L46 20 L56 36Z" fill="#c4202f" stroke="#7d0f1a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M27 37 C33 46 33 58 27 67 M42 44 q5 6 0 12 M53 44 q5 6 0 12" stroke="#7d0f1a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="18" cy="48" r="5" fill="#fff" stroke="#7d0f1a" stroke-width="2"/><circle cx="18" cy="48" r="2" fill="#1d1d24"/>' +
    '<path d="M80 52 L74 78" stroke="#8a6a3a" stroke-width="2.5"/><rect x="58" y="76" width="34" height="17" rx="3" fill="#fbf5e6" stroke="#8a6a3a" stroke-width="3"/><path d="M64 82 H86 M64 87 H80" stroke="#8a6a3a" stroke-width="2"/>'),
  bottle: svgIcon(
    '<g transform="rotate(-38 50 50)"><rect x="80" y="43" width="12" height="14" rx="3" fill="#b98a52" stroke="#6b4a22" stroke-width="3"/>' +
    '<path d="M8 34 H56 C64 34 66 43 72 43 H82 V57 H72 C66 57 64 66 56 66 H8 C5 66 4 64 4 61 V39 C4 36 5 34 8 34Z" fill="#a9d8c4" stroke="#3e7f68" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="15" y="42" width="36" height="16" rx="3" fill="#fbf5e6" stroke="#b39a63" stroke-width="2"/><path d="M21 47 H45 M21 53 H39" stroke="#b39a63" stroke-width="2"/></g>'),
  crab: svgIcon(
    '<path d="M24 62 L8 70 M26 70 L13 82 M34 76 L26 90 M76 62 L92 70 M74 70 L87 82 M66 76 L74 90 M28 50 L18 36 M72 50 L82 36" stroke="#a8481c" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M18 38 C4 32 6 12 18 10 L18 22 L28 14 C34 26 28 38 18 38Z M82 38 C96 32 94 12 82 10 L82 22 L72 14 C66 26 72 38 82 38Z" fill="#e8743a" stroke="#a8481c" stroke-width="3" stroke-linejoin="round"/>' +
    '<ellipse cx="50" cy="62" rx="28" ry="20" fill="#e8743a" stroke="#a8481c" stroke-width="3"/>' +
    '<path d="M42 46 V36 M58 46 V36" stroke="#a8481c" stroke-width="4"/><circle cx="42" cy="33" r="6" fill="#fff" stroke="#a8481c" stroke-width="2.5"/><circle cx="58" cy="33" r="6" fill="#fff" stroke="#a8481c" stroke-width="2.5"/><circle cx="42" cy="33" r="2.5" fill="#1d1d24"/><circle cx="58" cy="33" r="2.5" fill="#1d1d24"/>' +
    '<path d="M42 66 C46 71 54 71 58 66" stroke="#7a2e0e" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  stones: svgIcon(
    '<ellipse cx="32" cy="74" rx="25" ry="12" fill="#8b97a3" stroke="#4e5963" stroke-width="3"/><ellipse cx="70" cy="77" rx="23" ry="10" fill="#a7a299" stroke="#5f5a50" stroke-width="3"/>' +
    '<ellipse cx="51" cy="57" rx="25" ry="10" fill="#b9c3cb" stroke="#4e5963" stroke-width="3"/><ellipse cx="50" cy="41" rx="17" ry="8" fill="#97a0a8" stroke="#4e5963" stroke-width="3"/>' +
    '<path d="M36 54 C42 51 50 50 56 51 M41 38 C45 36 50 36 53 36" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>')
};

// The three machines. To make one more or less generous, change these numbers.
//   weights: how often each symbol turns up on a reel (bigger = more often)
//   three:   payout (times the bet on that line) for three in a row
//   pair:    payout (times the bet on that line) when just the first two match
//   fill:    how much three in a row adds to the prize meter, out of 100
// The magnifying glass matches anything. With these numbers a line makes three
// in a row about 1 time in 9 and pays back about 135% over time, so she should
// rarely run short. Slots.theoreticalReturn(id) does the sum.
function makeMachine(id, name, spinLabel, symbols) {
  const [top, high, mid, low, common] = symbols; // rarest first
  return {
    id, name, spinLabel,
    order: ['mag', top, high, mid, low, common],
    weights: { [common]: 5, [low]: 4, [mid]: 4, [high]: 3, [top]: 2, mag: 2 },
    three:   { [common]: 4, [low]: 6, [mid]: 10, [high]: 15, [top]: 30, mag: 100 },
    pair:    1,
    fill:    { [common]: 20, [low]: 25, [mid]: 30, [high]: 40, [top]: 60, mag: 100 },
    bigWinAt: 15 // a line paying this many times its bet (or more) gets the celebration
  };
}
const MACHINES = {
  pub:  makeMachine('pub', 'Fruit & Felony', 'SPIN', ['bar', 'pint', 'bell', 'lemon', 'cherry']),
  pier: makeMachine('pier', 'Seaside Sevens', 'SPIN', ['seven', 'icecream', 'gull', 'deckchair', 'rock']),
  hall: makeMachine('hall', 'The Jubilee Bandit', 'PULL', ['crown', 'corgi', 'teapot', 'rose', 'postbox'])
};
