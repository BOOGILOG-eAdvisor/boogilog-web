# 로드맵 API 연동 (부기로그 API 명세 v0.1)

기준: `boogilog-docs/api/api-spec-v0.1.md` (2026-12-20). 다른 팀 화면은 수정하지 않는다.

## 실행 모드

- 기본(Mock): `npm run dev` → `/roadmap/plan`. `public/mock/roadmap.json`을 HTTP GET으로 조회한다. JSON은 상세 API와 동일한 `id`, `userId`, `title`, `isPrimary`, `postgradPlan`, `semesters[].blocks[]` 형태다. 표시되는 과목 코드 V9xxxxx는 **시연용 가짜 코드**다.
- 서버: 프로젝트 루트에 `.env.local`을 만들고 아래 설정 후 Vite를 다시 실행한다.

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_API_USER_ID=2
```

서버 API 요청에는 `X-User-Id` 헤더가 추가된다. 프론트 주소에 대한 CORS 허용이 필요하다. 배포 시 실제 API 주소로 교체한다. 서버 모드에서는 로컬 수정 로드맵을 무시하고 서버 데이터를 표시한다.

## 연결된 경로

| 동작 | 메서드와 경로 |
|---|---|
| 대표 로드맵 선택 (없으면 첫 번째) | GET /me/roadmaps |
| 상세 조회 | GET /roadmaps/{roadmapId} |
| 새 로드맵 (목록이 비었을 때 버튼) | POST /me/roadmaps |
| 과목 검색 목록 | GET /courses?keyword= |
| 학업 현황 | GET /me/academic-summary |
| 과목 블록 추가 | POST /roadmaps/{roadmapId}/blocks |
| 학기/순서 변경 | PATCH /roadmap-blocks/{blockId} |
| 블록 삭제 | DELETE /roadmap-blocks/{blockId} |

상세 응답이 모든 학기를 포함하지 않아도 빈 학기를 채워 8개를 표시한다. COURSE, EXTRACURRICULAR, ACADEMIC_SYSTEM, EMPTY 유형과 COMPLETED, IN_PROGRESS, PLANNED 상태를 유지한다. 숫자 블록 ID는 서버 요청에 그대로 사용하고 드래그용 UI 키만 문자열로 변환한다.

## 아직 확정되지 않은 규격 (백엔드와 확인)

v0.1 문서는 **블록 추가·이동·로드맵 생성 요청 본문**과 과목 검색·목록의 세부 응답 예시를 명시하지 않는다. 따라서 다음은 프론트의 임시 연동 가정이다.

- GET /me/roadmaps: `{ id, isPrimary }`를 포함하는 배열, GET /courses: `{ courseCode, name, credits, category }` 배열 (`title`도 허용).
- POST /me/roadmaps: `{ title }` (빈 로드맵 생성).
- POST /roadmaps/{id}/blocks: `{ blockType: "COURSE", courseCode, year, semester, order, status: "PLANNED" }`.
- PATCH /roadmap-blocks/{id}: `{ year, semester, order }`. `order`가 0부터 시작하고 서버가 나머지 블록 순서를 자동 조정한다고 가정한다.
- 위 가정은 실제 구현과 대조하고 필요하면 `roadmapApi.ts`에서 수정한다. 서버 수정 성공 후 상세 GET을 다시 호출하여 화면에 서버 결과를 반영한다. 실패 시 메시지를 표시한다.

Mock 편집은 `boogilog-academic-plan-v2` localStorage에 저장한다. 이전 v1 학업 입력값은 가져오되 기존 편집 로드맵은 형식이 달라 자동 이관하지 않으며 v1 키 자체를 삭제하지 않는다. 초기화 버튼으로 서버가 아닌 Mock 원본을 다시 표시할 수 있다.

학업정보 입력, 진로 선택, 추천 결과 화면의 데이터는 현재 기존 Mock 로직을 사용한다. 추천 API 연동에는 실제 입학 학과/트랙 ID와 관심사·검사 결과 입력 규격, `/units` 등 학교 데이터의 응답 확인이 필요하다.
