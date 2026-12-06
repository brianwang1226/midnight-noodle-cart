// The painted scene, with no game logic in it: it draws what the story
// state says, at a time the caller passes in, so a screenshot can freeze
// the rain and the steam at one fixed moment. Everything is drawn with the
// canvas 2D API — no image files, no network, no fonts to load.
import { DAWN_MINUTES, DIALOGUE, FIELD, FONT, FONT_DISPLAY, HOTSPOTS, INVENTORY, MENU_TEXT, PALETTE } from './config.js';
import { ITEM_DEFS } from './story.js';
import { makeRain, makeSteam, mulberry32 } from './random.js';

const rain = makeRain(mulberry32(20261206), 90, FIELD.width, FIELD.height);
const steam = makeSteam(mulberry32(77), 10);
const stars = [];
{
  const r = mulberry32(41);
  for (let i = 0; i < 70; i += 1) stars.push({ x: r() * FIELD.width, y: r() * 220, s: 0.5 + r() * 1.4 });
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1);
  const b = p(c2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function drawSky(ctx, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, mix(PALETTE.skyTop, PALETTE.dawnTop, dawn));
  g.addColorStop(0.6, mix(PALETTE.skyMid, '#7a4a6b', dawn));
  g.addColorStop(1, mix(PALETTE.skyLow, PALETTE.dawnLow, dawn));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 430);
  // Moon, fading as dawn comes. Kept clear of the neon sign.
  ctx.save();
  ctx.globalAlpha = 1 - dawn * 0.85;
  glow(ctx, 110, 68, 110, '#f6ead0', 0.5);
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath();
  ctx.arc(110, 68, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 190, 160, 0.5)';
  ctx.beginPath();
  ctx.arc(100, 60, 6, 0, Math.PI * 2);
  ctx.arc(122, 78, 4, 0, Math.PI * 2);
  ctx.fill();
  for (const s of stars) {
    ctx.globalAlpha = (1 - dawn) * (0.4 + 0.6 * Math.abs(Math.sin(s.x)));
    ctx.fillStyle = '#fff';
    ctx.fillRect(s.x, s.y, s.s, s.s);
  }
  ctx.restore();
  // Distant rooftops, two lit windows.
  ctx.fillStyle = '#171226';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 250);
  ctx.lineTo(90, 250);
  ctx.lineTo(110, 220);
  ctx.lineTo(150, 250);
  ctx.lineTo(260, 250);
  ctx.lineTo(260, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1b1530';
  ctx.beginPath();
  ctx.moveTo(900, 300);
  ctx.lineTo(900, 235);
  ctx.lineTo(1000, 235);
  ctx.lineTo(1020, 210);
  ctx.lineTo(1060, 235);
  ctx.lineTo(1180, 235);
  ctx.lineTo(1180, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.85)';
  ctx.fillRect(940, 255, 14, 18);
  ctx.fillRect(1100, 255, 14, 18);
  // String lights across the alley.
  ctx.strokeStyle = 'rgba(20, 12, 30, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 60);
  ctx.quadraticCurveTo(640, 150, 1220, 55);
  ctx.stroke();
  const bulbs = [PALETTE.lantern, PALETTE.neonPink, PALETTE.neonTeal, PALETTE.lantern, PALETTE.neonPink];
  for (let i = 0; i < 15; i += 1) {
    const t = i / 14;
    const x = lerp(90, 1190, t);
    const y = 60 + Math.sin(t * Math.PI) * 55 + 8;
    const color = bulbs[i % bulbs.length];
    glow(ctx, x, y, 16, color, 0.55);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAlley(ctx, time) {
  ctx.fillStyle = PALETTE.alley;
  ctx.fillRect(0, 300, FIELD.width, 420);
  // Cobblestones: rows of soft stones, darker toward the back.
  const r = mulberry32(9);
  for (let row = 0; row < 9; row += 1) {
    const y = 320 + row * 44;
    for (let col = 0; col < 14; col += 1) {
      const x = col * 96 + (row % 2) * 48 - 20;
      ctx.fillStyle = row % 2 ? PALETTE.cobble : PALETTE.cobbleLight;
      ctx.globalAlpha = 0.5 + r() * 0.2;
      rr(ctx, x, y, 88, 38, 10);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Puddles catching the lantern light.
  for (const [x, y, w] of [[250, 640, 150], [760, 660, 190], [1080, 620, 120]]) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = PALETTE.lanternGlow;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Rain, diagonal and faint, looping through the frame.
  ctx.save();
  ctx.strokeStyle = 'rgba(200, 210, 255, 0.28)';
  ctx.lineWidth = 1.5;
  for (const d of rain) {
    const y = ((d.y + time * d.speed) % FIELD.height + FIELD.height) % FIELD.height;
    const x = ((d.x + time * d.drift) % (FIELD.width + 40) + FIELD.width + 40) % (FIELD.width + 40) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + d.len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWallAndMenu(ctx) {
  // Brick wall, left, with the chalkboard menu and the neon sign.
  ctx.fillStyle = '#2b1f33';
  ctx.fillRect(60, 130, 300, 220);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row += 1) {
    ctx.beginPath();
    ctx.moveTo(60, 148 + row * 26);
    ctx.lineTo(360, 148 + row * 26);
    ctx.stroke();
  }
  // Neon sign.
  glow(ctx, 210, 115, 60, PALETTE.neonPink, 0.5);
  ctx.save();
  ctx.strokeStyle = PALETTE.neonPink;
  ctx.lineWidth = 3;
  ctx.shadowColor = PALETTE.neonPink;
  ctx.shadowBlur = 14;
  rr(ctx, 130, 92, 170, 44, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffd7e6';
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText("MOMO'S", 215, 123);
  ctx.restore();
  // Chalkboard.
  ctx.fillStyle = '#22392e';
  rr(ctx, 120, 150, 190, 150, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  rr(ctx, 120, 150, 190, 150, 6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(246, 234, 208, 0.9)';
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('— TONIGHT —', 215, 178);
  ctx.font = `15px ${FONT}`;
  ctx.fillText('Moonrise Ramen', 215, 205);
  ctx.fillText('Midnight Udon', 215, 228);
  ctx.fillText('Plain Hot Water', 215, 251);
  ctx.fillStyle = PALETTE.neonPink;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('NO TICKET, NO BOWL', 215, 280);
  ctx.textAlign = 'left';
}

function drawLanterns(ctx, time) {
  // Two paper lanterns on a bamboo pole, swaying almost not at all.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(520, 55);
  ctx.lineTo(760, 55);
  ctx.stroke();
  for (const [cx, cy, s] of [[580, 130, 1], [700, 118, 0.8]]) {
    const sway = Math.sin(time * 0.6 + cx) * 2;
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + sway, 55);
    ctx.lineTo(cx + sway, cy - 34 * s);
    ctx.stroke();
    glow(ctx, cx + sway, cy, 110 * s, PALETTE.lanternGlow, 0.55);
    ctx.fillStyle = PALETTE.lantern;
    ctx.beginPath();
    ctx.ellipse(cx + sway, cy, 34 * s, 42 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 50, 10, 0.6)';
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + sway, cy + i * 14 * s, 30 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a3d12';
    ctx.fillRect(cx + sway - 10 * s, cy - 50 * s, 20 * s, 8 * s);
    ctx.fillRect(cx + sway - 8 * s, cy + 42 * s, 16 * s, 8 * s);
  }
}

function drawCart(ctx, story, time) {
  const s = story.state;
  // Awning: red and cream stripes, scalloped edge.
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? PALETTE.awningCream : PALETTE.awningRed;
    ctx.beginPath();
    ctx.moveTo(330 + i * 62, 300);
    ctx.lineTo(392 + i * 62, 300);
    ctx.lineTo(400 + i * 62, 356);
    ctx.lineTo(338 + i * 62, 356);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = i % 2 ? PALETTE.awningCream : PALETTE.awningRed;
    ctx.beginPath();
    ctx.arc(369 + i * 62, 356, 15, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(340, 300);
  ctx.lineTo(340, 560);
  ctx.moveTo(820, 300);
  ctx.lineTo(820, 560);
  ctx.stroke();
  // Counter and wheels.
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, 330, 470, 500, 90, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 5; i += 1) ctx.fillRect(340 + i * 100, 470, 4, 90);
  ctx.fillStyle = '#241a12';
  for (const wx of [400, 760]) {
    ctx.beginPath();
    ctx.arc(wx, 580, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(wx, 580, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx - 20, 580);
    ctx.lineTo(wx + 20, 580);
    ctx.moveTo(wx, 560);
    ctx.lineTo(wx, 600);
    ctx.stroke();
  }
  // Bowls stacked on the counter.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i === 2 ? '#7fb3d5' : PALETTE.parchment;
    ctx.beginPath();
    ctx.ellipse(360 + i * 4, 462 - i * 12, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The steaming pot, glowing while it cooks.
  const potX = 475;
  const potY = 445;
  if (s.cooking) glow(ctx, potX, potY - 30, 130, PALETTE.lanternGlow, 0.5 + 0.2 * Math.sin(time * 6));
  ctx.fillStyle = '#2f2a33';
  ctx.beginPath();
  ctx.ellipse(potX, potY - 18, 62, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#453e4a';
  ctx.fillRect(potX - 62, potY - 18, 124, 34);
  ctx.beginPath();
  ctx.ellipse(potX, potY + 16, 62, 14, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#d98e3a';
  ctx.beginPath();
  ctx.ellipse(potX, potY - 18, 54, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Steam: slow puffs, fast and thick while cooking.
  const steamRate = s.cooking ? 2.2 : 1;
  ctx.save();
  for (const p of steam) {
    const phase = (time * p.speed * steamRate + p.phase) % (Math.PI * 2);
    const rise = (phase / (Math.PI * 2)) * 90;
    const alpha = (1 - phase / (Math.PI * 2)) * (s.cooking ? 0.8 : 0.45);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.steam;
    ctx.beginPath();
    ctx.arc(potX + Math.sin(phase * 2 + p.phase) * 14, potY - 30 - rise, p.size * (0.6 + rise / 90), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (s.cooking) {
    ctx.fillStyle = 'rgba(20, 12, 30, 0.8)';
    rr(ctx, potX - 60, potY - 130, 120, 18, 9);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, potX - 56, potY - 126, 112 * Math.min(1, s.cookProgress / 2.5), 10, 5);
    ctx.fill();
  }
  // The egg basket, emptier once the egg is taken.
  ctx.fillStyle = '#8a6f4d';
  ctx.beginPath();
  ctx.ellipse(760, 462, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(708, 440, 104, 24);
  ctx.beginPath();
  ctx.ellipse(760, 464, 52, 12, 0, 0, Math.PI);
  ctx.fill();
  if (!s.hasEgg) {
    for (const [ex, ey] of [[738, 432], [762, 426], [784, 434]]) {
      glow(ctx, ex, ey, 22, PALETTE.gold, 0.5);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.ellipse(ex - 3, ey - 5, 3, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(246, 234, 208, 0.7)';
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('one egg left for tomorrow', 760, 522);
    ctx.textAlign = 'left';
  }
}

function drawMomo(ctx, time) {
  // Momo, the calico cat chef: round, readable by silhouette, tall hat.
  const bob = Math.sin(time * 1.4) * 2;
  const cx = 580;
  const cy = 430 + bob;
  // Tail curling behind the counter.
  ctx.strokeStyle = PALETTE.momoOrange;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 55, cy + 90);
  ctx.quadraticCurveTo(cx + 110, cy + 95, cx + 100, cy + 55);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.momoCream;
  ctx.beginPath();
  ctx.moveTo(cx + 95, cy + 62);
  ctx.quadraticCurveTo(cx + 108, cy + 80, cx + 100, cy + 92);
  ctx.stroke();
  // Body and apron.
  ctx.fillStyle = PALETTE.momoOrange;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 55, 62, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.momoCream;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 62, 40, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fb3d5';
  rr(ctx, cx - 42, cy + 30, 84, 62, 14);
  ctx.fill();
  ctx.fillStyle = '#5d8aa8';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('MOMO', cx, cy + 66);
  ctx.textAlign = 'left';
  // Head, ears, face.
  ctx.fillStyle = PALETTE.momoOrange;
  ctx.beginPath();
  ctx.arc(cx, cy - 18, 44, 0, Math.PI * 2);
  ctx.fill();
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 34, cy - 48);
    ctx.lineTo(cx + dir * 48, cy - 82);
    ctx.lineTo(cx + dir * 12, cy - 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e89aa8';
    ctx.beginPath();
    ctx.moveTo(cx + dir * 34, cy - 52);
    ctx.lineTo(cx + dir * 42, cy - 72);
    ctx.lineTo(cx + dir * 18, cy - 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.momoOrange;
  }
  // Calico patch over one eye.
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.ellipse(cx - 20, cy - 30, 16, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 16, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 20, cy - 16, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx - 16.5, cy - 17.5, 1.5, 0, Math.PI * 2);
  ctx.arc(cx + 21.5, cy - 17.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d96a7a';
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 4);
  ctx.lineTo(cx + 5, cy - 4);
  ctx.lineTo(cx, cy + 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.8)';
  ctx.lineWidth = 1.5;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 12, cy + 2);
    ctx.lineTo(cx + dir * 44, cy - 2);
    ctx.moveTo(cx + dir * 12, cy + 6);
    ctx.lineTo(cx + dir * 44, cy + 8);
    ctx.stroke();
  }
  // Chef hat.
  ctx.fillStyle = '#fbf7ee';
  ctx.beginPath();
  ctx.arc(cx - 22, cy - 62, 18, 0, Math.PI * 2);
  ctx.arc(cx, cy - 68, 21, 0, Math.PI * 2);
  ctx.arc(cx + 22, cy - 62, 18, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, cx - 40, cy - 62, 80, 16, 6);
  ctx.fill();
  // Paws on the counter.
  ctx.fillStyle = PALETTE.momoOrange;
  ctx.beginPath();
  ctx.ellipse(cx - 40, cy + 92, 14, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 40, cy + 92, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPostman(ctx, story, time) {
  // The Night Postman: tall, thin, long coat, wide-brim hat, face in
  // shadow with two eye glints, mailbag on his shoulder, letter in hand.
  const s = story.state;
  const cx = 1085;
  const baseY = 580;
  const sway = Math.sin(time * 0.9) * 1.5;
  ctx.save();
  ctx.translate(sway, 0);
  // Coat.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 340);
  ctx.lineTo(cx + 52, 340);
  ctx.lineTo(cx + 66, baseY);
  ctx.lineTo(cx - 66, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.coatTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 340);
  ctx.lineTo(cx, baseY);
  ctx.stroke();
  // Collar and scarf.
  ctx.fillStyle = '#6b3a3a';
  ctx.beginPath();
  ctx.moveTo(cx - 30, 336);
  ctx.lineTo(cx + 30, 336);
  ctx.lineTo(cx + 18, 368);
  ctx.lineTo(cx - 18, 368);
  ctx.closePath();
  ctx.fill();
  // Mailbag and strap.
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 48, 350);
  ctx.lineTo(cx + 44, 470);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, cx + 30, 448, 66, 52, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(cx + 63, 474, 6, 0, Math.PI * 2);
  ctx.fill();
  // Letter in his hand, catching the lantern light.
  ctx.save();
  ctx.translate(cx - 62, 470);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#fbf7ee';
  ctx.fillRect(0, 0, 34, 22);
  ctx.strokeStyle = '#b03a3a';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 34, 22);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(17, 12);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.restore();
  // Head in shadow, eyes glinting.
  ctx.fillStyle = '#1c1626';
  ctx.beginPath();
  ctx.arc(cx, 296, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(cx - 12, 296, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 12, 296, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Wide-brim hat.
  ctx.fillStyle = '#232030';
  ctx.beginPath();
  ctx.ellipse(cx, 268, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, 258, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.neonTeal;
  ctx.fillRect(cx - 26, 262, 52, 5);
  // Boots.
  ctx.fillStyle = '#17121e';
  ctx.fillRect(cx - 52, baseY - 8, 34, 12);
  ctx.fillRect(cx + 18, baseY - 8, 34, 12);
  ctx.restore();
  if (s.served) {
    // He tips his hat as he goes: a small bow of thanks.
    ctx.fillStyle = 'rgba(246, 234, 208, 0.9)';
    ctx.font = `italic 20px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.fillText('“Thank you, Momo. The dawn can wait.”', cx, 210);
    ctx.textAlign = 'left';
  }
}

function drawHotspotChips(ctx, hover, time) {
  for (const h of HOTSPOTS) {
    const isHover = hover && hover.id === h.id;
    const cx = h.x + h.w / 2;
    const cy = h.y - 14;
    const label = isHover ? h.verb : h.label;
    ctx.font = `bold ${isHover ? 16 : 14}px ${FONT}`;
    const w = ctx.measureText(label).width + 22;
    if (isHover) glow(ctx, cx, h.y + h.h / 2, 70, PALETTE.gold, 0.35);
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.75;
    ctx.fillStyle = isHover ? PALETTE.gold : 'rgba(20, 12, 30, 0.85)';
    rr(ctx, cx - w / 2, cy - 13, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = isHover ? '#241a12' : '#f6ead0';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 5);
    ctx.restore();
    ctx.textAlign = 'left';
    // A small pulsing dot under the chip says "click me".
    ctx.fillStyle = isHover ? PALETTE.gold : 'rgba(246, 234, 208, 0.8)';
    ctx.beginPath();
    ctx.arc(cx, h.y + h.h - 6, 3 + Math.sin(time * 3 + h.x) * 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDialogue(ctx, story) {
  const s = story.state;
  if (s.dialogue === null) return;
  const box = DIALOGUE;
  ctx.fillStyle = 'rgba(20, 12, 30, 0.72)';
  rr(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentDark;
  ctx.lineWidth = 3;
  rr(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.fillStyle = s.speaker === 'Postman' ? '#5d4a7a' : s.speaker === 'Momo' ? '#b05a1a' : '#6b6b6b';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText(s.speaker === 'Narrator' ? '✦' : s.speaker.toUpperCase(), box.x + 22, box.y + 30);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `20px ${FONT}`;
  const lines = wrapText(ctx, s.dialogue, box.w - 44);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, box.x + 22, box.y + 58 + i * 26));
  ctx.fillStyle = '#8a7a5a';
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▼', box.x + box.w - 16, box.y + box.h - 12);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, story) {
  const s = story.state;
  const inv = INVENTORY;
  const items = story.inventory();
  ctx.fillStyle = 'rgba(20, 12, 30, 0.78)';
  rr(ctx, inv.x - 14, inv.y - 30, 2 * inv.slot + inv.gap + 28, inv.slot + 52, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('INVENTORY', inv.x + inv.slot - 4, inv.y - 12);
  ctx.textAlign = 'left';
  for (let i = 0; i < 2; i += 1) {
    const x = inv.x + i * (inv.slot + inv.gap);
    const y = inv.y;
    ctx.save();
    if (items[i]) {
      ctx.fillStyle = '#3a2f45';
      rr(ctx, x, y, inv.slot, inv.slot, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      rr(ctx, x, y, inv.slot, inv.slot, 10);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(185, 168, 201, 0.5)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      rr(ctx, x, y, inv.slot, inv.slot, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    const item = items[i];
    if (item === 'ticket') {
      ctx.save();
      ctx.translate(x + inv.slot / 2, y + inv.slot / 2);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#fbf7ee';
      ctx.fillRect(-22, -14, 44, 28);
      ctx.strokeStyle = '#b03a3a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-22, -14, 44, 28);
      ctx.fillStyle = '#b03a3a';
      ctx.beginPath();
      ctx.arc(12, 6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60, 40, 20, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.lineTo(6, -6);
      ctx.moveTo(-16, 0);
      ctx.lineTo(2, 0);
      ctx.stroke();
      ctx.restore();
    } else if (item === 'egg') {
      glow(ctx, x + inv.slot / 2, y + inv.slot / 2, 34, PALETTE.gold, 0.5);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.ellipse(x + inv.slot / 2, y + inv.slot / 2, 16, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.ellipse(x + inv.slot / 2 - 5, y + inv.slot / 2 - 8, 4, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (item) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = `12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[item].name, x + inv.slot / 2, y + inv.slot + 18);
      ctx.textAlign = 'left';
    }
  }
}

function drawClock(ctx, story, dawn) {
  const s = story.state;
  const minutesLeft = Math.max(0, DAWN_MINUTES - Math.floor(s.elapsedSeconds / 30));
  const hours = 3 + Math.floor((48 - minutesLeft) / 60);
  const mins = (12 + (48 - minutesLeft)) % 60;
  const label = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}  ·  dawn in ${minutesLeft} min`;
  ctx.fillStyle = 'rgba(20, 12, 30, 0.7)';
  rr(ctx, FIELD.width - 268, 18, 250, 34, 17);
  ctx.fill();
  ctx.fillStyle = dawn > 0.5 ? PALETTE.dawnLow : PALETTE.text;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, FIELD.width - 143, 40);
  ctx.textAlign = 'left';
}

function drawMenuOverlay(ctx) {
  ctx.fillStyle = 'rgba(10, 6, 18, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#22392e';
  rr(ctx, 290, 130, 700, 400, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  rr(ctx, 290, 130, 700, 400, 10);
  ctx.stroke();
  ctx.fillStyle = 'rgba(246, 234, 208, 0.95)';
  ctx.textAlign = 'center';
  ctx.font = `bold 34px ${FONT_DISPLAY}`;
  ctx.fillText("MOMO'S — TONIGHT ONLY", 640, 195);
  ctx.font = `22px ${FONT}`;
  MENU_TEXT.slice(1, 4).forEach((line, i) => ctx.fillText(line, 640, 250 + i * 44));
  ctx.fillStyle = PALETTE.neonPink;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(MENU_TEXT[4], 640, 420);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('click anywhere to put the board down', 640, 490);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(10, 6, 18, 0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  glow(ctx, 640, 250, 260, PALETTE.lanternGlow, 0.35);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = `bold 64px ${FONT_DISPLAY}`;
  ctx.fillText("MOMO'S MIDNIGHT", 640, 240);
  ctx.fillText('NOODLE CART', 640, 310);
  ctx.fillStyle = PALETTE.neonPink;
  ctx.font = `italic 26px ${FONT_DISPLAY}`;
  ctx.fillText('one alley · one pot · one last letter', 640, 360);
  const pulse = 0.65 + 0.35 * Math.sin(time * 2.4);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('— CLICK TO BEGIN —', 640, 600);
  ctx.restore();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('A point & click tale · original art, music & story · made for make.fun', 640, 668);
  ctx.textAlign = 'left';
}

function drawEnding(ctx, story, time) {
  const s = story.state;
  ctx.fillStyle = 'rgba(20, 10, 26, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // A paper letter flying toward the dawn.
  const flyX = 640 + Math.sin(time * 0.8) * 8;
  const flyY = 200 + Math.sin(time * 1.3) * 6;
  ctx.save();
  ctx.translate(flyX, flyY);
  ctx.rotate(-0.2 + Math.sin(time * 0.8) * 0.03);
  glow(ctx, 0, 0, 60, '#fff', 0.4);
  ctx.fillStyle = '#fbf7ee';
  ctx.fillRect(-26, -17, 52, 34);
  ctx.strokeStyle = '#b03a3a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-26, -17, 52, 34);
  ctx.beginPath();
  ctx.moveTo(-26, -17);
  ctx.lineTo(0, 2);
  ctx.lineTo(26, -17);
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = `bold 52px ${FONT_DISPLAY}`;
  ctx.fillText('THE LAST LETTER IS DELIVERED', 640, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `italic 24px ${FONT_DISPLAY}`;
  ctx.fillText('Momo\u2019s cart stays open till dawn.', 640, 350);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(s ? `✦ ${story.rankTitle()} ✦` : '', 640, 420);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  ctx.fillText(
    `Served in ${s.clicks} clicks · ${s.wrongTries} wrong ${s.wrongTries === 1 ? 'try' : 'tries'} · ${Math.round(s.elapsedSeconds)} seconds`,
    640,
    460,
  );
  const pulse = 0.65 + 0.35 * Math.sin(time * 2.4);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('— CLICK TO PLAY AGAIN —', 640, 540);
  ctx.restore();
  ctx.textAlign = 'left';
}

/**
 * Draw one frame. `mode` is 'title', 'play' or 'end'. `hover` is the
 * hotspot under the pointer, or null. `time` is seconds; pass a fixed
 * number for a screenshot and the frame freezes.
 */
export function render(ctx, story, mode, hover, time) {
  const s = story.state;
  const dawn = mode === 'end' ? 1 : 0;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, dawn);
  drawAlley(ctx, time);
  drawWallAndMenu(ctx);
  drawLanterns(ctx, time);
  drawCart(ctx, story, time);
  drawMomo(ctx, time);
  drawPostman(ctx, story, time);
  if (mode === 'play') {
    drawHotspotChips(ctx, hover, time);
    drawDialogue(ctx, story);
    drawInventory(ctx, story);
    drawClock(ctx, story, dawn);
    if (s.menuOpen) drawMenuOverlay(ctx);
  } else if (mode === 'title') {
    drawTitle(ctx, time);
  } else if (mode === 'end') {
    drawEnding(ctx, story, time);
  }
}
