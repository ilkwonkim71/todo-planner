# 할일 + 계획

할 일을 1년·3년 목표까지 하나로 잇는 개인 플래너입니다.
단순한 할 일 앱은 "무엇을 할지"만 다룹니다. 이 앱은 오늘 할 일이 이번 주 목표, 그리고 1년 목표와 어떻게 이어지는지를 함께 보여 줍니다.

```
할 일  →  주간 목표  →  1년 목표  →  3년 목표
```

## 주요 기능

- **목표**: 3년 목표와 1년 목표를 만들고 서로 연결합니다. 목표마다 연결된 할 일을 기준으로 진행률을 보여 줍니다.
- **주간 계획**: 한 주에 주간 목표를 최대 5개 정하고 각각 1년 목표에 연결합니다. 할 일은 요일별로 배치합니다. 주간 메모와 회고도 쓸 수 있고, 둘 다 자동 저장됩니다.
- **할 일**: 우선순위(높음/보통/낮음)와 마감일을 정할 수 있습니다. 마감일이 지난 할 일은 강조해서 보여 줍니다.
- **칸반 보드**: 할 일, 진행 중, 완료 세 열 사이로 할 일을 끌어서 옮깁니다. 키보드로도 옮길 수 있습니다.
- **대시보드**: 이번 주 진행률, 오늘 할 일, 마감이 지난 할 일, 주간 목표별 진행률을 한 화면에 모았습니다.
- **GitHub 로그인**: 로그인한 사용자는 자기 데이터만 보고 수정할 수 있습니다.

## 기술 스택

- Next.js 16 (App Router, Server Actions, Cache Components), React 19, TypeScript
- Tailwind CSS 4
- MongoDB (Atlas) + Mongoose 9, 입력 검증은 Zod 4
- 드래그앤드랍: dnd-kit, 날짜 처리: date-fns
- 테스트: Vitest

## 시작하기

필요한 것: Node.js 20.6 이상, MongoDB 데이터베이스(로컬 또는 [Atlas](https://www.mongodb.com/atlas) 무료 클러스터), GitHub 계정

```bash
git clone https://github.com/ilkwonkim71/todo-planner.git
cd todo-planner
npm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
```

`.env.local`에 아래 값을 채웁니다. 이 파일은 git에 올라가지 않습니다.

| 변수 | 설명 |
|---|---|
| `MONGODB_URI` | MongoDB 연결 문자열. 경로에 데이터베이스 이름을 넣습니다 (예: `.../todo_planner?retryWrites=true&w=majority`). |
| `GITHUB_CLIENT_ID` | GitHub OAuth App의 Client ID |
| `GITHUB_CLIENT_SECRET` | 같은 앱에서 만든 Client secret |
| `APP_URL` | (선택) 배포 주소. 비워 두면 요청이 들어온 주소를 씁니다. |

### GitHub OAuth App 만들기

1. GitHub → Settings → Developer settings → **OAuth Apps** → **New OAuth App**
2. **Homepage URL**에 `http://localhost:3000`, **Authorization callback URL**에 `http://localhost:3000/auth/github/callback`을 넣습니다.
3. 만든 앱 화면에서 Client ID를 복사하고, **Generate a new client secret**으로 secret을 만들어 `.env.local`에 넣습니다.

> Client ID와 secret은 반드시 **같은 앱**에서 가져와야 합니다. 짝이 맞지 않으면 로그인 화면에 "GitHub에서 사용자 정보를 받지 못했습니다"가 나오고, 서버 로그에 `incorrect_client_credentials`가 찍힙니다.

### 실행

```bash
npm run dev
```

http://localhost:3000 을 열고 **GitHub로 로그인**을 누릅니다.

## 명령어

| 명령 | 용도 |
|---|---|
| `npm run dev` | 개발 서버 (http://localhost:3000) |
| `npm run build` / `npm start` | 프로덕션 빌드와 실행 |
| `npm run lint` | ESLint |
| `npm test` | 단위 테스트 (Vitest) |
| `npm run migrate:assign-user -- <GitHub username> [--dry-run]` | 로그인 기능 도입 전 데이터를 한 사용자에게 연결 (아래 참고) |

## 로그인 도입 전 데이터 옮기기

로그인 기능이 생기기 전 버전을 쓰던 DB에는 소유자(`userId`)가 없는 데이터가 남아 있습니다. 이 데이터는 로그인해도 보이지 않습니다. 옮기는 순서는 이렇습니다.

1. 데이터를 가져갈 GitHub 계정으로 앱에 한 번 로그인합니다.
2. `npm run migrate:assign-user -- <GitHub username> --dry-run`으로 옮길 개수를 확인합니다.
3. `--dry-run` 없이 다시 실행합니다.

스크립트는 소유자가 없는 데이터만 그 사용자에게 연결합니다. 그리고 예전의 주간 계획 인덱스(`weekStart_1`)를 사용자별 인덱스로 바꿉니다. 여러 번 실행해도 안전합니다.

## 폴더 구조

```
src/
  app/            화면 (/, /goals, /week, /board, /login)과 auth/ 라우트 핸들러
  actions/        Server Actions (쓰기)
  components/     UI 컴포넌트
  lib/            순수 로직(주 계산, 진행률, 정렬, 칸반 이동)과 테스트
    auth/         GitHub OAuth와 세션
    queries/      읽기 함수
    schemas/      Zod 입력 스키마
  models/         Mongoose 모델 (Goal, WeeklyPlan, WeeklyObjective, Task, User, Session)
  proxy.ts        로그인하지 않은 요청을 /login으로 보냄
scripts/          마이그레이션 스크립트
docs/             PRD.md(요구사항), Plan.md(구현 계획)
```

## 보안 메모

- 세션 쿠키(httpOnly, SameSite=Lax)에는 무작위 토큰만 담고, DB에는 그 토큰의 SHA-256 해시만 저장합니다. 세션은 30일 뒤 만료됩니다.
- GitHub access token은 사용자 정보를 받는 데만 쓰고 저장하지 않습니다.
- 로그인 요청은 `state` 값으로 위조를 막습니다. 모든 조회와 수정은 서버에서 로그인한 사용자의 데이터로 한정합니다.
- 로그아웃하면 DB의 세션과 브라우저 쿠키를 모두 지웁니다.
