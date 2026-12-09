# DESIGN.md — Airbnb 스타일 디자인 시스템

이 문서는 todo_05 앱의 UI 기준입니다. Airbnb 웹 서비스의 디자인 언어(따뜻한 코랄 포인트 컬러, 넓은 여백, 큰 라운드, 부드러운 그림자, 친근한 산세리프)를 참고해 정리했습니다.
Airbnb 로고, 아이콘, 일러스트, 상표는 사용하지 않습니다. 스타일만 참고합니다.

---

## 1. 디자인 원칙

1. **콘텐츠가 주인공**: 흰 배경과 넓은 여백 위에 콘텐츠를 둡니다. 장식은 최소화합니다.
2. **포인트 컬러는 한 곳에만**: 코랄(`--color-primary`)은 화면당 가장 중요한 행동(예: "할 일 추가") 하나에만 씁니다.
3. **부드럽고 친근하게**: 큰 라운드, 옅은 그림자, 짧은 애니메이션을 씁니다. 날카로운 모서리와 강한 테두리는 피합니다.
4. **명확한 위계**: 굵기와 크기로 위계를 표현하고, 색은 보조 수단으로만 씁니다.

---

## 2. 컬러

### 2.1 브랜드 / 액션

| 토큰 | 값 | 용도 |
|---|---|---|
| `--color-primary` | `#FF385C` | 로고, 활성 상태, 강조 아이콘, 진행률 막대 (흰 글자 배경으로는 쓰지 않음) |
| `--color-primary-hover` | `#E31C5F` | 주요 버튼 hover |
| `--color-primary-active` | `#D70466` | 주요 버튼 배경, 흰 글자 배지 (흰 글자 대비 5.1:1) |
| `--color-primary-pressed` | `#B0004F` | 주요 버튼 hover·pressed |
| `--color-primary-soft` | `#FFF0F3` | 선택된 항목 배경, 배지 배경 |
| `--gradient-primary` | `linear-gradient(90deg, #E61E4D 0%, #E31C5F 50%, #D70466 100%)` | 핵심 CTA 한 곳에만 (선택) |

### 2.2 뉴트럴

| 토큰 | 값 | 용도 |
|---|---|---|
| `--color-text` | `#222222` | 본문, 제목 |
| `--color-text-secondary` | `#6A6A6A` | 보조 텍스트, 메타 정보 |
| `--color-text-disabled` | `#B0B0B0` | 비활성 텍스트, placeholder |
| `--color-border` | `#DDDDDD` | 입력창, 카드 테두리 |
| `--color-border-strong` | `#B0B0B0` | hover 시 입력창 테두리 |
| `--color-divider` | `#EBEBEB` | 리스트 구분선 |
| `--color-surface` | `#FFFFFF` | 기본 배경, 카드 |
| `--color-surface-muted` | `#F7F7F7` | 섹션 배경, hover 배경 |

### 2.3 상태

| 토큰 | 값 | 용도 |
|---|---|---|
| `--color-success` | `#007A05` | 완료 표시, 성공 메시지 (`#EBF7EC` 배경 위 5.0:1) |
| `--color-warning` | `#C13515` | 마감 임박 |
| `--color-error` | `#C13515` | 오류 메시지, 삭제 확인 |
| `--color-error-soft` | `#FFF8F6` | 오류 배경 |
| `--color-info` | `#428BFF` | 안내 메시지 |

### 2.4 다크 모드 (선택)

| 토큰 | 값 |
|---|---|
| `--color-surface` | `#121212` |
| `--color-surface-muted` | `#1E1E1E` |
| `--color-text` | `#F7F7F7` |
| `--color-text-secondary` | `#B0B0B0` |
| `--color-border` | `#3A3A3A` |
| `--color-primary` | `#FF385C` (동일) |

---

## 3. 타이포그래피

- **폰트**: `"Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`
  - 원본 서비스의 전용 서체는 쓰지 않습니다. 한글과 영문이 모두 자연스러운 Pretendard를 기본으로 합니다.
- **기본 크기**: 16px, 줄 간격 1.5
- **글자 간격**: 제목은 `-0.02em`, 본문은 `0`

| 스타일 | 크기 / 줄간격 | 굵기 | 용도 |
|---|---|---|---|
| `display` | 32px / 40px | 800 | 페이지 히어로 제목 |
| `h1` | 26px / 32px | 700 | 페이지 제목 |
| `h2` | 22px / 28px | 600 | 섹션 제목 |
| `h3` | 18px / 24px | 600 | 카드 제목, 할 일 제목 |
| `body` | 16px / 24px | 400 | 본문 |
| `body-strong` | 16px / 24px | 600 | 강조 본문, 버튼 |
| `caption` | 14px / 20px | 400 | 메타 정보, 날짜 |
| `micro` | 12px / 16px | 600 | 배지, 라벨 |

---

## 4. 간격 · 레이아웃

8px 그리드를 씁니다.

| 토큰 | 값 |
|---|---|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 24px |
| `--space-6` | 32px |
| `--space-7` | 48px |
| `--space-8` | 64px |

- **콘텐츠 최대 너비**: 1120px (할 일 목록 단일 컬럼은 720px)
- **좌우 패딩**: 모바일 24px, 태블릿 40px, 데스크톱 80px
- **브레이크포인트**: `sm 744px`, `md 950px`, `lg 1128px`, `xl 1440px`
- **헤더 높이**: 80px, 하단 1px `--color-divider`, 스크롤 시 고정

---

## 5. 라운드 · 그림자

| 토큰 | 값 | 용도 |
|---|---|---|
| `--radius-sm` | 8px | 버튼, 입력창 |
| `--radius-md` | 12px | 카드, 드롭다운 |
| `--radius-lg` | 16px | 모달 |
| `--radius-xl` | 32px | 검색바형 입력, 큰 필 버튼 |
| `--radius-full` | 9999px | 아바타, 아이콘 버튼, 칩 |

| 토큰 | 값 | 용도 |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.08)` | 기본 카드 |
| `--shadow-md` | `0 6px 16px rgba(0,0,0,0.12)` | hover 카드, 드롭다운 |
| `--shadow-lg` | `0 8px 28px rgba(0,0,0,0.28)` | 모달, 팝오버 |
| `--shadow-search` | `0 3px 12px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.08)` | 상단 입력바 |

---

## 6. 모션

| 토큰 | 값 |
|---|---|
| `--duration-fast` | 150ms |
| `--duration-base` | 200ms |
| `--duration-slow` | 300ms |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |

- 버튼 누름: `transform: scale(0.96)`
- 카드 hover: 그림자 `sm → md`, 위로 이동하지 않음
- 체크 완료: 체크 아이콘 200ms 팝 애니메이션 후 텍스트에 취소선
- `prefers-reduced-motion: reduce`이면 모든 애니메이션을 끕니다

---

## 7. 컴포넌트

### 7.1 버튼

| 종류 | 스타일 |
|---|---|
| Primary | 배경 `--color-primary-active`, hover·pressed `--color-primary-pressed`, 흰 글자, `body-strong`, 높이 48px, 좌우 패딩 24px, `--radius-sm` |
| Secondary | 배경 `#222222`, 흰 글자. hover 시 `#000000` |
| Outline | 흰 배경, 1px `#222222` 테두리, 글자 `#222222`. hover 시 배경 `--color-surface-muted` |
| Ghost / 텍스트 | 배경 없음, 밑줄 있는 `body-strong`. hover 시 배경 `--color-surface-muted`, `--radius-sm` |
| Icon | 32~40px 원형(`--radius-full`), hover 시 배경 `--color-surface-muted` |

- 비활성: 배경 `#DDDDDD`, 글자 `#FFFFFF`, `cursor: not-allowed`
- 포커스: `outline: 2px solid #222222; outline-offset: 2px`

### 7.2 입력창

- 높이 56px, 1px `--color-border`, `--radius-sm`, 좌우 패딩 12px
- 라벨은 입력창 안쪽 위에 `caption`으로 두고, 값이 입력되면 작게 고정(floating label)
- hover: 테두리 `--color-border-strong`
- focus: 2px `#222222` 테두리 (코랄 아님)
- error: 테두리 `--color-error`, 배경 `--color-error-soft`, 아래에 오류 아이콘과 `caption` 메시지

### 7.3 할 일 추가 바 (검색바 스타일)

- 화면 상단 중앙의 알약 모양 입력: 높이 64px, `--radius-xl`, `--shadow-search`, 1px `--color-border`
- 오른쪽 끝에 48px 원형 코랄 버튼(+ 아이콘)
- 세그먼트(제목 | 마감일 | 우선순위)를 세로 구분선으로 나누고, 선택된 세그먼트는 흰 배경과 `--shadow-md`로 띄웁니다

### 7.4 할 일 카드 / 리스트 아이템

- 배경 `--color-surface`, `--radius-md`, 패딩 16px 20px
- 리스트형: 아이템 사이 1px `--color-divider`, 카드형: `--shadow-sm` + hover 시 `--shadow-md`
- 구성: 체크박스 · 제목(`h3`) · 메타(`caption`, `--color-text-secondary`: 마감일 · 카테고리) · 오른쪽 아이콘 버튼(편집/삭제)
- 완료 상태: 제목 `--color-text-disabled` + 취소선, 체크박스는 `#222222` 채움

### 7.5 체크박스

- 24px, `--radius-sm`(4~6px), 1px `#B0B0B0` 테두리
- 체크됨: 배경 `#222222`, 흰 체크 아이콘

### 7.6 필터 칩 / 카테고리 탭

- 칩: 높이 40px, `--radius-full`, 1px `--color-border`, `caption` 굵기 600
  - 선택: 2px `#222222` 테두리, 배경 `--color-surface-muted`
- 탭: 아이콘 + 라벨 세로 배치, 기본 `--color-text-secondary`, 선택 시 `--color-text`와 하단 2px 밑줄

### 7.7 배지

- 높이 24px, `--radius-full`, `micro`
- 기본: 흰 배경 + `--shadow-sm` ("오늘", "중요")
- 강조: `--color-primary-soft` 배경 + `--color-primary-active` 글자

### 7.8 모달

- 최대 너비 568px, `--radius-lg`, `--shadow-lg`
- 헤더 64px: 왼쪽 원형 닫기(X) 버튼, 가운데 `body-strong` 제목, 하단 구분선
- 푸터: 왼쪽 텍스트 버튼("취소"), 오른쪽 Primary 버튼
- 배경 dim: `rgba(0,0,0,0.5)`
- 모바일에서는 아래에서 올라오는 시트, 상단 라운드 `--radius-lg`

### 7.9 토스트

- 하단 좌측, 배경 `#222222`, 흰 글자, `--radius-sm`, `--shadow-lg`, 4초 후 사라짐

### 7.10 빈 상태

- 가운데 정렬, `h2` 제목 + `body` `--color-text-secondary` 설명 + Outline 버튼 하나
- 일러스트는 쓰지 않고 큰 라인 아이콘(48px, `#222222`)만 씁니다

---

## 8. 아이콘

- 라인 아이콘, 선 두께 2px, 크기 16 / 24 / 32px
- 색은 `currentColor`
- 추천: lucide-react (선 굵기 `strokeWidth={2}`)

---

## 9. 접근성

- 본문 대비 4.5:1 이상 (`#222222` on `#FFFFFF` = 15.9:1, `#6A6A6A` on `#FFFFFF` = 5.4:1)
- 밝은 코랄 `#FF385C` 위 흰 글자는 약 3.5:1로 본문 기준(4.5:1)에 못 미칩니다. 흰 글자를 올리는 버튼·배지는 진한 코랄 `#D70466`(5.1:1)을 씁니다
- 모든 인터랙션 요소에 `:focus-visible` 표시
- 클릭 영역 최소 44×44px

---

## 10. CSS 변수 (globals.css에 붙여넣기)

```css
:root {
  /* color */
  --color-primary: #FF385C;
  --color-primary-hover: #E31C5F;
  --color-primary-active: #D70466;
  --color-primary-pressed: #B0004F;
  --color-primary-soft: #FFF0F3;
  --gradient-primary: linear-gradient(90deg, #E61E4D 0%, #E31C5F 50%, #D70466 100%);

  --color-text: #222222;
  --color-text-secondary: #6A6A6A;
  --color-text-disabled: #B0B0B0;
  --color-border: #DDDDDD;
  --color-border-strong: #B0B0B0;
  --color-divider: #EBEBEB;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F7F7F7;

  --color-success: #007A05;
  --color-warning: #C13515;
  --color-error: #C13515;
  --color-error-soft: #FFF8F6;
  --color-info: #428BFF;

  /* radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 32px;
  --radius-full: 9999px;

  /* shadow */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 6px 16px rgba(0, 0, 0, 0.12);
  --shadow-lg: 0 8px 28px rgba(0, 0, 0, 0.28);
  --shadow-search: 0 3px 12px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.08);

  /* motion */
  --duration-fast: 150ms;
  --duration-base: 200ms;
  --duration-slow: 300ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);

  /* font */
  --font-sans: "Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
}
```

### Tailwind v4 (`@theme`)

```css
@theme {
  --color-primary: #FF385C;
  --color-primary-hover: #E31C5F;
  --color-primary-soft: #FFF0F3;
  --color-ink: #222222;
  --color-muted: #6A6A6A;
  --color-line: #DDDDDD;
  --color-surface-muted: #F7F7F7;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 32px;

  --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.08);
  --shadow-card-hover: 0 6px 16px rgba(0, 0, 0, 0.12);
  --shadow-modal: 0 8px 28px rgba(0, 0, 0, 0.28);

  --font-sans: "Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
```

---

## 11. 하지 말 것

- 코랄을 배경 전체나 여러 버튼에 쓰지 않기
- 진한 테두리(2px 이상)를 기본 상태에 쓰지 않기 (focus·선택 상태에만)
- 그림자를 여러 겹 쌓아 무겁게 만들지 않기
- 원본 서비스의 로고, 전용 아이콘, 일러스트, 서체 파일을 가져오지 않기
