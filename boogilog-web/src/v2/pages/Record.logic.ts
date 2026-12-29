/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class RecordLogic extends DCLogic {
  constructor(p){ super(p); this.state = { g:{}, done:false }; }
  renderVals() {
    const C=[['웹프로그래밍','전공필수'],['빅데이터기초','전공필수'],['객체지향언어2','전공기초'],['데이터통신','전공선택'],['데이터의 이해','교양'],['IT와 사회','교양']];
    const col={전공필수:['#EEF3FB','#003C8F'],전공기초:['#F3F4F6','#374151'],전공선택:['#E8F0FC','#1D4E89'],교양:['#E3F4EE','#0F7B6C']};
    const G=['A+','A0','B+','B0','C+','P'], P={'A+':4.5,'A0':4,'B+':3.5,'B0':3,'C+':2.5};
    const s=this.state, filled=Object.keys(s.g).length;
    const nums=Object.values(s.g).filter(x=>P[x]!=null).map(x=>P[x]);
    return {
      rows:C.map(([n,k],i)=>({name:n,kind:k,bg:col[k][0],fg:col[k][1],grades:G.map(x=>{const on=s.g[i]===x;return {label:x,go:()=>this.setState({g:{...s.g,[i]:x},done:false}),bg:on?'#003C8F':'#FFFFFF',fg:on?'#FFFFFF':'#374151',border:on?'1px solid #003C8F':'1px solid #E5E9F0'};})})),
      filled, cBg: filled===6?'#003C8F':'#5B6B82',
      confirm:()=>{ if(filled===6) this.setState({done:true}); },
      fillAll:()=>{const g={};C.forEach((_,i)=>g[i]=s.g[i]||'P');this.setState({g});},
      done:s.done, gpa: nums.length?(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(2):'P/F'
    };
  }
}
