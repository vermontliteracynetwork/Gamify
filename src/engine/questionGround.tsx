import { createContext, useContext, type CSSProperties } from 'react';

// The question screen's background (owner, 2026-12-04): the theme's question
// background, an upload like every other piece, else its own color (themes
// saved earlier keep their color or pattern). ThemedPage provides it; the
// question card sits in the middle. Null off a themed page.
export interface QuestionGroundValue { style: CSSProperties; frame?: string }
export const QuestionGround = createContext<QuestionGroundValue | null>(null);
export const useQuestionGround = () => useContext(QuestionGround);

// The question background picture fills the screen behind the card (the
// name stays for the question screens that import it).
export function QuestionFrame({ src }: { src?: string }) {
  if (!src) return null;
  return <img src={src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none" />;
}
