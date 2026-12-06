import type { Platform } from './plan';

// Default posting rhythm for the one-week launch campaign (owner, 2026-12-06,
// queue 326: "set default post frequencies and then I can customize or the
// marketing team will customize ... minimum of one video a day [on TikTok]
// ... one week long campaign that will start on launch of Gamify and the beta
// test and early launch sale").
//
// TO CONFIRM: the Trend Researcher (2026-12-06) could only read search
// summaries of Sprout Social (2025-2026 best times, education page), Hootsuite
// (posting frequency, 2025 education benchmarks), Buffer (frequency guide) and
// Tailwind (Pinterest schedule); the pages themselves were blocked by this
// session's network. The windows below follow those summaries plus teacher
// hours (before school, right after school, evenings, Sunday planning), and
// the launch-week volume is the team's judgment. Re-check once the pages can be
// opened, then replace with week-one data (the adaptive engine, queue 327).
export interface Rhythm {
  platform: Platform | 'email';
  perWeek: number; // posts (or emails) in the launch week
  minPerDay?: number; // TikTok: at least one video every day (owner)
  formats: string; // the split, in words
  days: string[]; // best first
  times: string[]; // HH:MM Eastern
  why: string;
}

export const DEFAULT_RHYTHM: Rhythm[] = [
  { platform: 'tiktok', perWeek: 10, minPerDay: 1, formats: '1 video every day, 2 on Tuesday to Thursday', days: ['Thursday', 'Wednesday', 'Tuesday', 'Saturday'], times: ['07:00', '15:30', '18:00', '20:30'],
    why: 'Sprout Social 2026 summary: Tuesday to Thursday afternoons; Hootsuite 2025 summary: Thursday mornings and Saturday midday. One a day is your minimum and above their floor of 3 to 5 a week.' },
  { platform: 'instagram', perWeek: 10, formats: '5 Reels, 2 carousels, plus 2 to 3 Story frames every day', days: ['Wednesday', 'Tuesday', 'Thursday', 'Monday'], times: ['06:30', '11:00', '15:45', '20:00'],
    why: 'Sprout Social 2025 summary: Monday to Thursday, late morning to mid-afternoon; Buffer and Hootsuite summaries: 3 to 5 feed posts a week, raised for launch week. 6:30, 3:45 and 8 pm are teacher hours.' },
  { platform: 'facebook', perWeek: 7, formats: '3 Reels, 2 picture posts, 2 link posts', days: ['Wednesday', 'Thursday', 'Tuesday', 'Monday'], times: ['10:00', '12:00', '19:30'],
    why: 'Sprout Social education page summary: weekdays 10 am to noon, Wednesday and Thursday best, weekends weakest; Buffer and Hootsuite summaries: 1 to 2 a day.' },
  { platform: 'pinterest', perWeek: 10, formats: '3 video pins, 7 picture pins', days: ['Sunday', 'Saturday', 'Monday', 'Tuesday'], times: ['20:00', '21:00', '10:00'],
    why: 'Tailwind and vendor summaries: weekday evenings 8 to 11 pm and weekend mornings. Sunday first is judgment: teachers plan the week on Sunday.' },
  { platform: 'email', perWeek: 4, formats: 'Launch and sale (day 1), beta invite and demo (day 3), Sunday reminder (day 6), "sale ends tonight" (day 7, resent at 3:30 pm to those who did not open)', days: ['Tuesday', 'Thursday', 'Sunday', 'Monday'], times: ['06:30', '19:00', '15:30'],
    why: 'Teacher email surveys (Agile Education Marketing; Databox) summaries: before 7:30 am, at lunch, or after 5:30 pm. The count of 4 is judgment.' },
];

// The launch week, day by day (day 1 = launch day). Each line is what goes out
// on each platform; TikTok has at least one video every day.
export interface LaunchDay { day: number; theme: string; plan: Partial<Record<Rhythm['platform'], string>> }
export const LAUNCH_WEEK: LaunchDay[] = [
  { day: 1, theme: 'Launch', plan: { instagram: 'Reel + carousel + Stories', facebook: 'Reel + launch post', tiktok: '2 videos', pinterest: '2 pins', email: 'Launch and sale' } },
  { day: 2, theme: 'Beta call', plan: { instagram: 'Reel + Stories', facebook: 'Beta post', tiktok: '2 videos', pinterest: '1 pin' } },
  { day: 3, theme: 'Demo', plan: { instagram: 'Carousel + Stories', facebook: 'Reel', tiktok: '2 videos', pinterest: '1 pin', email: 'Beta invite and demo' } },
  { day: 4, theme: 'Sale reminder', plan: { instagram: 'Reel + Stories', facebook: 'Sale post', tiktok: '1 video', pinterest: '1 pin' } },
  { day: 5, theme: 'Weekend', plan: { instagram: 'Stories', tiktok: '1 video', pinterest: '2 pins' } },
  { day: 6, theme: 'Sunday planning', plan: { instagram: 'Reel + Stories', facebook: 'Reel', tiktok: '1 video', pinterest: '2 pins', email: 'Sunday reminder' } },
  { day: 7, theme: 'Sale ends', plan: { instagram: 'Reel + carousel + Stories', facebook: '"Last day" post + link', tiktok: '1 video', pinterest: '1 pin', email: '"Sale ends tonight" + resend' } },
];

export type RhythmEdits = Partial<Record<Rhythm['platform'], Partial<Pick<Rhythm, 'perWeek' | 'times' | 'days'>>>>;
export function rhythmWith(edits: RhythmEdits): Rhythm[] {
  return DEFAULT_RHYTHM.map((r) => {
    const e = edits[r.platform] ?? {};
    const perWeek = Math.max(r.minPerDay ? r.minPerDay * 7 : 0, e.perWeek ?? r.perWeek);
    return { ...r, ...e, perWeek };
  });
}
