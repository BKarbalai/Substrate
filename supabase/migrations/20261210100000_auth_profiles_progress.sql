create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  last_study_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_id, lesson_id)
);

create table if not exists public.course_lessons (
  course_id text not null,
  lesson_id text not null,
  lesson_order integer not null check (lesson_order > 0),
  xp integer not null check (xp > 0),
  status text not null check (status in ('available', 'coming soon')),
  primary key (course_id, lesson_id)
);

-- Remove the previous prototype lesson IDs so the catalog matches the
-- Complete Course Material (v1.0) lesson IDs in digital-logic.js.
delete from public.course_lessons
where course_id = 'digital-logic'
  and lesson_id in (
    'bits-and-basic-gates', 'other-logic-gates', 'truth-tables-and-circuits',
    'de-morgan-complements-duality', 'simplification-redundancy',
    'forms-checkpoint-1', 'two-three-variable-kmaps', 'dont-cares-and-pos-kmaps',
    'word-problems', 'checkpoint-2'
  );

insert into public.course_lessons (course_id, lesson_id, lesson_order, xp, status)
values
  ('digital-logic', 'bits-and-binary-numbers', 1, 25, 'available'),
  ('digital-logic', 'and-or-not-gates', 2, 25, 'available'),
  ('digital-logic', 'nand-nor-xor-xnor', 3, 25, 'available'),
  ('digital-logic', 'truth-tables-and-reading-circuits', 4, 25, 'coming soon'),
  ('digital-logic', 'basic-laws', 5, 25, 'coming soon'),
  ('digital-logic', 'de-morgan-and-complements', 6, 25, 'coming soon'),
  ('digital-logic', 'simplification', 7, 25, 'coming soon'),
  ('digital-logic', 'minterms-and-sop', 8, 25, 'coming soon'),
  ('digital-logic', 'maxterms-and-pos', 9, 25, 'coming soon'),
  ('digital-logic', 'converting-between-forms', 10, 25, 'coming soon'),
  ('digital-logic', 'three-variable-kmaps', 11, 25, 'coming soon'),
  ('digital-logic', 'four-variable-kmaps', 12, 25, 'coming soon'),
  ('digital-logic', 'majority-vote-project', 13, 25, 'coming soon'),
  ('digital-logic', 'dont-cares-pos-kmaps', 14, 25, 'coming soon'),
  ('digital-logic', 'word-problems-to-logic', 15, 25, 'coming soon'),
  ('digital-logic', 'duality-and-counting-tricks', 16, 25, 'coming soon'),
  ('digital-logic', 'venn-diagrams', 17, 25, 'coming soon'),
  ('digital-logic', 'positive-negative-logic', 18, 25, 'coming soon')
on conflict (course_id, lesson_id) do update
set lesson_order = excluded.lesson_order, xp = excluded.xp, status = excluded.status;

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.course_lessons enable row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.progress from anon, authenticated;
revoke all on table public.course_lessons from anon, authenticated;
grant select on table public.profiles to authenticated;
grant select on table public.progress to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can read their own progress" on public.progress;
create policy "Users can read their own progress"
  on public.progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Learner'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

insert into public.profiles (id, name)
select
  users.id,
  coalesce(
    nullif(btrim(users.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
    'Learner'
  )
from auth.users as users
on conflict (id) do nothing;

create or replace function public.complete_lesson(p_course_id text, p_lesson_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  lesson_xp integer;
  requested_lesson_order integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select lessons.xp, lessons.lesson_order
  into lesson_xp, requested_lesson_order
  from public.course_lessons as lessons
  where lessons.course_id = p_course_id
    and lessons.lesson_id = p_lesson_id
    and lessons.status = 'available';

  if lesson_xp is null then
    raise exception 'Lesson is not available';
  end if;

  if exists (
    select 1
    from public.course_lessons as previous_lesson
    where previous_lesson.course_id = p_course_id
      and previous_lesson.lesson_order < requested_lesson_order
      and previous_lesson.status = 'available'
      and not exists (
        select 1
        from public.progress as completed
        where completed.user_id = current_user_id
          and completed.course_id = previous_lesson.course_id
          and completed.lesson_id = previous_lesson.lesson_id
      )
  ) then
    raise exception 'Complete earlier available lessons first';
  end if;

  insert into public.progress (user_id, course_id, lesson_id)
  values (current_user_id, p_course_id, p_lesson_id)
  on conflict (user_id, course_id, lesson_id) do nothing;

  if not found then
    return false;
  end if;

  update public.profiles
  set
    xp = xp + lesson_xp,
    streak = case
      when last_study_date = current_date then streak
      when last_study_date = current_date - 1 then streak + 1
      else 1
    end,
    last_study_date = current_date
  where id = current_user_id;

  return true;
end;
$$;

revoke all on function public.complete_lesson(text, text) from public, anon;
grant execute on function public.complete_lesson(text, text) to authenticated;

-- Python from the Ground Up lessons (python-course.js)
insert into public.course_lessons (course_id, lesson_id, lesson_order, xp, status)
values
  ('python', 'your-first-program', 1, 25, 'available'),
  ('python', 'reading-error-messages', 2, 25, 'available'),
  ('python', 'variables-and-types', 3, 25, 'available'),
  ('python', 'strings-and-f-strings', 4, 25, 'available'),
  ('python', 'formatting-a-receipt', 5, 25, 'available'),
  ('python', 'booleans', 6, 25, 'available'),
  ('python', 'if-elif-and-else', 7, 25, 'available'),
  ('python', 'for-loops', 8, 25, 'available'),
  ('python', 'while-loops', 9, 25, 'available'),
  ('python', 'nested-loops-break-and-continue', 10, 25, 'available'),
  ('python', 'defining-and-calling-functions', 11, 25, 'available'),
  ('python', 'parameters-and-arguments', 12, 25, 'available'),
  ('python', 'return-values', 13, 25, 'available'),
  ('python', 'scope', 14, 25, 'available'),
  ('python', 'splitting-a-problem-into-functions', 15, 25, 'available'),
  ('python', 'returning-early', 16, 25, 'available'),
  ('python', 'loops-inside-functions', 17, 25, 'available'),
  ('python', 'lists', 18, 25, 'available'),
  ('python', 'slicing-and-list-methods', 19, 25, 'available'),
  ('python', 'tuples-and-unpacking', 20, 25, 'available'),
  ('python', 'dictionaries', 21, 25, 'available'),
  ('python', 'sets', 22, 25, 'available'),
  ('python', 'searching-filtering-and-totaling', 23, 25, 'available'),
  ('python', 'lists-inside-lists', 24, 25, 'available'),
  ('python', 'writing-readable-code', 25, 25, 'available'),
  ('python', 'handling-exceptions', 26, 25, 'available'),
  ('python', 'reading-and-writing-files', 27, 25, 'available'),
  ('python', 'debugging-step-by-step', 28, 25, 'available'),
  ('python', 'unwritten-rules-of-safe-code', 29, 25, 'available'),
  ('python', 'midpoint-project-build-your-own-tool', 30, 25, 'available'),
  ('python', 'classes-and-objects', 31, 25, 'available'),
  ('python', 'methods', 32, 25, 'available'),
  ('python', 'the-str-method', 33, 25, 'available'),
  ('python', 'inheritance', 34, 25, 'available'),
  ('python', 'composition-and-dataclasses', 35, 25, 'available'),
  ('python', 'imports-and-the-standard-library', 36, 25, 'available'),
  ('python', 'importing-specific-names', 37, 25, 'available'),
  ('python', 'writing-your-own-module', 38, 25, 'available'),
  ('python', 'pip-and-virtual-environments', 39, 25, 'available'),
  ('python', 'organizing-a-project', 40, 25, 'available'),
  ('python', 'assert', 41, 25, 'available'),
  ('python', 'pytest', 42, 25, 'available'),
  ('python', 'testing-edge-cases', 43, 25, 'available'),
  ('python', 'writing-tests-first', 44, 25, 'available'),
  ('python', 'testing-a-larger-problem', 45, 25, 'available'),
  ('python', 'big-o-basics', 46, 25, 'available'),
  ('python', 'stacks', 47, 25, 'available'),
  ('python', 'queues', 48, 25, 'available'),
  ('python', 'linked-lists', 49, 25, 'available'),
  ('python', 'hash-tables', 50, 25, 'available'),
  ('python', 'trees', 51, 25, 'available'),
  ('python', 'graphs-and-breadth-first-search', 52, 25, 'available'),
  ('python', 'list-comprehensions', 53, 25, 'available'),
  ('python', 'dictionary-and-set-comprehensions', 54, 25, 'available'),
  ('python', 'map-filter-and-lambda', 55, 25, 'available'),
  ('python', 'generators', 56, 25, 'available'),
  ('python', 'generator-pipelines', 57, 25, 'available'),
  ('python', 'final-project-make-something-of-your-own', 58, 25, 'available')
on conflict (course_id, lesson_id) do update
set lesson_order = excluded.lesson_order, xp = excluded.xp, status = excluded.status;
