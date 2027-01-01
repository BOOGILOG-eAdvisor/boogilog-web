/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { externalPicked, externalVals } from "./Activities.external";

export default class ActivitiesLogic extends DCLogic {
  constructor(p){ super(p); this.state = { f:'전체', on:{}, ext:'전체', extSaved:{}, extOn:{} }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const A=[{"field": "SW", "org": "한성대 SW중심대학", "name": "SW중심대학 우수작품 경진대회", "when": "2027 2학기 · 비교과 30P"}, {"field": "SW", "org": "한성대 SW중심대학", "name": "한성SW중심대학 페스티벌", "when": "2027 2학기 · 비교과 5P"}, {"field": "아이디어", "org": "학생성공·전공설계센터", "name": "비교과 아이디어 공모전", "when": "2027 1학기"}, {"field": "창업", "org": "창업지원단", "name": "AI 창업 해커톤", "when": "일정 미정 · 비교과 20P"}, {"field": "SW", "org": "교외", "name": "공개SW 개발자대회", "when": "예시 · 교외 공모전"}];
    const s=this.state;
    const list=A.map((a,i)=>({...a,i})).filter(a=>s.f==='전체'||a.field===s.f);
    const picked=A.filter((a,i)=>s.on[i]).map(a=>a.name).concat(externalPicked(s));
    return {
      badge:'AI', stats:[{k:'프로젝트',v:3},{k:'해커톤·공모전',v:2},{k:'비교과',v:'240P'},{k:'수상',v:1}], strong:['웹 개발','데이터 분석','팀 프로젝트'], weak:['대외활동','발표'],
      ...externalVals(s,(p)=>this.setState(p),false), source:'교내 대회는 2026 가이드북 기준 · 교외는 예시',
      fs:["전체", "SW", "아이디어", "창업"].map(f=>chip(f,f===s.f,()=>this.setState({f}))),
      list:list.map(a=>{const on=!!s.on[a.i];return {...a,add:()=>this.setState({on:{...s.on,[a.i]:!on}}),aLabel:on?'담김':'로드맵에 담기',aBg:on?'#EEF3FB':'#003C8F',aFg:on?'#003C8F':'#FFFFFF'};}),
      picked, count:picked.length, empty:picked.length===0
    };
  }
}
