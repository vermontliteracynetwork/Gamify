import { createContext, useContext, type CSSProperties } from 'react';

// The question screen's background (owner, 2026-12-04): the theme designer's
// solid color or simple pattern, and a custom theme's frame picture around the
// card. ThemedPage provides it; the question card sits in the middle, so
// nothing is ever designed behind the card. Null off a themed page.
export interface QuestionGroundValue { style: CSSProperties; frame?: string }
export const QuestionGround = createContext<QuestionGroundValue | null>(null);
export const useQuestionGround = () => useContext(QuestionGround);

// The frame picture fills the screen behind the card.
export function QuestionFrame({ src }: { src?: string }) {
  if (!src) return null;
  return <img src={src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none" />;
}
