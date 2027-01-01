/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class PortfolioLogic extends DCLogic {
  constructor(p){ super(p); this.state = { mode:'web', grade:true, on:{c1:true,c4:true,p1:true,x1:true,x3:true}, done:{}, copied:false, pdf:false, target:'백엔드 개발자', ai:false, applied:false }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const I=[
      {id:'c1',g:'수업',title:'컴퓨터프로그래밍',grade:'A0',when:'2025-1',learn:'Python 기초, 학식 페이지 크롤러 첫 버전',sk:['Python'],job:1},
      {id:'c2',g:'수업',title:'자료구조',grade:'B+',when:'2025-2',learn:'스택·큐·트리를 C로 구현',sk:['C'],job:1},
      {id:'c3',g:'수업',title:'데이터베이스',grade:'B0',when:'2026-1',learn:'ERD와 SQL 기초',sk:['SQL'],job:1},
      {id:'c4',g:'수업',title:'C언어',grade:'A+',when:'2025-2',learn:'포인터와 메모리 구조',sk:['C'],job:1},
      {id:'c5',g:'수업',title:'웹디자인기초',grade:'A0',when:'2026-1',learn:'와이어프레임과 UI 원칙',sk:['Figma'],job:0},
      {id:'p1',g:'프로젝트·게시글',title:'학식 메뉴 알림 웹 프로젝트',when:'2026.12',sk:['React','Spring Boot','크롤링'],job:1},
      {id:'p2',g:'프로젝트·게시글',title:'웹프로그래밍 과제 회고',when:'2026.10',sk:[],job:1},
      {id:'x1',g:'비교과',title:'하계방중 프로그래머스 코딩특강',when:'2026.06',pts:'100P',desc:'4주 알고리즘 특강 수료',job:1},
      {id:'x2',g:'비교과',title:'컴퓨터공학부 코딩라운지',when:'2025.12',pts:'50P',desc:'학기 중 코딩 스터디',job:1},
      {id:'x3',g:'비교과',title:'한성튜터링',when:'2025.06',pts:'30P',desc:'튜티로 참여',job:0},
      {id:'l1',g:'자격증·어학',title:'운전면허 1종 보통',when:'2026.12',desc:'필기 92점',job:0},
      {id:'l2',g:'자격증·어학',title:'정보처리기사 필기',when:'2027.03 예정',desc:'준비 중',job:1}
    ];
    const s=this.state, on=s.on;
    const sel=I.filter(i=>on[i.id]);
    const grp=['수업','프로젝트·게시글','비교과','자격증·어학'];
    const skills=[...new Set(sel.flatMap(i=>i.sk||[]))];
    const TG={
      '백엔드 개발자':{role:'BACKEND DEVELOPER',intro:'불편한 학교생활을 작은 웹 서비스로 해결하는 백엔드 지망생입니다.',pick:{c1:'크롤링 시작점',p1:'결과 수치 있음',c3:'SQL',c4:'기초 · A+',c2:'코딩테스트 기초',x1:'알고리즘 100P'},drop:{c5:'직무 거리',p2:'프로젝트와 겹침',x3:'직무 무관',l1:'직무 무관',l2:'취득 후 추가'}},
      '데이터 분석가':{role:'DATA ANALYST',intro:'학교 데이터를 모아 서비스로 만들어 본 경험이 있는 데이터 직무 지망생입니다.',pick:{c3:'SQL 필수',p1:'크롤링 경험',c1:'Python 기초',x1:'알고리즘 100P'},drop:{c2:'우선순위 낮음',c4:'우선순위 낮음',c5:'직무 거리',p2:'프로젝트와 겹침',x3:'직무 무관',l1:'직무 무관',l2:'취득 후 추가'}},
      '공공기관 전산직':{role:'IT 직무 · 공공기관',intro:'학교 행정의 불편함을 웹으로 풀어 본 전산직 지망생입니다.',pick:{c3:'DB 출제 범위',c2:'전공 기초',c1:'전공 기초',p1:'실무 경험',x1:'비교과 100P',x3:'협업·봉사'},drop:{c4:'겹치는 과목',c5:'직무 거리',p2:'프로젝트와 겹침',l1:'직무 무관',l2:'필기 합격 시 추가'}}
    };
    const tg=TG[s.target];
    return {
      aiBadge:'AI 추천', name:'김한성', links:['GitHub','이메일','부기홈'], address:'boogilog.hsu.ac.kr/p/hanseong', verified:'한성대 e-ADVISOR 인증',
      school:'한성대학교 컴퓨터공학부', schoolMeta:'웹공학 / 빅데이터 트랙 · 2025.03 ~ 재학 (2학년)', schoolSub:'졸업학점 45/130 · 비교과 200P · 공인외국어 미응시',
      sheetTerm:'2026-2학기 기준', sid:'DEMO20250001', tracks:'웹공학 / 빅데이터', career:'백엔드 개발자',
      targets:Object.keys(TG).map(k=>chip(k,k===s.target,()=>this.setState({target:k,ai:false,applied:false}))),
      runAi:()=>this.setState({ai:true,applied:false}), aiLabel:s.ai?'다시 추천':'AI 추천 받기', aiOn:s.ai,
      aiList:[...Object.keys(tg.pick).map(id=>({verb:'담기',fg:'#003C8F',title:I.find(i=>i.id===id).title,why:tg.pick[id]})),...Object.keys(tg.drop).map(id=>({verb:'빼기',fg:'#9CA3AF',title:I.find(i=>i.id===id).title,why:tg.drop[id]}))],
      applyAi:()=>{const n={};Object.keys(tg.pick).forEach(id=>n[id]=true);this.setState({on:n,applied:true});}, applyLabel:s.applied?'추천대로 담음':'추천대로 담기',
      role:tg.role, intro:tg.intro,
      modes:[['web','웹 포트폴리오'],['consult','상담용 한 장']].map(([k,l])=>chip(l,k===s.mode,()=>this.setState({mode:k}))),
      isWeb:s.mode==='web', isConsult:s.mode==='consult',
      copyLink:()=>this.setState({copied:true}), copyLabel:s.copied?'링크 복사됨':'공유 링크 복사',
      savePdf:()=>this.setState({pdf:true}), pdfLabel:s.pdf?'PDF 준비됨':'PDF로 저장',
      toggleGrade:()=>this.setState({grade:!s.grade}), gLabel:s.grade?'성적 표시 켜짐':'성적 숨김', gBg:s.grade?'#003C8F':'#FFFFFF', gFg:s.grade?'#FFFFFF':'#4B5563',
      autoPick:()=>{const n={};I.forEach(i=>{if(i.g==='수업'?(i.grade.startsWith('A')&&i.job):i.job&&!/예정/.test(i.when)) n[i.id]=true;});this.setState({on:n});},
      pickedCount: sel.length,
      groups: grp.map(g=>({name:g,items:I.filter(i=>i.g===g).map(i=>{const o=!!on[i.id];return {title:i.title,tag:i.grade||i.pts||i.when,tagFg:(i.grade||'').startsWith('A')?'#003C8F':'#6B7280',bg:o?'#F4F8FE':'#FFFFFF',box:o?'1px solid #003C8F':'1px solid #CBD2DC',fill:o?'#003C8F':'#FFFFFF',mark:o?'✓':'',toggle:()=>this.setState({on:{...on,[i.id]:!o}})};})})),
      skills: skills.length?skills:['없음'],
      projects: sel.filter(i=>i.id==='p1').map(i=>({title:i.title,meta:'개인 프로젝트 · '+i.when+' · '+i.sk.join(' · '),lines:[{k:'문제',v:'학식 메뉴를 매일 학교 홈페이지에서 찾아야 함'},{k:'한 일',v:'식단 페이지 크롤링 → Spring Boot API → React 화면, 직접 배포'},{k:'결과',v:'친구 10명이 매일 사용, 첫 배포 경험'}]})),
      hasProj: !!on.p1,
      courses: sel.filter(i=>i.g==='수업').map(i=>({...i,gradeShown:s.grade?i.grade:''})), hasCourse: sel.some(i=>i.g==='수업'),
      exps: sel.filter(i=>i.g==='비교과'||i.g==='자격증·어학'||i.id==='p2').map(i=>({date:i.when,title:i.title,desc:i.desc||'게시글',tag:i.pts||i.g})), hasExp: sel.some(i=>i.g==='비교과'||i.g==='자격증·어학'||i.id==='p2'),
      status:[{k:'졸업학점',v:'45 / 130'},{k:'웹공학 전공',v:'21 / 39'},{k:'빅데이터 전공',v:'18 / 39'},{k:'교양',v:'24 / 31'},{k:'비교과',v:'200 / 800P'},{k:'공인외국어',v:'없음'}],
      gaps:['웹공학 전공필수 6과목 남음 · 캡스톤디자인 4-1에만 개설','공인외국어 성적 없음 (졸업요건 확인 필요)','3학년 2학기 이후 계획 비어 있음'],
      plan:[{s:'3-1',v:'웹프레임워크1 · 웹서버프로그래밍 · 데이터베이스설계 · 빅데이터프로그래밍 · 인공지능 (15학점)'},{s:'겨울방학',v:'동계 SW 해커톤 · 정보처리기사 필기'},{s:'3-2',v:'비어 있음'},{s:'졸업 후',v:'백엔드 신입 → 클라우드 자격증'}],
      done: sel.map(i=>i.title+(i.grade&&s.grade?' ('+i.grade+')':'')+(i.pts?' · '+i.pts:'')),
      asks:['3-2에 클라우드 컴퓨팅이랑 데이터마이닝 같이 들어도 되는지','현장실습(인턴) 신청 시기','공인외국어 준비 시기'].map((t,i)=>({t,mark:s.done[i]?'✓':'',toggle:()=>this.setState({done:{...s.done,[i]:!s.done[i]}})}))
    };
  }
}
