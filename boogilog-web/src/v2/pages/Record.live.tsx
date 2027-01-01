import { useEffect, useState } from "react";
import V2Header from "../V2Header";
import { Go } from "../Go";
import { addCompletion, deleteCompletion, errorMessage, getCompletions } from "../api/studentApi";
import type { Completion } from "../api/studentApi";
import { fetchCourses } from "../../pages/academicPlan/roadmapApi";
import type { CourseOption } from "../../pages/academicPlan/roadmapApi";

const field={border:"1px solid #D9DEE6",borderRadius:10,padding:"10px 12px",background:"#FFFFFF"};
const button={border:"none",borderRadius:10,padding:"10px 16px",background:"#003C8F",color:"#FFFFFF",fontWeight:700};
export default function RecordLivePage(){
  const [rows,setRows]=useState<Completion[]>([]),[query,setQuery]=useState(""),[options,setOptions]=useState<CourseOption[]>([]),[code,setCode]=useState("");
  const [year,setYear]=useState(String(new Date().getFullYear())),[term,setTerm]=useState("1"),[status,setStatus]=useState<Completion["status"]>("COMPLETED"),[grade,setGrade]=useState("");
  const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(""),[message,setMessage]=useState("");
  async function reload(){setRows(await getCompletions());}
  useEffect(()=>{let active=true;getCompletions().then(r=>{if(active)setRows(r);}).catch(e=>{if(active)setError(errorMessage(e));}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  useEffect(()=>{const c=new AbortController();const t=window.setTimeout(()=>{fetchCourses(c.signal,query).then(r=>{if(!c.signal.aborted)setOptions(r);}).catch(e=>{if(!c.signal.aborted)setError(errorMessage(e));});},250);return()=>{clearTimeout(t);c.abort();};},[query]);
  async function save(){const course=options.find(c=>c.code===code);if(!course||busy)return;const y=Number(year);if(!Number.isInteger(y)||y<2000||y>2100){setError("수강 연도를 확인하세요.");return;}if(rows.some(r=>r.courseCode===code&&r.academicYear===y&&r.semester===Number(term))){setError("해당 학기에 이미 추가한 과목이에요.");return;}setBusy(true);setError("");setMessage("");try{
    await addCompletion({courseCode:course.code,courseName:course.name,category:course.category,credits:course.credits,academicYear:y,semester:Number(term),status:grade==="F"||grade==="NP"?"FAILED":status,grade:status==="IN_PROGRESS"?null:grade||null});
    await reload();setMessage("이수 기록을 저장했어요.");setCode("");setGrade("");
  }catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  async function remove(row:Completion){if(busy||!window.confirm(row.name+" 이수 기록을 삭제할까요?"))return;setBusy(true);setError("");setMessage("");try{await deleteCompletion(row.id);await reload();setMessage("이수 기록을 삭제했어요.");}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  return <div style={{fontFamily:"'Noto Sans KR', sans-serif",background:"#F5F7FA",color:"#111827",minHeight:"100vh"}}><V2Header variant="user"/><main style={{maxWidth:1240,margin:"0 auto",padding:"28px 24px 64px",display:"flex",flexDirection:"column",gap:18}}>
    <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}><h1 style={{margin:0,fontSize:26,fontWeight:900}}>이수 입력</h1><span>{rows.length}과목</span><Go href="/v2/roadmap" style={{marginLeft:"auto",color:"#003C8F"}}>로드맵 보기</Go></div>
    {error&&<p role="alert" style={{color:"#B91C1C"}}>{error}</p>}{message&&<p role="status">{message}</p>}
    <form onSubmit={e=>{e.preventDefault();void save();}} style={{background:"#FFFFFF",border:"1px solid #E5E9F0",borderRadius:20,padding:24,display:"flex",gap:12,flexWrap:"wrap",alignItems:"end"}}>
      <label style={{display:"grid",gap:6}}>과목 검색<input style={field} value={query} placeholder="과목명" onChange={e=>{setQuery(e.target.value);setCode("");}}/></label>
      <label style={{display:"grid",gap:6,flex:"1 1 260px"}}>과목<select style={field} value={code} onChange={e=>setCode(e.target.value)} required><option value="">선택</option>{options.map(c=><option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select></label>
      <label style={{display:"grid",gap:6}}>수강 연도<input type="number" min={2000} max={2100} required value={year} onChange={e=>setYear(e.target.value)} style={{...field,width:100}}/></label>
      <label style={{display:"grid",gap:6}}>학기<select style={field} value={term} onChange={e=>setTerm(e.target.value)}><option value="1">1학기</option><option value="2">2학기</option></select></label>
      <label style={{display:"grid",gap:6}}>상태<select style={field} value={status} onChange={e=>{setStatus(e.target.value as Completion["status"]);setGrade("");}}><option value="COMPLETED">이수</option><option value="IN_PROGRESS">수강 중</option><option value="FAILED">미이수</option></select></label>
      <label style={{display:"grid",gap:6}}>성적<select style={field} disabled={status==="IN_PROGRESS"} value={grade} onChange={e=>setGrade(e.target.value)}><option value="">미입력</option>{["A+","A0","B+","B0","C+","C0","D+","D0","F","P","NP"].map(g=><option key={g}>{g}</option>)}</select></label>
      <button style={button} disabled={busy||!code}>추가</button>
    </form>
    <section style={{background:"#FFFFFF",border:"1px solid #E5E9F0",borderRadius:20,padding:"10px 24px"}}>
      {loading?<p role="status">이수 기록 조회 중…</p>:!rows.length?<p>등록된 이수 과목이 없어요.</p>:rows.map(r=><div key={r.id} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 0",borderBottom:"1px solid #F0F2F5",flexWrap:"wrap"}}><span style={{background:"#EEF3FB",color:"#003C8F",padding:"4px 8px",borderRadius:8}}>{r.category}</span><b style={{flex:1}}>{r.name}</b><span>{r.academicYear}-{r.semester}</span><span>{r.credits}학점</span><span>{r.status==="COMPLETED"?"이수":r.status==="IN_PROGRESS"?"수강 중":"미이수"} · {r.grade??"성적 미입력"}</span><button disabled={busy} onClick={()=>void remove(r)} style={{...field,color:"#B91C1C"}}>삭제</button></div>)}
    </section><p style={{fontSize:13,color:"#6B7280"}}>현재 서버는 이수 기록 추가·삭제를 지원하며 기존 기록의 성적을 직접 수정하는 API는 없어요.</p>
    </main></div>;
}
