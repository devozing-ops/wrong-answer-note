-- 단원 테이블을 만든다.
create table if not exists public.subjects (
  id   bigint generated always as identity primary key,
  name text not null
);

-- 오답 테이블을 만든다. subject_id 는 subjects.id 를 참조한다.
create table if not exists public.notes (
  id             bigint generated always as identity primary key,
  subject_id     bigint not null references public.subjects (id),
  title          text not null,
  question       text not null,
  my_answer      text,
  correct_answer text not null,
  explanation    text,
  reviewed       boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- 두 테이블에 RLS 를 켠다. 정책은 만들지 않으므로 anon, authenticated 는 접근할 수 없다.
alter table public.subjects enable row level security;
alter table public.notes enable row level security;

-- service_role 이 public 스키마를 사용할 수 있게 한다.
grant usage on schema public to service_role;

-- service_role 에 두 테이블의 모든 권한을 준다.
grant all on table public.subjects, public.notes to service_role;

-- service_role 이 id 시퀀스를 사용할 수 있게 한다.
grant usage, select on all sequences in schema public to service_role;

-- 단원 4개를 넣는다.
insert into public.subjects (name) values
  ('파이썬 기초'),
  ('자료구조'),
  ('알고리즘'),
  ('웹 프로그래밍');
