/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class GuestLogic extends DCLogic {
  renderVals(){
    return {
      locked:[{t:'내 학업 현황',d:'졸업학점 · 이수 · 비교과 포인트',ph:[1,2,3]},{t:'내 로드맵',d:'학기별 계획 · 졸업요건 검사',ph:[1,2,3]},{t:'AI 추천',d:'로드맵 · 학사정보 · 알림 설정 기준',ph:[1,2]}],
      cal:[{d:'D-7',t:'2026-2 성적 공개',date:'01.05'},{d:'D-24',t:'장바구니 신청',date:'01.22'},{d:'D-38',t:'2027-1 수강신청',date:'02.05'},{d:'D-45',t:'교차신청 마감',date:'02.12'}],
      progs:[{d:'D-3',t:'겨울 AI Vibe Coding 특강',pts:'45P'},{d:'D-4',t:'겨울 온라인 학습법 특강 (영상)',pts:'5P'},{d:'D-7',t:'트랙연계 취업멘토링',pts:'10~40P'}],
      tracks:['웹공학','빅데이터','모바일소프트웨어','디지털콘텐츠·가상현실','UX/UI디자인','비즈니스애널리틱스','AI응용','융합보안','+ 57개'],
      homes:[{n:'이도윤 선배',d:'웹공학 · 빅데이터 → 백엔드',l:48,img:'/v2/char_male.png'},{n:'최지우 선배',d:'웹공학 · UX/UI → 프론트엔드',l:31,img:'/v2/char_male.png'},{n:'정하린 선배',d:'모바일 · 빅데이터 → 앱 개발',l:22,img:'/v2/char_female.png'}]
    };
  }
}
