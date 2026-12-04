import type { SetDetails } from './setDetails';
// Gamify's data model (docs/product-plan.md, question engine and reports).
// Multiple choice only to start (decided 2026-10-24); other question kinds
// are added to the Question union later without changing existing data.

export interface MultipleChoiceQuestion {
  id: string;
  kind: 'mc';
  prompt: string;
  choices: string[];
  correctIndex: number;
  imageUrl?: string;
  imageAlt?: string;
  // Credit a picture's source asks for ("Photo by ... on Unsplash", "GIF via GIPHY").
  imageCredit?: string;
  // A still frame for GIFs (the GIFs: Still pictures setting).
  imageStill?: string;
  // A picture beside an answer's letter, by answer position (null = none).
  choiceImages?: (string | null)[];
  choiceAlts?: (string | null)[];
  // The teacher's own voice reading the question (a short recording), played
  // in place of the reading voice (market gaps, 2026-11-01).
  audioUrl?: string;
}

export type Question = MultipleChoiceQuestion;

// A short teach card shown before play (market gaps, 2026-11-01): a
// reminder of the skill, with an optional picture, read aloud.
export interface TeachCard { text: string; imageUrl?: string; imageAlt?: string }

export interface QuestionSet extends SetDetails {
  id: string;
  name: string;
  teachCard?: TeachCard;
  // The teacher's folder for this set (teacher, 2026-11-24: "folders and
  // editing question sets"). Missing = not in a folder.
  folder?: string;
  questions: Question[];
  ownerId: string;
  visibility: 'private' | 'public';
  createdAt: string;
  updatedAt: string;
}

export type PlayMode = 'live' | 'share' | 'solo' | 'versus';
export const ALL_MODES: PlayMode[] = ['live', 'share', 'solo', 'versus'];

export interface Classroom {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  // Play modes students in this class see (all plans). Missing = all four.
  allowedModes?: PlayMode[];
  // The Theme Builder design its sign-in pictures use (missing = built-in).
  signInThemeId?: string;
  // Old classes kept a fixed join code; codes now come from each activity
  // (teacher, 2026-10-31), so new classes leave this empty.
  joinCode?: string;
  // Students can design themes and send them for approval (student design mode).
  studentDesign?: boolean;
}

export interface Student {
  id: string;
  classroomId: string;
  name: string;
  // Two picture ids (the first sign-in design; the first is the default avatar).
  picturePassword: [string, string];
  // Sign-in (teacher, 2026-10-26): students tap their avatar, then type their
  // 4-digit PIN. The avatar is a built-in picture id, or (Plus and Pro) an
  // uploaded picture as a data URL. The teacher sets the PIN or rolls one.
  avatar?: string;
  pin?: string;
  // Narrows the class's modes for this one student (never widens them).
  allowedModes?: PlayMode[];
  // Question screen accommodations the teacher set (behind the teacher PIN):
  // read-first seconds, tries, shuffle and tools. Applied while they play.
  accommodations?: {
    readFirstSeconds?: number;
    triesPerQuestion?: 1 | 2 | 3 | 4;
    shuffleAnswers?: boolean;
    tools?: { listen: boolean; calculator: boolean; scratchpad: boolean; highlighter: boolean; timesTable: boolean };
  };
  // Small groups the teacher put this student in, by group name (approved
  // teacher portal 3b, 2026-11-25). Teacher-only: students never see them.
  groups?: string[];
  // The teacher's own dated notes on this student (portal 7c). Teacher-only.
  notes?: { at: string; text: string }[];
}

// A set assigned to a whole class (studentId absent) or to one student.
export interface SetAssignment {
  id: string;
  classroomId: string;
  setId: string;
  studentId?: string;
  starred: boolean;
  startsOn?: string;
  endsOn?: string;
  // Themes students pick from when they play this set (up to 10; missing = any).
  themeIds?: string[];
  // An assignment made in Create an Activity (owner, 2026-11-30: "Assignments
  // ... shows the create an activity style assignments. homework links should
  // have a home within assignments"): what kind, the game(s) and its code.
  kind?: AssignmentKind;
  gameId?: string;
  gameIds?: string[];
  code?: string;
  createdAt?: string;
}
// homework: a link played alone by a due date; code: a game students play on
// their own with a code; each: a class lobby with a game for each student;
// board: a choice board of games (in class or as homework).
export type AssignmentKind = 'homework' | 'code' | 'each' | 'board';

// A "Tell Gamify" report to the developer: bugs, game problems, ideas.
// Student reports never carry a name.
export interface FeedbackReport {
  id: string;
  at: string;
  kind: 'bug' | 'problem' | 'idea' | 'help' | 'beta' | 'quote' | 'affiliate'; // affiliate: a creator applying to the affiliate program; help: a teacher asking for support; beta: asking to join the beta; quote: a school asking for a quote
  details: string;
  where: string;
  role: 'teacher' | 'student';
  device: string;
  // The owner's answer to a help request (0012), seen by the teacher in Gamify.
  reply?: string;
  repliedAt?: string;
}

export type QuestionOutcome = 'right' | 'skipped' | 'left' | 'timeout';

// One row per question shown, in every game and mode (product plan 4C).
export interface QuestionLogEntry {
  id: string;
  at: string;
  classroomId?: string;
  studentId?: string;
  teamName?: string;
  gameId: string;
  mode: 'live' | 'share' | 'solo' | 'versus';
  setId?: string;
  prompt: string;
  answer: string;
  tries: string[];
  ms: number;
  outcome: QuestionOutcome;
}
