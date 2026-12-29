# v2 시안 화면

Claude 디자인 캔버스 시안을 그대로 옮긴 화면이에요. 기존 화면(`/main`, `/mini-home`, `/roadmap`)과 따로 `/v2/...` 주소에서 동작해요.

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
