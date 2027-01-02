/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class ProgramsLogic extends DCLogic {
  constructor(p){ super(p); this.state = { subs:{'SW·코딩':true,'진로·취업':true}, view:'알림 분야', saved:{}, pf:'전체', mf:'전체' }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const P=[
      {id:'F001',name:'2026-겨울 온라인 학습법 특강 (영상 시청)',area:'학습',type:'온라인 강의',pts:5,period:'01.02~01.31',d:'D-4',seat:'132 / 무제한',fill:'40%',match:false,mode:'온라인'},
      {id:'F002',name:'2026-겨울 진로 탐색 특강 (영상 시청)',area:'진로·취업',type:'온라인 강의',pts:5,period:'01.05~01.31',d:'D-7',seat:'88 / 무제한',fill:'25%',match:true,mode:'온라인'},
      {id:'EX0050',name:'2026-겨울 AI리터러시와 미래역량(AI Vibe Coding)',area:'SW·코딩',type:'특강·워크숍',pts:45,period:'01.02~01.09',d:'D-3',seat:'28 / 40',fill:'70%',match:true,mode:'온라인'},
      {id:'EX0052',name:'2026-겨울 AI리터러시와 미래역량(생성 AI, 일상 활용에서 앱 제작까지)',area:'SW·코딩',type:'특강·워크숍',pts:45,period:'01.05~01.12',d:'D-6',seat:'12 / 40',fill:'30%',match:true,mode:'온라인'},
      {id:'EX0140',name:'2026 전공(트랙)연계 협업형 취업멘토링',area:'진로·취업',type:'소모임·멘토링',pts:'10~40',period:'01.06~01.20',d:'D-7',seat:'9 / 30',fill:'30%',match:true,mode:'혼합'},
      {id:'EX0175',name:'AI 창업 해커톤',area:'창업',type:'공모전·대회',pts:20,period:'01.10~01.24',d:'D-11',seat:'4 / 20팀',fill:'20%',match:false,mode:'오프라인'},
      {id:'EX0188',name:'2026학년도 컴퓨터공학부 코딩라운지',area:'SW·코딩',type:'소모임·멘토링',pts:50,period:'02.23~03.06',d:'D-55',seat:'0 / 60',fill:'0%',match:true,mode:'오프라인'},
      {id:'EX0187',name:'2026학년도 컴퓨터공학부 전공튜터링',area:'학습',type:'소모임·멘토링',pts:50,period:'02.23~03.06',d:'D-55',seat:'0 / 50',fill:'0%',match:false,mode:'오프라인'},
      {id:'EX0148',name:'2026 처음 쓰는 이력서 자기소개서 & 면접 클래스',area:'진로·취업',type:'특강·워크숍',pts:15,period:'03.03~03.13',d:'D-64',seat:'0 / 30',fill:'0%',match:false,mode:'온라인'},
      {id:'EX0152',name:'2026 취업캠프',area:'진로·취업',type:'특강·워크숍',pts:30,period:'03.09~03.20',d:'D-70',seat:'0 / 40',fill:'0%',match:false,mode:'오프라인'},
      {id:'EX0109',name:'2026학년도 바이브 코딩캠프',area:'SW·코딩',type:'특강·워크숍',pts:60,period:'09.01~09.12',d:'2학기',seat:'예정',fill:'0%',match:true,mode:'오프라인'}
    ];
    const s=this.state, areas=['SW·코딩','진로·취업','학습','창업','상담'];
    let list=P;
    if(s.view==='알림 분야') list=P.filter(p=>s.subs[p.area]);
    if(s.view==='관심 저장') list=P.filter(p=>s.saved[p.id]);
    const pmin=(p)=>parseInt(String(p.pts));
    const PF={'전체':()=>true,'5P':p=>pmin(p)===5,'10~30P':p=>pmin(p)>=10&&pmin(p)<=30,'40P 이상':p=>pmin(p)>=40};
    list=list.filter(PF[s.pf]).filter(p=>s.mf==='전체'||p.mode===s.mf);
    const on=Object.keys(s.subs).filter(k=>s.subs[k]);
    return {
      subs:areas.map(a=>{const on=!!s.subs[a];return {label:a,mark:on?'●':'○',go:()=>this.setState({subs:{...s.subs,[a]:!on}}),bg:on?'#EEF3FB':'#FFFFFF',fg:on?'#003C8F':'#6B7280',border:on?'1px solid #2C82C9':'1px solid #E5E9F0'};}),
      ptsF:Object.keys(PF).map(k=>chip(k,k===s.pf,()=>this.setState({pf:k}))),
      modeF:['전체','온라인','오프라인','혼합'].map(k=>chip(k,k===s.mf,()=>this.setState({mf:k}))),
      rule:[on.join(' · ')||'분야 없음',s.pf==='전체'?'':s.pf,s.mf==='전체'?'':s.mf+'만'].filter(Boolean).join(' · '),
      views:['알림 분야','전체','관심 저장'].map(v=>chip(v,v===s.view,()=>this.setState({view:v}))),
      source:'모집 일정·방식은 시연용 가짜 데이터 · 프로그램명은 2026 비교과 가이드북',
      list:list.map(p=>{const on=!!s.saved[p.id];const soon=p.d.startsWith('D-')&&parseInt(p.d.slice(2))<=7;return {...p,meta:p.mode+' · '+p.type+' · '+p.pts+'P · 모집 '+p.period,dBg:soon?'#FDE7DA':'#F3F4F6',dFg:soon?'#9A3412':'#374151',save:()=>this.setState({saved:{...s.saved,[p.id]:!on}}),sLabel:on?'브라우저에만 반영':'관심 저장',sBg:on?'#EEF3FB':'#FFFFFF'};})
    };
  }
}
