import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../settings/SettingsContext';

// Every GIF on Gamify goes through this (teacher, 2026-11-23): it plays, or
// shows its first frame as a still picture when the GIFs setting (or Calm
// mode) says still. \`still\` can be a separate still image when the source
// has one (GIF services give a still version); otherwise the first frame is
// drawn from the GIF itself.
// A soft dashed box with a small picture drawn in it, in the platform colors.
const MISSING = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120"><rect x="3" y="3" width="154" height="114" rx="14" fill="#f1edff" stroke="#d6cff0" stroke-width="4" stroke-dasharray="10 8"/><g fill="none" stroke="#7d7696" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="56" y="40" width="48" height="40" rx="6"/><path d="M58 76l14-14 10 10 6-6 14 14"/></g><circle cx="92" cy="51" r="4" fill="#7d7696"/></svg>')}`;

export default function Gif({ src, still, alt, className = '' }: { src: string; still?: string; alt: string; className?: string }) {
  const { settings } = useSettings();
  // Only animated pictures (GIFs) pause; photos and drawings show as they are.
  const animated = /\.gif(\?|$)|giphy\.com|^data:image\/gif/i.test(src);
  const paused = animated && settings.gifs === 'still';
  const [frame, setFrame] = useState<string | null>(null);
  // A picture whose host is blocked (a school filter) or gone: a neat soft
  // box with a picture icon, never a broken-image icon, and the question
  // words stay readable beside it (queue 180).
  const [failed, setFailed] = useState('');
  const tried = useRef('');
  useEffect(() => {
    if (!paused || still || tried.current === src) return;
    tried.current = src;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d')?.drawImage(img, 0, 0);
        setFrame(c.toDataURL('image/png'));
      } catch { setFrame(null); }
    };
    img.src = src;
  }, [paused, src, still]);
  const shown = paused && (still || frame) ? (still ?? frame!) : src;
  // A blocked picture can fail before React hears the error event, so the
  // picture is also checked once it is on the page.
  const imgRef = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    const check = () => { if (el.complete && el.naturalWidth === 0) setFailed(shown); };
    check();
    el.addEventListener('error', check);
    return () => el.removeEventListener('error', check);
  }, [shown]);
  // The box is a picture itself, so it sizes exactly where the real one would.
  if (failed === shown) return <img src={MISSING} alt={alt || 'Picture'} data-picture-missing className={`${className} !object-fill`} />;
  if (paused && (still || frame)) return <img ref={imgRef} src={shown} alt={alt} className={className} onError={() => setFailed(shown)} />;
  // Still wanted but no still picture yet: show nothing moving, just a soft box.
  if (paused) return <span role="img" aria-label={alt} className={`inline-block bg-surface-2 ${className}`} />;
  return <img ref={imgRef} src={src} alt={alt} className={className} onError={() => setFailed(src)} />;
}
