# 부기로그 API 명세 v0.1

2026년 12월 20일 · @김예민

프론트(React)와 백엔드(Spring Boot)가 주고받는 주소와 데이터 모양을 정한 초안. 정헌이 ERD v1, 윤경이가 만든 게시글·오브젝트 API, 기환·예령이 화면의 목데이터를 기준으로 맞춤. 프론트는 이 형식대로 가짜 JSON을 먼저 만들고, 백엔드는 이 주소대로 구현하면 됨.

## 공통 규칙

모든 API는 `/api`로 시작하고 JSON으로 주고받음. 로그인이 붙기 전까지는 윤경이 방식대로 `X-User-Id` 헤더로 "누가 요청했는지"를 보냄.

| 항목 | 규칙 |
| --- | --- |
| 주소 | 로컬 `http://localhost:8080/api` · 배포 주소는 정헌이 서버 정해지면 추가 |
| 로그인 (1\~2주차) | 헤더 `X-User-Id: 2` (시연용 가짜 학생 id 1\~16) |
| 로그인 (3주차\~) | 세션 쿠키 또는 JWT로 교체. 바꿔도 주소는 그대로 |
| `me` | 주소의 `/me`는 "지금 로그인한 나". 남의 것은 `/users/{userId}` |
| ID | 숫자(Long). 과목은 과목코드(`V024003`), 트랙은 트랙 ID(`T038`), 비교과는 프로그램 ID(`EX0002`) |
| 날짜 | 날짜는 `2026-12-20`, 시각은 `2026-12-20T21:10:00` (한국 시간) |
| 학기 | `year`(학년 1\~4) + `semester`(1 또는 2). 실제 연도가 필요하면 `academicYear`(2026) |
| 목록 | 배열로 바로 응답. 많아지는 목록만 `?page=0&size=20` |
| 성공 코드 | 조회 200, 생성 201, 삭제 204 |

에러는 전부 같은 모양으로 응답함. 프론트는 `message`를 그대로 화면에 띄우면 됨.

```json
{ "code": "POST_NOT_FOUND", "message": "게시글을 찾을 수 없어요" }
```

| 코드 | 언제 |
| --- | --- |
| 400 `INVALID_INPUT` | 필수 값 빠짐, 글자 수 초과 |
| 401 `UNAUTHORIZED` | 로그인 안 함 (`X-User-Id` 없음) |
| 403 `FORBIDDEN` | 남의 글 수정, 비공개 로드맵 Fork 시도 |
| 404 `…_NOT_FOUND` | 없는 글·사용자·로드맵 |

## API 목록

총 44개 중 5개는 윤경이가 이미 만들었음(✅). 담당은 ERD 영역 기준으로 나눠서, 회원·미니홈피·소셜은 윤경, 학교 데이터·이수·졸업·추천·로드맵·Fork는 예린. 윤경이가 만든 5개는 지금 주소에 `/api`가 없어서, `application.yaml`에 `server.servlet.context-path: /api` 한 줄만 넣으면 됨.

| 영역 | 메서드 | 경로 | 설명 | 담당 | 주차 | 상태 |
| --- | --- | --- | --- | --- | --- | --- |
| 회원 | POST | /auth/signup | 회원가입 (이메일, 비밀번호, 닉네임) | 윤경 | 3 |  |
| 회원 | POST | /auth/login | 로그인 | 윤경 | 3 |  |
| 회원 | GET | /me | 내 기본 정보 (닉네임, 학년, 트랙) | 윤경 | 2 |  |
| 프로필 | GET / PUT | /me/profile | 학적 정보: 입학연도, 학년, 입학 학과, 희망 진로, 관심사, 소개 | 윤경 | 2 |  |
| 프로필 | PUT | /me/tracks | 1·2트랙 선택 | 윤경 | 2 |  |
| 프로필 | GET / PUT | /me/privacy | 공개 설정: PRIVATE / HOMEPAGE / FORK | 윤경 | 2 |  |
| 학교 데이터 | GET | /units | 학과·트랙 목록 (`?college=IT공과대학`) | 예린 | 2 |  |
| 학교 데이터 | GET | /units/{unitId}/curriculum | 트랙 교육과정 (권장 학년·학기, 이수구분) | 예린 | 2 |  |
| 학교 데이터 | GET | /courses | 과목 검색 (`?keyword=&semester=2026-2`) | 예린 | 2 |  |
| 학교 데이터 | GET | /programs | 비교과 검색 (`?keyword=&category=`) | 예린 | 2 |  |
| 이수 내역 | GET / POST | /me/course-completions | 내가 들은 과목 보기·추가 | 예린 | 2 |  |
| 이수 내역 | DELETE | /me/course-completions/{id} | 이수 과목 삭제 | 예린 | 2 |  |
| 이수 내역 | GET / POST | /me/program-completions | 내 비교과 보기·추가 | 예린 | 2 |  |
| 졸업요건 | GET | /me/academic-summary | 학업 현황: 취득·필요 학점, 영역별 학점, 비교과 포인트(이월 포함), 전필 미이수 | 예린 | 2 |  |
| 트랙 추천 | POST | /recommendations/tracks | 1학년 트랙 추천 (성적 기반 + 희망 진로 기반) | 예린 | 2 |  |
| 로드맵 | GET | /me/roadmaps | 내 로드맵 여러 개 목록 | 예린 | 2 |  |
| 로드맵 | POST | /me/roadmaps | 로드맵 만들기 (빈 로드맵 또는 추천으로 채운 초기 로드맵) | 예린 | 2 |  |
| 로드맵 | GET | /roadmaps/{roadmapId} | 로드맵 상세 (학기별 블록) | 예린 | 2 |  |
| 로드맵 | PATCH / DELETE | /roadmaps/{roadmapId} | 이름·대표 로드맵·졸업 후 계획 수정, 삭제 | 예린 | 2 |  |
| 로드맵 | POST | /roadmaps/{roadmapId}/blocks | 과목·비교과·학사제도·빈칸 블록 추가 | 예린 | 2 |  |
| 로드맵 | PATCH / DELETE | /roadmap-blocks/{blockId} | 블록 이동(학기·순서), 상태·메모 수정, 삭제 | 예린 | 2 |  |
| 로드맵 | GET | /roadmaps/{roadmapId}/check | 필터링 결과: 선수과목·개설학기·졸업요건 경고 목록 | 예린 | 3 |  |
| 선배·Fork | GET | /seniors | 선배 추천 (`?unitId=T038&career=백엔드`) | 예린 | 3 |  |
| 선배·Fork | GET | /users/{userId}/roadmap | 선배 대표 로드맵 (공개 설정 FORK일 때만) | 예린 | 3 |  |
| 선배·Fork | POST | /roadmaps/{roadmapId}/fork | 선배 로드맵을 내 로드맵으로 가져오기 + 자동 재구성 | 예린 | 3 |  |
| 선배·Fork | GET | /forks/{forkId} | Fork 비교 (원본 vs 내 것, 바뀐 부분) | 예린 | 3 |  |
| 미니홈피 | GET | /users/{userId}/minihome | 미니홈피 한 화면: 프로필, 방문자 수, 고정 글 3개, 최신 글, 오브젝트, 대표 배지 | 윤경 | 2 |  |
| 게시글 | POST | /posts | 글 쓰기 + 오브젝트 랜덤 지급 | 윤경 | 1 | ✅ |
| 게시글 | GET | /posts/{postId} | 글 상세 | 윤경 | 1 | ✅ |
| 게시글 | GET | /users/{userId}/posts | 글 목록 (`?category=`) | 윤경 | 1 | ✅ |
| 게시글 | PATCH / DELETE | /posts/{postId} | 글 수정·삭제 | 윤경 | 2 |  |
| 게시글 | PUT | /me/pinned-posts | 고정 글 3개 지정 (`[postId, postId, postId]`) | 윤경 | 2 |  |
| 오브젝트 | GET | /users/{userId}/objects | 받은 오브젝트 목록 | 윤경 | 1 | ✅ |
| 오브젝트 | PATCH | /objects/{objectId}/post | 오브젝트에 연결된 글 바꾸기 | 윤경 | 1 | ✅ |
| 오브젝트 | PATCH | /objects/{objectId}/position | 방 안 위치 저장 (`x`, `y`) | 윤경 | 2 |  |
| 소셜 | GET / POST | /users/{userId}/guestbook | 방명록 보기·쓰기 | 윤경 | 3 |  |
| 소셜 | POST / DELETE | /users/{userId}/like | 미니홈피 좋아요·취소 | 윤경 | 3 |  |
| 소셜 | POST / DELETE | /posts/{postId}/like | 게시글 좋아요·취소 | 윤경 | 3 |  |
| 소셜 | GET / POST | /me/messages | 쪽지함 보기·쪽지 보내기 | 윤경 | 3 |  |
| 탐색 | GET | /minihomes | 미니홈피 탐색: 학과 → 트랙 고르면 랭킹 (`?unitId=&sort=popular`) | 윤경 | 2 |  |
| 메인 | GET | /me/dashboard | 메인 블록: 학업 현황 요약, 비교과 알림, 선배 찾기 | 윤경 | 2 |  |
| 메인 | GET | /me/program-alerts | 조건에 맞는 비교과 알림 (남은 포인트·관심사 기준) | 예린 | 3 |  |
| 포트폴리오 | POST | /me/portfolio | AI가 미니홈피를 요약한 포트폴리오 만들기 | 윤경 | 3 |  |
| 로그 | POST | /events | 이용 로그 (화면 열람, Fork, 추천 클릭) | 정헌 | 4 |  |

## 핵심 API 예시

프론트가 가짜 JSON을 만들 때 이 모양을 그대로 쓰면 됨. 예시 값은 data 레포 `demo_seed`의 가짜 학생(웹하는 부기 id 1, 서버 짓는 선배 id 2)에서 가져옴.

### 게시글 등록 · POST /posts ✅

윤경이가 만든 형식 그대로. 응답에 이번에 받은 오브젝트가 같이 옴. `achieved`(수상·합격 여부)는 오브젝트 18종 확정되면 추가할 칸.

```json
요청
{ "category": "CONTEST", "title": "SW중심대학 경진대회 우수상", "content": "스터디 매칭 서비스로 우수상", "achieved": true }

응답 201
{
  "post": { "id": 7, "userId": 2, "category": "CONTEST", "categoryLabel": "공모전", "title": "SW중심대학 경진대회 우수상", "content": "스터디 매칭 서비스로 우수상", "aiSummary": null, "createdAt": "2026-12-20T21:10:00" },
  "grantedObject": { "id": 7, "type": "TROPHY", "typeLabel": "트로피", "postId": 7, "postTitle": "SW중심대학 경진대회 우수상", "x": null, "y": null }
}
```

### 로드맵 상세 · GET /roadmaps/{roadmapId}

학기별로 블록을 묶어서 줌. 예령이 퀘스트북 화면이 이 순서대로 그리면 됨. `blockType`은 COURSE / EXTRACURRICULAR / ACADEMIC\_SYSTEM / EMPTY, `status`는 COMPLETED / IN\_PROGRESS / PLANNED.

```json
{
  "id": 1, "userId": 1, "title": "웹하는 부기의 4년 로드맵", "isPrimary": true, "postgradPlan": "백엔드 개발자",
  "semesters": [
    { "year": 2, "semester": 2, "credits": 21, "blocks": [
      { "id": 31, "blockType": "COURSE", "courseCode": "V022006", "title": "빅데이터기초", "category": "전필", "credits": 3, "status": "IN_PROGRESS" }
    ]},
    { "year": 3, "semester": 1, "credits": 12, "blocks": [
      { "id": 40, "blockType": "COURSE", "courseCode": "V024004", "title": "웹서버프로그래밍", "category": "전필", "credits": 3, "status": "PLANNED", "reason": "교육과정 권장 학기 · 전공필수" },
      { "id": 44, "blockType": "EMPTY", "title": "비어 있음", "status": "PLANNED", "note": "선배 로드맵 Fork로 채울 칸" }
    ]}
  ]
}
```

### 학업 현황 · GET /me/academic-summary

기환이 메인 화면 목데이터(`AcademicSummaryData`)와 같은 이름을 쓰고, 예령이 로드맵에 필요한 영역별 학점·전필 미이수를 더함. 비교과는 학기당 200P까지 인정, 넘치면 200P 한도로 이월.

```json
{
  "track1": "웹공학트랙", "track2": "빅데이터트랙",
  "requiredCredits": 130, "earnedCredits": 51, "appliedCredits": 21,
  "gpa": 3.85, "majorGpa": 3.92, "maxGpa": 4.5,
  "creditCategories": [
    { "name": "교양", "earned": 24, "required": 31 },
    { "name": "웹공학트랙", "earned": 24, "required": 39 },
    { "name": "빅데이터트랙", "earned": 24, "required": 39 }
  ],
  "missingRequiredCourses": [ { "courseCode": "V024004", "name": "웹서버프로그래밍", "track": "웹공학트랙" } ],
  "earnedTotal": 200, "recognizedThisSemester": 0, "carryOver": 0, "recognizedTotal": 200, "requiredExtracurricularPoints": 800
}
```

### 트랙 추천 · POST /recommendations/tracks

1학년이 온보딩에서 입력한 값으로 추천. 성적 기반과 희망 진로 기반을 따로 보여주고, 추천 이유와 그 트랙 선배 미니홈피를 같이 줌.

```json
요청
{ "admissionUnitId": "T045", "careerCategory": "게임·그래픽", "interests": ["게임", "그림", "코딩"], "assessment": { "source": "고용24 직업선호도", "topJobs": ["게임 그래픽 디자이너"] } }

응답 200
{
  "byGrades": [ { "unitId": "T038", "name": "웹공학트랙", "score": 82, "reason": "웹프로그래밍기초 A+" } ],
  "byCareer": [ { "unitId": "T030", "name": "게임그래픽디자인트랙", "score": 91, "reason": "관심사 게임·그림과 교육과정(게임캐릭터컨셉아트) 일치" } ],
  "seniors": [ { "userId": 13, "displayName": "캐릭터 그리는 선배", "unitId": "T030" } ]
}
```

### 로드맵 Fork · POST /roadmaps/{roadmapId}/fork

선배 로드맵을 내 것으로 복사하고, 내가 이미 들은 과목·내 트랙에 없는 과목을 자동으로 바꾼 뒤 바뀐 목록을 줌.

```json
요청
{ "title": "서버 짓는 선배 로드맵 Fork", "fromYear": 3 }

응답 201
{
  "forkId": 2, "roadmapId": 21, "sourceRoadmapId": 2,
  "changes": [
    { "type": "REMOVE", "before": { "title": "데이터베이스" }, "reason": "이미 이수한 과목" },
    { "type": "ADD", "after": { "title": "웹프레임워크1", "courseCode": "V024005" }, "reason": "웹공학 전필인데 원본에 없음" }
  ]
}
```

## 화요일(12/22) 회의에서 정할 것

게시글 카테고리는 백엔드 제안에 맞춰 6개로 통일하고, 기존 세부 분류는 태그 선택지로 제공한다.

| 영역 | 프론트 (기환 `post.ts`) | 백엔드 (윤경 `Category`) | 제안 |
| --- | --- | --- | --- |
| 게시글 카테고리 | 기존 12개 | 6개: 수업, 해커톤, 공모전, 자격증, 비교과, 프로젝트 | 오브젝트 18종이 6개 기준이라 **6개로 통일**. 기존 세부 분류는 태그 선택지로 |
| 게시글 추가 칸 | 이미지, 태그, 좋아요·조회수, 공개 범위, 고정 여부 | 제목·내용·AI 요약만 | MVP는 좋아요수·고정 여부·태그만 추가, 이미지는 시간 남으면 |
| ID 타입 | 숫자 (`number`) | 숫자 (`Long`) | 프론트와 목데이터 ID를 백엔드 기준으로 **숫자**로 통일 |
| 로그인 | - | `X-User-Id` 헤더 | 2주차까지 헤더, 3주차에 세션 또는 JWT |
| 오브젝트 이름 | - | REPORT, LAPTOP 등 8종 | 18종 확정 후 가짜 데이터의 이름(BOOK\_STACK 등)과 맞추기 |
| 로드맵 트랙 이름 | 지능시스템·사이버보안 등 임시 이름 (`planData.ts`) | - | 학교 실제 트랙(`/units`)과 과목코드(`/units/{id}/curriculum`)로 교체 |

- [ ] 윤경: `application.yaml`에 `/api` 추가, `Category` 확정안 반영
- [ ] 최종 확정 후 기환·예령: 목데이터를 이 문서 형식으로 바꾸기
- [ ] 예린: 학교 데이터·졸업요건·로드맵 API 경로 확인 (바꾸고 싶으면 이 문서에 댓글)
