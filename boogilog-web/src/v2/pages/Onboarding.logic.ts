/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { recordActivity } from "../api/adminApi";

export default class OnboardingLogic extends DCLogic {
  constructor(p){ super(p); this.state = { hol:{I:true,C:true}, ints:{'웹':true,'서버':true,'데이터':true}, car:'백엔드 개발자', pick:0, draft:'', mine:[], scope:'all' }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const s=this.state;
    const T={'웹공학':{d:'컴퓨터공학부',k:['웹','서버','앱']},'빅데이터':{d:'컴퓨터공학부',k:['데이터','AI','통계']},'모바일소프트웨어':{d:'컴퓨터공학부',k:['앱','웹','게임']},'디지털콘텐츠·가상현실':{d:'컴퓨터공학부',k:['게임','디자인','AI']},'UX/UI디자인':{d:'ICT디자인학부',k:['디자인','웹','앱']},'비즈니스애널리틱스':{d:'사회과학부',k:['데이터','통계','경영']},'응용산업데이터공학':{d:'산업시스템공학부',k:['데이터','통계','AI']},'AI로봇융합':{d:'기계전자공학부',k:['AI','로봇','게임']}};
    const SR={'백엔드 개발자':{'웹공학':0.75,'빅데이터':0.4,'모바일소프트웨어':0.3},'프론트엔드 개발자':{'웹공학':0.6,'UX/UI디자인':0.5,'모바일소프트웨어':0.3},'데이터 분석가':{'빅데이터':0.7,'비즈니스애널리틱스':0.5,'응용산업데이터공학':0.45},'AI 엔지니어':{'빅데이터':0.5,'AI로봇융합':0.6,'응용산업데이터공학':0.3},'게임 개발자':{'디지털콘텐츠·가상현실':0.7,'모바일소프트웨어':0.4}};
    const DONE={'웹공학':['컴퓨터프로그래밍'],'빅데이터':['미적분학'],'모바일소프트웨어':['C언어']};
    const HOL={'웹공학':'IR','빅데이터':'IC','모바일소프트웨어':'RI','디지털콘텐츠·가상현실':'AI','UX/UI디자인':'AE','비즈니스애널리틱스':'EC','응용산업데이터공학':'IC','AI로봇융합':'RI'};
    const hs=Object.keys(s.hol||{});
    const names=Object.keys(T).filter(n=>s.scope==='all'||T[n].d==='컴퓨터공학부');
    const sel=Object.keys(s.ints).filter(k=>s.ints[k]);
    const one=(n)=>{const hit=sel.filter(i=>T[n].k.includes(i)).length;const ir=sel.length?hit/sel.length:0;const sr=(SR[s.car]||{})[n]||0.1;const dc=(DONE[n]||[]).length;const hh=hs.filter(c=>HOL[n].includes(c)).length;return {n,hit,ir,sr,dc,hh,score:Math.round(ir*30+(hs.length?hh/hs.length:0)*20+sr*30+Math.min(dc,1)*20)};};
    const singles=names.map(one);
    const pairs=[];
    for(let i=0;i<singles.length;i++)for(let j=i+1;j<singles.length;j++){const a=singles[i],b=singles[j];pairs.push({a,b,score:Math.round((a.score+b.score)/2)});}
    pairs.sort((x,y)=>y.score-x.score||(y.a.dc+y.b.dc)-(x.a.dc+x.b.dc)||((T[y.a.n].d===T[y.b.n].d)-(T[x.a.n].d===T[x.b.n].d)));
    const top=pairs.slice(0,3), cur=top[Math.min(s.pick,top.length-1)];
    const INFO={'웹공학':['전필 6과목','백엔드·프론트엔드','정보처리기사','12명'],'빅데이터':['전필 5과목','데이터 분석·엔지니어','SQLD·ADsP','9명'],'모바일소프트웨어':['전필 5과목','앱 개발자','정보처리기사','4명'],'디지털콘텐츠·가상현실':['전필 5과목','게임·XR 개발','—','3명'],'UX/UI디자인':['전필 5과목','UX 디자이너','—','5명'],'비즈니스애널리틱스':['전필 5과목','데이터 기획·분석','ADsP','4명'],'응용산업데이터공학':['전필 5과목','데이터 엔지니어','SQLD','3명'],'AI로봇융합':['전필 5과목','AI·로봇 엔지니어','—','2명']};
    const A=INFO[cur.a.n],Bi=INFO[cur.b.n];
    const pct=(x)=>Math.round(x*100)+'%';
    return {
      scopes:[['dept','컴퓨터공학부 트랙만'],['all','학교 전체 트랙']].map(([k,l])=>chip(l,k===s.scope,()=>this.setState({scope:k,pick:0}))),
      ints:['웹','서버','앱','데이터','AI','디자인','게임','통계','경영','로봇'].map(k=>{const on=!!s.ints[k];return {label:k,go:()=>this.setState({ints:{...s.ints,[k]:!on},pick:0}),bg:on?'#003C8F':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #003C8F':'1px solid #E5E9F0'};}),
      hols:[['R','현실형'],['I','탐구형'],['A','예술형'],['S','사회형'],['E','진취형'],['C','관습형']].map(([k,l])=>{const on=!!(s.hol||{})[k];return chip(l+' '+k,on,()=>{const h={...(s.hol||{})};if(h[k])delete h[k];else{if(Object.keys(h).length>=2)return;h[k]=true;}this.setState({hol:h,pick:0});});}),
      careers:Object.keys(SR).map(c=>chip(c,c===s.car,()=>this.setState({car:c,pick:0}))),
      recs:top.map((r,i)=>({rank:i+1,name:r.a.n+' × '+r.b.n,dept:T[r.a.n].d===T[r.b.n].d?T[r.a.n].d:T[r.a.n].d+' + '+T[r.b.n].d,score:r.score,w:r.score+'%',
        parts:[{k:'관심 분야',v:(r.a.hit+r.b.hit)+'개 겹침'},{k:'흥미유형',v:hs.length?(r.a.hh+r.b.hh)+'개 일치':'검사 안 함'},{k:'같은 진로 선배',v:pct((r.a.sr+r.b.sr)/2)},{k:'들은 과목 연결',v:((DONE[r.a.n]||[]).concat(DONE[r.b.n]||[])).join(', ')||'없음'}],
        pick:()=>{this.setState({pick:i});recordActivity('TRACK_COMBO_VIEW',r.a.n+'+'+r.b.n,'combo');},border:i===s.pick?'2px solid #2C82C9':'1px solid #E5E9F0'})),
      cmpA:cur.a.n, cmpB:cur.b.n, members:[18,11,7][Math.min(s.pick,2)],
      rows:[{k:'소속',a:T[cur.a.n].d,b:T[cur.b.n].d},{k:'전공필수',a:A[0],b:Bi[0]},{k:'대표 진로',a:A[1],b:Bi[1]},{k:'추천 자격증',a:A[2],b:Bi[2]},{k:'선배 부기홈',a:A[3],b:Bi[3]}],
      board:s.mine.concat([{who:'익명 · 25학번',when:'2일 전',t:'2학기에 빅데이터기초랑 웹프로그래밍 같이 들어도 괜찮을까요?'},{who:'이도윤 선배',when:'5일 전',t:'같이 들어도 돼요. 과제 마감만 겹치지 않게 조심!'}]),
      draft:s.draft, setDraft:(e)=>this.setState({draft:e.target.value}),
      post:()=>{const t=s.draft.trim(); if(!t) return; this.setState({mine:[{who:'익명 · 나',when:'방금',t}].concat(s.mine),draft:''});}
    };
  }
}
