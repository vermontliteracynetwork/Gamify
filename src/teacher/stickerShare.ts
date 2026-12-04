// Share a sticker as a picture or a video (teacher, 2026-12-04: "download as an
// image, download as a video ... 1:1 ratio, and also ... 9:16 ... show the full
// animation, and then ... the Gamify header afterwards, like kind of like a
// tag"). One canvas renderer draws every frame, so the picture, the square
// video and the phone video all match the spotlight on screen: the sticker
// spins a few quick turns, stomps down, a sparkle glow circles it, its words
// bounce in letter by letter in Grow Year, then the Gamify tag closes it out.
// The video records in real time from the canvas (MP4 where the browser can,
// WebM otherwise). A background sound can be added in SHARE_SOUND once the
// teacher picks one (it must be in docs/asset-ledger.md first).

export type Ratio = 'square' | 'phone';
export const SIZES: Record<Ratio, { w: number; h: number }> = { square: { w: 1080, h: 1080 }, phone: { w: 1080, h: 1920 } };

/** The background sound for share videos (the teacher's pick, 2026-12-04). */
export const SHARE_SOUND: string | null = '/sounds/share/congrats.mp3';

const INK = '#1d1a33';
const CREAM = '#fffaf0';
const PERI = '#ddd6ff';
const SPIN = 1.05, LAND = 1.45;
const LETTERS = LAND + 0.1; // first letter
const STEP = 0.045;
const TAG = 4.6; // the Gamify tag starts
export const LENGTH = 6.8; // seconds

type Assets = { sticker: HTMLImageElement; wordmark: HTMLImageElement };

const toData = (blob: Blob) => new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(blob); });
const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });

/** The sticker's SVG as an image, with Grow Year embedded so the label draws. */
export async function loadAssets(svg: SVGSVGElement): Promise<Assets> {
  const font = await toData(await (await fetch('/fonts/grow-year.woff2')).blob());
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute('style');
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', '1000'); copy.setAttribute('height', '1000');
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = `@font-face{font-family:'Grow Year';src:url(${font}) format('woff2')}`;
  copy.insertBefore(style, copy.firstChild);
  const xml = new XMLSerializer().serializeToString(copy).replace(/var\(--font-display\)/g, "'Grow Year'");
  const [sticker, wordmark] = await Promise.all([
    load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`),
    load('/brand/gamify-wordmark.png'),
    document.fonts.load("80px 'Grow Year'"),
  ]);
  return { sticker, wordmark };
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => 1 - (1 - x) ** 3;
const easeIn = (x: number) => x * x * x;
// A springy overshoot for letters and the tag.
const spring = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(11 * x));

function sparkle(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.bezierCurveTo(x + r * 0.1, y - r * 0.3, x + r * 0.3, y - r * 0.1, x + r, y);
  c.bezierCurveTo(x + r * 0.3, y + r * 0.1, x + r * 0.1, y + r * 0.3, x, y + r);
  c.bezierCurveTo(x - r * 0.1, y + r * 0.3, x - r * 0.3, y + r * 0.1, x - r, y);
  c.bezierCurveTo(x - r * 0.3, y - r * 0.1, x - r * 0.1, y - r * 0.3, x, y - r);
  c.closePath();
  c.fillStyle = fill; c.fill();
  c.lineWidth = r * 0.12; c.strokeStyle = INK; c.stroke();
}

/** Break the words into lines that fit the width. */
function lines(c: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && c.measureText(next).width > max) { out.push(cur); cur = w; } else cur = next;
  }
  if (cur) out.push(cur);
  // Balance two lines so one word never hangs alone.
  if (out.length === 2) {
    const words = text.split(' ');
    let best = out, gap = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const wa = c.measureText(a).width, wb = c.measureText(b).width;
      if (Math.max(wa, wb) <= max && Math.abs(wa - wb) < gap) { gap = Math.abs(wa - wb); best = [a, b]; }
    }
    return best;
  }
  return out;
}

/** Draw one frame at time t seconds (t >= LENGTH draws the still picture). */
export function drawFrame(c: CanvasRenderingContext2D, ratio: Ratio, a: Assets, text: string, t: number, still = false) {
  const { w, h } = SIZES[ratio];
  const phone = ratio === 'phone';
  c.save();
  c.fillStyle = CREAM; c.fillRect(0, 0, w, h);
  // Soft dots on the cream, like the sticker sheet paper.
  c.fillStyle = 'rgba(29,26,51,0.05)';
  for (let y = 30; y < h; y += 60) for (let x = (y / 60) % 2 ? 60 : 30; x < w; x += 60) { c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill(); }

  const s = phone ? 680 : 520; // sticker size
  const cx = w / 2;
  const cy = h * 0.40;
  // The tag pushes the scene up and shrinks it a little.
  const tg = still ? 0 : ease(clamp((t - TAG) / 0.5));
  const lift = tg * (phone ? 120 : 110);
  const shrink = 1 - tg * 0.18;
  c.translate(cx, cy - lift); c.scale(shrink, shrink); c.translate(-cx, -cy);

  const landed = still || t >= LAND;
  // Glow.
  if (landed) {
    const g0 = still ? 1 : clamp((t - (LAND - 0.1)) / 0.4);
    const pulse = 1 + 0.04 * Math.sin((t - LAND) * 2.6);
    const r = s * 0.82 * pulse;
    const grad = c.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, 'rgba(255,226,92,0.75)'); grad.addColorStop(0.6, 'rgba(255,226,92,0.35)'); grad.addColorStop(1, 'rgba(255,226,92,0)');
    c.globalAlpha = g0; c.fillStyle = grad; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    // Circling sparkles.
    const turn = still ? 0.3 : ((t - LAND) / 6) * Math.PI * 2;
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + turn;
      const big = i % 2 === 0;
      const beat = still ? 1 : 0.6 + 0.6 * (0.5 + 0.5 * Math.sin(((t - i * 0.11) / 1.1) * Math.PI * 2));
      const rr = (big ? 30 : 19) * beat * (s / 560);
      sparkle(c, cx + Math.cos(ang) * s * 0.6, cy + Math.sin(ang) * s * 0.6, rr, big ? '#ffd23f' : '#ffffff');
    }
  }

  // The sticker: spin (a flat card turning on its vertical axis), then the stomp.
  let sx = 1, sc = 1, dy = 0, op = 1;
  if (!still && t < LAND) {
    if (t < SPIN) {
      const p = t / SPIN;
      const ang = easeIn(p) * Math.PI * 6; // three turns
      sx = Math.cos(ang); sc = 0.35 + 0.55 * ease(p); op = clamp(p * 4);
    } else {
      const p = (t - SPIN) / (LAND - SPIN);
      const k = [0.9, 1.22, 0.9, 1], y = [0, -36, 10, 0], cut = [0, 0.35, 0.75, 1];
      const i = p < cut[1] ? 0 : p < cut[2] ? 1 : 2;
      const q = (p - cut[i]) / (cut[i + 1] - cut[i]);
      const e = i === 1 ? easeIn(q) : ease(q);
      sc = k[i] + (k[i + 1] - k[i]) * e; dy = (y[i] + (y[i + 1] - y[i]) * e) * (s / 350);
    }
  }
  c.save();
  c.globalAlpha = op;
  c.translate(cx, cy + dy); c.scale(sx * sc, sc);
  c.drawImage(a.sticker, -s / 2, -s / 2, s, s);
  c.restore();
  // The stomp's dust puff.
  if (!still && t > SPIN + 0.26 && t < SPIN + 0.76) {
    const p = (t - SPIN - 0.26) / 0.5;
    c.globalAlpha = 0.9 * Math.sin(p * Math.PI) * 0.2;
    c.fillStyle = INK; c.beginPath(); c.ellipse(cx, cy + s * 0.53, s * 0.38 * (0.3 + 1.2 * p), 14, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  }

  // The words bounce in letter by letter.
  const fs = phone ? 92 : 78;
  c.font = `${fs}px 'Grow Year'`; c.textBaseline = 'alphabetic'; c.fillStyle = INK;
  const rows = lines(c, text, w - 140);
  // The words sit halfway between the sparkles and the Gamify tag once the tag
  // is up (teacher, 2026-12-04: "move the text down"); the picture, with only
  // a small wordmark, moves them down just a smidge.
  const top = cy + s / 2 + (still ? 175 : phone ? 380 : 250);
  let k = 0;
  rows.forEach((row, ri) => {
    let x = cx - c.measureText(row).width / 2;
    const y = top + ri * fs * 1.15;
    for (const ch of row) {
      const cw = c.measureText(ch).width;
      const p = still ? 1 : spring(clamp((t - LETTERS - k * STEP) / 0.5));
      if (p > 0 && ch !== ' ') {
        c.save(); c.globalAlpha = clamp(p * 3);
        c.translate(x + cw / 2, y - 60 * (1 - p)); c.scale(0.4 + 0.6 * p, 0.4 + 0.6 * p);
        c.fillText(ch, -cw / 2, 0); c.restore();
      }
      x += cw; k++;
    }
  });
  c.restore();

  // The Gamify tag: a periwinkle band slides up and the wordmark pops on it.
  // The still picture keeps a small wordmark at the bottom.
  const band = phone ? 360 : 250;
  if (still) {
    const mw = phone ? 380 : 300, mh = mw * (a.wordmark.height / a.wordmark.width);
    c.drawImage(a.wordmark, cx - mw / 2, h - mh - (phone ? 90 : 50), mw, mh);
  } else if (t >= TAG) {
    const p = ease(clamp((t - TAG) / 0.45));
    const y = h - band * p;
    c.fillStyle = PERI; c.fillRect(0, y, w, band + 10);
    c.lineWidth = 8; c.strokeStyle = INK; c.beginPath();
    // A wavy top edge, like the paper-cut menus.
    for (let x = 0; x <= w; x += 20) { const yy = y + 8 * Math.sin(x / 60); if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
    c.stroke();
    const q = spring(clamp((t - TAG - 0.3) / 0.7));
    const mw = (phone ? 560 : 430) * q, mh = mw * (a.wordmark.height / a.wordmark.width);
    if (q > 0) c.drawImage(a.wordmark, cx - mw / 2, h - band / 2 - mh / 2 + 10, mw, mh);
  }
}

const name = (text: string, ratio: Ratio, ext: string) => `gamify-sticker-${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}-${ratio === 'square' ? '1x1' : '9x16'}.${ext}`;

function save(blob: Blob, file: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = file; document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function canvasFor(ratio: Ratio) {
  const cv = document.createElement('canvas');
  cv.width = SIZES[ratio].w; cv.height = SIZES[ratio].h;
  return cv;
}

export async function makePicture(svg: SVGSVGElement, text: string, ratio: Ratio): Promise<{ blob: Blob; file: string }> {
  const a = await loadAssets(svg);
  const cv = canvasFor(ratio);
  drawFrame(cv.getContext('2d')!, ratio, a, text, LENGTH, true);
  const blob = await new Promise<Blob>((ok) => cv.toBlob((b) => ok(b!), 'image/png'));
  return { blob, file: name(text, ratio, 'png') };
}

export function videoType() {
  const types = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  return typeof MediaRecorder === 'undefined' ? null : types.find((x) => MediaRecorder.isTypeSupported(x)) ?? null;
}

export async function makeVideo(svg: SVGSVGElement, text: string, ratio: Ratio): Promise<{ blob: Blob; file: string }> {
  const type = videoType();
  if (!type) throw new Error('no-video');
  const a = await loadAssets(svg);
  const cv = canvasFor(ratio);
  const c = cv.getContext('2d')!;
  drawFrame(c, ratio, a, text, 0);
  const stream = cv.captureStream(30);
  let audio: AudioContext | null = null;
  if (SHARE_SOUND) {
    audio = new AudioContext();
    const buf = await audio.decodeAudioData(await (await fetch(SHARE_SOUND)).arrayBuffer());
    const src = audio.createBufferSource(); src.buffer = buf;
    const out = audio.createMediaStreamDestination(); src.connect(out); src.start();
    out.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  }
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const done = new Promise<void>((ok) => { rec.onstop = () => ok(); });
  rec.start();
  const start = performance.now();
  await new Promise<void>((ok) => {
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      drawFrame(c, ratio, a, text, Math.min(t, LENGTH));
      if (t < LENGTH + 0.2) requestAnimationFrame(tick); else ok();
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  await done;
  stream.getTracks().forEach((tr) => tr.stop());
  void audio?.close();
  return { blob: new Blob(parts, { type: type.split(';')[0] }), file: name(text, ratio, type.startsWith('video/mp4') ? 'mp4' : 'webm') };
}

export { save as saveFile };
