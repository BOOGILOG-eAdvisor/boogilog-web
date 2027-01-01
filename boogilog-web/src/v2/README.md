# v2 시안 화면

Claude 디자인 캔버스 시안을 그대로 옮긴 화면이에요. 기존 화면(`/main`, `/mini-home`, `/roadmap`)과 따로 `/v2/...` 주소에서 동작해요. 기본 접속 경로 `/`는 새 디자인의 `/v2/guest`로 이동해요.

시안: https://claude.ai/artifact/Vfc6NAw9wWvNUWQKvnwzzM

## 주소

| 주소 | 화면 | 파일 |
| --- | --- | --- |
| `/v2` | 메인 | `pages/Main.tsx` |
| `/v2/login` | 로그인 | `pages/Login.tsx` |
| `/v2/guest` | 로그인 전 메인 | `pages/Guest.tsx` |
| `/v2/start` | 처음 로그인 (1학년 / 2~4학년) | `pages/FirstLogin.tsx` |
| `/v2/roadmap` | 로드맵 | `pages/Roadmap.tsx` |
| `/v2/home` | 내 부기홈 (방 꾸미기·질문함·설정) | `pages/MyRoom.tsx` |
| `/v2/home/senior` | 선배 부기홈 | `pages/BoogiHome.tsx` |
| `/v2/explore` | 부기홈 탐색 | `pages/Explore.tsx` |
| `/v2/posts` | 게시글 | `pages/Post.tsx` |
| `/v2/posts/write` | 글쓰기 | `pages/PostWrite.tsx` |
| `/v2/portfolio` | 포트폴리오 (웹 / 상담용) | `pages/Portfolio.tsx` |
| `/v2/courses` | 과목 찾기 | `pages/Courses.tsx` |
| `/v2/programs` | 비교과 알림 | `pages/Programs.tsx` |
| `/v2/activities` | 공모전 | `pages/Activities.tsx` |
| `/v2/certs` | 자격증 | `pages/Certs.tsx` |
| `/v2/record` | 이수 입력 | `pages/Record.tsx` |
| `/v2/track` | 트랙 추천 | `pages/Onboarding.tsx` |
| `/v2/admin` | 관리자 | `pages/Admin.tsx` |

## 구조

- `pages/X.tsx`: 화면 모양. `v.xxx`로 값을 꺼내 써요.
- `pages/X.logic.ts`: 화면 상태와 가짜 데이터. `renderVals()`가 돌려주는 객체가 화면의 `v`예요.
- `runtime.ts`: `useLogic()` 훅. 로직 클래스의 `this.setState()`로 화면이 다시 그려져요.
- `V2Header.tsx`: 공통 헤더 (알림 목록, 내 부기홈·로그아웃 메뉴). `variant`는 `user` / `guest` / `bare`.
- `Go.tsx`: 링크. `/v2/...`는 라우터 이동, `http...`는 새 탭.
- 이미지: `public/v2/` (캐릭터·가구·오브젝트, 확정 아님)

## API 연결 현황

- 서버 모드: 루트의 `.env.local`에 `VITE_API_BASE_URL=http://localhost:8080/api` 설정 후 Vite 재시작. 주소가 없으면 기존 V2 목데이터 화면 사용.
- 로그인/회원가입 및 최초 로그인 판단: `authApi.ts`, `GET /me`. 토큰은 기존 sessionStorage 사용.
- `api/studentApi.ts`: 프로필·1/2트랙·공개 설정·이수 내역·로드맵 CRUD.
- `pages/FirstLogin.live.ts`: 학교 데이터, 교육과정, 진로 목록/인기/추천, 실제 트랙 추천, 학적 정보·트랙·이수 과목 저장, 첫 로드맵 생성. 기존 이수 기록은 삭제하지 않으며 이수 입력 화면에서 삭제 가능.
- `pages/Onboarding.live.ts`: 서버 추천 결과와 교육과정 비교. 서버 조합에는 점수를 임의 계산하지 않음.
- `pages/Roadmap.live.ts`: 로드맵 목록/상세/생성/삭제/이름/대표 설정, 나란히 비교, 과목 검색·추천·추가·삭제·드래그 이동, 활동 블록 추가, 5년 계획, 검사 및 졸업 요건 현황. 블록 편집은 즉시 서버 저장, 5년 계획은 저장 버튼으로 문자열 저장.
- `pages/Courses.live.ts`: 과목 검색 및 페이지 이동, 개설 이력·권장 학년 표시, 지정 로드맵/학기에 추가.
- `pages/Record.live.tsx`: 학기별 이수 내역, 성적 입력 후 이수 확정, 과목 추가·삭제. 성적 수정 API가 없어 수강 중이거나 성적이 빈 과목만 "삭제 후 다시 추가"로 저장하고, 실패하면 원래 기록을 되돌림. 이미 성적이 있는 과목은 바꾸지 않음. 확정하면 로드맵의 같은 과목 블록도 이수로 변경.
- `pages/Programs.live.ts`: `GET /programs` 전체 목록. 모집 기간(D-day)·정원·방식은 서버에 없어 표시하지 않음. 관심 저장과 알림 분야는 이 브라우저(localStorage)에만 저장.
- `pages/Activities.live.ts`: 교내 공모전 목록(`GET /programs?category=공모전·대회`)과 대표 로드맵에 담기·빼기. 활동 분석은 게시글·비교과·이수 과목 개수로 계산. 대외활동 추천(링커리어·요즘것들)은 예시 데이터라 로드맵에 저장하지 않음.
- `pages/Certs.live.ts`: 자격증 목록은 고정값, 로드맵 담기·빼기는 서버 저장 (비교과 블록 + `자격증:` 메모).
- `pages/Portfolio.live.ts`: 이수 과목·게시글·비교과·학적·졸업 현황·대표 로드맵을 모아 표시. 고른 항목은 localStorage에 저장, PDF는 브라우저 인쇄.
- `roadmapPick.ts`, `PickTarget.tsx`, `ui.ts`: 로드맵 담기 공통 로직, 담을 학기 선택, 서버 모드 공용 스타일.
- 메인·부기홈·게시글·탐색 V2 화면은 아직 목데이터. 서버 모드에서 안내 표시. 관리자 연동은 기존 구현을 유지.
- 아직 API가 없는 것: 졸업 후 AI 계획 추천, 포트폴리오 저장·공유 링크·AI 추천, 비교과 관심 저장·알림 구독, 자격증 목록, 대외활동 추천, 성적 수정. 코드에 `TODO(API)`로 표시.
- 선배 Fork, 과목별 선배 통계, 적성검사의 RIASEC 조합 적용은 미연결. 기존 서버 계약에 없는 값을 임의로 전송하지 않음.

## API 연결하는 법

1. `X.logic.ts`의 `renderVals()` 안에 있는 가짜 배열(예: `const C=[...]`)을 찾는다.
2. 로직 클래스에 `didMount()`를 만들고 거기서 API를 불러 `this.setState({ ... })`로 넣는다.
3. `renderVals()`에서 가짜 배열 대신 `this.state`의 값을 쓴다.

```ts
didMount() {
  fetch(`${apiBaseUrl}/me/dashboard`, { headers: { Authorization: `Bearer ${getAuthToken()}` } })
    .then((r) => r.json())
    .then((data) => this.setState({ dashboard: data }));
}
```

로그인 토큰은 기존 `src/pages/auth/authApi.ts`의 `login()`, `getAuthToken()`을 그대로 쓰면 돼요.
