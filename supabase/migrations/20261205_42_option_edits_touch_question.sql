-- 2026-12-05 · A change to a question's answer options counts as a change to the question (42).
-- Safe to run twice. Applied by the "Apply database migrations" workflow.
--
-- wassce_public_questions shows each question with its options, and its
-- updated_at is the question's. Until now, adding, editing or deleting an
-- option left the question's updated_at alone. Two things rely on it:
--
--   the build snapshot   (scripts/build-cache/snapshot.mjs) downloads a
--                        question's text and options again only when its
--                        updated_at changes. This is what keeps each deploy from
--                        downloading every question from Supabase again (the
--                        egress that used up the Free plan's allowance).
--   the sitemap          a questions page's lastmod is its newest question.
--
-- So: after an option is added, changed or removed, its question's updated_at
-- is set to now (the questions table's own set_updated_at trigger does the same).
--
-- To undo: drop trigger if exists options_touch_question on public.options;
--          drop function if exists public.options_touch_question();

begin;

create or replace function public.options_touch_question()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op in ('INSERT', 'UPDATE') then
    update public.questions set updated_at = now() where id = new.question_id;
  end if;
  if tg_op = 'DELETE' or (tg_op = 'UPDATE' and old.question_id is distinct from new.question_id) then
    update public.questions set updated_at = now() where id = old.question_id;
  end if;
  return null;
end $$;

comment on function public.options_touch_question() is
  'Trigger: an option added, changed or removed marks its question as changed (updated_at), for the build snapshot and the sitemap.';

drop trigger if exists options_touch_question on public.options;
create trigger options_touch_question
  after insert or update or delete on public.options
  for each row execute function public.options_touch_question();

commit;
