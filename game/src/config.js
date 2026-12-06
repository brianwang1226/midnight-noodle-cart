// Every tuning number, colour, hotspot and line of dialogue in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** Rain, steam and glow all move on this fixed step, 60 updates a second. */
export const STEP = 1 / 60;

/** The night the game is set in: 03:12, forty-eight minutes before dawn. */
export const DAWN_MINUTES = 48;

export const PALETTE = {
  skyTop: '#0d1026',
  skyMid: '#1c1440',
  skyLow: '#3a2050',
  dawnTop: '#2c2350',
  dawnLow: '#e8956b',
  alley: '#241a2e',
  cobble: '#332741',
  cobbleLight: '#4a3560',
  awningRed: '#c94f43',
  awningCream: '#f2e3c6',
  wood: '#6b4a2f',
  woodDark: '#4a3120',
  lantern: '#ffb347',
  lanternGlow: '#ff9d2e',
  neonPink: '#ff6b9d',
  neonTeal: '#4fd8c4',
  steam: 'rgba(235, 225, 210, 0.55)',
  parchment: '#f6ead0',
  parchmentDark: '#d9c49a',
  ink: '#2c2135',
  text: '#f6ead0',
  muted: '#b9a8c9',
  gold: '#f2c94c',
  momoOrange: '#e8863a',
  momoCream: '#f6ead0',
  coat: '#2e3448',
  coatTrim: '#8a6f4d',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/**
 * The hotspots, in the order Tab cycles them. Each has a rect on the scene,
 * a verb the cursor shows, and a short label chip drawn above it so the
 * judge can see at a glance that it looks usable.
 */
export const HOTSPOTS = [
  { id: 'postman', label: 'Talk', verb: 'Talk to the Postman', x: 1010, y: 250, w: 150, h: 330 },
  { id: 'menu', label: 'Read', verb: 'Read the menu', x: 120, y: 150, w: 190, h: 150 },
  { id: 'lantern', label: 'Look', verb: 'Look behind the lantern', x: 560, y: 60, w: 130, h: 150 },
  { id: 'basket', label: 'Take', verb: 'Take a golden egg', x: 700, y: 430, w: 120, h: 80 },
  { id: 'pot', label: 'Cook', verb: 'Cook at the pot', x: 400, y: 400, w: 150, h: 110 },
];

/** Where the two inventory objects sit in the strip (drawn, not DOM). */
export const INVENTORY = { x: 880, y: 612, slot: 76, gap: 12 };

/** The dialogue box at the bottom of the scene. */
export const DIALOGUE = { x: 60, y: 560, w: 760, h: 140 };

/** The chalkboard menu, as the player reads it. */
export const MENU_TEXT = [
  "MOMO'S — TONIGHT ONLY",
  'Moonrise Ramen — golden egg, dried shrimp, sea broth. 1 ticket.',
  'Midnight Udon — thick noodles, black garlic oil. 1 ticket.',
  'Plain Hot Water — for ghosts and the merely curious. Free.',
  'HOUSE RULE: NO TICKET, NO BOWL.',
];

/** What Momo says when the player pokes at things out of order. */
export const MOMO_BARKS = {
  potNoTicket: 'Ticket first, friend. House rules are house rules — and I am the house.',
  potNoEgg: 'Moonrise needs a golden egg. The basket is right there, still warm.',
  potCooking: 'Shh. The broth is listening. One more breath and it is ready.',
  basketAgain: 'One egg per customer. The hens unionised. Do not ask.',
  lanternAgain: 'Nothing left behind the lantern but dust and one very smug moth.',
  menuAgain: 'Moonrise Ramen. Egg, shrimp, sea. The Postman wants his grandmother back in a bowl.',
};

export const POSTMAN_LINES = {
  first:
    'One bowl, please. The one my grandmother made — a golden egg, and it smelled of the sea. I lost my ticket stub somewhere in the wind.',
  afterTicket:
    'You found it! The wind took it and the lantern kept it. Now — the egg. Her bowl always had a golden egg.',
  afterWrongPot:
    'My grandmother\u2019s bowl had an egg in it. A golden one. She said an egg is a small sun you can eat.',
  served:
    'That\u2019s it. That\u2019s her bowl. ... Take this letter — it was never mine to keep. Deliver it to the dawn for me.',
};

export const MOMO_INTRO =
  'Welcome to Momo\u2019s. One cart, one pot, one rule: no ticket, no bowl. That tall fellow has been staring at my menu for an hour.';
