/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class FirstLoginLogic extends DCLogic {
  constructor(p){ super(p); this.state = { g:1, step:0, name:'윤서아', sid:'2026010123', dept:'컴퓨터공학부', t1:'웹공학', t2:'빅데이터', ch:1, ints:{'웹':true,'디자인':true}, car:'아직 모르겠음', hol:{A:true,I:true}, pick:0, sem:0, took:{}, pts:'', pc:'백엔드 개발자', kws:{}, vis:1 }; }
  renderVals(){
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const s=this.state, upper=s.g>1;
    const names=upper?['학적 정보','들은 과목','희망 진로','완료']:['학적 정보','들은 과목','관심·진로','트랙 추천','완료'];
    const kind=upper?['info','courses','career','done']:['info','courses','interest','rec','done'];
    const k=kind[s.step];
    const ALL=['1-1','1-2','2-1','2-2','3-1','3-2','4-1','4-2'], CURI=(s.g-1)*2+1, SEMS=ALL.slice(0,CURI+1);
    const CUR={'1-1':[['컴퓨터프로그래밍','전공기초'],['미적분학','교양'],['대학글쓰기','교양'],['영어1','교양']],'1-2':[['C언어','전공기초'],['자료구조','전공기초'],['영어회화','교양'],['사고와 표현','교양']],'2-1':[['웹디자인기초','전공선택'],['데이터베이스','전공기초'],['선형대수','교양'],['객체지향언어1','전공기초']],'2-2':[['웹프로그래밍','전공필수'],['빅데이터기초','전공필수'],['객체지향언어2','전공기초'],['데이터통신','전공선택']],'4-1':[['웹공학 캡스톤디자인','전공필수'],['정보보호','전공선택'],['빅데이터 캡스톤디자인','전공필수']],'4-2':[['현장실습','교양']],'3-1':[['웹프레임워크1','전공필수'],['웹서버프로그래밍','전공필수'],['데이터베이스설계','전공필수'],['인공지능','전공선택']],'3-2':[['클라우드 컴퓨팅','전공선택'],['데이터마이닝','전공필수'],['SW설계 및 테스트','전공필수'],['캡스톤 준비','교양']]};
    const sem=SEMS[Math.min(s.sem,SEMS.length-1)]||'1-1', curSem=Math.min(s.sem,SEMS.length-1)===CURI;
    const took=s.took, key=(c)=>sem+'|'+c;
    const doneCount=Object.keys(took).filter(x=>took[x]).length;
    const hk=Object.keys(s.hol).sort().join('');
    const recs=hk==='AI'?[{name:'웹공학 × UX/UI디자인',score:63,why:'웹·디자인 · 탐구·예술형'},{name:'디지털콘텐츠·가상현실 × UX/UI',score:58,why:'예술형 · 게임'},{name:'웹공학 × 빅데이터',score:52,why:'탐구형 · 선배 백엔드'}]:[{name:'웹공학 × 빅데이터',score:60,why:'관심 분야 · 선배 진로'},{name:'웹공학 × UX/UI디자인',score:55,why:'웹 · 디자인'},{name:'빅데이터 × 비즈니스애널리틱스',score:47,why:'데이터 · 통계'}];
    const charImg=s.ch?'/v2/char_female.png':'/v2/char_male.png';
    return {
      gradeLabel:s.g+'학년', stepNo:s.step+1, stepTotal:names.length,
      steps:names.map((n,i)=>({n:i+1,label:n,bar:i<=s.step?'#003C8F':'#E5E9F0',fg:i===s.step?'#111827':'#6B7280',w:i===s.step?700:500})),
      isInfo:k==='info',isInterest:k==='interest',isRec:k==='rec',isCourses:k==='courses',isCareer:k==='career',isDone:k==='done',
      grades:[1,2,3,4].map(g=>chip(g+'학년',g===s.g,()=>this.setState({g,step:0,sem:0,took:{},name:['윤서아','박서준','박지후','이수민'][g-1],sid:(2027-g)+'0101'+(23+g),ch:[1,0,0,1][g-1],t1:g===1?s.t1:'웹공학',t2:g===1?s.t2:'빅데이터'}))),
      name:s.name, sid:s.sid, setName:(e)=>this.setState({name:e.target.value}), setSid:(e)=>this.setState({sid:e.target.value}),
      depts:['컴퓨터공학부','ICT디자인학부','사회과학부','산업시스템공학부','+ 다른 학부'].map(d=>chip(d,d===s.dept,()=>this.setState({dept:d}))),
      hasTrack:upper, noTrack:!upper,
      t1s:['웹공학','빅데이터','모바일소프트웨어','디지털콘텐츠·가상현실'].map(t=>chip(t,t===s.t1,()=>this.setState({t1:t}))),
      t2s:['빅데이터','웹공학','UX/UI디자인','비즈니스애널리틱스'].map(t=>chip(t,t===s.t2,()=>this.setState({t2:t}))),
      genders:['남','여'].map((g,i)=>chip(g,i===s.ch,()=>this.setState({ch:i}))),
      ints:['웹','서버','앱','데이터','AI','디자인','게임','보안','경영','통계'].map(t=>chip(t,!!s.ints[t],()=>this.setState({ints:{...s.ints,[t]:!s.ints[t]}}))),
      careers:['아직 모르겠음','백엔드 개발자','프론트엔드 개발자','UX 디자이너','데이터 분석가','게임 개발자'].map(c=>chip(c,c===s.car,()=>this.setState({car:c}))),
      hol:[['R','현실형'],['I','탐구형'],['A','예술형'],['S','사회형'],['E','진취형'],['C','관습형']].map(([k,l])=>chip(l+' '+k,!!s.hol[k],()=>{const h={...s.hol};if(h[k])delete h[k];else{if(Object.keys(h).length>=2)return;h[k]=true;}this.setState({hol:h});})),
      recs:recs.map((r,i)=>({...r,rank:i+1,go:()=>this.setState({pick:i}),border:i===s.pick?'2px solid #2C82C9':'1px solid #E5E9F0'})),
      sems:SEMS.map((x,i)=>chip(x+(i===CURI?' 수강 중':'')+(CUR[x].some(c=>took[x+'|'+c[0]])?' ✓':''),i===s.sem,()=>this.setState({sem:i}))),
      none:()=>this.setState({took:{},step:s.step+1}), isFresh:!upper,
      curSem, courseRows:(CUR[sem]||[]).map(([n,kd])=>{const on=!!took[key(n)];return {name:n,kind:curSem?kd+' · 수강 중':kd,bg:on?'#F4F8FE':'#FFFFFF',box:on?'1px solid #003C8F':'1px solid #CBD2DC',fill:on?'#003C8F':'#FFFFFF',mark:on?'✓':'',go:()=>this.setState({took:{...took,[key(n)]:!on}})};}),
      checkAll:()=>{const t={...took};(CUR[sem]||[]).forEach(([n])=>t[key(n)]=true);this.setState({took:t});},
      pts:s.pts, setPts:(e)=>this.setState({pts:e.target.value}), doneCount, doneCredit:doneCount*3,
      trackPair:s.t1+' · '+s.t2,
      popCareers:[['백엔드 개발자','58%'],['데이터 엔지니어','21%'],['프론트엔드 개발자','12%'],['공공기관 전산직','9%']].map(([n,w])=>({n,w,go:()=>this.setState({pc:n}),border:n===s.pc?'2px solid #2C82C9':'1px solid #E5E9F0'})),
      kw:['서버','데이터','클라우드','보안','화면','기획'].map(t=>chip(t,!!s.kws[t],()=>this.setState({kws:{...s.kws,[t]:!s.kws[t]}}))),
      charImg, upper,
      summary: upper?[{k:'트랙',v:s.t1+' · '+s.t2},ALL[CURI+1]?{k:'다음 학기',v:ALL[CURI+1]+' · 18학점'}:{k:'졸업 예정',v:'2027-02 · 요건 검사'},{k:'희망 진로',v:s.pc}]:[{k:'관심 트랙',v:recs[s.pick].name},{k:'희망 진로',v:s.car},{k:'다음 학기',v:'2-1 · 18학점'}],
      visOpts:['전체','같은 트랙','나만'].map((t,i)=>chip(t,i===s.vis,()=>this.setState({vis:i}))),
      canBack:s.step>0&&k!=='done', back:()=>this.setState({step:s.step-1}),
      canNext:k!=='done', nextLabel:s.step===names.length-2?'로드맵 만들기':'다음', next:()=>this.setState({step:s.step+1})
    };
  }
}
