# 할일 + 계획 관리 앱 — 프로젝트 계획

## Context
[PRD.md](PRD.md)는 할 일(단기 실행)과 주간 계획, 1년 목표(방향)를 한 구조로 잇는 개인용 앱을 정의합니다. 저장소에는 아직 코드가 없고 `docs/Plan.md`, `docs/Claude.md`는 빈 파일입니다. 이 계획은 PRD의 P0를 먼저 끝까지 동작하게 만들고, 그다음 P1을 붙이는 순서로 짜여 있습니다.

**확정된 결정**
- 스택: Next.js(App Router) + TypeScript + MongoDB
- 인증 없음: 1인용 앱
- 3년 목표: P1로 미룹니다. 대신 데이터 모델에 `horizon` 필드를 미리 둡니다.

---

## 1. 기술 구성
| 영역 | 선택 | 이유 |
|---|---|---|
| 프레임워크 | Next.js (App Router), TypeScript | 화면과 API를 한 저장소에서 관리 |
| 스타일 | Tailwind CSS | 빠른 UI 구성 |
| DB | MongoDB + Mongoose | 사용자가 지정, 스키마 검증 |
| DB 실행 | 로컬 Docker(`mongo`) 또는 Atlas, `MONGODB_URI` 환경변수 | 개발·배포 모두 지원 |
| 쓰기 경로 | Server Actions + Zod 입력 검증 | API 라우트 보일러플레이트를 줄임 |
| 드래그앤드랍 | `@dnd-kit/core`, `@dnd-kit/sortable` | 칸반 열 이동과 열 안 정렬 |
| 날짜 | `date-fns` | 주 시작일(월요일)과 요일 계산 |
| 테스트 | Vitest(로직), Playwright(E2E) | 진행률 계산 단위 테스트, 핵심 흐름 E2E |

※ 구현을 시작할 때 Context7로 Next.js, Mongoose, dnd-kit의 최신 API를 확인합니다.

## 2. 데이터 모델 (연결 구조: 할 일 → 주간 목표 → 1년 목표)
```
Goal            { _id, title, description, horizon: '1y' | '3y', year, parentGoalId?, createdAt }
WeeklyPlan      { _id, weekStart (월요일 날짜, unique), memo, retrospective?, createdAt }
WeeklyObjective { _id, weeklyPlanId, goalId?, title, order }    // 주당 최대 5개 (서버에서 검증)
Task            { _id, title, status: 'todo' | 'doing' | 'done', weeklyPlanId,
                  weeklyObjectiveId?, dayOfWeek: 0~6 | null, order,
                  priority?: 'high' | 'medium' | 'low', dueDate?, completedAt? }
```
- `horizon`과 `parentGoalId`는 3년 목표(P1)를 위해 미리 둡니다. P0 화면은 `'1y'`만 씁니다.
- 인덱스: `WeeklyPlan.weekStart`(unique), `Task(weeklyPlanId, status, order)`, `WeeklyObjective.weeklyPlanId`
- 삭제 정책: 목표나 주간 목표를 지우면 그 아래 항목의 참조만 `null`로 풉니다. 할 일은 남깁니다.

## 3. 디렉터리 구조 (예정)
```
src/
  app/
    page.tsx                 # 대시보드 (이번 주)
    goals/page.tsx           # 1년 목표 관리
    week/[weekStart]/page.tsx  # 주간 계획: 목표·요일 배치·메모
    board/page.tsx           # 칸반 (todo/doing/done)
  actions/                   # goals.ts, weeklyPlans.ts, tasks.ts (Server Actions)
  lib/db.ts                  # Mongoose 연결 (개발 중 핫 리로드에 대비해 전역 캐시)
  lib/week.ts                # 주 시작일 계산, 요일 유틸
  lib/progress.ts            # 진행률 계산 (순수 함수)
  models/                    # Goal, WeeklyPlan, WeeklyObjective, Task
  components/                # TaskCard, KanbanBoard, WeekGrid, GoalPicker 등
```

## 4. 단계별 작업

### Phase 0 — 프로젝트 셋업
- `create-next-app`(TypeScript, Tailwind, ESLint, `src/`), `git init`
- MongoDB 실행용 `docker-compose.yml`, `.env.example`(`MONGODB_URI`)
- `lib/db.ts` 연결 유틸과 Mongoose 모델 4개
- `docs/Claude.md`에 개발 명령과 컨벤션 정리
- **완료 기준:** `npm run dev` 실행 시 DB에 연결되고 빈 대시보드가 렌더링됨

### Phase 1 — 1년 목표 (P0)
- 목표 생성·수정·삭제, 설명 작성 (`/goals`)
- **완료 기준:** 목표 CRUD가 새로고침 뒤에도 유지됨

### Phase 2 — 주간 계획 (P0)
- 이번 주 `WeeklyPlan`이 없으면 자동 생성 (`weekStart` 기준)
- 주간 목표 3~5개 생성, 각 목표를 1년 목표에 연결 (`GoalPicker`)
- 주간 메모 작성 (debounce 자동 저장)
- 이전 주와 다음 주로 이동
- **완료 기준:** 최초 사용 흐름의 1단계("1년 목표 기반으로 이번 주 계획 작성")가 동작함

### Phase 3 — 할 일과 칸반 (P0)
- 할 일 생성·수정·삭제, 주간 목표 연결, 요일 지정
- 요일별 배치 뷰 (`WeekGrid`: 월~일 열과 "미지정" 열)
- 칸반 보드: dnd-kit으로 todo → doing → done 이동과 열 안 정렬. 화면을 먼저 바꾸고(낙관적 업데이트) 서버 저장이 실패하면 되돌림
- 상태가 `done`이 되면 `completedAt`을 기록
- **완료 기준:** 할 일 → 주간 목표 → 1년 목표의 연결이 화면에 표시되고, 드래그한 상태가 저장됨

### Phase 4 — 대시보드 (P0 마무리)
- 이번 주 목표, 오늘 할 일, 상태별 개수, 각 할 일의 연결 경로 표시
- 일상 사용 흐름(1~3단계)이 대시보드에서 시작됨
- **완료 기준:** PRD 3장의 일상 사용 흐름이 끊김 없이 동작함

### Phase 5 — P1 기능          
- 우선순위(High/Medium/Low) 배지와 정렬
- 마감일 설정과 지난 마감일 강조
- 주간 진행률(%) 자동 계산: `done 개수 / 전체 할 일 수` (`lib/progress.ts`). 대시보드와 주간 화면에 표시
- 목표별 진행률: 1년 목표에 연결된 할 일의 완료 비율
- 주간 회고 작성 (`WeeklyPlan.retrospective`)
- 3년 목표: `horizon: '3y'` 목표를 추가하고 1년 목표의 `parentGoalId`로 연결

## 5. 남은 결정 사항 (구현 중 확인)
- 진행률 가중치: 할 일 개수 기준으로 시작하고, 필요하면 우선순위 가중치를 검토
- 주 시작 요일: 월요일로 가정
- 지난주에 끝내지 못한 할 일을 다음 주로 넘기는 기능: PRD에 없으므로 이번 범위에서 제외

## 6. 검증 방법
- **단위 테스트(Vitest):** `lib/week.ts`(주 시작일, 연도 경계), `lib/progress.ts`(0개, 일부 완료, 전부 완료)
- **E2E(Playwright):**
  1. 1년 목표 생성 → 이번 주 목표 3개를 생성하고 연결 → 할 일 생성과 요일 지정
  2. 칸반에서 할 일을 todo → doing → done으로 드래그 → 새로고침 뒤에도 상태 유지
  3. (P1) 할 일 완료 시 주간 진행률(%)이 갱신됨
  4. 주간 목표 6개째 생성이 거부됨
- **수동 확인:** `npm run dev` 후 Playwright MCP로 주요 화면 스크린샷을 찍어 확인. `npm run lint`, `npm run build` 통과 확인
