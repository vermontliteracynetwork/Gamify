import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Acorn, Airplane, Alien, Anchor, ArrowClockwise, ArrowCounterClockwise, ArrowFatLinesDown, ArrowFatLinesUp, ArrowsLeftRight, ArrowsOutSimple, Atom, ClockCounterClockwise, Avocado, Backpack, Balloon, Baseball, Basketball, Bell, Bicycle, Bird, Boat, Bone, Book, Brain, Bread, Bug, Bus, Butterfly, Cactus, Cake, Camera, Campfire, Car, Carrot, Cat, Cheese, Clock, Cloud, CloudRain, Clover, Coffee, Coin, Compass, Confetti, Cookie, CopySimple, Cow, Crown, Diamond, DiceFive, Dog, Drop, Egg, Eraser, Eyes, Feather, Fire, Fish, Flag, Flask, Flower, FlowerLotus, Football, Footprints, GameController, Ghost, Gift, Globe, Guitar, Hamburger, HandGrabbing, HandWaving, Headphones, Heart, Horse, Hourglass, House, IceCream, Key, Leaf, Lightbulb, Lighthouse, Lightning, MagicWand, Magnet, MapPin, Medal, Megaphone, Microphone, Microscope, Moon, Mountains, MusicNote, Orange, PaintBrush, PaintBucket, Palette, PawPrint, Pencil, PencilLine, Pepper, PiggyBank, Pizza, Planet, Plant, Plus, Popcorn, Prohibit, PuzzlePiece, Rabbit, Rainbow, Robot, Rocket, Sailboat, Scissors, Shapes, Shield, Shrimp, Smiley, Snowflake, SoccerBall, Sparkle, Star, StarFour, Sticker, Sun, TShirt, Television, TennisBall, Tent, TextT, Tipi, Tractor, Train, Trash, Tree, TreeEvergreen, Trophy, Umbrella, Waves, X, type Icon } from '@phosphor-icons/react';
import { t } from '../../i18n';
import type { StringKey } from '../../i18n/en';
import { Button, IconButton } from '../../ui/kit';
import { sliderFill } from '../../ui/fields';
import { isSolid } from './template';
import DialogFocus from '../../ui/DialogFocus';
import { APPROVED_FONTS, THEME_FONTS, type FontName, type PieceSetting, type ThemePieceSpec } from '../types';
import { normalizeSetting, settingFromStroke } from '../pieceSetting';
import { isRound } from './template';
import { ZonesOverlay } from './BoardZones';
import { useSettings } from '../../settings/SettingsContext';
import { speak } from '../../engine/feedback';

// Draw a theme piece right in the Theme Builder (teacher, 2026-10-26: "think
// design apps", "simple yet intuitive... menus collapsable, things
// searchable... free usable assets... paint brush options, fill bucket").
// Everything here is ours or MIT (Phosphor icons, docs/asset-ledger.md), so
// whatever a class draws is theirs to use.

type Tool = 'move' | 'brush' | 'eraser' | 'restore' | 'fill' | 'sticker' | 'shape' | 'text' | 'setting';
type BrushKind = 'pen' | 'marker' | 'crayon' | 'spray';
type ShapeKind = 'circle' | 'square' | 'triangle' | 'heart' | 'star';

// Stickers, shapes and words sit above the paint as pieces you can move,
// resize, turn and delete (like design apps); brushes paint underneath (Procreate
// style). Saving flattens both into one picture.
interface Obj { id: number; kind: 'sticker' | 'shape' | 'text'; x: number; y: number; size: number; rot: number; flip?: boolean; color: string;
  // Shapes: outline color and width (0 = no outline; teacher, 2026-10-31).
  stroke?: string; strokeW?: number; svg?: string; recolor?: boolean; shape?: ShapeKind; text?: string; font?: FontName; label: string }
interface Snap { img: ImageData; objs: Obj[] }

const line = (s: string, w: number) => (w > 0 ? `stroke="${s}" stroke-width="${w}" stroke-linejoin="round"` : 'stroke="none"');
const SHAPE_SVG: Record<ShapeKind, (fill: string, stroke?: string, w?: number) => string> = {
  circle: (f, s = '#000', w = 4) => `<circle cx="50" cy="50" r="${44 - Math.max(0, w - 4) / 2}" fill="${f}" ${line(s, w)}/>`,
  square: (f, s = '#000', w = 4) => `<rect x="${6 + Math.max(0, w - 4) / 2}" y="${6 + Math.max(0, w - 4) / 2}" width="${88 - Math.max(0, w - 4)}" height="${88 - Math.max(0, w - 4)}" rx="8" fill="${f}" ${line(s, w)}/>`,
  triangle: (f, s = '#000', w = 4) => `<path d="M50 6 L94 90 H6 Z" fill="${f}" ${line(s, w)}/>`,
  heart: (f, s = '#000', w = 4) => `<path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z" fill="${f}" ${line(s, w)}/>`,
  star: (f, s = '#000', w = 4) => `<path d="M50 5 L62 37 L95 38 L69 58 L78 92 L50 72 L22 92 L31 58 L5 38 L38 37 Z" fill="${f}" ${line(s, w)}/>`,
};
const svgDoc = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`;
// What a sticker or shape looks like right now, as an image source.
function objSvg(o: Obj): string {
  if (o.kind === 'shape') return svgDoc(SHAPE_SVG[o.shape ?? 'circle'](o.color, o.stroke ?? '#000000', o.strokeW ?? 4));
  const svg = o.recolor ? (o.svg ?? '').replace(/currentColor/g, o.color) : o.svg ?? '';
  return svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
}
const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Free stickers: Phosphor icons (MIT) with words to search by.
const STICKERS: [string, Icon, string][] = [
  ['star', Star, 'sky night space'], ['heart', Heart, 'love'], ['sun', Sun, 'sky day weather'], ['moon', Moon, 'sky night'], ['cloud', Cloud, 'sky weather'],
  ['rain', CloudRain, 'weather'], ['lightning', Lightning, 'weather storm'], ['snowflake', Snowflake, 'winter weather'], ['rainbow', Rainbow, 'sky weather'],
  ['sparkle', Sparkle, 'magic shine'], ['star four', StarFour, 'shine sparkle'], ['planet', Planet, 'space'], ['rocket', Rocket, 'space'], ['alien', Alien, 'space'],
  ['tree', Tree, 'nature forest'], ['pine tree', TreeEvergreen, 'nature forest winter'], ['flower', Flower, 'nature garden'], ['lotus', FlowerLotus, 'nature garden'],
  ['leaf', Leaf, 'nature fall'], ['cactus', Cactus, 'desert nature'], ['plant', Plant, 'nature garden'], ['acorn', Acorn, 'nature fall'], ['clover', Clover, 'nature luck'],
  ['mountains', Mountains, 'nature'], ['waves', Waves, 'ocean sea water'], ['drop', Drop, 'water'], ['fire', Fire, 'camp hot'], ['campfire', Campfire, 'camp'],
  ['fish', Fish, 'ocean sea animal'], ['shrimp', Shrimp, 'ocean sea animal'], ['cat', Cat, 'animal pet'], ['dog', Dog, 'animal pet'], ['bird', Bird, 'animal'],
  ['butterfly', Butterfly, 'animal bug'], ['bug', Bug, 'animal insect'], ['horse', Horse, 'animal farm'], ['cow', Cow, 'animal farm'], ['rabbit', Rabbit, 'animal bunny'],
  ['paw print', PawPrint, 'animal'], ['bone', Bone, 'dog'], ['feather', Feather, 'bird'], ['footprints', Footprints, 'walk'], ['ghost', Ghost, 'halloween spooky'],
  ['robot', Robot, 'tech'], ['car', Car, 'vehicle road'], ['bus', Bus, 'vehicle school'], ['bike', Bicycle, 'vehicle'], ['airplane', Airplane, 'vehicle sky'],
  ['boat', Boat, 'vehicle water'], ['sailboat', Sailboat, 'vehicle water ocean'], ['train', Train, 'vehicle'], ['tractor', Tractor, 'vehicle farm'],
  ['house', House, 'home building'], ['tent', Tent, 'camp'], ['tipi', Tipi, 'camp'], ['lighthouse', Lighthouse, 'ocean building'], ['crown', Crown, 'king queen'],
  ['diamond', Diamond, 'gem jewel'], ['gift', Gift, 'present party'], ['trophy', Trophy, 'win prize'], ['medal', Medal, 'win prize'], ['balloon', Balloon, 'party'],
  ['confetti', Confetti, 'party'], ['music', MusicNote, 'song'], ['guitar', Guitar, 'music'], ['bell', Bell, 'school'], ['book', Book, 'school read'],
  ['pencil', Pencil, 'school write'], ['paintbrush', PaintBrush, 'art'], ['palette', Palette, 'art paint'], ['scissors', Scissors, 'school art'], ['backpack', Backpack, 'school'],
  ['carrot', Carrot, 'food vegetable'], ['pepper', Pepper, 'food vegetable'], ['avocado', Avocado, 'food'], ['pizza', Pizza, 'food'], ['hamburger', Hamburger, 'food'],
  ['ice cream', IceCream, 'food dessert'], ['cookie', Cookie, 'food dessert'], ['cake', Cake, 'food dessert party'], ['bread', Bread, 'food'], ['cheese', Cheese, 'food'],
  ['egg', Egg, 'food'], ['orange', Orange, 'food fruit'], ['popcorn', Popcorn, 'food movie'], ['coffee', Coffee, 'drink cup'],
  ['basketball', Basketball, 'sport ball'], ['soccer ball', SoccerBall, 'sport ball'], ['football', Football, 'sport ball'], ['baseball', Baseball, 'sport ball'],
  ['tennis ball', TennisBall, 'sport ball'], ['game controller', GameController, 'video game'], ['puzzle piece', PuzzlePiece, 'game'], ['dice', DiceFive, 'game'],
  ['key', Key, 'lock'], ['magic wand', MagicWand, 'magic'], ['shield', Shield, 'knight'], ['anchor', Anchor, 'ocean ship'], ['compass', Compass, 'map'],
  ['map pin', MapPin, 'map place'], ['globe', Globe, 'world earth map'], ['clock', Clock, 'time'], ['hourglass', Hourglass, 'time'], ['magnet', Magnet, 'science'],
  ['lightbulb', Lightbulb, 'idea science'], ['atom', Atom, 'science'], ['flask', Flask, 'science'], ['microscope', Microscope, 'science'], ['brain', Brain, 'think science'],
  ['wave hello', HandWaving, 'hand'], ['smiley', Smiley, 'face happy'], ['eyes', Eyes, 'face look'], ['piggy bank', PiggyBank, 'money'], ['coin', Coin, 'money'],
  ['camera', Camera, 'photo'], ['tv', Television, 'screen'], ['headphones', Headphones, 'music'], ['microphone', Microphone, 'music sing'], ['megaphone', Megaphone, 'loud'],
  ['flag', Flag, 'win'], ['umbrella', Umbrella, 'rain weather'], ['t-shirt', TShirt, 'clothes'],
];

// Clipart sorted into shelves (teacher: "clipart sorted"), plus search.
const SHELVES: [string, string[]][] = [
  ['sky', ['sky', 'space', 'weather', 'night']], ['nature', ['nature', 'garden', 'forest', 'ocean', 'water', 'camp']], ['animals', ['animal', 'pet', 'bird', 'bug']],
  ['food', ['food', 'drink', 'dessert']], ['play', ['sport', 'game', 'ball', 'party', 'win', 'prize']], ['school', ['school', 'art', 'music', 'science', 'read', 'write']],
];
const shelfOf = (words: string) => SHELVES.find(([, keys]) => keys.some((k) => words.includes(k)))?.[0] ?? 'things';

// Brand colors first, then a full rainbow.
const SWATCHES = ['#000000', '#ffffff', '#fdfd94', '#f2735f', '#ff9a8b', '#1f2a5a', '#9fe7a0', '#b4c1fb', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#6d4c41', '#9e9e9e'];

// Starter backgrounds, drawn in code.
// Textures (teacher, 2026-10-31: "add patterns to backgrounds and change
// backgrounds to be called Textures; allow custom gradients"). Patterns are
// drawn in the main color over the second color.
type Pattern = 'dots' | 'stripes' | 'checks' | 'waves' | 'grid' | 'confetti';
const PATTERNS: Pattern[] = ['dots', 'stripes', 'checks', 'waves', 'grid', 'confetti'];
const BACKDROPS: { id: string; stops: string[]; dots?: string }[] = [
  { id: 'night', stops: ['#0d1638', '#2c3a7a'], dots: '#ffffff' },
  { id: 'day', stops: ['#8ec5ff', '#e8f4ff'] },
  { id: 'ocean', stops: ['#8ec5ff', '#1e5aa8'] },
  { id: 'meadow', stops: ['#bfe8ff', '#bfe8ff', '#7cc96b', '#4f9a45'] },
  { id: 'sunset', stops: ['#ff9a8b', '#fdd36a', '#fdfd94'] },
  { id: 'candy', stops: ['#ffd1ec', '#c9b6ff'], dots: '#ffffff' },
];

const MAX_SIDE = 1200;
const MAX_UNDO = 30;

// `simple`: the student studio (Part 3E): fewer, bigger tools, and each tool
// says its name and what it does when tapped.
// `setting` (owner, 2026-12-05): a piece with a setting (ThemePieceSpec.setting,
// e.g. Territory's entrance) gets a "Setting" tool, a red pen whose line is
// saved beside the picture, never painted into it; `startOnSetting` opens the
// studio on it (the red paintbrush). onSave gets the line too (null: cleared).
export default function DrawStudio({ piece, image, original, setting: savedSetting, startOnSetting = false, onSave, onClose, simple = false }: {
  // original: the piece's last upload, before any drawing on it, so Restore
  // and Start over bring back that picture (teacher, 2026-11-02).
  piece: ThemePieceSpec; image?: string; original?: string; setting?: PieceSetting; startOnSetting?: boolean;
  onSave: (dataUrl: string, setting?: PieceSetting | null) => void; onClose: () => void; simple?: boolean;
}) {
  const { settings } = useSettings();
  const [warn, setWarn] = useState<string[]>([]);
  const scale = Math.min(1, MAX_SIDE / Math.max(piece.width, piece.height));
  const W = Math.round(piece.width * scale), H = Math.round(piece.height * scale);
  const canvas = useRef<HTMLCanvasElement>(null);
  // The student studio (simple) has no Setting tool: the teacher marks settings in the Theme Builder.
  const spec = simple ? undefined : piece.setting;
  const [tool, setTool] = useState<Tool>(spec && startOnSetting ? 'setting' : 'brush');
  // The setting's line in canvas pixels (shown over the picture in red).
  const [line, setLine] = useState<[number, number][] | null>(() => {
    const s = spec ? normalizeSetting(savedSetting, spec.id) : undefined;
    return s && s.id === spec?.id ? s.points.map(([x, y]) => [x * W, y * H] as [number, number]) : null;
  });
  const drawingLine = useRef(false);
  const [brush, setBrush] = useState<BrushKind>('pen');
  const [shape, setShape] = useState<ShapeKind>('circle');
  // Two colors, like a paint app (teacher, 2026-10-31): the main color
  // paints, fills and colors pieces; the second color is a shape's outline.
  // Tap a square to choose which one the swatches change; the arrows swap.
  const [color, setColor] = useState('#000000');
  const [color2, setColor2] = useState('#000000');
  const [slot, setSlot] = useState<'main' | 'second'>('main');
  const [outline, setOutline] = useState(4);
  const [customs, setCustoms] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('gamify:studio-colors') ?? '[]') as string[]; } catch { return []; } });
  const picker = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState(Math.max(4, Math.round(Math.min(W, H) * 0.02)));
  const [sticker, setSticker] = useState<{ svg: string; recolor: boolean; label: string } | null>(null);
  const [query, setQuery] = useState('');
  const [shelf, setShelf] = useState('all');
  const [objs, setObjs] = useState<Obj[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [undo, setUndo] = useState<Snap[]>([]);
  const [redo, setRedo] = useState<Snap[]>([]);
  const [saving, setSaving] = useState(false);
  const stroke = useRef<{ base: ImageData; points: [number, number][] } | null>(null);
  const dragging = useRef<{ id: number; mode: 'move' | 'size' | 'turn'; x: number; y: number; o: Obj } | null>(null);
  const nextId = useRef(1);
  const [guides, setGuides] = useState<{ x?: number; y?: number }>({});
  const round = isRound(piece);
  const selected = objs.find((o) => o.id === sel) ?? null;
  const base = Math.round(Math.min(W, H) * 0.3);
  // The canvas keeps the piece's shape at any screen size.
  const frame = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.1);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => setFit(Math.max(0.05, Math.min((el.clientWidth - 24) / W, (el.clientHeight - 24) / H)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H]);

  const ctx = () => canvas.current!.getContext('2d', { willReadFrequently: true })!;
  const snapshot = (): Snap => ({ img: ctx().getImageData(0, 0, W, H), objs });
  function remember() { setUndo((u) => [...u.slice(-MAX_UNDO + 1), snapshot()]); setRedo([]); }
  function restore(snap: Snap) { ctx().putImageData(snap.img, 0, 0); setObjs(snap.objs); setSel(null); }
  function stepBack() { const last = undo.at(-1); if (!last) return; setRedo((r) => [...r, snapshot()]); setUndo((u) => u.slice(0, -1)); restore(last); }
  function stepForward() { const last = redo.at(-1); if (!last) return; setUndo((u) => [...u, snapshot()]); setRedo((r) => r.slice(0, -1)); restore(last); }

  // Start from the current picture, if there is one.
  useEffect(() => {
    if (!image) return;
    const img = new Image();
    img.onload = () => ctx().drawImage(img, 0, 0, W, H);
    img.src = image;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Restore paints back the picture underneath (teacher, 2026-11-02: "add a
  // restore for eraser"): the last upload when there is one, else the
  // picture the studio opened with.
  const source = useRef<HTMLCanvasElement | null>(null);
  const restoreFrom = original ?? image;
  useEffect(() => {
    source.current = null;
    if (!restoreFrom) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      c.getContext('2d')!.drawImage(img, 0, 0, W, H);
      source.current = c;
    };
    img.src = restoreFrom;
  }, [restoreFrom, W, H]);
  function startOver() {
    if (!source.current) return;
    remember();
    setObjs([]); setSel(null);
    const c = ctx();
    c.clearRect(0, 0, W, H);
    c.drawImage(source.current, 0, 0);
  }

  const at = (e: React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };

  function paint(points: [number, number][], baseImg: ImageData) {
    const c = ctx();
    c.putImageData(baseImg, 0, 0);
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = size;
    c.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    c.strokeStyle = c.fillStyle = color;
    const rub = tool === 'eraser' || tool === 'restore';
    if (tool === 'restore') {
      if (!source.current) { c.restore(); return; }
      // The stroke is painted with the original picture, lined up pixel for pixel.
      c.strokeStyle = c.createPattern(source.current, 'no-repeat')!;
    }
    if (rub || brush === 'pen' || brush === 'marker') {
      if (!rub && brush === 'marker') { c.globalAlpha = 0.45; c.lineWidth = size * 1.6; c.lineCap = 'square'; }
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (points.length === 1) c.lineTo(points[0][0] + 0.1, points[0][1]);
      c.stroke();
    } else {
      // Crayon and spray: speckles along the line, seeded per point so a
      // stroke looks the same each time it is redrawn.
      const crayon = brush === 'crayon';
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[Math.max(0, i - 1)], [x1, y1] = points[i];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (size / 4)));
        for (let s = 0; s < steps; s++) {
          const x = x0 + ((x1 - x0) * s) / steps, y = y0 + ((y1 - y0) * s) / steps;
          let seed = (i * 131 + s * 17) >>> 0;
          const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
          const n = crayon ? 14 : 22;
          for (let k = 0; k < n; k++) {
            const a = rand() * Math.PI * 2, d = (crayon ? 0.5 : Math.sqrt(rand())) * size * (crayon ? 0.5 + rand() * 0.5 : 1);
            c.globalAlpha = crayon ? 0.55 : 0.35;
            const dot = crayon ? Math.max(1, size * 0.18) : Math.max(1, size * 0.06);
            c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, dot, dot);
          }
        }
      }
    }
    c.restore();
  }

  function add(o: Omit<Obj, 'id' | 'rot'>) {
    remember();
    const id = nextId.current++;
    setObjs((list) => [...list, { ...o, id, rot: 0 }]);
    setSel(id);
    setTool('move');
  }
  function update(id: number, patch: Partial<Obj>) { setObjs((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o))); }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = at(e);
    setSel(null);
    if (tool === 'fill') { remember(); floodFill(ctx(), W, H, Math.round(p[0]), Math.round(p[1]), color); return; }
    if (tool === 'sticker') { if (sticker) add({ kind: 'sticker', x: p[0], y: p[1], size: base, color, svg: sticker.svg, recolor: sticker.recolor, label: sticker.label }); return; }
    if (tool === 'shape') { add({ kind: 'shape', x: p[0], y: p[1], size: base, color, stroke: color2, strokeW: outline, shape, label: t(`studio.shape.${shape}`) }); return; }
    if (tool === 'text') { add({ kind: 'text', x: p[0], y: p[1], size: Math.round(base / 2.5), color, text: t('studio.textDefault'), font: 'Grow Year', label: t('studio.tool.text') }); return; }
    if (tool === 'move') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // The Setting pen draws one line over the picture; a new line replaces the last.
    if (tool === 'setting') { drawingLine.current = true; setLine([p]); return; }
    remember();
    stroke.current = { base: ctx().getImageData(0, 0, W, H), points: [p] };
    paint(stroke.current.points, stroke.current.base);
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawingLine.current) { const p = at(e); setLine((l) => [...(l ?? []), p]); return; }
    if (!stroke.current) return;
    stroke.current.points.push(at(e));
    paint(stroke.current.points, stroke.current.base);
  }
  function up() { stroke.current = null; drawingLine.current = false; }

  // Moving, resizing and turning a piece with a finger or the mouse.
  function grab(e: React.PointerEvent, o: Obj, mode: 'move' | 'size' | 'turn') {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    remember();
    setSel(o.id);
    dragging.current = { id: o.id, mode, x: e.clientX, y: e.clientY, o };
  }
  function drag(e: React.PointerEvent) {
    const d = dragging.current;
    if (!d) return;
    if (d.mode === 'move') {
      // Snap to the middle and the edges of the piece, with guide lines.
      let x = d.o.x + (e.clientX - d.x) / fit, y = d.o.y + (e.clientY - d.y) / fit;
      const near = 0.025 * Math.max(W, H), half = d.o.size / 2;
      const gx = [W / 2, half, W - half].find((v) => Math.abs(v - x) < near);
      const gy = [H / 2, half, H - half].find((v) => Math.abs(v - y) < near);
      if (gx !== undefined) x = gx;
      if (gy !== undefined) y = gy;
      setGuides({ x: gx, y: gy });
      update(d.id, { x, y });
      return;
    }
    const r = canvas.current!.getBoundingClientRect();
    const cx = r.left + d.o.x * fit, cy = r.top + d.o.y * fit;
    if (d.mode === 'size') {
      const was = Math.hypot(d.x - cx, d.y - cy) || 1;
      update(d.id, { size: Math.max(12, Math.round(d.o.size * (Math.hypot(e.clientX - cx, e.clientY - cy) / was))) });
    } else {
      update(d.id, { rot: Math.round((Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90) });
    }
  }
  function drop() { dragging.current = null; setGuides({}); }
  function layer(id: number, to: 'front' | 'back') {
    remember();
    setObjs((list) => { const o = list.find((x) => x.id === id)!; const rest = list.filter((x) => x.id !== id); return to === 'front' ? [...rest, o] : [o, ...rest]; });
  }
  function copy(o: Obj) { add({ ...o, x: o.x + o.size * 0.2, y: o.y + o.size * 0.2 }); }
  function remove(id: number) { remember(); setObjs((list) => list.filter((o) => o.id !== id)); setSel(null); }

  function backdrop(b: typeof BACKDROPS[number]) {
    remember();
    const c = ctx();
    const g = c.createLinearGradient(0, 0, 0, H);
    b.stops.forEach((s, i) => g.addColorStop(b.stops.length === 1 ? 0 : i / (b.stops.length - 1), s));
    c.save(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    if (b.dots) {
      c.save(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = b.dots;
      for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 397) % W, (i * 211) % H, 1.5 + (i % 3), 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  }
  // A pattern in the main color over the second color, behind the drawing.
  function pattern(kind: Pattern) {
    remember();
    const tile = document.createElement('canvas');
    const s = Math.max(24, Math.round(Math.min(W, H) / 10));
    tile.width = tile.height = s;
    const t2 = tile.getContext('2d')!;
    t2.fillStyle = color2; t2.fillRect(0, 0, s, s);
    t2.fillStyle = t2.strokeStyle = color; t2.lineWidth = s / 8; t2.lineCap = 'round';
    if (kind === 'dots') { t2.beginPath(); t2.arc(s / 2, s / 2, s / 6, 0, Math.PI * 2); t2.fill(); }
    if (kind === 'stripes') { t2.beginPath(); t2.moveTo(-s / 2, s / 2); t2.lineTo(s / 2, -s / 2); t2.moveTo(0, s); t2.lineTo(s, 0); t2.moveTo(s / 2, s * 1.5); t2.lineTo(s * 1.5, s / 2); t2.stroke(); }
    if (kind === 'checks') { t2.fillRect(0, 0, s / 2, s / 2); t2.fillRect(s / 2, s / 2, s / 2, s / 2); }
    if (kind === 'waves') { t2.beginPath(); t2.moveTo(0, s / 2); t2.quadraticCurveTo(s / 4, s / 4, s / 2, s / 2); t2.quadraticCurveTo((s * 3) / 4, (s * 3) / 4, s, s / 2); t2.stroke(); }
    if (kind === 'grid') { t2.lineWidth = s / 14; t2.strokeRect(0, 0, s, s); }
    if (kind === 'confetti') { [[0.2, 0.3], [0.7, 0.2], [0.5, 0.7], [0.15, 0.8]].forEach(([x, y], k) => { t2.save(); t2.translate(x * s, y * s); t2.rotate(k); t2.fillRect(-s / 14, -s / 6, s / 7, s / 3); t2.restore(); }); }
    const c = ctx();
    c.save(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = c.createPattern(tile, 'repeat')!; c.fillRect(0, 0, W, H); c.restore();
  }
  // A gradient from the main color to the second color, top to bottom or across.
  function gradient(across: boolean) {
    remember();
    const c = ctx();
    const g = across ? c.createLinearGradient(0, 0, W, 0) : c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, color); g.addColorStop(1, color2);
    c.save(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }
  const [confirmClear, setConfirmClear] = useState(false);
  // Classic art is never a starting point or a sticker: it is seen, not
  // handed out (teacher, 2026-10-28).
  function clearAll() {
    remember();
    setObjs([]); setSel(null);
    ctx().clearRect(0, 0, W, H);
  }
  // Paint first, then every piece in order, into one picture.
  // Readability (Part 3E): words must stand out from what is behind them.
  function hardToRead(): string[] {
    const c = ctx();
    return objs.filter((o) => o.kind === 'text' && o.text?.trim()).filter((o) => {
      const w = Math.max(4, Math.round(o.size * Math.max(1, (o.text?.length ?? 1) * 0.55))), h = Math.max(4, Math.round(o.size));
      const x0 = Math.max(0, Math.round(o.x - w / 2)), y0 = Math.max(0, Math.round(o.y - h / 2));
      const px = c.getImageData(x0, y0, Math.max(1, Math.min(w, W - x0)), Math.max(1, Math.min(h, H - y0))).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < px.length; i += 16) { const a = px[i + 3] / 255; r += px[i] * a + 255 * (1 - a); g += px[i + 1] * a + 255 * (1 - a); b += px[i + 2] * a + 255 * (1 - a); n++; }
      return contrast(o.color, [r / n, g / n, b / n]) < 3;
    }).map((o) => o.text!.trim());
  }
  async function save(anyway = false) {
    if (!anyway) { const bad = hardToRead(); if (bad.length) { setWarn(bad); return; } }
    setWarn([]);
    setSaving(true);
    const marked = spec ? (line ? settingFromStroke(spec, line, W, H) ?? null : null) : undefined;
    // Only the line changed: the picture stays exactly as it was (no re-saving).
    if (image && !undo.length && !objs.length) { onSave(image, marked); return; }
    const out = document.createElement('canvas');
    out.width = W; out.height = H;
    const c = out.getContext('2d')!;
    c.drawImage(canvas.current!, 0, 0);
    for (const o of objs) {
      c.save();
      c.translate(o.x, o.y);
      c.rotate((o.rot * Math.PI) / 180);
      if (o.flip) c.scale(-1, 1);
      if (o.kind === 'text') {
        c.font = `${o.size}px ${THEME_FONTS[o.font ?? 'Grow Year']}`;
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.color;
        c.fillText(o.text ?? '', 0, 0);
      } else {
        c.drawImage(await loadSvg(objSvg(o)), -o.size / 2, -o.size / 2, o.size, o.size);
      }
      c.restore();
    }
    // Solid pieces (a cover, a background, a board) are never see-through:
    // white goes behind anything left clear (teacher, 2026-10-31).
    if (isSolid(piece)) {
      const flat = document.createElement('canvas');
      flat.width = out.width; flat.height = out.height;
      const f = flat.getContext('2d')!;
      f.fillStyle = '#ffffff'; f.fillRect(0, 0, flat.width, flat.height); f.drawImage(out, 0, 0);
      onSave(flat.toDataURL('image/jpeg', 0.88), marked);
      return;
    }
    onSave(out.toDataURL('image/png'), marked);
  }

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STICKERS.filter(([name, , words]) => (!q || name.includes(q) || words.includes(q)) && (shelf === 'all' || shelfOf(words) === shelf));
  }, [query, shelf]);
  const pickSticker = (e: React.MouseEvent<HTMLButtonElement>, label: string, recolor: boolean) => {
    const svg = e.currentTarget.querySelector('svg');
    if (!svg) return;
    setSticker({ svg: new XMLSerializer().serializeToString(svg), recolor, label });
    setTool('sticker');
  };
  // Drag a sticker from the shelf straight onto the picture (mouse and pen).
  const carried = useRef<{ svg: string; recolor: boolean; label: string } | null>(null);
  function dragOut(e: React.DragEvent<HTMLButtonElement>, label: string, recolor: boolean) {
    const svg = e.currentTarget.querySelector('svg');
    if (!svg) return;
    carried.current = { svg: new XMLSerializer().serializeToString(svg), recolor, label };
    e.dataTransfer.setData('text/plain', label);
    e.dataTransfer.effectAllowed = 'copy';
  }
  function dropIn(e: React.DragEvent) {
    e.preventDefault();
    const c = carried.current;
    if (!c) return;
    const r = canvas.current!.getBoundingClientRect();
    setSticker(c);
    add({ kind: 'sticker', x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, size: base, color, svg: c.svg, recolor: c.recolor, label: c.label });
    carried.current = null;
  }
  const pickColor = (c: string) => {
    if (slot === 'second') {
      setColor2(c);
      if (selected?.kind === 'shape') { remember(); update(selected.id, { stroke: c, strokeW: selected.strokeW || 4 }); if (!outline) setOutline(4); }
      return;
    }
    setColor(c);
    if (tool === 'eraser' || tool === 'restore') setTool('brush');
    if (selected && (selected.kind !== 'sticker' || selected.recolor)) { remember(); update(selected.id, { color: c }); }
  };
  // A custom color joins the list after the rainbow button (saved on this device).
  useEffect(() => {
    const el = picker.current;
    if (!el) return;
    const done = () => setCustoms((cs) => {
      const next = [el.value, ...cs.filter((x) => x !== el.value)].slice(0, 16);
      try { localStorage.setItem('gamify:studio-colors', JSON.stringify(next)); } catch { /* fine without */ }
      return next;
    });
    el.addEventListener('change', done);
    return () => el.removeEventListener('change', done);
  }, []);
  const swap = () => { setColor(color2); setColor2(color); };

  const ALL_TOOLS: [Tool, Icon][] = [['move', HandGrabbing], ['brush', PaintBrush], ['eraser', Eraser], ['restore', MagicWand], ['fill', PaintBucket], ['sticker', Sticker], ['shape', Shapes], ['text', TextT]];
  const TOOLS = ALL_TOOLS.filter(([id]) => (!simple || (id !== 'shape' && id !== 'text')) && (id !== 'restore' || !!restoreFrom));
  const lineOk = !!(spec && line && settingFromStroke(spec, line, W, H));
  if (spec) TOOLS.push(['setting', PencilLine]);
  const handle = 'absolute w-9 h-9 rounded-full border-bold border-border bg-butter flex items-center justify-center touch-none';

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-stretch justify-center p-2 sm:p-4" role="dialog" aria-modal="true" aria-label={t('studio.title', { piece: piece.label })}>
      <DialogFocus onClose={onClose} />
      <div className="bg-surface border-bold border-border rounded-panel w-full max-w-7xl grid grid-rows-[auto_minmax(0,1fr)] overflow-hidden" style={{ boxShadow: 'var(--shadow-sticker-lg)' }}>
        <div className="flex flex-wrap items-center gap-2 p-3 border-b-[2px] border-border-soft">
          <h2 className="font-display text-xl sm:text-2xl flex-1 min-w-40">{t('studio.title', { piece: piece.label })}</h2>
          <IconButton label={t('studio.undo')} disabled={!undo.length} onClick={stepBack}><ArrowCounterClockwise weight="bold" size={20} /></IconButton>
          <IconButton label={t('studio.redo')} disabled={!redo.length} onClick={stepForward}><ArrowClockwise weight="bold" size={20} /></IconButton>
          {restoreFrom && <IconButton label={t(original ? 'studio.startOverUpload' : 'studio.startOver')} onClick={startOver}><ClockCounterClockwise weight="bold" size={20} /></IconButton>}
          <IconButton variant="danger" label={t('studio.clearAll')} onClick={() => setConfirmClear(true)}><Trash weight="bold" size={20} /></IconButton>
          <IconButton label={t('studio.cancel')} onClick={onClose}><X weight="bold" size={20} /></IconButton>
          <Button variant="main" disabled={saving} onClick={() => void save()}>{t('studio.use')}</Button>
        </div>
        {confirmClear && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/45" role="alertdialog" aria-modal="true" aria-label={t('studio.clearAsk')}>
            <div className="bg-surface border-bold border-border rounded-panel p-5 grid gap-4 max-w-sm w-full text-center" style={{ boxShadow: 'var(--shadow-sticker-lg)' }}>
              <Trash weight="fill" size={40} className="justify-self-center" aria-hidden="true" />
              <p className="font-display text-2xl">{t('studio.clearAsk')}</p>
              <p className="font-semibold text-sm">{t('studio.clearHint')}</p>
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => setConfirmClear(false)}>{t('studio.keep')}</Button>
                <Button variant="danger" onClick={() => { clearAll(); setConfirmClear(false); }}><Trash weight="bold" size={18} />{t('studio.clearYes')}</Button>
              </div>
            </div>
          </div>
        )}
        {warn.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-butter border-b-[2px] border-border" role="alert">
            <span className="font-bold flex-1 min-w-48">{t('studio.hardToRead', { words: warn.join(', ') })}</span>
            <Button onClick={() => setWarn([])}>{t('studio.fixIt')}</Button>
            <Button onClick={() => void save(true)}>{t('studio.saveAnyway')}</Button>
          </div>
        )}

        <div className="grid grid-rows-[auto_minmax(0,1fr)_auto] lg:grid-rows-1 lg:grid-cols-[auto_minmax(0,1fr)_300px] min-h-0">
          {/* Tools (short laptop windows: two columns, so the Setting pen at the end is never cut off) */}
          <div role="radiogroup" aria-label={t('studio.tools')} className="flex lg:flex-col lg:[@media(max-height:640px)]:grid lg:[@media(max-height:640px)]:grid-cols-2 lg:[@media(max-height:640px)]:content-start gap-1.5 p-2 border-b-[2px] lg:border-b-0 lg:border-r-[2px] border-border-soft overflow-x-auto lg:overflow-y-auto">
            {TOOLS.map(([id, I]) => (
              <button key={id} type="button" role="radio" aria-checked={tool === id} onClick={() => { setTool(id); if (id !== 'move') setSel(null); if (simple) speak(id === 'setting' ? t('studio.say.setting', { setting: spec?.label.toLowerCase() ?? '' }) : t(`studio.say.${id}`), settings); }}
                aria-label={id === 'setting' && spec ? `${t('studio.tool.setting')}: ${spec.label}${spec.required && !lineOk ? ` (${t('builder.setting.required')})` : ''}` : undefined}
                // The Setting tool is a red pen (owner, 2026-12-05: "a red, almost like drawing icon").
                className={`relative shrink-0 ${simple ? 'w-24 min-h-20 text-sm' : 'w-[4.5rem] min-h-14 text-xs'} rounded-input border-std grid justify-items-center content-center gap-0.5 font-bold ${id === 'setting' ? (tool === id ? 'bg-[#ffe1de] border-[#c62828] text-[#b71c1c]' : 'bg-surface border-[#e53935] text-[#b71c1c]') : tool === id ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>
                <I weight={tool === id ? 'fill' : 'bold'} size={simple ? 34 : 24} aria-hidden="true" />{t(`studio.tool.${id}`)}
                {id === 'setting' && spec?.required && !lineOk && <span className="absolute top-0.5 right-1.5 text-base leading-none font-black text-[#e53935]" aria-hidden="true">*</span>}
              </button>
            ))}
            <TwoColors main={color} second={color2} slot={slot} onSlot={setSlot} onSwap={swap} />
          </div>

          {/* Canvas, with the pieces on top */}
          <div ref={frame} className="min-h-0 p-3 flex items-center justify-center bg-[repeating-conic-gradient(#eef0f7_0_25%,#ffffff_0_50%)] [background-size:24px_24px]">
            <div className="relative" style={{ width: W * fit, height: H * fit }} onDragOver={(e) => e.preventDefault()} onDrop={dropIn}>
              <canvas ref={canvas} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
                aria-label={t('studio.canvas', { piece: piece.label })} className="w-full h-full border-bold border-border bg-transparent touch-none cursor-crosshair" style={{ borderRadius: round ? '50%' : 12 }} />
              <div className="absolute inset-0 overflow-hidden" style={{ pointerEvents: tool === 'move' ? 'auto' : 'none', borderRadius: round ? '50%' : 12 }} onPointerDown={() => setSel(null)} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
                {guides.x !== undefined && <span className="absolute top-0 bottom-0 border-l-[2px] border-dashed border-danger pointer-events-none" style={{ left: guides.x * fit }} aria-hidden="true" />}
                {guides.y !== undefined && <span className="absolute left-0 right-0 border-t-[2px] border-dashed border-danger pointer-events-none" style={{ top: guides.y * fit }} aria-hidden="true" />}
                {objs.map((o) => (
                  <div key={o.id} role="button" tabIndex={-1} aria-label={t('studio.piece', { what: o.kind === 'text' ? o.text ?? '' : o.label })} aria-pressed={sel === o.id}
                    onPointerDown={(e) => grab(e, o, 'move')}
                    className={`absolute touch-none select-none ${tool === 'move' ? 'cursor-move' : ''}`}
                    style={{ left: o.x * fit, top: o.y * fit, transform: `translate(-50%, -50%) rotate(${o.rot}deg)${o.flip ? ' scaleX(-1)' : ''}`, ...(o.kind === 'text' ? {} : { width: o.size * fit, height: o.size * fit }) }}>
                    {o.kind === 'text'
                      ? <span className="block whitespace-nowrap leading-none" style={{ fontSize: o.size * fit, fontFamily: THEME_FONTS[o.font ?? 'Grow Year'], color: o.color }}>{o.text}</span>
                      : <img src={svgUrl(objSvg(o))} alt="" draggable={false} className="w-full h-full pointer-events-none" />}
                  </div>
                ))}
              </div>
              {/* A background shows where the game board will sit, on top of
                  the drawing but never in it (teacher, 2026-12-04). */}
              <ZonesOverlay piece={piece} opacity={0.82} className="rounded-[12px]" />
              {/* The setting's red line, over the picture and never in it. */}
              {spec && line && line.length > 0 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${W} ${H}`} aria-label={t('studio.setting.line', { setting: spec.label })} role="img" data-setting-line>
                  <polyline points={line.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#ffffff" strokeWidth={Math.max(10, Math.min(W, H) * 0.028)} strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
                  <polyline points={line.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#e53935" strokeWidth={Math.max(6, Math.min(W, H) * 0.016)} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {/* Handles for the chosen piece, outside the clip so they stay reachable. */}
              {selected && tool === 'move' && (
                <div className="absolute pointer-events-none" style={{ left: selected.x * fit, top: selected.y * fit, transform: `translate(-50%, -50%) rotate(${selected.rot}deg)`, width: (selected.kind === 'text' ? selected.size * Math.max(2, (selected.text?.length ?? 1) * 0.6) : selected.size) * fit, height: selected.size * fit }}>
                  <div className="absolute -inset-1 border-bold border-dashed border-border rounded-md" />
                  <button type="button" aria-label={t('studio.resize')} className={`${handle} pointer-events-auto -right-5 -bottom-5 cursor-nwse-resize`} onPointerDown={(e) => grab(e, selected, 'size')} onPointerMove={drag} onPointerUp={drop}><ArrowsOutSimple weight="bold" size={16} /></button>
                  <button type="button" aria-label={t('studio.turn')} className={`${handle} pointer-events-auto left-1/2 -translate-x-1/2 -top-12 cursor-grab`} onPointerDown={(e) => grab(e, selected, 'turn')} onPointerMove={drag} onPointerUp={drop}><ArrowClockwise weight="bold" size={16} /></button>
                </div>
              )}
            </div>
          </div>

          {/* Options: collapsible and searchable */}
          <div className="min-h-0 max-h-[38dvh] lg:max-h-none overflow-y-auto p-2 border-t-[2px] lg:border-t-0 lg:border-l-[2px] border-border-soft grid gap-2 content-start">
            {selected && (
              <Section title={t('studio.selected', { what: selected.kind === 'text' ? t('studio.tool.text') : selected.label })} open>
                {selected.kind === 'text' && (
                  <>
                    <label className="grid gap-1 font-bold text-sm">{t('studio.words')}
                      <input value={selected.text ?? ''} maxLength={40} onChange={(e) => update(selected.id, { text: e.target.value })} className="min-h-11 px-3 rounded-input border-std border-border font-bold" />
                    </label>
                    <label className="grid gap-1 font-bold text-sm">{t('builder.font')}
                      <select value={selected.font} onChange={(e) => update(selected.id, { font: e.target.value as FontName })} className="min-h-11 px-2 rounded-input border-std border-border font-bold bg-surface">
                        {APPROVED_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </label>
                  </>
                )}
                {selected.kind === 'shape' && (
                  <div className="grid gap-1">
                    <label className="grid gap-1 font-bold text-sm">{(selected.strokeW ?? 4) > 0 ? t('studio.outline', { n: selected.strokeW ?? 4 }) : t('studio.noOutline')}
                      <input type="range" className="gamify-slider w-full" style={sliderFill(selected.strokeW ?? 4, 0, 14)} min={0} max={14} value={selected.strokeW ?? 4} onChange={(e) => { const w = Number(e.target.value); setOutline(w); update(selected.id, { strokeW: w }); }} />
                    </label>
                    <div className="flex items-center gap-1.5">
                      <IconButton label={t('studio.outlineColor')} onClick={() => setSlot('second')}><span className="w-6 h-6 rounded-full border-[4px]" style={{ borderColor: selected.stroke ?? '#000000' }} /></IconButton>
                      <IconButton label={t('studio.removeOutline')} onClick={() => { remember(); setOutline(0); update(selected.id, { strokeW: 0 }); }}><Prohibit weight="bold" size={20} /></IconButton>
                    </div>
                  </div>
                )}
                <label className="grid gap-1 font-bold text-sm">{t('studio.pieceSize')}
                  <input type="range" className="gamify-slider w-full" style={sliderFill(selected.size, 12, Math.max(W, H))} min={12} max={Math.max(W, H)} value={selected.size} onChange={(e) => update(selected.id, { size: Number(e.target.value) })} />
                </label>
                <label className="grid gap-1 font-bold text-sm">{t('studio.turnBy', { deg: ((selected.rot % 360) + 360) % 360 })}
                  <input type="range" className="gamify-slider w-full" style={sliderFill(((selected.rot + 180) % 360 + 360) % 360 - 180, -180, 180)} min={-180} max={180} value={((selected.rot + 180) % 360 + 360) % 360 - 180} onChange={(e) => update(selected.id, { rot: Number(e.target.value) })} />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <IconButton label={t('studio.flip')} onClick={() => { remember(); update(selected.id, { flip: !selected.flip }); }}><ArrowsLeftRight weight="bold" size={20} /></IconButton>
                  <IconButton label={t('studio.front')} onClick={() => layer(selected.id, 'front')}><ArrowFatLinesUp weight="bold" size={20} /></IconButton>
                  <IconButton label={t('studio.back')} onClick={() => layer(selected.id, 'back')}><ArrowFatLinesDown weight="bold" size={20} /></IconButton>
                  <IconButton label={t('studio.copy')} onClick={() => copy(selected)}><CopySimple weight="bold" size={20} /></IconButton>
                  <IconButton variant="danger" label={t('studio.delete')} onClick={() => remove(selected.id)}><Trash weight="bold" size={20} /></IconButton>
                </div>
              </Section>
            )}
            {spec && (
              <Section title={t('studio.setting.title', { setting: spec.label })} open={tool === 'setting'}>
                <p className="text-sm font-semibold">{spec.hint}</p>
                <p className={`text-sm font-bold ${lineOk ? '' : 'text-[#b71c1c]'}`} role="status">{lineOk ? t('studio.setting.done', { setting: spec.label.toLowerCase() }) : t('studio.setting.todo')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {tool !== 'setting' && <Button size="sm" onClick={() => { setTool('setting'); setSel(null); }}><PencilLine weight="bold" size={16} color="#e53935" />{t('studio.tool.setting')}</Button>}
                  {line && <Button size="sm" onClick={() => setLine(null)}><Trash weight="bold" size={16} />{t('studio.setting.clear', { setting: spec.label.toLowerCase() })}</Button>}
                </div>
              </Section>
            )}
            <Section title={t('studio.color')} open>
              <p className="text-xs font-bold text-muted">{t(slot === 'main' ? 'studio.pickingMain' : 'studio.pickingSecond')}</p>
              <div className="grid grid-cols-8 gap-1.5 max-w-[22rem]">
                {[...SWATCHES, 'custom', ...customs.filter((c) => !SWATCHES.includes(c))].map((c) => c === 'custom' ? (
                  // The rainbow button opens any color; the ones made show up after it.
                  <button key="custom" type="button" onClick={() => picker.current?.click()} aria-label={t('studio.customColor')} data-tip={t('studio.customColor')}
                    className="aspect-square rounded-full p-[3px]" style={{ background: 'conic-gradient(#ff3b3b, #ffb13b, #f9f33b, #3bd16f, #3bb8ff, #6a5cff, #e23bff, #ff3b3b)' }}>
                    <span className="w-full h-full rounded-full bg-surface flex items-center justify-center"><Plus weight="bold" size={16} /></span>
                  </button>
                ) : (
                  <button key={c} type="button" onClick={() => pickColor(c)} aria-label={c} aria-pressed={(slot === 'main' ? color : color2) === c}
                    className={`aspect-square rounded-full border-std ${(slot === 'main' ? color : color2) === c ? 'border-border ring-4 ring-accent' : 'border-border-soft'}`} style={{ background: c }} />
                ))}
              </div>
              <input ref={picker} type="color" value={slot === 'main' ? color : color2} onChange={(e) => pickColor(e.target.value)} className="sr-only" tabIndex={-1} aria-hidden="true" />
            </Section>
            <Section title={t('studio.brush')} open={tool === 'brush' || tool === 'eraser' || tool === 'restore'}>
              <div role="radiogroup" aria-label={t('studio.brushKind')} className="grid grid-cols-2 gap-1.5">
                {(['pen', 'marker', 'crayon', 'spray'] as const).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={brush === k} onClick={() => { setBrush(k); setTool('brush'); }}
                    className={`min-h-11 rounded-input border-std font-bold text-sm ${brush === k && tool === 'brush' ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>{t(`studio.brush.${k}`)}</button>
                ))}
              </div>
              <label className="grid gap-1 font-bold text-sm">{t('studio.size', { size })}
                <input type="range" className="gamify-slider w-full" style={sliderFill(size, 1, Math.round(Math.min(W, H) * 0.15))} min={1} max={Math.round(Math.min(W, H) * 0.15)} value={size} onChange={(e) => setSize(Number(e.target.value))} />
              </label>
            </Section>
            <Section title={t('studio.stickers')} open={tool === 'sticker'}>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('studio.search')} aria-label={t('studio.search')}
                className="min-h-11 px-3 rounded-input border-std border-border font-bold" />
              <div role="radiogroup" aria-label={t('studio.shelves')} className="flex flex-wrap gap-1">
                {['all', ...SHELVES.map(([k]) => k), 'things'].map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={shelf === k} onClick={() => setShelf(k)}
                    className={`min-h-9 px-2.5 rounded-pill border-std font-bold text-xs ${shelf === k ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>{t(`studio.shelf.${k}` as StringKey)}</button>
                ))}
              </div>
              <div className="grid grid-cols-6 gap-1">
                {found.map(([name, I]) => (
                  <button key={name} type="button" draggable aria-label={name} aria-pressed={sticker?.label === name} onClick={(e) => pickSticker(e, name, true)} onDragStart={(e) => dragOut(e, name, true)}
                    className={`aspect-square rounded-input border-std flex items-center justify-center ${sticker?.label === name ? 'border-border bg-butter' : 'border-transparent'}`}><I weight="fill" size={28} /></button>
                ))}
              </div>
              {found.length === 0 && <p className="text-sm font-bold text-muted">{t('studio.noStickers')}</p>}
              <p className="text-xs font-semibold text-muted">{t('studio.stickerHint')}</p>
            </Section>
            {!simple && <Section title={t('studio.shapes')} open={tool === 'shape'}>
              <div role="radiogroup" aria-label={t('studio.shapes')} className="grid grid-cols-5 gap-1.5">
                {(Object.keys(SHAPE_SVG) as ShapeKind[]).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={shape === k && tool === 'shape'} aria-label={t(`studio.shape.${k}`)} onClick={() => { setShape(k); setTool('shape'); }}
                    className={`min-h-12 rounded-input border-std flex items-center justify-center ${shape === k && tool === 'shape' ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>
                    <img src={svgUrl(svgDoc(SHAPE_SVG[k](color, color2, outline)))} alt="" className="w-7 h-7" />
                  </button>
                ))}
              </div>
              <p className="text-xs font-semibold text-muted">{t('studio.shapeHint')}</p>
            </Section>}
            <Section title={t('studio.textures')}>
              <div className="grid grid-cols-3 gap-1.5">
                {BACKDROPS.map((b) => (
                  <button key={b.id} type="button" onClick={() => backdrop(b)} className="min-h-14 rounded-input border-std border-border font-bold text-xs text-left p-1.5 flex items-end"
                    style={{ background: `linear-gradient(180deg, ${b.stops.join(', ')})`, color: b.id === 'night' || b.id === 'ocean' ? '#ffffff' : '#000000' }}>{t(`studio.bg.${b.id}` as StringKey)}</button>
                ))}
              </div>
              <p className="text-xs font-bold">{t('studio.patterns')}</p>
              <div className="grid grid-cols-6 gap-1.5">
                {PATTERNS.map((p) => (
                  <button key={p} type="button" onClick={() => pattern(p)} aria-label={t(`studio.pattern.${p}` as StringKey)} data-tip={t(`studio.pattern.${p}` as StringKey)}
                    className="aspect-square rounded-input border-std border-border overflow-hidden" style={{ background: color2 }}>
                    <PatternSwatch kind={p} ink={color} />
                  </button>
                ))}
              </div>
              <p className="text-xs font-bold">{t('studio.myGradient')}</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => gradient(false)} aria-label={t('studio.gradientDown')} data-tip={t('studio.gradientDown')} className="min-h-12 rounded-input border-std border-border" style={{ background: `linear-gradient(180deg, ${color}, ${color2})` }} />
                <button type="button" onClick={() => gradient(true)} aria-label={t('studio.gradientAcross')} data-tip={t('studio.gradientAcross')} className="min-h-12 rounded-input border-std border-border" style={{ background: `linear-gradient(90deg, ${color}, ${color2})` }} />
              </div>
              <p className="text-xs font-semibold text-muted">{t('studio.texturesHint')}</p>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
  // Opens itself when its tool is picked; only the person closes it.
  const [isOpen, setOpen] = useState(open);
  useEffect(() => { if (open) setOpen(true); }, [open]);
  return (
    <details open={isOpen} onToggle={(e) => setOpen(e.currentTarget.open)} className="rounded-input border-std border-border-soft bg-surface group">
      <summary className="min-h-11 px-3 flex items-center font-bold cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{title}</span><span aria-hidden="true" className="motion-safe:transition-transform group-open:rotate-90">▸</span>
      </summary>
      <div className="p-2 pt-0 grid gap-2">{children}</div>
    </details>
  );
}

function loadSvg(svg: string): Promise<HTMLImageElement> {
  const withNs = svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(withNs)}`;
  });
}

// Fill bucket: fills the touching area of the same color (with a little
// give, so soft edges from the brush fill too).
export function floodFill(c: CanvasRenderingContext2D, w: number, h: number, x: number, y: number, hex: string, tolerance = 40) {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const img = c.getImageData(0, 0, w, h);
  const d = img.data;
  const fill = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255];
  const i0 = (y * w + x) * 4;
  const start = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]];
  if (start.every((v, k) => Math.abs(v - fill[k]) < 2)) return;
  const near = (i: number) => Math.abs(d[i] - start[0]) + Math.abs(d[i + 1] - start[1]) + Math.abs(d[i + 2] - start[2]) + Math.abs(d[i + 3] - start[3]) <= tolerance * 2;
  const seen = new Uint8Array(w * h);
  const stack = [x, y];
  while (stack.length) {
    const py = stack.pop()!, px0 = stack.pop()!;
    let px = px0;
    while (px >= 0 && !seen[py * w + px] && near((py * w + px) * 4)) px--;
    px++;
    let up = false, down = false;
    while (px < w && !seen[py * w + px] && near((py * w + px) * 4)) {
      const i = (py * w + px) * 4;
      seen[py * w + px] = 1;
      d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; d[i + 3] = 255;
      if (py > 0) { const u = !seen[(py - 1) * w + px] && near(((py - 1) * w + px) * 4); if (u && !up) { stack.push(px, py - 1); } up = u; }
      if (py < h - 1) { const dn = !seen[(py + 1) * w + px] && near(((py + 1) * w + px) * 4); if (dn && !down) { stack.push(px, py + 1); } down = dn; }
      px++;
    }
  }
  c.putImageData(img, 0, 0);
}

// WCAG contrast ratio between a hex color and an RGB background.
function contrast(hex: string, bg: number[]): number {
  const lum = (rgb: number[]) => { const [r, g, b] = rgb.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const fg = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [a, b] = [lum(fg), lum(bg)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Two overlapping squares, like a paint app: the front one is the main color
// (brush, fill, pieces), the back one the second color (shape outlines).
function TwoColors({ main, second, slot, onSlot, onSwap }: { main: string; second: string; slot: 'main' | 'second'; onSlot: (s: 'main' | 'second') => void; onSwap: () => void }) {
  const sq = 'absolute w-9 h-9 rounded-input border-bold border-border';
  return (
    <div className="relative shrink-0 w-[4.5rem] h-16 self-center" role="group" aria-label={t('studio.twoColors')}>
      <button type="button" onClick={() => onSlot('second')} aria-label={t('studio.secondColor', { color: second })} aria-pressed={slot === 'second'} data-tip={t('studio.secondColorTip')}
        className={`${sq} right-1 bottom-1 ${slot === 'second' ? 'ring-4 ring-accent' : ''}`} style={{ background: second }} />
      <button type="button" onClick={() => onSlot('main')} aria-label={t('studio.mainColor', { color: main })} aria-pressed={slot === 'main'} data-tip={t('studio.mainColorTip')}
        className={`${sq} left-1 top-0 z-10 ${slot === 'main' ? 'ring-4 ring-accent' : ''}`} style={{ background: main }} />
      <button type="button" onClick={onSwap} aria-label={t('studio.swapColors')} data-tip={t('studio.swapColors')}
        className="absolute right-0 top-0 w-6 h-6 rounded-full bg-surface border-std border-border flex items-center justify-center"><ArrowsLeftRight weight="bold" size={12} /></button>
    </div>
  );
}

// A small picture of a pattern for its button.
function PatternSwatch({ kind, ink }: { kind: Pattern; ink: string }) {
  const p = { stroke: ink, strokeWidth: 3, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
      {kind === 'dots' && [6, 18].flatMap((x) => [6, 18].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.6} fill={ink} />))}
      {kind === 'stripes' && <path d="M-4 12 L12 -4 M0 24 L24 0 M12 28 L28 12" {...p} />}
      {kind === 'checks' && <path d="M0 0h12v12H0zM12 12h12v12H12z" fill={ink} />}
      {kind === 'waves' && <path d="M0 8 Q6 2 12 8 T24 8 M0 18 Q6 12 12 18 T24 18" {...p} />}
      {kind === 'grid' && <path d="M8 0V24M16 0V24M0 8H24M0 16H24" {...p} strokeWidth={1.6} />}
      {kind === 'confetti' && <path d="M4 6l3 4M16 4l-2 4M10 15l4 2M19 16l2 4M5 19l3-2" {...p} />}
    </svg>
  );
}
