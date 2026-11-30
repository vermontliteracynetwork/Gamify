import { useEffect, useRef } from 'react';
import { EYES } from '../games/googler/art';

// Googler Cooperative on the big screen (teacher, 2026-11-30: "show googly
// eyes earned similar to this website layout [a bouncing-ball pit], bouncing
// not effected by sound but bouncing animation/movement when new google eyes
// are dropped in from the top ... in the full screen view, not obstructing the
// counter on the bottom"). Every googly eye the class earns drops in from the
// top, rolls and bounces with weight, and piles up at the bottom; each new
// drop makes the whole pile hop a little (instead of reacting to sound). The
// eyes are her five Kenney googly eyes (CC0, docs/asset-ledger.md). With the
// Still motion setting the pile is settled at once, with no movement.

interface Ball { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; img: number }

const G = 2600; // gravity, px/s^2
const STEPS = 4; // sub-steps per frame, so piles stay solid
const FLOOR_BOUNCE = 0.5;
const BALL_BOUNCE = 0.35;
const AIR = 0.999;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// One ball size for the goal, so the full goal fills about half the screen.
function radiusFor(w: number, h: number, goal: number) {
  return Math.max(12, Math.min(70, Math.sqrt((0.42 * w * h) / (Math.max(1, goal) * Math.PI))));
}

function step(balls: Ball[], w: number, h: number, dt: number) {
  for (const b of balls) {
    b.vy += G * dt;
    b.vx *= AIR; b.vy *= AIR;
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.a += b.va * dt;
    if (b.y + b.r > h) {
      b.y = h - b.r;
      if (b.vy > 0) b.vy = Math.abs(b.vy) < 60 ? 0 : -b.vy * FLOOR_BOUNCE;
      // Rolling on the floor: friction slows it, and the spin follows the roll.
      b.vx *= 0.985;
      b.va = b.vx / b.r;
    }
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * FLOOR_BOUNCE; }
    if (b.x + b.r > w) { b.x = w - b.r; b.vx = -Math.abs(b.vx) * FLOOR_BOUNCE; }
  }
  for (let i = 0; i < balls.length; i++) {
    const p = balls[i];
    for (let j = i + 1; j < balls.length; j++) {
      const q = balls[j];
      const dx = q.x - p.x, dy = q.y - p.y;
      const min = p.r + q.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2);
      const nx = dx / d, ny = dy / d;
      const push = (min - d) / 2;
      p.x -= nx * push; p.y -= ny * push;
      q.x += nx * push; q.y += ny * push;
      const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (rel < 0) {
        const imp = (-(1 + BALL_BOUNCE) * rel) / 2;
        p.vx -= imp * nx; p.vy -= imp * ny;
        q.vx += imp * nx; q.vy += imp * ny;
        // A glancing hit sets the eyes spinning.
        const tang = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx;
        p.va += tang / p.r * 0.05; q.va -= tang / q.r * 0.05;
      }
    }
  }
}

export default function GooglyPit({ count, goal, still, className = '' }: { count: number; goal: number; still: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const balls = useRef<Ball[]>([]);
  const size = useRef({ w: 0, h: 0 });
  const imgs = useRef<HTMLImageElement[]>([]);
  const draw = useRef<() => void>(() => {});
  const stillRef = useRef(still);
  stillRef.current = still;

  // Load the eye pictures once.
  useEffect(() => {
    imgs.current = EYES.map((src) => { const im = new Image(); im.src = src; im.onload = () => draw.current(); return im; });
  }, []);

  // Size the canvas to its box (crisp on every screen).
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const fit = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      c.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
      size.current = { w: r.width, h: r.height };
      for (const b of balls.current) { b.x = Math.min(Math.max(b.x, b.r), r.width - b.r); b.y = Math.min(b.y, r.height - b.r); }
      if (stillRef.current) for (let i = 0; i < 240; i++) step(balls.current, r.width, r.height, 1 / 240);
      draw.current();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  draw.current = () => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const { w, h } = size.current;
    ctx.clearRect(0, 0, w, h);
    for (const b of balls.current) {
      const im = imgs.current[b.img];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.a);
      if (im?.complete && im.naturalWidth) ctx.drawImage(im, -b.r, -b.r, b.r * 2, b.r * 2);
      else { ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1d1a33'; ctx.stroke(); ctx.beginPath(); ctx.arc(b.r * 0.2, b.r * 0.15, b.r * 0.5, 0, Math.PI * 2); ctx.fillStyle = '#1d1a33'; ctx.fill(); }
      ctx.restore();
    }
  };

  // Add (or take away) eyes when the class count changes.
  const first = useRef(true);
  useEffect(() => {
    const { w, h } = size.current;
    if (!w || !h) return;
    const list = balls.current;
    const target = Math.max(0, count);
    const base = radiusFor(w, h, goal);
    const fresh = target - list.length;
    if (fresh > 0) {
      // Already earned when the screen opens: settled in the pile, no drop.
      const settle = first.current || still;
      for (let i = 0; i < fresh; i++) {
        const r = base * rand(0.82, 1.15);
        list.push({ x: rand(r, w - r), y: settle ? rand(r, h - r) : -r - i * r * 2.2, vx: rand(-160, 160), vy: settle ? 0 : rand(0, 200), r, a: rand(0, Math.PI * 2), va: rand(-4, 4), img: Math.floor(Math.random() * EYES.length) });
      }
      if (settle) for (let i = 0; i < 360; i++) step(list, w, h, 1 / 240);
      else {
        // The pile hops when a new eye drops in.
        for (const b of list.slice(0, list.length - fresh)) { b.vy -= rand(220, 520) * Math.min(1.4, 40 / b.r + 0.5); b.vx += rand(-90, 90); b.va += rand(-3, 3); }
      }
    } else if (fresh < 0) list.splice(target);
    first.current = false;
    draw.current();
  }, [count, goal, still]);

  // The animation loop (none with Still motion).
  useEffect(() => {
    if (still) { draw.current(); return; }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000);
      last = now;
      const { w, h } = size.current;
      for (let i = 0; i < STEPS; i++) step(balls.current, w, h, dt / STEPS);
      draw.current();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  return <canvas ref={canvas} aria-hidden="true" className={`block w-full h-full pointer-events-none ${className}`} />;
}
