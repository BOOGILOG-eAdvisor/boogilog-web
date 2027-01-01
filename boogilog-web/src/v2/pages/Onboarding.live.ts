import { DCLogic } from "../runtime";
import { fetchCareerList, fetchCurriculum, recommendTracks, suggestCareers } from "../../pages/academicPlan/advisingApi";
import type { CurriculumCourse, TrackResults } from "../../pages/academicPlan/advisingApi";
import { getProfile, getTracks, errorMessage } from "../api/studentApi";
import { recordActivity } from "../api/adminApi";

const words=["웹","서버","앱","데이터","AI","디자인","게임","통계","경영","로봇"];
type Rec={name:string;track1:{unitId:string;name:string};track2?:{unitId:string;name:string}|null;score:number|null;reason:string;type:string};
export default class OnboardingLiveLogic extends DCLogic{
  controller?:AbortController;
  seq=0;
  constructor(p:Record<string,unknown>){super(p);this.state={dept:"",track:"",car:"",ints:[] as string[],careers:[] as string[],recs:[] as Rec[],pick:0,rows:[],loading:true,error:""};}
  didMount(){this.controller=new AbortController();void this.init();}
  willUnmount(){this.controller?.abort();}
  async init(){const signal=this.controller!.signal;try{const [p,t]=await Promise.all([getProfile(),getTracks()]);if(signal.aborted)return;const careers=await fetchCareerList(t.track1??p.admissionUnitId,signal);if(signal.aborted)return;this.setState({dept:p.admissionUnitId,track:t.track1??"",car:p.desiredCareer,ints:p.interests??[],careers:[...new Set([p.desiredCareer,...careers])],loading:false});await this.run();}catch(e){if(!signal.aborted)this.setState({loading:false,error:errorMessage(e)});}}
  get input(){const s=this.state;return {admissionUnitId:s.dept,trackUnitId:s.track,career:s.car,keywords:s.ints,topJobs:[] as string[]};}
  async run(){
    if(!this.state.car.trim()||!this.state.dept){this.setState({error:"학적 정보와 희망 진로를 먼저 입력하세요."});return;}
    const seq=++this.seq,signal=this.controller!.signal;
    this.setState({loading:true,error:"",recs:[],rows:[],pick:0});
    try{
      const r:TrackResults=await recommendTracks(this.input,signal);
      if(signal.aborted||seq!==this.seq)return;
      const recs:Rec[]=[];
      if(r.combination?.track1)recs.push({name:[r.combination.track1.name,r.combination.track2?.name].filter(Boolean).join(" × "),track1:r.combination.track1,track2:r.combination.track2,score:null,reason:r.combination.message,type:"추천 조합"});
      for(const [type,items] of [["진로 기반",r.byCareer],["성적 기반",r.byGrades]] as const)for(const item of items) recs.push({name:item.name,track1:item,score:item.score,reason:item.reason,type});
      this.setState({recs,loading:false});if(recs.length)await this.pick(0,false);
    }catch(e){if(!signal.aborted&&seq===this.seq)this.setState({loading:false,error:errorMessage(e)});}
  }
  async pick(i:number,record=true){
    const rec=this.state.recs[i] as Rec|undefined;if(!rec)return;
    const seq=++this.seq,signal=this.controller!.signal;this.setState({pick:i,rows:[]});
    if(record&&rec.track2)recordActivity("TRACK_COMBO_VIEW",rec.track1.unitId+"+"+rec.track2.unitId,"combo");
    try{
      const [a,b]=await Promise.all([fetchCurriculum(rec.track1.unitId,signal),rec.track2?fetchCurriculum(rec.track2.unitId,signal):Promise.resolve([])]);
      if(signal.aborted||seq!==this.seq)return;
      const required=(items:CurriculumCourse[])=>items.filter(x=>/전필|전공필수/.test(x.category??"")).length;
      this.setState({rows:[{k:"교육과정 과목",a:a.length+"개",b:rec.track2?b.length+"개":"—"},{k:"전공필수",a:required(a)+"과목",b:rec.track2?required(b)+"과목":"—"}]});
    }catch(e){if(!signal.aborted&&seq===this.seq)this.setState({error:errorMessage(e)});}
  }
  renderVals(){const s=this.state,rec=s.recs[s.pick] as Rec|undefined;
    const chip=(label:string,on:boolean,go:()=>void)=>({label,go,bg:on?"#003C8F":"#FFFFFF",fg:on?"#FFFFFF":"#374151",border:"1px solid #E5E9F0"});
    return {...s,live:true,scopes:[],hols:[],ints:words.map(w=>chip(w,s.ints.includes(w),()=>this.setState({ints:s.ints.includes(w)?s.ints.filter((x:string)=>x!==w):[...s.ints,w]}))),careers:(s.careers as string[]).map(c=>chip(c,s.car===c,()=>this.setState({car:c}))),setCareer:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({car:e.target.value}),run:()=>void this.run(),
      suggest:async()=>{try{const r=await suggestCareers(this.input,this.controller!.signal);this.setState({careers:[...new Set([...s.careers,...r.map(x=>x.career)])]});}catch(e){this.setState({error:errorMessage(e)});}},
      recs:(s.recs as Rec[]).map((r,i)=>({rank:i+1,name:r.name,score:r.score,w:(r.score??0)+"%",dept:r.type,parts:[{k:"추천 이유",v:r.reason}],pick:()=>void this.pick(i),border:s.pick===i?"2px solid #2C82C9":"1px solid #E5E9F0"})),cmpA:rec?.track1.name??"—",cmpB:rec?.track2?.name??"—"};}
}
