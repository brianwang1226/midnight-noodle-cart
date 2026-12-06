// Screenshot presets: ?shot=start|play|cook|end&seed=1 puts the game in one
// fixed state, freezes the clock, and tells the screenshot script the
// frame is ready through window.__shotReady. The states are real game
// states reached by playing — the script only skips the clicking.
//   start — the title over the painted scene
//   play  — mid-game: ticket and egg in the inventory, the Postman talking
//   cook  — the pot at the boil, Momo serving, steam everywhere
//   end   — the letter delivered, dawn breaking
import { POSTMAN_LINES } from './config.js';

export function applyShot(story, setMode) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  window.__shotFreeze = true;
  const s = story.state;
  if (shot === 'start') {
    setMode('title');
  } else if (shot === 'play') {
    s.metPostman = true;
    s.readMenu = true;
    s.hasTicket = true;
    s.hasEgg = true;
    s.clicks = 5;
    s.elapsedSeconds = 64;
    // His first order states the whole quest in one line.
    story.say('Postman', POSTMAN_LINES.first);
    setMode('play');
  } else if (shot === 'cook') {
    s.metPostman = true;
    s.readMenu = true;
    s.hasTicket = true;
    s.hasEgg = true;
    s.cooking = true;
    s.cookProgress = 1.8;
    s.clicks = 7;
    s.elapsedSeconds = 96;
    story.say('Momo', 'Ticket, egg, broth — in you go. Watch the steam. This is the good part.');
    setMode('play');
  } else if (shot === 'end') {
    s.metPostman = true;
    s.readMenu = true;
    s.hasTicket = true;
    s.hasEgg = true;
    s.served = true;
    s.clicks = 8;
    s.wrongTries = 0;
    s.elapsedSeconds = 132;
    story.finish();
    setMode('end');
  }
  // Two frames in, the scene is painted and the fonts are settled.
  let frames = 0;
  const ready = () => {
    frames += 1;
    if (frames >= 2) {
      window.__shotReady = true;
      return;
    }
    requestAnimationFrame(ready);
  };
  requestAnimationFrame(ready);
}
