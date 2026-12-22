# 로드맵 API 연결

## Mock 실행

`npm run dev`로 실행하고 `/roadmap/plan`에 접근한다.
기본적으로 `public/mock/roadmap.json`에 HTTP GET 요청을 보낸다.
JSON은 1~4학년, 각 1·2학기 (총 8개 학기)를 포함해야 한다.
Mock 모드에서는 선택한 진로의 추천 과목이 없는 경우 기존 추천 규칙으로 추가된다.

## 실제 서버 연동

프로젝트 루트 `.env.local`에 백엔드에서 제공한 조회 URL을 넣고 Vite를 다시 실행한다.

```env
VITE_ROADMAP_API_URL=https://your-server.example/api/roadmap
```

요청: `GET <설정 URL>?entry=2023학년도&career=웹 개발` (값은 URL 인코딩됨).
서버가 다른 origin이면 서버에서 프론트엔드 origin의 CORS를 허용해야 한다.
응답 예시 (예시는 1학기만 발췌, 실제 응답에는 8개 학기 모두 필요):

```json
{
  "semesters": [
    {
      "year": 1,
      "semester": 1,
      "courses": [
        { "id": "cs101", "name": "프로그래밍 기초", "credits": 3, "code": "CS101", "category": "전공" }
      ]
    }
  ]
}
```

과목의 `id`(전체 학기에서 고유한 문자열), `name`은 필수이고 `credits`, `code`, `category`는 선택이다.
빈 학기는 `courses: []`로 전달한다. 학기 순서는 자동으로 정렬된다.
실제 API 모드에서는 서버가 반환한 과목을 그대로 표시하며, Mock 추천 과목을 삽입하지 않는다.
조회 실패 또는 잘못된 응답이면 오류 메시지와 재시도 버튼을 표시한다.

## 편집 및 상세 화면

- 상세 보기: 각 학기의 링크를 누르면 URL의 `?semester=1`~`8`로 이동한다.
- 로드맵 수정: 수강 계획 과목을 드래그해 학기 간 이동하거나 과목 앞에 놓아 순서를 변경한다. 학기 선택 드롭다운으로도 이동 가능하다.
- 이미 이수한 과목은 이동·삭제하지 않는다.
- 수정 내용은 기존 `localStorage`의 `boogilog-academic-plan-v1`에 저장된다. 새로고침 후에도 유지된다.
- `API 원본 보기`는 저장된 수정 내용을 삭제하고 조회한 API 결과를 다시 보여준다.
- API의 저장(PUT/PATCH) 규격은 아직 제공되지 않아 서버에 편집 결과를 전송하지 않는다.
