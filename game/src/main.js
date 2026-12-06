// The wiring, and nothing else: the loop, the title/play/end modes, and the
// calls between input, story, sound and render. The game runs on a fixed
// step so the rain and the steam move the same on every display.
import { FIELD, STEP } from './config.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createStory, EVENT_COOK, EVENT_PICKUP, EVENT_SERVED, EVENT_WRONG } from './story.js';
import { playClick, playCook, playPickup, playServed, playWrong, unlockSound } from './sound.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const story = createStory();
let mode = 'title';
let time = 0;
let accumulator = 0;
let last = performance.now();
let finishScheduled = false;

/** Size the canvas to the window, keeping the 1280x720 scene intact. */
function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
  // Centre the scene: a window wider or taller than 16:9 letterboxes
  // evenly instead of leaving the whole band on one side.
  canvas.style.left = `${Math.round((window.innerWidth - canvas.width) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - canvas.height) / 2)}px`;
}

function announce(text) {
  if (status) status.textContent = text;
}

function react(events) {
  if (events & EVENT_PICKUP) playPickup();
  else if (events & EVENT_WRONG) playWrong();
  else if (events & EVENT_COOK) playCook();
  else if (events & EVENT_SERVED) playServed();
  else playClick();
}

function startGame() {
  mode = 'play';
  story.intro();
  announce('Momo\u2019s Midnight Noodle Cart. Talk to the Postman, read the menu, and find what his bowl needs.');
}

const input = createInput(canvas, {
  onHover(hotspot) {
    announce(hotspot.verb);
  },
  onClick(hotspotId) {
    unlockSound();
    if (mode === 'title') {
      startGame();
      return;
    }
    if (mode === 'end') {
      // A fresh night: a new story, same cart.
      window.location.reload();
      return;
    }
    const events = story.activate(hotspotId);
    react(events);
  },
});

function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  time += elapsed;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    // A screenshot freezes the story: the pot never boils over mid-shot.
    if (mode === 'play' && !window.__shotFreeze) {
      const events = story.step(STEP);
      if (events & EVENT_SERVED) {
        playServed();
        // Let the Postman's line land, then dawn breaks.
        if (!finishScheduled) {
          finishScheduled = true;
          window.setTimeout(() => {
            if (story.finish()) {
              mode = 'end';
              announce(`The last letter is delivered. ${story.rankTitle()}.`);
            }
          }, 2600);
        }
      }
    }
  }
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  render(ctx, story, mode, input.hover, time);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
// A handle for automated play-tests (and nothing else): the story state
// and the current mode, so a script can click through the whole game.
window.__game = { story, get mode() { return mode; } };
applyShot(story, (nextMode) => {
  mode = nextMode;
});
requestAnimationFrame(frame);
