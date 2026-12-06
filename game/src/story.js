// The story, with no drawing and no browser in it: flags, inventory, the
// dialogue queue and what each hotspot does. activate() returns what
// happened as events, so the caller can play sounds without the story
// knowing about audio. Nothing here touches the DOM, so Node can test it.
import { HOTSPOTS, MOMO_BARKS, MOMO_INTRO, POSTMAN_LINES } from './config.js';

export const EVENT_TALK = 1;
export const EVENT_PICKUP = 2;
export const EVENT_COOK = 4;
export const EVENT_SERVED = 8;
export const EVENT_WRONG = 16;
export const EVENT_BARK = 32;

export const ITEM_TICKET = 'ticket';
export const ITEM_EGG = 'egg';

/** The two objects the inventory strip shows, in strip order. */
export const ITEM_DEFS = {
  [ITEM_TICKET]: { name: 'Paper ticket', blurb: 'One bowl. Do not lose it twice.' },
  [ITEM_EGG]: { name: 'Golden egg', blurb: 'Warm, like a small sun.' },
};

export function createStory() {
  const state = {
    metPostman: false,
    readMenu: false,
    hasTicket: false,
    hasEgg: false,
    cooking: false,
    cookProgress: 0,
    served: false,
    ended: false,
    clicks: 0,
    wrongTries: 0,
    startedAt: 0,
    elapsedSeconds: 0,
    /** The chalkboard menu is open as an overlay. */
    menuOpen: false,
    /** The line currently in the dialogue box, or null. */
    dialogue: null,
    /** Who is speaking the current line: 'Momo', 'Postman' or 'Narrator'. */
    speaker: null,
  };

  function say(speaker, line) {
    state.dialogue = line;
    state.speaker = speaker;
  }

  function clearDialogue() {
    state.dialogue = null;
    state.speaker = null;
  }

  /** The Postman's line right now: he remembers what the player did. */
  function postmanLine() {
    if (state.served) return POSTMAN_LINES.served;
    if (state.wrongTries > 0 && !state.hasEgg) return POSTMAN_LINES.afterWrongPot;
    if (state.hasTicket) return POSTMAN_LINES.afterTicket;
    return POSTMAN_LINES.first;
  }

  function inventory() {
    const items = [];
    if (state.hasTicket) items.push(ITEM_TICKET);
    if (state.hasEgg) items.push(ITEM_EGG);
    return items;
  }

  /** The hotspot ids that are usable right now (dimmed ones still show). */
  function usableHotspots() {
    if (state.ended) return [];
    return HOTSPOTS.map((h) => h.id);
  }

  /**
   * One click on a hotspot. Returns a bitmask of EVENT_* flags. A click
   * first dismisses whatever is open — the menu overlay, then a dialogue
   * line — instead of using the hotspot underneath, as point and click
   * games have always done.
   */
  function activate(hotspotId) {
    if (state.ended) return 0;
    state.clicks += 1;
    if (state.menuOpen) {
      state.menuOpen = false;
      return EVENT_TALK;
    }
    if (state.dialogue !== null) {
      clearDialogue();
      return EVENT_TALK;
    }
    if (state.cooking) {
      say('Momo', MOMO_BARKS.potCooking);
      return EVENT_BARK;
    }
    switch (hotspotId) {
      case 'postman': {
        state.metPostman = true;
        say('Postman', postmanLine());
        return EVENT_TALK;
      }
      case 'menu': {
        state.readMenu = true;
        state.menuOpen = true;
        return EVENT_TALK;
      }
      case 'lantern': {
        if (state.hasTicket) {
          say('Momo', MOMO_BARKS.lanternAgain);
          return EVENT_BARK;
        }
        state.hasTicket = true;
        say('Narrator', 'Something flutters behind the lantern — the ticket stub! The wind took it, and the lantern kept it.');
        return EVENT_PICKUP;
      }
      case 'basket': {
        if (state.hasEgg) {
          say('Momo', MOMO_BARKS.basketAgain);
          return EVENT_BARK;
        }
        state.hasEgg = true;
        say('Narrator', 'You take a golden egg from the basket. It is warm, like a small sun.');
        return EVENT_PICKUP;
      }
      case 'pot': {
        if (!state.hasTicket) {
          state.wrongTries += 1;
          say('Momo', MOMO_BARKS.potNoTicket);
          return EVENT_WRONG;
        }
        if (!state.hasEgg) {
          state.wrongTries += 1;
          say('Momo', MOMO_BARKS.potNoEgg);
          return EVENT_WRONG;
        }
        state.cooking = true;
        state.cookProgress = 0;
        say('Momo', 'Ticket, egg, broth — in you go. Watch the steam. This is the good part.');
        return EVENT_COOK;
      }
      default:
        return 0;
    }
  }

  /** Advance the clock and the cooking pot; called with the fixed step. */
  function step(dt) {
    if (state.ended) return 0;
    state.elapsedSeconds += dt;
    if (!state.cooking || state.served) return 0;
    state.cookProgress += dt;
    if (state.cookProgress >= 2.5) {
      state.cooking = false;
      state.served = true;
      say('Postman', POSTMAN_LINES.served);
      return EVENT_SERVED;
    }
    return 0;
  }

  /** The ending: the letter is delivered and dawn breaks. */
  function finish() {
    if (!state.served) return false;
    state.ended = true;
    clearDialogue();
    return true;
  }

  /** The rank the ending screen shows, from clicks and wrong tries. */
  function rankTitle() {
    if (state.wrongTries === 0 && state.clicks <= 12) return 'MIDNIGHT LEGEND';
    if (state.wrongTries === 0) return 'CART REGULAR';
    if (state.wrongTries <= 2) return 'SLEEPY COOK';
    return 'DAWN CHASER';
  }

  function intro() {
    say('Momo', MOMO_INTRO);
  }

  return { state, say, clearDialogue, postmanLine, inventory, usableHotspots, activate, step, finish, rankTitle, intro };
}
