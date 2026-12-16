# boogilog-web
부기로그 프론트엔드 (미니홈피, 퀘스트북 로드맵)

## Tech Stack

- React 19.3.1
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM

## Requirements

- Node.js   v26.15.0
- npm       v11.21.3

## Installation

### 1. Clone Repository

    git clone https://github.com/BOOGILOG-eAdvisor/boogilog-web.git
    cd boogilog-web/boogilog-web

### 2. Install Dependencies

    npm install

### 3. Start Development Server

    npm run dev

개발 서버 실행 후 터미널에 표시되는 URL로 접속합니다.

## Git Branch Strategy

작업은 아래 브랜치 규칙에 따라 진행합니다.

### Branch Structure

- `main`: 최종 배포 및 안정화된 코드 관리
- `develop`: 개발 작업의 기준 브랜치
- `feature/*`: 개별 기능 및 페이지 개발 브랜치

### Work Flow

1. `develop` 브랜치에서 최신 코드를 Pull 합니다.
2. `develop` 브랜치를 기준으로 새로운 `feature/*` 브랜치를 생성합니다.
3. 생성한 Feature 브랜치에서 작업을 진행합니다.
4. 작업이 완료되면 `develop` 브랜치로 Pull Request를 생성합니다.
5. 코드 확인 후 `develop` 브랜치에 Merge 합니다.

### Branch Naming Convention

브랜치 이름은 `feature/작업내용` 형식으로 작성합니다.

예시:
- `feature/main-page`
- `feature/mini-home`
- `feature/quest-book`
- `feature/login`

### Important

- `main`과 `develop` 브랜치에서 직접 작업하지 않습니다.
- 모든 개발 작업은 별도의 Feature 브랜치에서 진행합니다.
- 작업 전 반드시 `develop` 브랜치를 최신 상태로 업데이트합니다.
- 작업 완료 후에는 Pull Request를 통해 `develop`에 반영합니다.