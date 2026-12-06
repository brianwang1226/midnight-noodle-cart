// Mouse and keyboard, with no game logic in it: it turns pointer positions
// into hotspot ids and tells the caller what happened. The renderer asks
// it which hotspot the pointer is over, so the cursor can say what answers
// back — the verb, not just a pointer.
import { FIELD, HOTSPOTS } from './config.js';

/** Which hotspot, if any, holds this point in scene coordinates. */
export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}

export function createInput(canvas, hooks) {
  let hover = null;
  let selectedIndex = 0;

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function updateHover(event) {
    const p = toScene(event);
    const found = hotspotAt(p.x, p.y);
    if (found !== hover) {
      hover = found;
      canvas.style.cursor = found ? 'pointer' : 'default';
      if (found) hooks.onHover(found);
    }
  }

  canvas.addEventListener('mousemove', updateHover);
  canvas.addEventListener('click', (event) => {
    const p = toScene(event);
    const found = hotspotAt(p.x, p.y);
    hooks.onClick(found ? found.id : null, p);
  });
  canvas.addEventListener('mouseleave', () => {
    hover = null;
    canvas.style.cursor = 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      selectedIndex = (selectedIndex + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      hover = HOTSPOTS[selectedIndex];
      hooks.onHover(hover);
    } else if (event.key === 'Enter' && hover) {
      hooks.onClick(hover.id, null);
    } else if (event.key === 'Escape') {
      hooks.onClick(null, null);
    }
  });

  return {
    get hover() {
      return hover;
    },
  };
}
