import { DCLogic } from "../runtime";
import { fetchCareerList, fetchCurriculum, fetchUnits, recommendTracks, suggestCareers } from "../../pages/academicPlan/advisingApi";
import type { CurriculumCourse, TrackResults, Unit } from "../../pages/academicPlan/advisingApi";
import { getProfile, getTracks, errorMessage } from "../api/studentApi";
import { recordActivity } from "../api/adminApi";
import { chip } from "../ui";

const words=["웹","서버","앱","데이터","AI","디자인","게임","통계","경영","로봇"];
type Rec={name:string;track1:{unitId:string;name:string};track2?:{unitId:string;name:string}|null;score:number|null;reason:string;type:string};
export default class OnboardingLiveLogic extends DCLogic{
  controller?:AbortController;
  seq=0;
  constructor(p:Record<string,unknown>){super(p);this.state={dept:"",track:"",car:"",ints:[] as string[],careers:[] as string[],recs:[] as Rec[],units:[] as Unit[],scope:"all",pick:0,rows:[],loading:true,error:""};}
  didMount(){this.controller=new AbortController();void this.init();}
  willUnmount(){this.controller?.abort();}
  async init(){const signal=this.controller!.signal;try{const [p,t,units]=await Promise.all([getProfile(),getTracks(),fetchUnits(signal)]);if(signal.aborted)return;const careers=await fetchCareerList(t.track1??p.admissionUnitId,signal);if(signal.aborted)return;this.setState({units,dept:p.admissionUnitId,track:t.track1??"",car:p.desiredCareer,ints:p.interests??[],careers:[...new Set([p.desiredCareer,...careers])],loading:false});await this.run();}catch(e){if(!signal.aborted)this.setState({loading:false,error:errorMessage(e)});}}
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
      const career=(id:string)=>fetchCareerList(id,signal).then(list=>list.slice(0,2).join(", ")||"자료 없음").catch(()=>"자료 없음");
      const [a,b,ca,cb]=await Promise.all([fetchCurriculum(rec.track1.unitId,signal),rec.track2?fetchCurriculum(rec.track2.unitId,signal):Promise.resolve([]),career(rec.track1.unitId),rec.track2?career(rec.track2.unitId):"—"]);
      if(signal.aborted||seq!==this.seq)return;
      const required=(items:CurriculumCourse[])=>items.filter(x=>/전필|전공필수/.test(x.category??"")).length;
      const count=(n:number)=>n?n+"과목":"자료 없음";
      this.setState({rows:[{k:"소속",a:this.unit(rec.track1.unitId)?.department??"—",b:rec.track2?this.unit(rec.track2.unitId)?.department??"—":"—"},{k:"전공필수",a:count(required(a)),b:rec.track2?count(required(b)):"—"},{k:"대표 진로",a:ca,b:cb},{k:"교육과정",a:count(a.length),b:rec.track2?count(b.length):"—"}]});
    }catch(e){if(!signal.aborted&&seq===this.seq)this.setState({error:errorMessage(e)});}
  }
  unit(id?:string){return (this.state.units as Unit[]).find(u=>u.unitId===id);}
  /** 내 학부: 이미 고른 1트랙의 학부, 없으면 입학 학부. 트랙이 없는 학부(상상력인재학부 등)면 범위 버튼을 숨겨요. */
  get department(){const own=this.unit(this.state.track)?.department??this.unit(this.state.dept)?.name;return own&&(this.state.units as Unit[]).some(u=>u.department===own)?own:"";}
  renderVals(){const s=this.state,rec=s.recs[s.pick] as Rec|undefined,own=this.department;
    const shown=(s.recs as Rec[]).map((r,i)=>({r,i})).filter(({r})=>s.scope==="all"||[r.track1,r.track2].every(t=>!t||this.unit(t.unitId)?.department===own));
    const blue=(label:string,on:boolean,go:()=>void)=>({...chip(label,on,go),...(on?{bg:"#003C8F",border:"1px solid #003C8F"}:{})});
    return {...s,live:true,none:!s.loading&&!s.error&&s.recs.length>0&&!shown.length,scopes:own?[["dept",own+" 트랙만"],["all","학교 전체 트랙"]].map(([k,l])=>chip(l,s.scope===k,()=>this.setState({scope:k}))):[],hols:[],ints:words.map(w=>blue(w,s.ints.includes(w),()=>this.setState({ints:s.ints.includes(w)?s.ints.filter((x:string)=>x!==w):[...s.ints,w]}))),careers:(s.careers as string[]).map(c=>chip(c,s.car===c,()=>this.setState({car:c}))),setCareer:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({car:e.target.value}),run:()=>void this.run(),
      suggest:async()=>{try{const r=await suggestCareers(this.input,this.controller!.signal);this.setState({careers:[...new Set([...s.careers,...r.map(x=>x.career)])]});}catch(e){this.setState({error:errorMessage(e)});}},
      recs:shown.map(({r,i},n)=>({rank:n+1,name:r.name,score:r.score,w:(r.score??0)+"%",dept:[r.type,...new Set([r.track1,r.track2].map(t=>this.unit(t?.unitId)?.department).filter(Boolean))].join(" · "),parts:[{k:"추천 이유",v:r.reason}],pick:()=>void this.pick(i),border:s.pick===i?"2px solid #2C82C9":"1px solid #E5E9F0"})),cmpA:rec?.track1.name??"—",cmpB:rec?.track2?.name??"—"};}
}
