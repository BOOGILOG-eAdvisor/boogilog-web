# 학업 설계 및 로드맵 API 연동 (v0.2)

기준: boogilog-docs/api/api-spec-v0.2.md (12/22) 및 boogilog-api develop의 실제 DTO (PR #10, #17, #18, #21).

## 실행 모드

- 기본: `npm run dev` → `/roadmap` → 학업정보 → 진로 필수 선택 → 트랙 추천·선택 → 로드맵.
- Mock 진로 인기순·추천과 학업 현황은 시연용이다. 실제 교육과정은 백엔드 data.sql의 학교 데이터 사본(`schoolData.json`, 65개 학과·트랙 / 597행)을 사용한다. 오프라인 로드맵의 대표 과목 배치는 시연용이며 공식 서버 자동 배치 결과는 아니다. 기존 브라우저 편집 내용은 보존되며 API 원본 보기로 새 교육과정 샘플을 표시할 수 있다.
- 서버 모드: 프로젝트 루트의 `.env.local` 설정 후 Vite 재시작.

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

최신 백엔드 PR #21에 맞춰 `/login`에서 서버에 등록된 계정으로 로그인한다. `POST /auth/login` 응답의 `token`을 `sessionStorage`의 `boogilog-auth-token`에 저장하며, 로드맵·추천 API 요청은 `Authorization: Bearer {token}`을 보낸다. 사용자 ID 환경변수와 X-User-Id fallback은 사용하지 않는다. 토큰 없이 로드맵에 들어가거나 인증이 거부(401)되면 로그인 화면으로 이동한다. API 주소가 없으면 기존 mock 로그인과 mock 데이터를 사용한다. CORS는 프론트 주소(기본 localhost:5173)를 허용해야 한다.

## API

| 동작 | 메서드와 경로 |
|---|---|
| 학과·트랙 목록 | GET /units |
| 교육과정 조회 | GET /units/{unitId}/curriculum |
| 진로 목록 | GET /careers?unitId= |
| 같은 트랙·학과 인기 진로 | GET /careers/popular?unitId=&scope=TRACK 또는 DEPARTMENT |
| 관심 키워드 자동 진로 추천 | POST /careers/suggestions |
| 성적·진로 기반 트랙 추천 | POST /recommendations/tracks |
| 대표 로드맵 목록 | GET /me/roadmaps |
| 상세·부족분 | GET /roadmaps/{roadmapId} |
| 검사 | GET /roadmaps/{roadmapId}/check |
| 최초 로드맵 생성 | POST /me/roadmaps |
| 학업 현황 | GET /me/academic-summary |
| 학교 전체 과목 검색 | GET /courses?keyword=&page=0&size=50 |
| 남은 학점 기반 추천 과목 | GET /roadmaps/{roadmapId}/course-suggestions?keyword= |
| 교과·활동 추가 | POST /roadmaps/{roadmapId}/blocks |
| 학기·순서 이동 | PATCH /roadmap-blocks/{blockId} |
| 블록 삭제 | DELETE /roadmap-blocks/{blockId} |
| 졸업 후 5년 계획 저장 | PATCH /roadmaps/{roadmapId} |

## 구현과 규격

- 진로 단계에서 입학 학과와 희망 진로를 반드시 선택해야 다음으로 이동한다. 키워드와 적성검사 직업은 선택이며 추천 버튼은 키워드 또는 검사 직업이 있어야 활성화된다. 선택 내용은 브라우저 초안에 저장하고 추천 요청에는 admissionUnitId, careerCategory, interests 및 선택적 assessment를 전달한다. 별도 회원 프로필 전체 PUT은 실행하지 않는다.
- 추천의 byGrades, byCareer, combination, preparing, seniors를 표시한다. 교육과정이 준비된 추천 트랙 한 개를 선택해 과목 목록을 조회하고 최초 로드맵 생성 요청에 track1Id를 실어 보낸다. 이미 존재하는 대표 로드맵은 자동으로 덮어쓰지 않는다. 2트랙 조합은 참고 표시이며 동시에 선택하는 기능은 별도 작업이다.
- 로드맵 표는 8개 학기 × 교과·비교과·학사제도·교외활동 4줄. 서버 enum에 교외활동 전용 값이 없어 EXTRACURRICULAR에 note 접두사 `교외활동:`를 붙여 구분한다. 서버 BlockCreateRequest에는 category가 없고 note는 저장되므로 재조회 후에도 구분된다. EMPTY는 교과 선택 빈칸으로 처리(명시된 category가 있으면 해당 줄).
- 블록 추가는 실제 서버 DTO에 맞춰 해당 학기 마지막에 추가한다. 이동은 `{ year, semester, sortOrder }`로 PATCH(1부터 시작), 숫자 ID 유지. 완료 블록은 기존과 동일하게 이동·삭제 불가.
- 학교 전체 과목은 검색 API로 50개씩 조회하고, 선택 트랙은 기존 교육과정에서 검색한다. `credits: null`은 학점 미정으로 표시하고 학점 합계에서 제외한다. `category: null`은 이수구분 미정으로 표시한다. 이수구분 필터는 현재 페이지에 적용한다.
- 로드맵 블록의 `trackLabel`이 있으면 과목 이름 위에 표시한다. 서버 모드에서 과목 삭제 후 상세를 재조회하고 `shortfalls`의 CAPSTONE 메시지를 알림창으로 표시한다.
- 서버 모드의 추천 과목 탭은 남은 학점, 자유 선택 학점, 추천 이유와 최근 개설 학기를 표시하며 선택한 학기에 과목을 추가할 수 있다. 키워드는 선택 사항이고 로드맵 편집 후 추천 결과를 다시 조회한다.
- 졸업 후 계획은 최대 2000자, `{ postgradPlan }` PATCH 후 상세 재조회. Mock 모드에서는 브라우저 localStorage에 저장한다.
- 실제 교육과정과 과목코드는 API 응답 사용. 오프라인 사본은 백엔드 시드의 학교 데이터만 포함(사용자·로그인 데이터 없음).
- 졸업요건·검사 결과는 상세 및 검사 API를 통해 표시한다. Mock 학업 정보 입력과 완료 과목 편집은 브라우저 초안이며 실제 성적 기반 추천은 서버에 이미 저장된 이수 내역을 사용한다.

## 검증

실제 서버에 연결한 뒤 로그인 성공, Authorization 헤더, 학교 데이터 조회, 진로 추천, 블록 추가·이동, 계획 저장을 확인한다.
