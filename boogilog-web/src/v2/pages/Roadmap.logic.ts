/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class RoadmapLogic extends DCLogic {
  constructor(p){ super(p); this.state = { rm: 0, rms: ['대표 · 웹공학×빅데이터','웹공학×모바일 비교용'], sem: 4, f: 'open', saved: false,
    plans: [{4:['wf1','ws','db','bp','ai','hack'],5:[],6:[],7:[]},{4:['wf1','ws','sw'],5:['cl'],6:[],7:[]}], cmp:false, ai5:false, ap5:false, y5:['인턴 경험 살려 백엔드 신입 입사','클라우드 자격증 (AWS SAA)','','',''] }; }
  renderVals() {
    const C = {
      wf1:{name:'웹프레임워크1',kind:'전공필수',c:3,note:'학우 12명 중 9명 이 학기에 들음',web:1,sr:1,open:1},
      ws:{name:'웹서버프로그래밍',kind:'전공필수',c:3,note:'백엔드 진로 필수',web:1,sr:1,open:1},
      db:{name:'데이터베이스설계',kind:'전공필수',c:3,note:'빅데이터 트랙',big:1,sr:1,open:1},
      bp:{name:'빅데이터프로그래밍',kind:'전공필수',c:3,note:'빅데이터 트랙',big:1,sr:1,open:1},
      ai:{name:'인공지능',kind:'전공필수',c:3,note:'학우 과목 대신 넣음',big:1,open:1},
      sw:{name:'SW설계 및 테스트',kind:'전공필수',c:3,note:'웹공학 트랙',web:1,open:1},
      cl:{name:'클라우드 컴퓨팅',kind:'전공필수',c:3,note:'2027-2 개설',web:1},
      cap:{name:'웹공학 캡스톤디자인',kind:'전공필수',c:3,note:'4학년 1학기 개설',web:1},
      hack:{name:'동계 SW 해커톤',kind:'비교과',c:0,cr:'+30P',note:'2027.01 모집',ex:1,open:1},
      cert:{name:'정보처리기사 필기',kind:'자격증',c:0,cr:'—',note:'3월 시험',ex:1,open:1},
      mdg:{name:'마이크로디그리 · 웹 풀스택',kind:'학사제도',c:0,cr:'인증',note:'웹공학 4과목 이수 시',sys:1,open:1},
      kmooc:{name:'K-MOOC · 클라우드 입문',kind:'학사제도',c:3,note:'학점 인정 온라인 강좌',sys:1,open:1},
      intern:{name:'하계 현장실습 (인턴)',kind:'교외활동',c:3,note:'방학 · 학점 인정',sys:1,open:1}
    };
    const col={학사제도:['#F1ECFA','#6D3FC0'],교외활동:['#FCEDE2','#9A3412'],전공필수:['#EEF3FB','#003C8F'],비교과:['#FFF4D6','#92400E'],자격증:['#E3F4EE','#0F7B6C'],교양:['#E3F4EE','#0F7B6C'],전공기초:['#F3F4F6','#374151'],전공선택:['#EEF3FB','#003C8F']};
    const DONE=[[['컴퓨터프로그래밍','전공기초','A0'],['대학글쓰기','교양','B+'],['미적분학','교양','A0']],[['C언어','전공기초','A+'],['자료구조','전공기초','B+'],['영어회화','교양','A0']],[['웹디자인기초','전공선택','A0'],['데이터베이스','전공기초','B0'],['선형대수','교양','B+']],[['웹프로그래밍','전공필수','수강 중'],['빅데이터기초','전공필수','수강 중'],['객체지향언어2','전공기초','수강 중'],['데이터통신','전공선택','수강 중'],['데이터의 이해','교양','수강 중'],['IT와 사회','교양','수강 중']]];
    const s=this.state, plans=s.plans[s.rm], sem=s.sem, past=sem<4, future=sem===8;
    const cur=(past||future)?[]:(plans[sem]||[]);
    const setPlan=(arr)=>{const all=s.plans.slice();all[s.rm]={...plans,[sem]:arr};this.setState({plans:all,saved:false});};
    const toggle=(k)=>setPlan(cur.includes(k)?cur.filter(x=>x!==k):cur.concat(k));
    const credits=cur.reduce((a,k)=>a+C[k].c,0);
    const allPlanned=[4,5,6,7].flatMap(i=>plans[i]||[]);
    const totalCr=allPlanned.reduce((a,k)=>a+C[k].c,0);
    const names=['1-1','1-2','2-1','2-2','3-1','3-2','4-1','4-2','졸업 후'];
    const st=(i)=>i===8?'5년 계획':i<3?'이수':i===3?'수강 중':((plans[i]||[]).length?'계획 '+(plans[i]||[]).reduce((a,k)=>a+C[k].c,0)+'학점':'비어 있음');
    const F={open:['2027 개설만',k=>C[k].open],req:['전공필수',k=>C[k].kind==='전공필수'],sr:['학우 추천',k=>C[k].sr],ex:['비교과·자격증',k=>C[k].ex],sys:['학사제도·교외',k=>C[k].sys]};
    const pickKeys=Object.keys(C).filter(F[s.f][1]);
    const row=(k)=>{const c=C[k];return {...c,credit:c.cr||c.c+'학점',bg:col[c.kind][0],fg:col[c.kind][1]};};
    return {
      rms: s.rms.map((l,i)=>{const on=i===s.rm;return {label:l,go:()=>this.setState({rm:i}),bg:on?'#003C8F':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #003C8F':'1px solid #E5E9F0'};}),
      newRm:()=>this.setState({rms:s.rms.concat('새 로드맵 '+(s.rms.length-1)),plans:s.plans.concat({4:[],5:[],6:[],7:[]}),rm:s.rms.length,sem:4}),
      forked: s.rm===0&&sem===4,
      sems: names.map((n,i)=>{const on=i===sem;return {name:n,state:st(i),go:()=>this.setState({sem:i}),bg:on?'#003C8F':(i<4?'#F7F8FA':'#FFFFFF'),fg:on?'#FFFFFF':'#111827',sub:on?'#C9D9F2':'#6B7280',border:on?'1px solid #003C8F':'1px solid #E5E9F0'};}),
      isFuture:future, notFuture:!future,
      runAi5:()=>this.setState({ai5:true,ap5:false}), ai5Label:s.ai5?'다시 추천':'AI 추천 받기', ai5On:s.ai5,
      ai5:[{y:'1년차',t:'백엔드 신입 (웹 서비스 회사)',why:'학우 12명 중 7명'},{y:'2년차',t:'AWS SAA 취득',why:'3-2 클라우드 컴퓨팅 연결'},{y:'3년차',t:'사내 API 설계 담당',why:'학우 경로 평균'},{y:'4년차',t:'정보처리기사 · 오픈소스 기여',why:'이직 시 우대'},{y:'5년차',t:'백엔드 리드 · 클라우드 설계',why:'학우 3명 도달'}],
      applyAi5:()=>this.setState({y5:['백엔드 신입 (웹 서비스 회사)','AWS SAA 취득','사내 API 설계 담당','정보처리기사 · 오픈소스 기여','백엔드 리드 · 클라우드 설계'],ap5:true}), apply5Label:s.ap5?'계획에 넣음':'내 계획에 넣기',
      years:s.y5.map((v,i)=>({label:(i+1)+'년차',v,set:(e)=>{const y=s.y5.slice();y[i]=e.target.value;this.setState({y5:y});}})),
      cmp:s.cmp, toggleCmp:()=>this.setState({cmp:!s.cmp}), cmpBg:s.cmp?'#003C8F':'#FFFFFF', cmpFg:s.cmp?'#FFFFFF':'#003C8F',
      cmpA:s.rms[0], cmpB:s.rms[1]||'-',
      cmpRows:[4,5,6,7].map(i=>{const f=(pl)=>{const a=(pl&&pl[i])||[];return a.length?a.map(k=>C[k].name).join(', ')+' ('+a.reduce((x,k)=>x+C[k].c,0)+'학점)':'비어 있음';};return {s:names[i],a:f(s.plans[0]),b:f(s.plans[1])};}),
      semName: future?'졸업 후':names[sem].replace('-','학년 ')+'학기',
      semTerm: (2025+Math.floor(sem/2))+'-'+(sem%2+1)+'학기',
      plan: past? DONE[sem].map(([n,k,g])=>({name:n,kind:k,credit:'3학점',note:k,bg:col[k][0],fg:col[k][1],editable:false,done:true,grade:g})) : cur.map(k=>({...row(k),editable:true,done:false,grade:'',remove:()=>toggle(k)})),
      isEmpty: !past&&cur.length===0,
      pastSem: past, pastNote: sem===3?'수강 중 · 성적 공개 01.05 후 이수 입력':'이수 완료 학기',
      filters: Object.keys(F).map(k=>({label:F[k][0],go:()=>this.setState({f:k}),bg:k===s.f?'#111827':'#F3F4F6',fg:k===s.f?'#FFFFFF':'#4B5563'})),
      pick: past?[]:pickKeys.map(k=>{const on=cur.includes(k);return {...row(k),add:()=>toggle(k),btn:on?'담김':'+ 담기',btnBg:on?'#EEF3FB':'#003C8F',btnFg:on?'#003C8F':'#FFFFFF'};}),
      credits: past?9:credits, meterPct: Math.min(100,Math.round((past?9:credits)/21*100))+'%', meterColor: credits>21?'#C2410C':'#003C8F',
      grad: 63+totalCr,
      webLeft: 6-new Set(allPlanned.filter(k=>C[k].web)).size, bigLeft: 5-new Set(allPlanned.filter(k=>C[k].big)).size,
      check: past?'이수 완료':credits>21?'21학점 넘음':(cur.length&&credits<12?'12학점보다 적음':names[sem]+' 문제없음'), checkBg: !past&&(credits>21||(cur.length&&credits<12))?'#FCD9C2':'#BFE8D6',
      saveIt:()=>this.setState({saved:true}), saveLabel: s.saved?'브라우저에만 반영':'저장'
    };
  }
}
