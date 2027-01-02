import { DCLogic } from "../runtime";
import { fetchUnits, fetchCurriculum, fetchCareerList, fetchPopularCareers, suggestCareers, recommendTracks } from "../../pages/academicPlan/advisingApi";
import type { Unit, CurriculumCourse, TrackResults, PopularCareer } from "../../pages/academicPlan/advisingApi";
import { fetchCourses } from "../../pages/academicPlan/roadmapApi";
import type { CourseOption } from "../../pages/academicPlan/roadmapApi";
import { getMe, getProfile, getTracks, getCompletions, addCompletion, saveProfile, saveTracks, listRoadmaps, createV2Roadmap, getPrivacy, savePrivacy, errorMessage } from "../api/studentApi";
import { chip, kindStyle } from "../ui";
import { takePendingNickname, getAuthUserId } from "../../pages/auth/authApi";
import { deleteCompletion } from "../api/studentApi";
import { refreshMyAvatar } from "../myAvatar";
import { saveHomeIntro, fetchEnrollment, saveEnrollment } from "../api/v2Api";
import type { Enrollment } from "../api/v2Api";
import type { Completion, Profile, Privacy } from "../api/studentApi";
import { fetchGeCourses, requiredCodes, geTab, GE_TABS } from "../api/geApi";
import type { GeCourse } from "../api/geApi";

/** 1~2월은 아직 지난 학년도 (1월에 새로 가입한 1학년의 입학 연도 기본값) */
const thisSchoolYear = () => { const d = new Date(); return d.getMonth() < 2 ? d.getFullYear() - 1 : d.getFullYear(); };

const terms = ["1-1","1-2","2-1","2-2","3-1","3-2","4-1","4-2"];
const now=new Date();
const academicYear=now.getMonth()<2?now.getFullYear()-1:now.getFullYear();
const academicSemester=now.getMonth()>=2&&now.getMonth()<8?1:2;
const KEYWORD_SETS: [RegExp, string[]][] = [
  [/영상|엔터|애니|미디어|콘텐츠|문학|문화/, ["영상","연출","편집","촬영","방송","애니메이션","게임","콘텐츠 기획","음향","광고","웹툰","글쓰기"]],
  [/패션|뷰티|인테리어|VMD|전시|시각|디자인/, ["패션","뷰티","그래픽","브랜딩","UX/UI","공간","전시","영상","일러스트","마케팅","스타일링","3D"]],
  [/경영|회계|재무|경제|금융|투자|비즈니스|컨설팅|호텔|외식|창업|벤처|마케팅/, ["경영","회계","금융","투자","마케팅","데이터 분석","창업","컨설팅","서비스","무역","인사","호텔·외식"]],
  [/행정|법|정책|부동산|도시|교통|언어|교육/, ["공공","법","정책","부동산","도시","교통","교육","언어","국제","행정","연구","상담"]],
  [/전자|반도체|기계|로봇|산업|모빌리티/, ["전자","반도체","기계","로봇","자동차","생산","품질","데이터","AI","임베디드","설계","공정"]],
];
const IT_KEYWORDS = ["웹","서버","앱","데이터","AI","디자인","게임","보안","경영","통계"];
/** 고른 학과에 맞는 관심 분야 버튼 (모르는 학과면 IT) */
const keywordsFor = (name: string) => (/컴퓨터|소프트웨어|SW|AI|보안|ICT|데이터|웹|모바일|가상현실/.test(name) ? IT_KEYWORDS : KEYWORD_SETS.find(([re]) => re.test(name))?.[1]) ?? IT_KEYWORDS;
/** 학번 앞자리로 입학 연도: 2023xxxx → 2023, 23xxxxx → 2023 */
const yearFromSid=(sid:string)=>{const d=sid.replace(/\D/g,"");if(/^20\d{2}/.test(d)&&d.length>=8)return Number(d.slice(0,4));if(d.length>=2){const y=2000+Number(d.slice(0,2));return y>=2010&&y<=2030?y:0;}return 0;};
const COLLEGES=["크리에이티브인문예술대학","미래융합사회과학대학","디자인대학","IT공과대학","창의융합대학","글로벌인재대학","미래플러스대학"];
/** 예술학부 전공은 "예술학부 동양화전공"처럼 */
const deptLabel=(u:Unit)=>/전공/.test(u.type??"")&&u.department?`${u.department} ${u.name}`:u.name;
const isTrack = (u: Unit) => /트랙|TRACK/i.test(u.type??"");
type Choice = { track1: string; track2: string|null; name:string; score:number|null; reason:string };
export default class FirstLoginLiveLogic extends DCLogic {
  controller?: AbortController;
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { g:1,step:0,name:"",sid:"",admissionYear:String(thisSchoolYear()),dept:"",t1:"",t2:"",ch:0,ints:[] as string[],car:"",sem:0,took:{} as Record<string,CurriculumCourse>,units:[] as Unit[],catalog:[] as CurriculumCourse[],savedCourses:[] as Completion[],careers:[] as string[],popular:[] as PopularCareer[],suggestions:[] as string[],choices:[] as Choice[],pick:0,loading:true,busy:false,error:"",profile:null as Profile|null,privacy:null as Privacy|null,geAll:[] as GeCourse[],geTab:"REQUIRED",geKw:"",geErr:"",hol:[] as string[],moreCareers:false,otherKw:"",otherRows:[] as CourseOption[],otherBusy:false,otherErr:"",customName:"",customCr:"3",enroll:"ENROLLED" as Enrollment };
  }
  didMount() {
    this.controller=new AbortController();
    void this.init();
  }
  willUnmount(){this.controller?.abort();}
  async init(){
    const signal=this.controller!.signal;
    try {
      const [me,units,tracks,savedCourses,privacy]=await Promise.all([getMe(),fetchUnits(signal),getTracks(),getCompletions(),getPrivacy()]);
      const [profile,enrollment]=await Promise.all([me.profileCompleted?getProfile():Promise.resolve(null),fetchEnrollment().catch(()=>null)]);
      if(signal.aborted)return;
      void fetchGeCourses().then(geAll=>{if(!signal.aborted)this.setState({geAll});}).catch(e=>{if(!signal.aborted)this.setState({geErr:errorMessage(e)});});
      this.setState({units,savedCourses,profile,privacy,name:me.displayName??"학생",sid:profile?.studentNumber??"",admissionYear:String(profile?.admissionYear??thisSchoolYear()),g:Math.min(4,profile?.currentGrade??1),dept:profile?.admissionUnitId??"",t1:tracks.track1??"",t2:tracks.track2??"",ch:profile?.avatarKey==="FEMALE"?1:0,ints:profile?.interests??[],car:profile?.desiredCareer??"",enroll:enrollment?.status??"ENROLLED",loading:false});
      this.restoreDraft();
    }catch(e){if(!signal.aborted)this.setState({error:errorMessage(e),loading:false});}
  }
  static DRAFT="boogi-firstlogin-draft";
  saveDraft(){const s=this.state;try{sessionStorage.setItem(FirstLoginLiveLogic.DRAFT,JSON.stringify({step:s.step,g:s.g,sid:s.sid,admissionYear:s.admissionYear,dept:s.dept,t1:s.t1,t2:s.t2,ch:s.ch,ints:s.ints,car:s.car,sem:s.sem,took:s.took,hol:s.hol,choices:s.choices,pick:s.pick,catalog:s.catalog,careers:s.careers,popular:s.popular,suggestions:s.suggestions,enroll:s.enroll,uid:getAuthUserId(),at:Date.now()}));}catch{/* 저장 못 해도 진행 */}}
  restoreDraft(){try{const raw=sessionStorage.getItem(FirstLoginLiveLogic.DRAFT);if(!raw)return;sessionStorage.removeItem(FirstLoginLiveLogic.DRAFT);const d=JSON.parse(raw);
    // 같은 계정이 '자세히 비교'에 갔다가 30분 안에 돌아온 경우만 이어서 (다른 계정·예전 값이 덮어쓰지 않게). 성별은 저장된 값 그대로
    if(String(d.uid)!==String(getAuthUserId())||!d.at||Date.now()-d.at>30*60*1000)return;delete d.uid;delete d.at;delete d.ch;this.setState(d);}catch{/* 무시 */}}
  get input(){const s=this.state;return {admissionUnitId:s.dept,trackUnitId:s.t1,career:s.car,keywords:s.ints,topJobs:[] as string[],hollandCode:s.hol.slice().sort().join("")||undefined};}
  async run(work:()=>Promise<void>){
    if(this.state.busy||this.state.loading)return;
    this.setState({busy:true,error:""});
    try{await work();}catch(e){this.setState({error:errorMessage(e)});}finally{this.setState({busy:false});}
  }
  async loadCatalog(){
    const s=this.state, ids=[s.dept,s.t1,s.t2].filter(Boolean) as string[], signal=this.controller!.signal;
    const lists=await Promise.all([...new Set(ids)].map(id=>fetchCurriculum(id,signal)));
    this.setState({catalog:[...new Map(lists.flat().map(c=>[c.code+"|"+c.year+"|"+c.semester,c])).values()]});
  }
  async loadCareers(){
    const s=this.state,id=s.t1||s.dept,signal=this.controller!.signal;
    const [careers,track,department]=await Promise.all([fetchCareerList(id,signal),s.t1?fetchPopularCareers(s.t1,"TRACK",signal):Promise.resolve([]),fetchPopularCareers(id,"DEPARTMENT",signal)]);
    const popular=[...new Map([...track,...department].map(p=>[p.career,p])).values()];
    this.setState({careers:[...new Set([...careers,...popular.map(p=>p.career),...(s.car?[s.car]:[])])],popular});
  }
  async persistInput(){
    const s=this.state;
    if(!s.sid.trim()||!s.dept||!s.car.trim())throw new Error("학번, 입학 학과, 희망 진로를 입력하세요.");
    const admissionYear=Number(s.admissionYear);
    if(!Number.isInteger(admissionYear)||admissionYear<2015||admissionYear>2030)throw new Error("입학 연도를 확인하세요.");
    await saveProfile({studentNumber:s.sid.trim(),admissionYear,currentGrade:s.g,admissionUnitId:s.dept,desiredCareer:s.car,interests:s.ints,bio:s.profile?.bio??null,admissionType:s.profile?.admissionType??null,avatarKey:s.ch?"FEMALE":"MALE"});
    refreshMyAvatar();
    const nick=takePendingNickname();
    if(nick)await saveHomeIntro({nickname:nick}).catch(()=>undefined);
    // Existing completions are never deleted implicitly during onboarding.
    const saved=await getCompletions();
    const done=new Set(saved.map(c=>c.courseCode)); // 같은 과목을 두 학기에 중복 저장하지 않기
    await saveEnrollment({status:s.enroll}).catch(()=>undefined);
    const jobs:(()=>Promise<unknown>)[]=[];
    for(const [key,course] of (Object.entries(s.took) as [string,CurriculumCourse][]).sort((a,b)=>Number(a[0].split("|")[0])-Number(b[0].split("|")[0]))){
      const term=Number(key.split("|")[0]);
      const year=admissionYear+Math.floor(term/2),semester=term%2+1;
      if(year>academicYear||(year===academicYear&&semester>academicSemester))continue;
      if(done.has(course.code))continue;
      done.add(course.code);
      const now=year===academicYear&&semester===academicSemester&&s.enroll==="ENROLLED";
      jobs.push(()=>addCompletion({courseCode:course.code,courseName:course.name,academicYear:year,semester,category:course.category,credits:course.credits,status:now?"IN_PROGRESS":"COMPLETED"}));
    }
    for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(j=>j())); // 여러 과목을 한 번에 6개씩 저장
    this.setState({savedCourses:await getCompletions(),took:{}});
  }
  /** 이미 저장된 과목 체크 풀기 = 이수 기록에서 지우기 */
  async unsave(code:string,year?:number,semester?:number){
    const hit=(this.state.savedCourses as Completion[]).filter(c=>c.courseCode===code&&(year==null||(c.academicYear===year&&c.semester===semester)));
    if(!hit.length)return;
    try{for(const c of hit)await deleteCompletion(c.id);this.setState({savedCourses:await getCompletions()});}
    catch(e){this.setState({error:errorMessage(e)});}
  }
  /** 성적표·비교과 증명서 PDF 내용으로 학번·학년·학적 상태·학과·트랙 채우기. 찾은 학과·트랙 id 를 돌려준다 */
  fillFromPdf(info:{studentNumber:string|null;grade:number|null;status:string|null;deptName:string|null;trackName:string|null}):string[]{
    const s=this.state, units=s.units as Unit[];
    const norm=(x:string)=>x.replace(/\s|트랙$/g,"");
    const next:Record<string,unknown>={};
    if(info.studentNumber){next.sid=info.studentNumber;const y=yearFromSid(info.studentNumber);if(y)next.admissionYear=String(y);}
    if(info.grade)next.g=Math.min(4,Math.max(1,info.grade));
    if(info.status)next.enroll=/휴학/.test(info.status)?"LEAVE":/졸업|수료/.test(info.status)?"GRADUATED":"ENROLLED";
    const ids:string[]=[];
    if(info.deptName){const d=units.find(u=>!isTrack(u)&&norm(u.name)===norm(info.deptName!))??units.find(u=>!isTrack(u)&&(norm(u.name).includes(norm(info.deptName!))||norm(info.deptName!).includes(norm(u.name))));if(d){next.dept=d.unitId;ids.push(d.unitId);}}
    if(info.trackName){const t=units.find(u=>isTrack(u)&&norm(u.name)===norm(info.trackName!));if(t){next.t1=t.unitId;ids.push(t.unitId);}}
    this.setState(next);
    return ids;
  }
  async refreshSaved(){try{this.setState({savedCourses:await getCompletions()});}catch{/* 다음에 다시 불러옴 */}}
  async recomm(){
    const result:TrackResults=await recommendTracks(this.input,this.controller!.signal);
    const choices:Choice[]=[];
    const combo=result.combination;
    if(combo?.track1){
      choices.push({track1:combo.track1.unitId,track2:combo.track2?.unitId??null,name:[combo.track1.name,combo.track2?.name].filter(Boolean).join(" × "),score:null,reason:combo.message});
    }
    for(const x of [...result.byCareer,...result.byGrades]){
      if(!choices.some(c=>c.track1===x.unitId&&c.track2===null))choices.push({track1:x.unitId,track2:null,name:x.name,score:x.score,reason:x.reason});
    }
    this.setState({choices,pick:0});
    if(!choices.length)throw new Error("추천 가능한 트랙이 없어요. 희망 진로를 변경해 주세요.");
  }
  async finish(track1:string,track2:string|null){
    if(!track1)throw new Error("1트랙을 선택하세요.");
    if(track1===track2)throw new Error("1·2트랙을 다르게 선택하세요.");
    await saveTracks({track1,track2});
    if(!(await listRoadmaps()).length)await createV2Roadmap("나의 4년 로드맵","RECOMMENDED");
  }
  async next(){
    await this.run(async()=>{
      const s=this.state, upper=s.g>1;
      if(s.step===0){
        if(!s.sid.trim()||!s.dept||!Number.isInteger(Number(s.admissionYear))||Number(s.admissionYear)<2015||Number(s.admissionYear)>2030)throw new Error("학번과 입학 학과를 확인하세요.");
        if(upper&&(!s.t1||s.t1===s.t2))throw new Error("1트랙을 선택하고 2트랙은 서로 다르게 선택하세요.");
        await this.loadCatalog();
      }else if(s.step===1){await this.loadCareers();}
      else if(s.step===2){
        await this.persistInput();
        if(upper)await this.finish(s.t1,s.t2||null);else await this.recomm();
      }else if(!upper&&s.step===3){
        const choice=s.choices[s.pick]; if(!choice)throw new Error("추천 트랙을 선택하세요."); await this.finish(choice.track1,choice.track2);
      }
      this.setState({step:s.step+1});
    });
  }
  /** 들은 과목 단계의 교양 고르기 (교필 체크 + 선필교 영역별 + 일반교양 검색). 고른 과목은 took 에 같이 넣어 저장 */
  otherTimer?:ReturnType<typeof setTimeout>;
  searchOther(kw:string){
    this.setState({otherKw:kw,otherErr:""});
    clearTimeout(this.otherTimer);
    if(kw.trim().length<2){this.setState({otherRows:[]});return;}
    this.otherTimer=setTimeout(async()=>{
      this.setState({otherBusy:true});
      try{const rows=await fetchCourses(new AbortController().signal,kw.trim());if(this.state.otherKw===kw)this.setState({otherRows:rows,otherBusy:false});}
      catch(e){this.setState({otherBusy:false,otherErr:errorMessage(e)});}
    },350);
  }
  /** 다른 학과·트랙 과목 = 일반선택. 검색해서 넣는다 */
  otherVals(term:number,maxTerm:number){
    const s=this.state, semOf=term%2+1;
    const savedCodes=new Set((s.savedCourses as Completion[]).map(c=>c.courseCode));
    const pickedElsewhere=new Set(Object.keys(s.took).filter(k=>!k.startsWith(term+"|")).map(k=>k.split("|")[1]));
    const toggle=(c:CourseOption)=>{const key=term+"|"+c.code;const next={...s.took};if(next[key])delete next[key];else next[key]={code:c.code,name:c.name,credits:c.credits??3,category:"일선",year:Math.floor(term/2)+1,semester:semOf,other:true} as CurriculumCourse;this.setState({took:next});};
    const chosen=Object.entries(s.took as Record<string,CurriculumCourse>).filter(([k,c])=>k.startsWith(term+"|")&&(c as CurriculumCourse&{other?:boolean}).other).map(([,c])=>c);
    return {
      otherShow:term<=maxTerm, otherKw:s.otherKw, setOtherKw:(e:React.ChangeEvent<HTMLInputElement>)=>this.searchOther(e.target.value),
      otherBusy:s.otherBusy, otherErr:s.otherErr, otherNone:!s.otherBusy&&s.otherKw.trim().length>=2&&s.otherRows.length===0,
      otherRows:(s.otherRows as CourseOption[]).filter(c=>!pickedElsewhere.has(c.code)).slice(0,30).map(c=>{const on=!!s.took[term+"|"+c.code], done=savedCodes.has(c.code);return {name:c.name,meta:`${c.credits??3}학점${c.category?" · "+c.category:""}${done?" · 저장됨":""}`,bg:on||done?"#F4F8FE":"#FFFFFF",fill:on||done?"#003C8F":"#FFFFFF",mark:on||done?"✓":"",go:()=>{if(done)void this.unsave(c.code);else toggle(c);}};}),
      customName:s.customName,setCustomName:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({customName:e.target.value}),customCr:s.customCr,setCustomCr:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({customCr:e.target.value}),
      addCustom:()=>{const name=s.customName.trim();if(!name)return;const code="ETC"+Math.abs([...name].reduce((h,ch)=>(h*31+ch.charCodeAt(0))|0,7)).toString(36).toUpperCase().slice(0,8);const next={...s.took,[term+"|"+code]:{code,name,credits:Number(s.customCr),category:"일선",year:Math.floor(term/2)+1,semester:semOf,other:true} as CurriculumCourse};this.setState({took:next,customName:""});},
      otherChosen:chosen.map(c=>({name:c.name,cat:c.category,setCat:(e:React.ChangeEvent<HTMLSelectElement>)=>{const key=term+"|"+c.code;this.setState({took:{...this.state.took,[key]:{...this.state.took[key],category:e.target.value}}});},remove:()=>{const next={...s.took};delete next[term+"|"+c.code];this.setState({took:next});}})),
    };
  }
  geVals(term:number,maxTerm:number,deptName:string){
    const s=this.state, all=s.geAll as GeCourse[];
    const yearOf=Number(s.admissionYear)+Math.floor(term/2), semOf=term%2+1;
    const savedCodes=new Set((s.savedCourses as Completion[]).map(c=>c.courseCode));
    const pickedElsewhere=new Set(Object.keys(s.took).filter(k=>!k.startsWith(term+"|")).map(k=>k.split("|")[1]));
    const req=requiredCodes(Number(s.admissionYear),deptName);
    const kw=(s.geKw as string).replace(/\s/g,"").toLowerCase();
    let rows:GeCourse[];
    if(s.geTab==="REQUIRED") rows=req.map(code=>all.find(c=>c.code===code)).filter((c):c is GeCourse=>!!c);
    else rows=all.filter(c=>geTab(c)===s.geTab&&(kw===""||c.name.replace(/\s/g,"").toLowerCase().includes(kw)));
    rows=rows.filter(c=>!pickedElsewhere.has(c.code)).slice(0,s.geTab==="REQUIRED"?20:60);
    const toggle=(c:GeCourse)=>{const key=term+"|"+c.code;const next={...s.took};if(next[key])delete next[key];else next[key]={code:c.code,name:c.name,credits:c.credits,category:"교양",year:Math.floor(term/2)+1,semester:semOf} as CurriculumCourse;this.setState({took:next});};
    const chosen=Object.entries(s.took as Record<string,CurriculumCourse>).filter(([k,c])=>k.startsWith(term+"|")&&c.category==="교양").map(([,c])=>c);
    return {
      geShow:term<=maxTerm, geErr:s.geErr, geLoading:!s.geErr&&all.length===0, geTerm:`${yearOf}-${semOf}`,
      geTabs:GE_TABS.map(x=>chip(x.label,x.code===s.geTab,()=>this.setState({geTab:x.code,geKw:""}))),
      geSearch:s.geTab!=="REQUIRED", geKw:s.geKw, setGeKw:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({geKw:e.target.value}),
      geRows:rows.map(c=>{const on=!!s.took[term+"|"+c.code], done=savedCodes.has(c.code);return {name:c.name,meta:`${c.category}${c.areaName?" · "+c.areaName.replace(" 상상력",""):c.category==="선필교"?" · 영역 확인 필요":""} · ${c.credits}학점${done?" · 저장됨":""}`,on:on||done,bg:on||done?"#F4F8FE":"#FFFFFF",fill:on||done?"#003C8F":"#FFFFFF",mark:on||done?"✓":"",go:()=>{if(done)void this.unsave(c.code);else toggle(c);}};}),
      geChosen:chosen.map(c=>({name:c.name,remove:()=>{const next={...s.took};delete next[term+"|"+c.code];this.setState({took:next});}})),
      geEmpty:rows.length===0,
    };
  }
  renderVals(){
    const s=this.state,upper=s.g>1,labels=upper?["학적 정보","들은 과목","희망 진로","완료"]:["학적 정보","들은 과목","관심·진로","트랙 추천","완료"];
    const kind=(upper?["info","courses","career","done"]:["info","courses","interest","rec","done"])[s.step];
    const units=s.units as Unit[], tracks=units.filter(isTrack), departments=units.filter(u=>!isTrack(u)&&u.college!=="상상력교양대학");
    const unitName=(id:string)=>units.find(u=>u.unitId===id)?.name??id;
    const trackOptions=tracks.map(u=>({id:u.unitId,name:u.department?`${u.name} (${u.department})`:u.name})).sort((a,b)=>Number(b.name.includes(unitName(s.dept)))-Number(a.name.includes(unitName(s.dept))));
    const term=s.sem,maxTerm=s.enroll==="GRADUATED"?7:Math.min(s.g*2-1,Math.max(-1,(academicYear-Number(s.admissionYear))*2+academicSemester-1-(s.enroll==="LEAVE"?1:0))),courseRows=[...new Map((s.catalog as CurriculumCourse[]).filter(c=>c.year===Math.floor(term/2)+1&&c.semester===term%2+1).map(c=>[c.name.replace(/\s/g,""),c] as const).reverse()).values()].reverse();
    const saved=(c:CurriculumCourse)=> (s.savedCourses as Completion[]).some(x=>x.courseCode===c.code&&x.academicYear===Number(s.admissionYear)+Math.floor(term/2)&&x.semester===term%2+1);
    const selected=s.choices[s.pick] as Choice|undefined;
    const termCredit=(t:number)=>(Object.entries(s.took) as [string,CurriculumCourse][]).filter(([k])=>k.startsWith(t+"|")).reduce((a,[,c])=>a+(c.credits??3),0)+(s.savedCourses as Completion[]).filter(x=>x.academicYear===Number(s.admissionYear)+Math.floor(t/2)&&x.semester===t%2+1).reduce((a,c)=>a+c.credits,0);
    const termCount=(t:number)=>(Object.keys(s.took)).filter(k=>k.startsWith(t+"|")).length+(s.savedCourses as Completion[]).filter(x=>x.academicYear===Number(s.admissionYear)+Math.floor(t/2)&&x.semester===t%2+1).length;
    const careerNames=[...new Set([...(s.careers as string[]),...(s.suggestions as string[])])];
    const popular=s.popular as PopularCareer[], total=popular.reduce((sum,p)=>sum+p.count,0);
    const toggle=(word:string)=>this.setState({ints:s.ints.includes(word)?s.ints.filter((x:string)=>x!==word):[...s.ints,word]});
    return {
      live:true, ...s, upper, editMode:!!s.profile, gradeLabel:s.g+"학년",stepNo:s.step+1,stepTotal:labels.length,steps:labels.map((label,i)=>({label,n:i+1,bar:i<=s.step?"#003C8F":"#E5E9F0",fg:i===s.step?"#111827":"#6B7280",w:i===s.step?700:500})),
      isInfo:kind==="info",isCourses:kind==="courses",isInterest:kind==="interest",isRec:kind==="rec",isCareer:kind==="career",isDone:kind==="done",hasTrack:upper,noTrack:!upper,
      grades:[1,2,3,4].map(g=>chip(g+"학년",g===s.g,()=>this.setState({g,sem:0,took:{},...(s.profile?{}:{admissionYear:String(thisSchoolYear()-g+1)})}))),
      fillPdf:(info:Parameters<FirstLoginLiveLogic["fillFromPdf"]>[0])=>this.fillFromPdf(info),refreshSaved:()=>void this.refreshSaved(),
      setSid:(e:React.ChangeEvent<HTMLInputElement>)=>{const sid=e.target.value.replace(/\s/g,"");const y=yearFromSid(sid);this.setState(y?{sid,admissionYear:String(y)}:{sid});},sidYear:yearFromSid(s.sid)?`${yearFromSid(s.sid)}년 입학`:"",setYear:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({admissionYear:e.target.value}),setName:()=>{},
      depts:departments.map(u=>chip(deptLabel(u),s.dept===u.unitId,()=>this.setState({dept:u.unitId,took:{}}))),
      deptGroups:COLLEGES.concat([...new Set(departments.map(u=>u.college??"기타"))].filter(c=>!COLLEGES.includes(c))).map(college=>({college,chips:departments.filter(u=>(u.college??"기타")===college).sort((a,b)=>deptLabel(a).localeCompare(deptLabel(b),"ko")).map(u=>chip(deptLabel(u),s.dept===u.unitId,()=>this.setState({dept:u.unitId,took:{}})))})).filter(g=>g.chips.length>0),
      t1Id:s.t1,t1Opts:[{id:"",name:"선택"},...trackOptions],setT1:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({t1:e.target.value,t2:s.t2===e.target.value?"":s.t2,took:{}}),
      t2Id:s.t2,t2Opts:[{id:"",name:"미선택"},...trackOptions.filter(o=>o.id!==s.t1)],setT2:(e:React.ChangeEvent<HTMLSelectElement>)=>this.setState({t2:e.target.value,took:{}}),
      sugChips:(s.suggestions as string[]).map(c=>chip(c,s.car===c,()=>this.setState({car:s.car===c?"":c}))),
      genders:["남","여"].map((label,i)=>chip(label,s.ch===i,()=>{this.setState({ch:i});if(s.profile){const profile={...s.profile,avatarKey:i?"FEMALE":"MALE"};void saveProfile(profile).then(()=>{this.setState({profile});refreshMyAvatar();}).catch(e=>this.setState({error:errorMessage(e)}));}})),charImg:s.ch?"/v2/char_female.png":"/v2/char_male.png",
      ints:keywordsFor(unitName(s.dept)+' '+unitName(s.t1)).map(k=>chip(k,s.ints.includes(k),()=>toggle(k))),kw:keywordsFor(unitName(s.dept)+' '+unitName(s.t1)).map(k=>chip(k,s.ints.includes(k),()=>toggle(k))),
      careers:(()=>{const kw=s.car.trim().replace(/\s/g,"");const top=new Set(popular.map(p=>p.career));const list=kw&&!careerNames.includes(s.car)?careerNames.filter(c=>c.replace(/\s/g,"").includes(kw)):careerNames.slice().sort((a,b)=>Number(top.has(b))-Number(top.has(a)));return (s.moreCareers?list:list.slice(0,40)).map(c=>chip(c,s.car===c,()=>this.setState({car:s.car===c?"":c})));})(),
      careerMore:!s.moreCareers&&careerNames.length>40&&!(s.car.trim()&&!careerNames.includes(s.car)),careerCount:careerNames.length,showMoreCareers:()=>this.setState({moreCareers:true}),
      hol:([["R","현실형"],["I","탐구형"],["A","예술형"],["S","사회형"],["E","진취형"],["C","관습형"]] as const).map(([k,l])=>chip(l+" "+k,s.hol.includes(k),()=>{const h=s.hol.includes(k)?s.hol.filter((x:string)=>x!==k):s.hol.length>=2?s.hol:[...s.hol,k];this.setState({hol:h});})), careerText:s.car,setCareerText:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({car:e.target.value}),
      suggest:()=>void this.run(async()=>{if(!s.ints.length)throw new Error("관심 분야를 먼저 골라 주세요.");const res=await suggestCareers(this.input,this.controller!.signal);if(!res.length)throw new Error("추천할 진로를 못 찾았어요. 관심 분야를 바꿔 보거나 희망 진로를 직접 적어 주세요.");this.setState({suggestions:res.map(x=>x.career),sugWhy:Object.fromEntries(res.map(x=>[x.career,x.reason]))});}),
      sugReasons:s.suggestions.length>0,sugList:(s.suggestions as string[]).map(c=>({c,why:(s.sugWhy||{})[c]||""})),sugAi:Object.values(s.sugWhy||{}).some((w:unknown)=>String(w).startsWith("AI 추천")),
      popCareers:[...popular].sort((a,b)=>b.count-a.count).map(p=>({n:p.career,w:(total?Math.round(p.count/total*100):0)+"%",go:()=>this.setState({car:s.car===p.career?"":p.career}),border:s.car===p.career?"2px solid #2C82C9":"1px solid #E5E9F0"})),
      compare:()=>{this.saveDraft();this.props.navigate?.("/v2/track");},
      enrolls:([["ENROLLED","재학"],["LEAVE","휴학"],["GRADUATED","졸업"]] as const).map(([k,l])=>chip(l,s.enroll===k,()=>this.setState({enroll:k,...(k==="GRADUATED"?{g:4}:{})}))),
      enrollNote:s.enroll==="LEAVE"?"휴학 중이면 이번 학기 과목은 수강 중으로 넣지 않고, 졸업 예정 학기를 한 학기 늦춰서 계산해요":s.enroll==="GRADUATED"?"졸업생은 들은 과목을 모두 이수로 저장하고, 로드맵 대신 졸업 요건 결과를 보여줘요":"",
      recs:(s.choices as Choice[]).map((c,i)=>({name:c.name,score:c.score,why:c.reason,rank:i+1,go:()=>this.setState({pick:i}),border:i===s.pick?"2px solid #2C82C9":"1px solid #E5E9F0"})),
      sems:terms.slice(0,maxTerm+1).map((name,i)=>chip(termCredit(i)?`${name} · ${termCredit(i)}학점`:name,i===term,()=>this.setState({sem:i}))),
      termSum:`${terms[term]??""} · ${termCount(term)}과목 ${termCredit(term)}학점`,termOver:termCredit(term)>21,
      courseRows:(term<=maxTerm?courseRows:[]).map(c=>{const key=term+"|"+c.code,on=!!s.took[key]||saved(c);return {name:c.name,kind:kindStyle(c.category).kind+(saved(c)?" · 저장됨":""),bg:on?"#F4F8FE":"#FFFFFF",box:"1px solid #CBD2DC",fill:on?"#003C8F":"#FFFFFF",mark:on?"✓":"",go:()=>{if(saved(c)){void this.unsave(c.code,Number(s.admissionYear)+Math.floor(term/2),term%2+1);return;}const next={...s.took};if(next[key])delete next[key];else next[key]=c;this.setState({took:next});}};}),
      checkAll:()=>{if(term>maxTerm)return;const next={...s.took};const picked=new Set([...Object.keys(next).filter(k=>!k.startsWith(term+"|")).map(k=>k.split("|")[1]),...(s.savedCourses as Completion[]).map(c=>c.courseCode)]);let sum=Object.entries(next).filter(([k])=>k.startsWith(term+"|")).reduce((a,[,c])=>a+((c as CurriculumCourse).credits??3),0)+courseRows.filter(saved).reduce((a,c)=>a+(c.credits??3),0);const rank=(c:CurriculumCourse)=>/전기|전필|필수/.test(c.category??"")?0:1;let skipped=0;courseRows.filter(c=>!saved(c)&&!picked.has(c.code)&&!next[term+"|"+c.code]).sort((a,b)=>rank(a)-rank(b)).forEach(c=>{const cr=c.credits??3;if(sum+cr>21){skipped++;return;}next[term+"|"+c.code]=c;sum+=cr;});this.setState({took:next,error:skipped?`한 학기 21학점까지만 골랐어요 (${skipped}과목 제외)`:""});},
      ...this.geVals(term,maxTerm,unitName(s.dept)),
      ...this.otherVals(term,maxTerm),
      isFresh:!upper,none:()=>void this.next(),doneCount:s.savedCourses.length+Object.keys(s.took).length,doneCredit:(s.savedCourses as Completion[]).reduce((n,c)=>n+c.credits,0)+(Object.values(s.took) as CurriculumCourse[]).reduce((n,c)=>n+(c.credits??0),0),
      trackPair:[unitName(s.t1),unitName(s.t2)].filter(Boolean).join(" · "),summary:[{k:"트랙",v:upper?[unitName(s.t1),unitName(s.t2)].filter(Boolean).join(" · "):selected?.name??"—"},{k:"희망 진로",v:s.car},{k:"학년",v:s.g+"학년"}],
      visOpts:s.privacy?([["나만","PRIVATE"],["부기홈 공개","HOMEPAGE"],["로드맵도 공개","FORK"]] as const).map(([label,visibility])=>chip(label,s.privacy.visibility===visibility,()=>void this.run(async()=>{const privacy={...s.privacy,visibility};await savePrivacy(privacy);this.setState({privacy});}))):[],canBack:s.step>0&&kind!=="done",back:()=>this.setState({step:s.step-1}),canNext:kind!=="done",nextLabel:s.busy?"저장 중":s.step===labels.length-2?"로드맵 만들기":"다음",next:()=>void this.next(),
    };
  }
}
