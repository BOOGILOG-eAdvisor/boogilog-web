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
- `pages/X.logic.ts`: 화면 상태와 API/목업 데이터. `renderVals()`가 돌려주는 객체가 화면의 `v`예요.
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

조회 화면은 `ReadLogic`을 상속하고 `didMount()`에서 `loadScreen()`을 호출합니다. 한 화면에서 함께 쓰는 응답은 `readTogether()`로 모아 한 번에 반영합니다.

```ts
didMount() {
  if (!liveApi || !getAuthToken()) return;
  return this.loadScreen(async () => {
    const [dashboard, banners] = await readTogether([fetchDashboard(), fetchBanners()]);
    return { dashboard, banners };
  });
}
```

`renderVals()`에서 `this.state.fallback`과 인증 여부를 확인해 조회 결과와 조작 방식을 함께 선택합니다. `V2Header`에 `mock={v.mockData}`를 전달합니다. 이 속성을 생략하면 본문은 API 미연동 목업으로 표시됩니다.

로그인 토큰은 기존 `src/pages/auth/authApi.ts`의 `login()`, `getAuthToken()`을 그대로 쓰면 돼요.

## 현재 v2 API 연동

- 공통 클라이언트는 `src/v2/api/client.ts`이며 요청 함수는 `v2Api.ts`와 `adminApi.ts`에 있습니다.
- 인증: `POST /auth/login` 응답의 `token`을 `sessionStorage`에 저장하고 모든 인증 요청에 `Authorization: Bearer {token}`을 보냅니다.
- 메인: `GET /me/dashboard`
- 내 부기홈: `GET /users/{userId}/minihome`
- 부기홈 탐색: `GET /minihomes`
- 선배 부기홈: `GET /users/{userId}/minihome`
- 게시글 목록: `GET /users/{userId}/posts`
- 게시글 등록: `POST /posts`
- 현재 글쓰기 UI는 제목·본문·카테고리·달성 여부를 API로 보냅니다. 사진 업로드와 시리즈 저장은 연결되어 있지 않아 글쓰기 화면에 TODO로 표시합니다.
- 부기홈 좋아요: `POST /users/{userId}/like`, 취소는 `DELETE /users/{userId}/like`
- 헤더 알림: `GET /me/notifications`, 단건 읽음 `PATCH /me/notifications/{id}/read`, 전체 읽음 `PATCH /me/notifications/read-all`
- 메인 추천 배너: `GET /me/banners`; 학사일정 캘린더: `GET /academic-calendar?from=YYYY-MM-DD&to=YYYY-MM-DD`
- 내 부기홈 목표: `GET /users/{userId}/goals`, `POST /me/goals`, `PATCH /goals/{id}`, `DELETE /goals/{id}`
- 소개글·별명·BGM: `GET/PUT /me/intro`; 공개 설정: `GET/PUT /me/privacy`
- 질문: `GET/POST /users/{userId}/questions`, 답변/숨기기는 `PATCH /questions/{id}/answer`, `PATCH /questions/{id}/hide`
- 게시글 좋아요와 정렬: `POST/DELETE /posts/{id}/like`, `PUT /me/post-order`
- 부기룸은 API에 있는 오브젝트의 위치와 게시글 연결만 저장합니다. 오브젝트 추가·삭제·게시글 연결 해제 API는 없어 UI에서 저장할 수 없습니다.
- 조회 중 연결 실패, 10초 시간 초과 또는 5xx가 발생하면 해당 화면을 목업으로 전환합니다. 알림만 실패하면 알림 영역에 한정해 안내합니다.
- 401, 403, 입력 오류 등은 그대로 표시합니다. 병렬 조회에서 이런 오류와 서버 장애가 겹치면 오류 표시를 우선합니다. 로그인과 쓰기 실패는 목업 성공으로 처리하지 않습니다.
- 목업 조작은 브라우저에서만 반영됩니다. 목업 알림의 읽음 상태는 탭의 세션 저장소에 보관합니다.
- 로드맵 미리보기·교차신청 정보 등 API에 데이터가 없는 기능은 목업/TODO로 표시합니다. 선배 부기홈의 질문 등록은 API에 저장되며, 오브젝트 게시물 미리보기는 hover(키보드 포커스 포함)에서 표시됩니다. 클릭만으로 말풍선을 열지는 않습니다.

로컬에서 실행하려면 프론트 루트에 다음 환경변수를 설정합니다.

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

이 값이 없으면 기존 시안용 목업 데이터로 동작합니다. 백엔드 기본 CORS 대상은 `http://localhost:5173`입니다.
