import { DCLogic } from "../runtime";
import { parseCourseOption, request, persistRoadmapEdit, fetchRoadmapDetail } from "../../pages/academicPlan/roadmapApi";
import type { CourseOption, RoadmapDetail } from "../../pages/academicPlan/roadmapApi";
import { getMe, listRoadmaps, errorMessage } from "../api/studentApi";
import { chip, currentSemesterIndex, kindStyle, semesterLabel } from "../ui";

type Course = CourseOption & { offeredSemesters: string[]; tracks: {unitId:string;name:string;category:string;year:number;semester:number}[] };
export default class CoursesLiveLogic extends DCLogic{
  controller?:AbortController;
  constructor(p:Record<string,unknown>){super(p);this.state={q:"",page:0,category:"전체",term:"전체",track:"전체",list:[] as Course[],selected:"",loading:true,busy:false,error:"",added:false,roadmaps:[] as RoadmapDetail[],roadmap:"",semester:"0"};}
  didMount(){void this.search();void this.loadRoadmaps();getMe().then(me=>this.setState({semester:String(Math.min(7,currentSemesterIndex(me.currentGrade)+1))})).catch(()=>{});}
  willUnmount(){this.controller?.abort();}
  async loadRoadmaps(){try{const list=await listRoadmaps();const roadmaps=await Promise.all(list.map(x=>fetchRoadmapDetail(x.id)));const r=roadmaps.find(x=>x.isPrimary)??roadmaps[0];this.setState({roadmaps,roadmap:r?String(r.id):""});}catch(e){this.setState({roadmapError:errorMessage(e)});}}
  async search(){this.controller?.abort();const c=new AbortController();this.controller=c;this.setState({loading:true,error:"",added:false});try{
    const params=new URLSearchParams({keyword:this.state.q.trim(),page:String(this.state.page),size:"50"});if(this.state.term!=="전체")params.set("semester",this.state.term);
    const raw=await request("/courses?"+params,{signal:c.signal});if(!Array.isArray(raw))throw new Error("과목 목록 형식이 올바르지 않아요.");
    const list:Course[]=raw.map(x=>({...parseCourseOption(x),offeredSemesters:Array.isArray(x.offeredSemesters)?x.offeredSemesters:[],tracks:Array.isArray(x.tracks)?x.tracks:[]}));
    if(!c.signal.aborted)this.setState({list,selected:list[0]?.code??"",loading:false});
  }catch(e){if(!c.signal.aborted)this.setState({loading:false,error:errorMessage(e),list:[],selected:""});}}
  async add(){const s=this.state,course=(s.list as Course[]).find(c=>c.code===s.selected),d=(s.roadmaps as RoadmapDetail[]).find(r=>String(r.id)===s.roadmap);if(s.busy||!course||!d)return;const semester=Number(s.semester);if(d.plan[semester].some(b=>b.code===course.code)){this.setState({error:"해당 학기에 이미 담긴 과목이에요."});return;}this.setState({busy:true,error:""});try{await persistRoadmapEdit(d.id,{type:"add",course,destination:semester,order:d.plan[semester].length});this.setState({added:true});await this.loadRoadmaps();}catch(e){this.setState({error:errorMessage(e)});}finally{this.setState({busy:false});}}
  renderVals(){
    const s=this.state,raw=s.list as Course[];
    const row=(c:Course)=>({...c,track:c.tracks.map(t=>t.name).join(" · ")||"트랙 미정",year:[...new Set(c.tracks.map(t=>t.year+"학년"))].join(", ")||"미정",term:c.offeredSemesters.join(", ")||"개설 자료 없음",credit:c.credits===null?"학점 미정":c.credits+"학점",...kindStyle(c.category),border:c.code===s.selected?"2px solid #2C82C9":"1px solid #E5E9F0",pick:()=>this.setState({selected:c.code,added:false})});
    const list=raw.filter(c=>(s.category==="전체"||c.category===s.category)&&(s.track==="전체"||c.tracks.some(t=>t.name===s.track)));
    const selected=list.find(c=>c.code===s.selected)??list[0];
    return {...s,live:true,none:!s.loading&&!list.length,cur:selected?row(selected):null,list:list.map(row),setQ:(e:React.ChangeEvent<HTMLInputElement>)=>{this.setState({q:e.target.value,page:0});void this.search();},tracks:["전체",...new Set(raw.flatMap(c=>c.tracks.map(t=>t.name)))].map(t=>chip(t,s.track===t,()=>this.setState({track:t,added:false}))),kinds:["전체",...new Set(raw.flatMap(c=>c.category?[c.category]:[]))].map(k=>chip(k==="전체"?k:kindStyle(k).kind,s.category===k,()=>this.setState({category:k,added:false}))),terms:["전체",...new Set(raw.flatMap(c=>c.offeredSemesters)),...(s.term==="전체"?[]:[s.term])].filter((x,i,a)=>a.indexOf(x)===i).map(t=>chip(t,s.term===t,()=>{this.setState({term:t,page:0});void this.search();})),
      prev:()=>{this.setState({page:Math.max(0,s.page-1)});void this.search();},next:()=>{this.setState({page:s.page+1});void this.search();},canNext:raw.length===50,setRoadmap:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({roadmap:e.target.value,added:false}),setSemester:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({semester:e.target.value,added:false}),add:()=>{if(selected){this.setState({selected:selected.code});void this.add();}},addLabel:s.busy?"저장 중":s.added?semesterLabel(Number(s.semester))+"에 담김":"로드맵 "+semesterLabel(Number(s.semester))+"에 담기",addBg:s.added?"#EEF3FB":"#003C8F",addFg:s.added?"#003C8F":"#FFFFFF"};
  }
}
