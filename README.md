# 코딩 오답노트

코딩 수업에서 틀린 문제를 단원별로 기록하고 복습 여부를 관리하는 웹앱이다.

배포 주소: https://wrong-answer-note.vercel.app

## 해결하려는 문제와 사용자

코딩 수업에서 틀린 문제는 채점이 끝나면 다시 보지 않고 넘어가는 경우가 많다. 어떤 문제를 왜 틀렸는지 남아 있지 않으면 같은 실수를 반복한다. 이 앱은 틀린 문제와 내 답, 정답, 풀이를 한곳에 모으고 복습했는지를 표시해서 다시 볼 문제를 가려내게 한다.

사용자는 코딩을 배우는 학생과 정보 교사이다.

## 핵심 기능

- 오답 기록: 단원, 제목, 문제, 내 답, 정답, 풀이를 저장한다. 수정과 삭제도 할 수 있다.
- 조회: 단원별로 걸러 보고, '복습 전'과 '복습 완료' 탭으로 나누어 본다.
- 복습 표시: 상세 화면에서 복습 완료 여부를 바꾼다.

## 화면 구성

| 경로 | 화면 |
|---|---|
| `/` | 오답 목록. 단원 필터, 복습 전/완료 탭, 카드 목록, '새 오답 기록' 버튼 |
| `/notes/new` | 오답 작성 폼 |
| `/notes/[id]` | 오답 상세. 복습 완료 토글, 수정(작성 폼 재사용), 삭제 |

모바일(375px)에서도 보이도록 만들었다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Supabase (Postgres), `@supabase/supabase-js`
- 입력 검증: zod
- 배포: Vercel

## API

| 메서드 | 경로 | 하는 일 |
|---|---|---|
| GET | `/api/subjects` | 단원 목록을 돌려준다 |
| GET | `/api/notes` | 오답 목록을 최신순으로 돌려준다. 쿼리 `subject`(단원 id), `reviewed`(true/false)로 거른다 |
| POST | `/api/notes` | 오답을 만든다 |
| GET | `/api/notes/[id]` | 오답 한 건을 돌려준다 |
| PATCH | `/api/notes/[id]` | 보낸 항목만 수정한다 |
| DELETE | `/api/notes/[id]` | 오답을 삭제한다. `x-admin-password` 헤더가 필요하다 |

POST와 PATCH는 zod로 검증하고, 실패하면 400과 한국어 메시지를 돌려준다. 서버 오류는 500과 `{ "error": "..." }`로 응답한다. `title`은 100자, `question`, `correct_answer`, `my_answer`, `explanation`은 각각 2000자까지 받는다. `my_answer`와 `explanation`은 공백을 지우고, 비어 있으면 null로 저장한다.

## 데이터베이스

테이블은 두 개이다.

| 테이블 | 컬럼 |
|---|---|
| `subjects` | `id`, `name`, `created_at` |
| `notes` | `id`, `subject_id`, `title`, `question`, `my_answer`, `correct_answer`, `explanation`, `reviewed`, `created_at`, `updated_at` |

`notes.subject_id`는 `subjects.id`를 참조한다. 한 단원에 오답이 여러 개 있는 1:N 관계이고, 단원을 지우면 그 단원의 오답도 함께 지워진다(`on delete cascade`). 단원 이름은 중복할 수 없고, 오답 제목은 DB에서도 1~100자로 제한한다. `my_answer`와 `explanation`은 비워 둘 수 있고, `reviewed`의 기본값은 false이다.

두 테이블 모두 RLS를 켰고 정책은 만들지 않았다. 그래서 anon, authenticated 역할은 접근할 수 없다. 서버가 secret key로 접속하면 `service_role` 역할이 되는데, 이 역할은 RLS를 우회하지만 테이블 권한(GRANT)은 따로 있어야 한다. 그래서 `service_role`에 스키마 사용, 두 테이블의 모든 권한, 시퀀스 사용 권한을 부여했다. GRANT가 없으면 `permission denied for table` 오류가 난다.

테이블 생성, RLS, GRANT, 단원 데이터는 [supabase/schema.sql](supabase/schema.sql)에 있다.

## 보안

- Supabase 키와 관리자 비밀번호는 환경변수(`.env.local`)로만 읽고 코드에는 쓰지 않는다. `.env.local`은 git에 올리지 않는다.
- `SUPABASE_SECRET_KEY`를 읽는 `lib/supabase-server.ts`는 `server-only`를 가져와서 클라이언트 코드에서 import하면 빌드가 실패한다. `NEXT_PUBLIC_` 접두사는 쓰지 않는다.
- 화면은 Supabase를 직접 부르지 않고 `/api`만 호출한다. DB 접근은 `app/api`에서만 한다.
- 삭제 API는 `x-admin-password` 헤더가 `ADMIN_PASSWORD`와 같을 때만 동작한다. 비교는 두 값을 sha256으로 해시한 뒤 `timingSafeEqual`로 한다.
- 시도 횟수 제한은 아직 없다.

## 실행 방법

1. 의존성을 설치한다.

   ```bash
   npm install
   ```

2. `.env.example`을 복사해 `.env.local`을 만들고 값을 채운다.

   ```bash
   cp .env.example .env.local
   ```

   | 변수 | 내용 |
   |---|---|
   | `SUPABASE_URL` | Supabase 프로젝트 URL |
   | `SUPABASE_SECRET_KEY` | Supabase secret key (서버 전용) |
   | `ADMIN_PASSWORD` | 삭제할 때 쓰는 관리자 비밀번호 |

   `ADMIN_PASSWORD`에 `#`이 들어 있으면 `.env.local`에서는 값을 큰따옴표로 감싼다. 따옴표가 없으면 `#` 뒤가 주석으로 잘린다.

3. Supabase의 SQL Editor에서 [supabase/schema.sql](supabase/schema.sql)을 실행한다.

4. 개발 서버를 실행하고 http://localhost:3000 을 연다.

   ```bash
   npm run dev
   ```

배포 전에는 `npm run build`로 빌드 오류가 없는지 확인한다.

## AI 활용

- Claude Code로 API 라우트, zod 검증 스키마, 화면을 구현하고 API와 화면 흐름을 직접 실행해 확인했다.
- 리뷰어 서브에이전트(`.claude/agents/code-reviewer.md`)로 보안, 입력 검증, 오류 처리를 검토하고 지적 사항을 반영했다.
- 수정 기록은 훅(`.claude/hooks/log-edit.cjs`)이 `.claude/logs/edit-log.md`에 남긴다.

자세한 내용은 [docs/AI_LOG.md](docs/AI_LOG.md)에 있다.
