\# 코딩 오답노트 - 프로젝트 규칙



\## 개요

프로그래밍 수업에서 틀린 문제를 단원별로 기록하고 복습 여부를 관리하는 웹앱.

사용자: 코딩을 배우는 학생, 정보 교사.



\## 기술 스택

\- Next.js (App Router) + TypeScript + Tailwind CSS

\- 백엔드: Next.js Route Handlers (app/api/\*\*/route.ts)

\- DB: Supabase (Postgres), @supabase/supabase-js

\- 입력 검증: zod

\- 배포: Vercel



\## 폴더 구조

\- app/ : 화면

\- app/api/ : 서버 API. DB 접근은 여기서만 한다

\- lib/supabase-server.ts : 서버 전용 Supabase 클라이언트

\- lib/validation.ts : zod 스키마



\## 반드시 지킬 것

\- Supabase 키는 process.env 로만 읽는다. 코드에 키 문자열을 쓰지 않는다

\- SUPABASE\_SECRET\_KEY 는 서버 코드에서만 쓴다. 'use client' 파일에서 import 금지, NEXT\_PUBLIC\_ 접두사 금지

\- 화면은 Supabase 를 직접 부르지 않고 fetch('/api/...') 로만 데이터에 접근한다

\- POST/PATCH 요청은 zod 로 검증하고, 실패하면 400 과 한국어 오류 메시지를 JSON 으로 돌려준다

\- 서버 오류는 500 과 { error: "..." } 형태로 돌려주고 콘솔에 원인을 남긴다

\- 삭제 API 는 요청 헤더 x-admin-password 가 ADMIN\_PASSWORD 환경변수와 같을 때만 허용한다

\- UI 문구는 한국어. 모바일(375px)에서도 깨지지 않게 만든다

\- 테스트 데이터에 실명, 전화번호 같은 개인정보를 쓰지 않는다



\## DB 스키마

\- subjects(id, name)

\- notes(id, subject\_id → subjects.id, title, question, my\_answer, correct\_answer, explanation, reviewed, created\_at, updated\_at)

\- 두 테이블 모두 RLS 가 켜져 있고 정책은 없다. secret key 를 쓰는 서버만 접근할 수 있다



\## 작업 방식

\- 큰 작업 전에 무엇을 바꿀지 먼저 짧게 말하고 진행한다

\- 작업이 끝나면 npm run build 로 빌드 오류가 없는지 확인한다

\- 커밋 메시지는 feat: / fix: / docs: 뒤에 한국어 설명을 붙인다

