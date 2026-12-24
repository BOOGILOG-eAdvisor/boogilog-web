# 부기로그 API 명세 v0.2

Dec 22, 2026 · @김예민

프론트(React)와 백엔드(Spring Boot)가 주고받는 주소와 데이터 모양을 정한 초안. 정헌이 ERD v1, 윤경이가 만든 게시글·오브젝트 API, 기환·예령이 화면의 목데이터를 기준으로 맞춤. 프론트는 이 형식대로 가짜 JSON을 먼저 만들고, 백엔드는 이 주소대로 구현하면 됨.

> **v0.2 (12/22)**: 3차 회의 결정 반영. 게시글 카테고리 6개·ID 숫자·로그인 방식 확정, 진로 추천·선배 추천 API 추가, 이미 만들어진 API에 상태 표시. 바뀐 점은 맨 아래 「v0.1 → v0.2 바뀐 점」.

## 공통 규칙

모든 API는 `/api`로 시작하고 JSON으로 주고받음. 로그인이 붙기 전까지는 윤경이 방식대로 `X-User-Id` 헤더로 "누가 요청했는지"를 보냄.

| 항목 | 규칙 |
| --- | --- |
| 주소 | 로컬 `http://localhost:8080/api` · 배포 주소는 정헌이 서버 정해지면 추가 |
| 로그인 (1\~2주차) | 헤더 `X-User-Id: 2` (시연용 가짜 학생 id 1\~16) |
| 로그인 (3주차\~) | 세션 또는 JWT로 교체 (12/22 확정, 윤경이 편한 쪽). 바꿔도 주소는 그대로 |
| `me` | 주소의 `/me`는 "지금 로그인한 나". 남의 것은 `/users/{userId}` |
| ID | 숫자(Long), 프론트도 숫자로 (12/22 확정). 과목은 과목코드(`V024003`), 트랙은 트랙 ID(`T038`), 비교과는 프로그램 ID(`EX0002`) |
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

상태: ✅ develop에 머지됨 · 🔀 PR 올라감(머지 대기) · 빈칸은 아직. 담당은 회원·미니홈피·소셜은 윤경, 학교 데이터·이수·졸업·추천·로드맵·Fork는 예린. 윤경 PR #8이 머지되면 모든 주소 앞에 `/api`가 붙음.

| 영역 | 메서드 | 경로 | 설명 | 담당 | 주차 | 상태 |
| --- | --- | --- | --- | --- | --- | --- |
| 회원 | POST | /auth/signup | 회원가입 (이메일, 비밀번호, 닉네임) | 윤경 | 3 |  |
| 회원 | POST | /auth/login | 로그인 (세션 또는 JWT) | 윤경 | 3 |  |
| 회원 | GET | /me | 내 기본 정보 (닉네임, 학년, 1·2트랙, 공개 범위, 프로필 다 채웠는지) | 윤경 | 2 | 🔀 |
| 프로필 | GET / PUT | /me/profile | 학적 정보 + **희망 진로(필수)**: 입학연도, 학년, 입학 학과, 진로, 관심사, 소개 | 윤경 | 2 | 🔀 |
| 프로필 | GET / PUT | /me/tracks | 1·2트랙 선택 | 윤경 | 2 | 🔀 |
| 프로필 | GET / PUT | /me/privacy | 공개 설정: PRIVATE / HOMEPAGE / FORK | 윤경 | 2 | 🔀 |
| 학교 데이터 | GET | /units | 학과·트랙 목록 | 예린 | 2 | ✅ |
| 학교 데이터 | GET | /units/{unitId}/curriculum | 트랙 교육과정 (권장 학년·학기, 이수구분) | 예린 | 2 | ✅ |
| 학교 데이터 | GET | /courses | 과목 검색 (`?keyword=&semester=2026-2`) | 예린 | 3 |  |
| 학교 데이터 | GET | /programs | 비교과 검색 (`?keyword=&category=`) | 예린 | 3 |  |
| 이수 내역 | GET / POST | /me/course-completions | 내가 들은 과목 보기·추가 (코드만 넣으면 과목명·이수구분·학점 자동) | 예린 | 2 | ✅ |
| 이수 내역 | DELETE | /me/course-completions/{id} | 이수 과목 삭제 | 예린 | 2 | ✅ |
| 이수 내역 | GET / POST | /me/program-completions | 내 비교과 보기·추가 | 예린 | 3 |  |
| 졸업요건 | GET | /me/academic-summary | 학업 현황: 취득·남은 학점, 트랙별 전기·전필·전선, 전필 미이수, 비교과 포인트(이월 포함) | 예린 | 2 | ✅ |
| 트랙 추천 | POST | /recommendations/tracks | 1학년 트랙 추천 (성적 기반 + 진로 기반, 1·2트랙 조합) | 예린 | 2 | ✅ |
| **진로** 🆕 | GET | /careers | 트랙별 직업 목록 (`?unitId=T038`). data 레포 `track_careers_2026` 기준 | 예린 | 3 |  |
| **진로** 🆕 | GET | /careers/popular | 같은 트랙·같은 과 선배들이 많이 고른 진로 Top (`?unitId=&scope=TRACK\|DEPARTMENT`) | 예린 | 3 |  |
| **진로** 🆕 | POST | /careers/suggestions | 관심 키워드 → 진로 자동 추천 (적성검사 추천 직업은 선택) | 예린 | 3 |  |
| 로드맵 | GET / POST | /me/roadmaps | 내 로드맵 목록 / 만들기 (`mode`: RECOMMENDED 자동 · EMPTY, `creditsPerSemester`) | 예린 | 2 | ✅ |
| 로드맵 | GET | /roadmaps/{roadmapId} | 로드맵 상세 (학기별 블록 + 졸업요건 부족 `shortfalls`) | 예린 | 2 | ✅ |
| 로드맵 | PATCH / DELETE | /roadmaps/{roadmapId} | 이름·대표 로드맵·졸업 후 계획 수정, 삭제 | 예린 | 2 | ✅ |
| 로드맵 | POST | /roadmaps/{roadmapId}/blocks | 블록 추가 (COURSE · EXTRACURRICULAR · ACADEMIC\_SYSTEM · EMPTY) | 예린 | 2 | ✅ |
| 로드맵 | PATCH / DELETE | /roadmap-blocks/{blockId} | 블록 옮기기(학년·학기·순서), 상태·메모 수정, 삭제 | 예린 | 2 | ✅ |
| 로드맵 | GET | /roadmaps/{roadmapId}/check | 검사 결과: 학기 학점 한도·선수과목·개설 학기·비교과 200P·중복·졸업요건 (오류 → 경고 → 안내 순) | 예린 | 2 | ✅ |
| 선배·Fork | GET | /seniors | 선배 추천: **같은 트랙 + 진로 비슷한 선배** 순 (`?limit=6`, 기준은 로그인한 나) | 예린 | 3 |  |
| 선배·Fork | GET | /users/{userId}/roadmap | 선배 대표 로드맵 (공개 설정 FORK일 때만) | 예린 | 3 |  |
| 선배·Fork | POST | /roadmaps/{roadmapId}/fork | 선배 로드맵 가져오기 + 자동 재구성 | 예린 | 3 |  |
| 선배·Fork | GET | /forks/{forkId} | Fork 비교 (원본 vs 내 것) | 예린 | 4 |  |
| 미니홈피 | GET | /users/{userId}/minihome | 미니홈피 한 화면: 프로필, 방문자 수, 고정 글 3개, 최신 글, 오브젝트, 대표 배지 | 윤경 | 3 |  |
| 게시글 | POST | /posts | 글 쓰기 + 오브젝트 랜덤 지급 | 윤경 | 1 | 🔀 |
| 게시글 | GET | /posts/{postId} | 글 상세 | 윤경 | 1 | 🔀 |
| 게시글 | GET | /users/{userId}/posts | 글 목록 (`?category=`) | 윤경 | 1 | 🔀 |
| 게시글 | PATCH / DELETE | /posts/{postId} | 글 수정·삭제 | 윤경 | 3 |  |
| 게시글 | PUT | /me/pinned-posts | 고정 글 3개 지정 | 윤경 | 3 |  |
| 오브젝트 | GET | /users/{userId}/objects | 받은 오브젝트 목록 | 윤경 | 1 | 🔀 |
| 오브젝트 | PATCH | /objects/{objectId}/post | 오브젝트에 연결된 글 바꾸기 | 윤경 | 1 | 🔀 |
| 오브젝트 | PATCH | /objects/{objectId}/position | 방 안 위치 저장 (`x`, `y`) | 윤경 | 3 |  |
| 소셜 | POST / DELETE | /users/{userId}/like | 미니홈피 좋아요·취소 (**인기순 기준**) | 윤경 | 3 |  |
| 소셜 | GET / POST | /users/{userId}/guestbook | 방명록 | 윤경 | 4 |  |
| 소셜 | POST / DELETE | /posts/{postId}/like | 게시글 좋아요 | 윤경 | 4 |  |
| 소셜 | GET / POST | /me/messages | 쪽지 | 윤경 | 4 |  |
| 탐색 | GET | /minihomes | 미니홈피 탐색: 학과 → 트랙, `sort=likes`(인기순 = **좋아요순**, 기본) · `recent` | 윤경 | 3 |  |
| 메인 | GET | /me/dashboard | 메인 블록: 학업 현황 요약, 비교과 알림, 선배 찾기 | 윤경 | 3 |  |
| 메인 | GET | /me/program-alerts | 조건에 맞는 비교과 알림 | 예린 | 4 |  |
| 포트폴리오 | POST | /me/portfolio | AI 포트폴리오 만들기 | 윤경 | 4 |  |
| 로그 | POST | /events | 이용 로그 (화면 열람, Fork, 추천 클릭) | 정헌 | 4 |  |

## 핵심 API 예시

프론트가 가짜 JSON을 만들 때 이 모양을 그대로 쓰면 됨. 예시 값은 data 레포 `demo_seed`의 가짜 학생(웹하는 부기 id 1, 서버 짓는 선배 id 2)에서 가져옴.

### 게시글 등록 · POST /posts ✅

윤경이가 만든 형식 그대로. 응답에 이번에 받은 오브젝트가 같이 옴. `category`는 **6개로 확정**: `CLASS`(수업) · `HACKATHON`(해커톤) · `CONTEST`(공모전) · `CERTIFICATE`(자격증) · `EXTRACURRICULAR`(비교과) · `PROJECT`(프로젝트). 프론트의 다른 분류(동아리, 봉사 등)는 태그로. `achieved`(수상·합격 여부)는 오브젝트 18종 반영할 때 추가할 칸.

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

### 진로 자동 추천 · POST /careers/suggestions 🆕

진로는 **꼭 골라야 함**. 화면은 먼저 `GET /careers/popular`로 선배들이 많이 고른 진로를 보여주고, 학생이 관심 키워드를 고르면 이 API로 진로 후보를 추천. 적성검사(`topJobs`)는 넣어도 되고 안 넣어도 됨. 직업 키워드는 data 레포 `raw/track_careers_2026`(목표양성인력 → 1순위, 진출 분야 → 2순위).

```json
요청
{ "keywords": ["웹", "서버", "클라우드"], "unitIds": ["T038", "T036"], "topJobs": [] }

응답 200
{
  "suggestions": [
    { "career": "클라우드 개발자", "unitId": "T038", "score": 92, "reason": "키워드 클라우드·서버와 웹공학트랙 목표양성인력 일치" },
    { "career": "풀스택 엔지니어(front-end, back-end)", "unitId": "T038", "score": 85, "reason": "키워드 웹과 일치" },
    { "career": "데이터베이스 엔지니어", "unitId": "T036", "score": 60, "reason": "키워드 서버와 빅데이터트랙 진출 분야 일치" }
  ],
  "popular": [ { "career": "백엔드 개발자", "count": 5 } ]
}
```

### 선배 추천 · GET /seniors 🆕

**같은 트랙 + 진로 비슷한 선배** 순. 같은 진로 → 비슷한 진로 → 같은 트랙 좋아요순으로 채움. 공개 설정이 HOMEPAGE 이상인 선배만. 화면은 기환.

```json
응답 200
[
  { "userId": 2, "displayName": "서버 짓는 선배", "grade": 4, "tracks": ["웹공학트랙", "빅데이터트랙"], "career": "백엔드 개발자", "match": "SAME_CAREER", "likeCount": 12, "canFork": true, "reason": "같은 웹공학트랙 · 같은 진로(백엔드 개발자)" }
]
```

## 12/22 회의에서 확정된 것

| 항목 | 확정 |
| --- | --- |
| 게시글 카테고리 | 6개 (수업·해커톤·공모전·자격증·비교과·프로젝트). 나머지는 태그 |
| ID | 숫자(Long)로 통일. 프론트도 숫자 |
| 로그인 | 2주차까지 `X-User-Id` 헤더, 3주차에 세션 또는 JWT |
| 오브젝트 | 기획 문서 18종 그대로 |
| 진로 | 무조건 선택. 선배 인기 진로 + 키워드 자동 추천, 적성검사는 선택 |
| 선배 추천 | 같은 트랙 + 진로 비슷한 선배 |
| 미니홈피 인기순 | 좋아요순 |
| 로드맵 형식 | 이 문서 형식(`semesters → blocks`). 예령이 화면을 맞춤 |

## v0.1 → v0.2 바뀐 점

- 진로 API 3개 추가 (`/careers`, `/careers/popular`, `/careers/suggestions`), `/me/profile`에 희망 진로 필수
- 선배 추천 기준을 "같은 트랙 인기 3 + 랜덤 3"에서 "같은 트랙 + 진로 비슷"으로
- 미니홈피 탐색 정렬 `sort=likes`가 기본
- 로드맵 API를 예린 언니가 만든 그대로 정리: 만들기에 `mode`·`creditsPerSemester`, 상세 응답에 `shortfalls`, 검사 항목 6종
- API 목록에 상태(✅ 🔀) 추가. 방명록·게시글 좋아요·쪽지·포트폴리오는 4주차로
