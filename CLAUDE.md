# 프로젝트 가이드

@AGENTS.md

## 참고 문서
- PRD: docs/PRD.md
- 구현 계획 : docs/Plan.md

작업 전 반드시 위 문서를 읽고 시작할 것.

## 스택
- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS 4
- MongoDB Atlas + Mongoose 9, 입력 검증은 Zod 4
- 날짜는 date-fns 4, 단위 테스트는 Vitest 5
- GitHub OAuth 로그인 (직접 구현, DB 세션). 데이터는 사용자별로 나뉜다.

## 명령
| 명령 | 용도 |
|---|---|
| `npm run dev` | 개발 서버 (http://localhost:3000) |
| `npm run build` | 프로덕션 빌드 (타입 검사 포함) |
| `npm run lint` | ESLint |
| `npm test` | Vitest 1회 실행 (`npm run test:watch`는 감시 모드) |
| `npm run migrate:assign-user -- <username> [--dry-run]` | 로그인 도입 전 데이터(userId 없음)를 그 GitHub 사용자에게 연결하고 weeklyplans 인덱스를 고친다 |

## 환경 변수
- `.env.example`을 `.env.local`로 복사하고 `MONGODB_URI`(Atlas 연결 문자열)를 채운다. `.env.local`은 커밋하지 않는다.
- 대시보드 하단에 DB 연결 상태가 표시된다.
- 로그인: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`(GitHub OAuth App, 콜백 `http://localhost:3000/auth/github/callback`), 선택으로 `APP_URL`. 설정 방법은 `.env.example` 주석 참고. 비밀값은 코드에 넣지 않는다.

## 구조
```
src/app/        화면 (/, /goals, /week, /board, /login), auth/ 라우트 핸들러 (github, github/callback, logout)
src/proxy.ts    세션 쿠키가 없으면 페이지 요청을 /login으로 보냄 (1차 확인만)
src/lib/auth/   oauth.ts (순수 로직 + 테스트), session.ts (세션·현재 사용자, 데이터 접근 계층)
src/actions/    Server Actions (쓰기). 결과 타입은 src/lib/action-state.ts의 ActionResult
src/components/ 클라이언트 컴포넌트 (기능별 폴더: goals/ …)
src/lib/queries/ 읽기 함수 (화면용 평범한 객체로 변환해 반환)
src/lib/schemas/ Zod 입력 스키마 (+ *.test.ts)
src/lib/db.ts   Mongoose 연결 (전역 캐시, 실패 시 재시도)
src/lib/week.ts 주 시작일(월요일, yyyy-MM-dd)과 요일 유틸
src/models/     Goal, WeeklyPlan, WeeklyObjective, Task (모두 userId 소유), User, Session
```

## 규칙
- **Next.js 16은 학습 데이터와 다를 수 있다.** 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 문서를 읽는다. (루트 `AGENTS.md` 참고)
- `cacheComponents`가 켜져 있다. DB를 읽거나 `new Date()`를 쓰는 서버 컴포넌트는 `await connection()`(next/server)을 먼저 호출하고, 부모에서 `<Suspense>`로 감싼다.
- 서버 컴포넌트·액션에서 DB를 쓰기 전에 `await connectDB()`를 호출한다.
- 모델은 `models.X || model("X", schema)` 형태로 등록한다. 핫 리로드 때 중복 등록을 막기 위해서다.
- 쓰기 작업은 Server Actions로 하고, 입력은 Zod로 검증한다.
- 주는 월요일에 시작한다. 주 식별자는 `weekStart` 문자열(yyyy-MM-dd)이다. 요일 인덱스는 0=월 … 6=일.
- 주간 목표는 주당 최대 5개(`MAX_OBJECTIVES_PER_WEEK`). 서버에서 검증한다.
- 상위 항목(목표, 주간 목표)을 지우면 하위 항목의 참조만 `null`로 풀고, 하위 항목은 지우지 않는다.
- 순수 로직(`src/lib`)에는 `*.test.ts` 단위 테스트를 함께 둔다.
- UI 문구는 한국어로 쓴다.
- `src/lib`의 순수 함수에서 `new Date()`(현재 시각)를 쓰지 않는다. 프리렌더링 오류가 난다. 현재 시각이 필요하면 `connection()` 뒤에서 구해 인자로 넘긴다.
- 주간 계획(`WeeklyPlan`)은 주를 조회만 할 때는 만들지 않고, 그 주에 처음 저장할 때 upsert로 만든다.
- 폼은 `src/components/useFormAction.ts`를 쓴다. 실패 시 입력값이 유지된다. 공용 스타일은 `src/components/ui.tsx`.
- 클라이언트 컴포넌트에서 쓰는 상수(할 일 상태 등)는 mongoose를 가져오지 않는 파일(`src/lib/task-constants.ts`)에 둔다. 모델 파일을 클라이언트에서 import하지 않는다.
- 칸반 이동 계산은 순수 함수(`src/lib/board.ts`)로 두고 테스트한다. 저장 실패 시 끌기 전 배치로 되돌리고 `router.refresh()`로 최신 상태를 받는다.
- PowerShell에서 `[weekStart]` 같은 대괄호 경로는 와일드카드로 해석되므로 `-LiteralPath`를 쓴다.
- Playwright로 dnd-kit 드래그를 시험할 때는 `dragTo` 대신 `page.mouse`로 여러 단계(steps) 움직인다. 한 번에 옮기면 충돌 계산이 안 된다.
- `next dev`는 한 폴더에서 하나만 띄울 수 있다. 다른 환경 변수로 시험하려면 기존 서버를 먼저 끈다.
- Mongoose는 연결할 때 인덱스를 만들면서 빈 컬렉션(과 DB)을 생성한다. 시험용으로 다른 DB 이름을 썼다면 끝난 뒤 지운다.
- `error.tsx`(Next 16)의 props는 `{ error: unknown; retry: () => void }`이다.
- 날짜만 있는 값(마감일 `dueDate` 등)은 `yyyy-MM-dd` 문자열로 저장한다. 시간대 때문에 날짜가 밀리지 않게 하기 위해서다. 오늘 날짜도 `connection()` 뒤에서 문자열로 구해 넘긴다.
- 진행률은 `src/lib/progress.ts`(완료 수 / 전체 수, 0개면 `null`)로 계산하고 `ProgressBar`로 표시한다. 1년 목표 진행률은 연결된 주간 목표의 할 일을 모든 주에 걸쳐 집계하고, 3년 목표는 하위 1년 목표의 합이다.
- 할 일 정렬은 `src/lib/task-order.ts`의 `compareTasks`(상태 → 우선순위 → order)를 쓴다. 칸반 열 안은 사용자가 정한 order를 그대로 쓴다.
- 3년 목표는 `horizon: "3y"`, 1년 목표는 `parentGoalId`로 3년 목표에 연결한다. 부모는 3년 목표만 될 수 있다(서버에서 검증).
- 모든 읽기 함수와 서버 액션은 맨 앞에서 `requireUserId()`를 호출하고, 모든 조회·수정·삭제 조건과 생성 값에 `userId`를 넣는다. `findById` 대신 `findOne({ _id, userId })`를 쓴다. Proxy의 쿠키 확인만 믿지 않는다.
- `requireUserId()`는 로그인하지 않았으면 `redirect("/login")`(예외)을 던지므로 서버 액션의 try/catch 밖에서 호출한다.
- 세션 쿠키(`todo_session`)에는 무작위 토큰만, DB(`sessions`)에는 그 SHA-256 해시만 둔다. 로그아웃은 POST `/auth/logout`으로 세션 문서와 쿠키를 함께 지운다. GitHub access token은 저장하지 않는다.
- `getCurrentUser()`는 `connection()`과 `cookies()`를 쓰므로 페이지에서는 `<Suspense>` 안에서 호출한다.
- 주간 계획은 `(userId, weekStart)`가 unique다. 예전 DB에 `weekStart_1` unique 인덱스가 남아 있으면 마이그레이션 스크립트로 지운다.
