/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { charSrc } from "../ui";
import { readTogether } from "../api/client";
import { ReadLogic } from "../api/ReadLogic";
import { fetchAcademicCalendar, fetchAiAdvice, fetchBanners, fetchDashboard, liveApi } from "../api/v2Api";
import { getAuthToken } from "../../pages/auth/authApi";
import { getCompletions } from "../api/studentApi";
import { fetchAcademicSummary } from "../../pages/academicPlan/roadmapApi";

export default class MainLogic extends ReadLogic {
  constructor(p){ super(p); this.state = { apiLoading:liveApi, i: 0, banners: null, calendar: null }; }
  didMount(){
    this.timer = setInterval(() => {
      const count=this.state.banners?.length??6;
      this.setState({i:(this.state.i+1)%Math.max(count,1)});
    }, 5000);
    if(liveApi){
      const today=new Date(),end=new Date(today);end.setDate(end.getDate()+90);
      const localDate=(date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      return this.loadScreen(async()=>{
        const authenticated=!!getAuthToken();
        const [calendar,dashboard,banners]=await readTogether([
          fetchAcademicCalendar(localDate(today),localDate(end)),
          authenticated ? fetchDashboard() : null,
          authenticated ? fetchBanners() : null
        ]);
        const [myCourses,summary]=authenticated?await Promise.all([getCompletions().catch(()=>null),fetchAcademicSummary(new AbortController().signal).catch(()=>null)]):[null,null];
        if(authenticated)void this.loadAi(false);
        return {calendar,dashboard,banners,myCourses,summary};
      });
    }
  }
  willUnmount(){ clearInterval(this.timer); this.gone=true; }
  async loadAi(refresh, tries=0){
    if(tries===0)this.setState({aiLoading:true,aiError:null});
    try{
      const ai=await fetchAiAdvice(refresh&&tries===0);
      if(this.gone)return;
      this.setState({ai,aiLoading:!!ai.pending});
      if(ai.pending&&tries<12)setTimeout(()=>{if(!this.gone)void this.loadAi(refresh,tries+1);},5000);
      else if(ai.pending)this.setState({aiLoading:false});
    }
    catch(e){if(!this.gone)this.setState({aiLoading:false,aiError:this.state.ai?null:(e instanceof Error?e.message:'추천을 불러오지 못했어요')});}
  }
  renderVals() {
    if(this.state.apiLoading||this.state.apiError)return {apiLoading:this.state.apiLoading,apiError:this.state.apiError};
    const apiEnabled=liveApi&&!this.state.fallback;
    const mockSlides = [
      { title:'3학년 2학기 로드맵,\n아직 비어 있어요', why:'3-1은 15학점 계획이 있고 3-2가 비어 있어요. 같은 트랙 학우 12명 중 9명이 3-2에 클라우드 컴퓨팅을 들었어요.', cta:'학우 로드맵에서 가져오기', href:'/v2/explore', dday:'3-2 · 0학점', bg:'#FFF4D6', basis:['로드맵 3-2 빈칸','3-1 계획 15학점','학우 12명 중 9명이 3-2에 클라우드 컴퓨팅'] },
      { title:'진로탐색 점수가\n지난 학기보다 낮아요', why:'HS진로개발진단 진로탐색 T점수가 48에서 42로 내려갔어요. 트랙연계 취업멘토링이 모집 중이에요.', cta:'스마트자기관리시스템에서 보기', href:'https://hsportal.hansung.ac.kr', dday:'멘토링 D-7', bg:'#EAF6F3', basis:['HS진로개발진단 2026-2','진로탐색 T점수 42','트랙연계 취업멘토링 모집'] },
      { title:'겨울 AI Vibe Coding 특강\n마감 3일 전', why:'설정한 알림(SW·코딩, 온라인)과 맞고, 이번 학기 비교과가 50P라 학기 한도 200P까지 여유가 있어요.', cta:'스마트자기관리시스템에서 신청', href:'https://hsportal.hansung.ac.kr', dday:'모집 D-3', bg:'#E8F0FC', basis:['비교과 알림 설정','이번 학기 비교과 50P','희망 진로 백엔드'] },
      { title:'SQLD 목표 70%,\n이번 주 진도가 비어 있어요', why:'내 목표에 넣은 SQLD 시험이 69일 남았어요. 문제집 10장 중 7장을 끝냈고, 이번 주는 아직 기록이 없어요.', cta:'내 목표 보기', href:'/v2/home', dday:'SQLD D-69', bg:'#F1ECFA', basis:['내 목표 · SQLD 합격 70%','시험일 03.08','이번 주 진도 0장'] },
      { title:'2026-2 성적이 나오면\n이수 확정부터', why:'성적 공개 후 6과목을 확정해야 졸업학점과 로드맵 달성률이 맞게 계산돼요.', cta:'이수 입력 미리 보기', href:'/v2/record', dday:'성적 공개 D-7', bg:'#E3F4EE', basis:['이번 학기 6과목 수강 중','학사일정 · 성적 공개 01.05'] },
      { title:'캡스톤디자인 자리를\n미리 잡아두세요', why:'웹공학 캡스톤디자인은 4학년 1학기에만 열려요. 지금 로드맵대로면 4-1이 비어 있어요.', cta:'4학년 1학기에 넣기', href:'/v2/roadmap', dday:'졸업까지 85학점', bg:'#FCEDE2', basis:['졸업요건 · 웹공학 전필','개설 학기 데이터','로드맵 4-1 빈칸'] }
    ];
    const apiSlides=this.state.banners?.map((banner)=>({
      title:banner.title,why:banner.why,cta:banner.cta,href:banner.href,dday:banner.dday,
      bg:banner.kind==='GOAL'?'#F1ECFA':banner.kind==='COURSE'?'#EAF6F3':banner.kind==='PROGRAM'?'#E8F0FC':'#FFF4D6',
      basis:banner.basis
    }));
    const slides=apiSlides??(apiEnabled&&getAuthToken()?[]:mockSlides);
    const visibleSlides=slides.length?slides:[{
      title:'현재 추천할 항목이 없어요',why:'목표와 학업 정보를 등록하면 맞춤 안내를 확인할 수 있습니다.',
      cta:'내 부기홈 보기',href:'/v2/home',dday:'',bg:'#EEF3FB',basis:[]
    }];
    const i=this.state.i%visibleSlides.length;
    const B='/v2/';
    const ic=(id)=>B+id;
    const d=this.state.dashboard;
    const cats=this.state.summary?.creditCategories||[];
    const trackStat=(name,fallback,color)=>{
      const short=String(name||'').replace(/트랙$/,'');
      const c=name?cats.find(x=>x.name&&(x.name===name||x.name.replace(/트랙$/,'').startsWith(short)||short.startsWith(x.name.replace(/트랙$/,'')))):null;
      if(c&&c.required)return {label:short,value:String(c.earned),total:`/ ${c.required}`,pct:`${Math.min(100,Math.round(c.earned/c.required*100))}%`,color};
      return {label:fallback,value:short||'-',total:'',pct:name?'100%':'0%',color,small:true};
    };
    const apiStats=d?.academic ? [
      {label:'졸업학점',value:String(d.academic.earnedCredits),total:d.academic.requiredCredits ? `/ ${d.academic.requiredCredits}` : '',pct:`${d.academic.requiredCredits ? Math.min(100, Math.round(d.academic.earnedCredits/d.academic.requiredCredits*100)) : 0}%`,color:'#003C8F'},
      {label:'남은 학점',value:String(d.academic.remainingCredits ?? 0),total:'학점',pct:'100%',color:'#2C82C9'},
      {label:'평점',value:d.academic.gpa == null ? '-' : String(d.academic.gpa),total:d.academic.maxGpa ? `/ ${d.academic.maxGpa}` : '',pct:'100%',color:'#0F7B6C'},
      trackStat(d.academic.track1,'1트랙','#003C8F'),
      trackStat(d.academic.track2,'2트랙','#6D3FC0'),
      {label:'비교과',value:String(d.programs?.recognizedPoints ?? 0),total:d.programs?.requiredPoints ? `/ ${d.programs.requiredPoints}P` : 'P',pct:d.programs?.requiredPoints ? `${Math.min(100, Math.round(d.programs.recognizedPoints/d.programs.requiredPoints*100))}%` : '0%',color:'#B45309'}
    ] : null;
    const apiSeniors=d?.seniors?.map((senior)=>({
      name:senior.displayName,
      info:`${senior.tracks.join(' · ')}${senior.career ? ` → ${senior.career}` : ''}`,
      metricLabel:'좋아요',
      metricValue:senior.likeCount,
      userId:senior.userId,avatarKey:senior.avatarKey,href:`/v2/home/senior?userId=${senior.userId}`,
      img:charSrc(senior.avatarKey)
    })) ?? null;
    const apiPrograms=d?.programs?.items?.map((item)=>({
      dday:item.reason,
      name:item.program.name,
      points:item.program.points || (item.program.minPoints != null ? `${item.program.minPoints}~${item.program.maxPoints ?? item.program.minPoints}P` : '')
    })) ?? null;
    const calendarEvents=this.state.calendar??(apiEnabled?[]:[
      {id:1,title:'성적 공개',startsOn:'2027-01-05',kind:'GRADE',link:'/v2/record',dDay:7},
      {id:2,title:'성적 정정 마감',startsOn:'2027-01-08',kind:'GRADE',link:'/v2/record',dDay:10},
      {id:3,title:'장바구니 신청',startsOn:'2027-01-22',kind:'REGISTER',link:'/v2/courses',dDay:24},
      {id:4,title:'2027-1 수강신청',startsOn:'2027-02-05',kind:'REGISTER',link:'/v2/courses',dDay:38},
      {id:5,title:'교차신청 마감',startsOn:'2027-02-12',kind:'TRACK',link:'/v2/track',dDay:45}
    ]);
    const kindHref=(kind)=>kind==='GRADE'?'/v2/record':kind==='REGISTER'?'/v2/courses':kind==='TRACK'?'/v2/track':'/v2/programs';
    const apiSchedule=calendarEvents.map((event)=>({
      d:event.dDay===0?'D-day':event.dDay<0?`D+${-event.dDay}`:`D-${event.dDay}`,
      name:event.title,date:event.startsOn?.slice(5).replace('-','.'),bg:event.kind==='GRADE'?'#E3F4EE':event.kind==='TRACK'?'#F1ECFA':'#EEF3FB',
      fg:event.kind==='GRADE'?'#0F7B6C':event.kind==='TRACK'?'#6D3FC0':'#003C8F',href:event.link||kindHref(event.kind)
    }));
    const crossEvent=calendarEvents.find((event)=>event.kind==='TRACK'&&event.title.toLowerCase().includes('교차'))
      ||calendarEvents.find((event)=>event.title.toLowerCase().includes('교차신청'));
    const crossApply=this.state.calendar===null
      ?apiEnabled?null:{title:'2027학년도 1학기 교차신청',deadline:'2월 12일(금) 마감',href:'/v2/track'}
      :crossEvent?{title:crossEvent.title,deadline:crossEvent.startsOn,href:crossEvent.link||kindHref(crossEvent.kind)}:null;
    const today=new Date();
    const kindColor=(k)=>/교양/.test(k||'')?{bg:'#E3F4EE',fg:'#0F7B6C'}:/필수|전필|전기/.test(k||'')?{bg:'#EEF3FB',fg:'#003C8F'}:{bg:'#F3F4F6',fg:'#374151'};
    const ip=(this.state.myCourses||[]).find(c=>c.status==='IN_PROGRESS');
    const liveTerm=ip?`${ip.academicYear}-${ip.semester}`:'';
    const calendarMonths=this.state.calendar===null?[]:[0,1].map((offset)=>{
      const first=new Date(today.getFullYear(),today.getMonth()+offset,1),year=first.getFullYear(),month=first.getMonth();
      const dayCount=new Date(year,month+1,0).getDate();
      const dateKey=(day)=>`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      const days=Array.from({length:dayCount},(_,index)=>{
        const day=index+1,date=dateKey(day);
        return {day,events:calendarEvents.filter((event)=>event.startsOn===date)};
      });
      return {title:`${year}.${String(month+1).padStart(2,'0')}`,cells:Array(first.getDay()).fill(null).concat(days)};
    });
    return {
      slide: visibleSlides[i],
      next: () => { clearInterval(this.timer); this.timer = setInterval(() => this.setState({ i: (this.state.i + 1) % Math.max(this.state.banners?.length??6,1) }), 5000); this.setState({ i: (i + 1) % visibleSlides.length }); },
      rank: (i+1)+' / '+visibleSlides.length,
      analyzed: apiEnabled&&getAuthToken()?'오늘 분석 · 내 로드맵·학사정보 기준':'목업 추천',
      offline:!apiEnabled,mockData:!apiEnabled||!getAuthToken(),
      basis: visibleSlides[i].basis,
      programAlerts: apiPrograms || (apiEnabled&&getAuthToken()?[]:[
        {name:'겨울 AI Vibe Coding 특강',points:'45P',dday:'D-3'},
        {name:'트랙연계 취업멘토링',points:'10~40P',dday:'D-7'}
      ]),
      groups: [
        { name:'계획하기', items:[{label:'로드맵',href:'/v2/roadmap',img:ic('obj_BLUEPRINT.png'),bg:'#EEF3FB'},{label:'과목 찾기',href:'/v2/courses',img:ic('obj_BOOK_STACK.png'),bg:'#EEF3FB'},{label:'학우 로드맵',href:'/v2/explore',img:ic('obj_PROJECT_BOARD.png'),bg:'#EEF3FB'}]},
        { name:'기록하기', items:[{label:'성적·비교과 입력',href:'/v2/record',img:ic('obj_WORKBOOK.png'),bg:'#E3F4EE'},{label:'글쓰기',href:'/v2/posts/write',img:ic('obj_SKETCHBOOK.png'),bg:'#E3F4EE'},{label:'내 방',href:'/v2/home',img:ic('obj_PHOTO_ALBUM.png'),bg:'#E3F4EE'}]},
        { name:'찾아보기', items:[{label:'비교과',href:'https://hsportal.hansung.ac.kr',img:ic('obj_EVENT_POSTER.png'),bg:'#FFF4D6'},{label:'공모전',href:'/v2/activities',img:ic('obj_TROPHY.png'),bg:'#FFF4D6'},{label:'자격증',href:'/v2/certs',img:ic('obj_LICENSE_FRAME.png'),bg:'#FFF4D6'},{label:'트랙 추천',href:'/v2/track',img:ic('obj_IDEA_BOARD.png'),bg:'#FFF4D6'}]}
      ],
      stats: apiStats || (apiEnabled&&getAuthToken()?[]:[
        {label:'졸업학점',value:'45',total:'/ 130',pct:'35%',color:'#003C8F'},
        {label:'이번 학기',value:'18',total:'학점',pct:'86%',color:'#2C82C9'},
        {label:'웹공학',value:'21',total:'/ 39',pct:'54%',color:'#003C8F'},
        {label:'빅데이터',value:'18',total:'/ 39',pct:'46%',color:'#6D3FC0'},
        {label:'교양',value:'24',total:'/ 31',pct:'77%',color:'#0F7B6C'},
        {label:'비교과',value:'200',total:'/ 800P',pct:'25%',color:'#B45309'}
      ]),
      live:apiEnabled&&!!getAuthToken(),
      ai:this.state.ai||null,aiLoading:!!this.state.aiLoading,aiError:this.state.aiError||null,aiRefresh:()=>void this.loadAi(true),
      aiKind:(k)=>({COURSE:'전공',GE:'교양',PROGRAM:'비교과',CERT:'자격증',CAREER:'진로'}[k]||'추천'),
      termLabel:liveTerm,
      liveCourses:(this.state.myCourses||[]).filter(c=>c.status==='IN_PROGRESS').map(c=>({name:c.name,kind:c.category||'과목',credit:c.credits,track:`${c.academicYear}-${c.semester}`,...kindColor(c.category)})),
      reqGroups:Object.entries((this.state.summary?.missingRequiredCourses||[]).reduce((m,c)=>{(m[c.track||'전공']??=[]).push(c.name);return m;},{})).map(([track,names],k)=>({track,count:names.length,color:k%2?'#6D3FC0':'#003C8F',items:names.map(name=>({name,bg:'#EEF1F5',fg:'#4B5563'}))})),
      courses: [
        {name:'웹프로그래밍',kind:'전공필수',credit:3,track:'웹공학',bg:'#EEF3FB',fg:'#003C8F'},
        {name:'빅데이터기초',kind:'전공필수',credit:3,track:'빅데이터',bg:'#F1ECFA',fg:'#6D3FC0'},
        {name:'객체지향언어2',kind:'전공기초',credit:3,track:'공통',bg:'#F3F4F6',fg:'#374151'},
        {name:'데이터통신',kind:'전공선택',credit:3,track:'웹공학',bg:'#EEF3FB',fg:'#003C8F'},
        {name:'데이터의 이해',kind:'교양',credit:3,track:'교양',bg:'#E3F4EE',fg:'#0F7B6C'},
        {name:'IT와 사회',kind:'교양',credit:3,track:'교양',bg:'#E3F4EE',fg:'#0F7B6C'}
      ],
      webReq: ['웹프레임워크1','웹서버프로그래밍','SW설계 및 테스트','웹프레임워크2','클라우드 컴퓨팅','웹공학 캡스톤디자인'].map((n,k)=>({name:n,bg:k<2?'#003C8F':'#EEF1F5',fg:k<2?'#FFFFFF':'#4B5563'})),
      bigReq: ['데이터베이스설계','빅데이터프로그래밍','인공지능','데이터마이닝','빅데이터 캡스톤디자인'].map((n,k)=>({name:n,bg:k<2?'#003C8F':'#EEF1F5',fg:k<2?'#FFFFFF':'#4B5563'})),
      crossApply,
      calendarLive:apiEnabled,
      calendarMonths,
      schedule: this.state.calendar===null?(apiEnabled?[]:[
        {d:'D-7',name:'2026-2 성적 공개',date:'01.05',bg:'#E3F4EE',fg:'#0F7B6C',href:'/v2/record'},
        {d:'D-24',name:'장바구니 신청',date:'01.22',bg:'#FFF4D6',fg:'#92400E',href:'/v2/roadmap'},
        {d:'D-38',name:'2027-1 수강신청',date:'02.05',bg:'#EEF3FB',fg:'#003C8F',href:'/v2/courses'}
      ]):apiSchedule,
      seniors: apiSeniors || (apiEnabled&&getAuthToken()?[]:[
        {name:'이도윤 학우',info:'웹공학 · 빅데이터 → 백엔드',fork:12,img:ic('char_male.png')},
        {name:'최지우 학우',info:'웹공학 · UX/UI → 프론트엔드',fork:8,img:ic('char_female.png')}
      ])
    };
  }
}
