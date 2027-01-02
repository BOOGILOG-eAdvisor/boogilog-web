/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class CertsLogic extends DCLogic {
  constructor(p){ super(p); this.state = { f:'전체', on:{} }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const A=[{"field": "개발", "org": "한국산업인력공단", "name": "정보처리기사", "when": "학우 12명 중 7명 취득 · 3학년 추천"}, {"field": "데이터", "org": "한국데이터산업진흥원", "name": "SQLD", "when": "학우 12명 중 5명 취득 · 데이터베이스설계 후 추천"}, {"field": "데이터", "org": "한국데이터산업진흥원", "name": "ADsP", "when": "빅데이터 트랙 학우 추천"}, {"field": "개발", "org": "KAIT", "name": "리눅스마스터 2급", "when": "서버·클라우드 진로 추천"}, {"field": "클라우드", "org": "AWS", "name": "AWS Certified Solutions Architect – Associate", "when": "클라우드 컴퓨팅 수강 후 추천"}];
    const s=this.state;
    const list=A.map((a,i)=>({...a,i})).filter(a=>s.f==='전체'||a.field===s.f);
    const picked=A.filter((a,i)=>s.on[i]).map(a=>a.name);
    return {
      source:'취득 인원은 시연용 데이터 · 시험 일정은 각 기관 공지 확인',
      fs:["전체", "개발", "데이터", "클라우드"].map(f=>chip(f,f===s.f,()=>this.setState({f}))),
      list:list.map(a=>{const on=!!s.on[a.i];return {...a,add:()=>this.setState({on:{...s.on,[a.i]:!on}}),aLabel:on?'담김':'로드맵에 담기',aBg:on?'#EEF3FB':'#003C8F',aFg:on?'#003C8F':'#FFFFFF'};}),
      picked, count:picked.length, empty:picked.length===0
    };
  }
}
