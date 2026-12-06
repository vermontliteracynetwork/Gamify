-- Question Tracker is never stored as its old id 'star-quiz' (owner,
-- 2026-12-06). Renames it in every saved row. Safe to run more than once.
-- Until this runs, the app already reads the old id as 'question-tracker'.
update public.question_log set game_id = 'question-tracker' where game_id = 'star-quiz';
update public.game_codes set game_id = 'question-tracker' where game_id = 'star-quiz';
update public.game_codes set settings = replace(settings::text, 'star-quiz', 'question-tracker')::jsonb where settings::text like '%star-quiz%';
update public.themes set game_id = 'question-tracker' where game_id = 'star-quiz';
update public.teacher_settings set data = replace(data::text, 'star-quiz', 'question-tracker')::jsonb where data::text like '%star-quiz%';
update public.students set settings = replace(settings::text, 'star-quiz', 'question-tracker')::jsonb where settings::text like '%star-quiz%';
