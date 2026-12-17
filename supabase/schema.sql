-- 단원 테이블을 만든다. 단원 이름은 중복할 수 없다.
create table subjects (
  id         bigint generated always as identity primary key,
  name       text not null unique,
  created_at timestamptz not null default now()
);

-- 오답 테이블을 만든다. 단원을 지우면 그 단원의 오답도 함께 지워지고, 제목은 1~100자로 제한한다.
create table notes (
  id             bigint generated always as identity primary key,
  subject_id     bigint not null references subjects(id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 100),
  question       text not null,
  my_answer      text,
  correct_answer text not null,
  explanation    text,
  reviewed       boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- 단원 테이블에 RLS 를 켠다. 정책은 만들지 않으므로 anon, authenticated 는 접근할 수 없다.
alter table subjects enable row level security;

-- 오답 테이블에 RLS 를 켠다.
alter table notes enable row level security;

-- 단원 4개를 넣는다.
insert into subjects (name) values ('파이썬 기초'), ('자료구조'), ('알고리즘'), ('웹 프로그래밍');

-- service_role 이 public 스키마를 사용할 수 있게 한다.
grant usage on schema public to service_role;

-- service_role 에 두 테이블의 모든 권한을 준다.
grant all on table public.subjects, public.notes to service_role;

-- service_role 이 id 시퀀스를 사용할 수 있게 한다.
grant usage, select on all sequences in schema public to service_role;
