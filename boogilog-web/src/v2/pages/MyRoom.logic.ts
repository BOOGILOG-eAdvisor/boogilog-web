/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { stripImages } from "../postImages";
import { bgmKind } from "../bgm";
import { readTogether, call, headers } from "../api/client";
import { ReadLogic } from "../api/ReadLogic";
import {
  answerQuestion,
  createGoal,
  deleteGoal,
  fetchHomeIntro,
  fetchMinihome,
  fetchPost,
  fetchPrivacy,
  fetchQuestions,
  fetchUserPosts,
  postCardsOf,
  hideQuestion,
  linkRoomObjectPost,
  liveApi,
  moveRoomObject,
  saveHomeIntro,
  fetchRoomLayout,
  saveRoomLayout,
  roomOwn,
  fetchRoomThumb,
  saveRoomThumb,
  savePrivacy as savePrivacyApi,
  setPostOrder,
  updateGoal,
  roomPostIds,
} from "../api/v2Api";
import { getAuthToken, getAuthUserId } from "../../pages/auth/authApi";
import { fetchUnits } from "../../pages/academicPlan/advisingApi";
import { getRoomTooltipPosition } from "../roomTooltip";
import { listRoadmaps } from "../api/studentApi";
import { fetchRoadmapDetail } from "../../pages/academicPlan/roadmapApi";
import { charSrc } from "../ui";

export default class MyRoomLogic extends ReadLogic {
  constructor(p){ super(p);
    const placed={BOOK_STACK:{x:168,y:140,link:0},ACTIVITY_BADGE:{x:610,y:92,link:1}};
    this.state = { apiLoading:liveApi&&!!getAuthToken(), editing: false, savedPlaced:placed, placed, sel: null, hoveredId: null, tipPos: null, tipPost: null, tipLoading: false, tipError: false, drag: null, tab: 0, readme: '안녕하세요, 김한성입니다\n웹공학·빅데이터 트랙 2학년\n관심: 백엔드, 크롤링\n요즘: Spring Boot 공부 중', rEdit: false, introData: null, introError: null, bgmEditing: false, bgmTitle: '', bgmUrl: '', play: false, adding: false, gName: '', gDate: '', goalError: null, myGoals: [], tcat: '전체', vis: 1, fork: true, anon: false, nm: 1, pv: {sid:1,trk:0,road:0,grade:2,pts:1,goal:0,post:0}, gd: {small:true,grade:true,port:true}, privacyData: null, privacyError: null, apiQuestions: null, questionsError: null, viewer: 1, sort: 'new', order: [2,0,1], qf: 'open', ans: {}, drafts: {}, hidden: {} };
  }
  async loadMyRoad(){
    try{
      const list=await listRoadmaps();
      const pick=list.find(r=>r.isPrimary)??list[0];
      if(!pick){this.setState({myRoad:[]});return;}
      const d=await fetchRoadmapDetail(pick.id);
      const names=['1학년 1학기','1학년 2학기','2학년 1학기','2학년 2학기','3학년 1학기','3학년 2학기','4학년 1학기','4학년 2학기'];
      this.setState({myRoad:d.plan.map((blocks,i)=>({name:names[i],credit:blocks.reduce((n,b)=>n+(b.credits??0),0)+'학점',list:blocks.map(b=>b.name)})).filter(r=>r.list.length),
        myFiveYear:(d.postgradPlan||'').split('\n').map(l=>l.replace(/^\d년차:\s*/,'').trim()).filter(Boolean).join(' → ')});
    }catch{this.setState({myRoad:[]});}
  }
  didMount(){
    const userId=getAuthUserId();
    if(!liveApi || !getAuthToken())return;
    void this.loadMyRoad();
    return this.loadScreen(async()=>{
      if(!userId)throw new Error('사용자 정보를 확인할 수 없습니다.');
      const [apiMini,apiPosts,apiQuestions,introData,privacyData,roomSaved,roomThumb,units]=await readTogether([
        fetchMinihome(userId),fetchUserPosts(userId).catch(()=>[]),fetchQuestions(userId).catch(()=>({openCount:0,items:[]})),fetchHomeIntro().catch(()=>({intro:'',bgmTitle:'',bgmUrl:'',nickname:''})),fetchPrivacy(),fetchRoomLayout(),fetchRoomThumb(),fetchUnits(new AbortController().signal).catch(()=>[])
      ]);
      const placed=Object.fromEntries(apiMini.objects.map((object)=>[
        object.type,
        {id:object.id,x:object.x,y:object.y,link:object.postId,postId:object.postId,postTitle:object.postTitle}
      ]));
      const scopeIndex=(scope)=>scope==='ALL'?0:scope==='TRACK'?1:2;
      const scopes=privacyData.fieldVisibility;
      return {
        apiMini,placed,savedPlaced:placed,roomSaved,roomThumb,roomReady:true,unitNames:Object.fromEntries(units.map(u=>[u.unitId,u.name])),apiPosts,apiQuestions,introData,privacyData,
        readme:introData.intro||'',nickname:introData.nickname||'',bgmTitle:introData.bgmTitle||'',bgmUrl:introData.bgmUrl||'',
        vis:privacyData.visibility==='PRIVATE'?2:scopes.home==='TRACK'?1:0,
        fork:privacyData.visibility==='FORK',
        nm:privacyData.displayNameMode==='REAL'?0:privacyData.displayNameMode==='NICK'?1:2,
        pv:{
          sid:scopeIndex(scopes.student_number),trk:scopeIndex(scopes.track),road:scopeIndex(scopes.roadmap),
          grade:2,pts:scopeIndex(scopes.program_points),goal:scopeIndex(scopes.goal),post:scopeIndex(scopes.post)
        },
        gd:{...this.state.gd,small:privacyData.smallGroupGuard}
      };
    });
  }
  willUnmount(){ clearTimeout(this.tipTimer);this.audio?.pause(); }
  hideTip(){
    clearTimeout(this.tipTimer);
    this.tipTimer=setTimeout(()=>this.setState({hoveredId:null,tipPost:null,tipLoading:false,tipError:false}),120);
  }
  keepTip(){ clearTimeout(this.tipTimer); }
  loadQuestions(userId){
    return fetchQuestions(userId)
      .then((apiQuestions)=>this.setApiState({apiQuestions,questionsError:null}))
      .catch((error)=>this.setApiState({questionsError:error instanceof Error ? error.message : '질문함을 불러오지 못했습니다.'}));
  }
  persistPrivacy(next,previous){
    const scope=(index)=>['ALL','TRACK','ME'][index]||'ME';
    const request={
      visibility:next.vis===2?'PRIVATE':next.fork?'FORK':'HOMEPAGE',
      showStudentNumber:next.pv.sid!==2,
      showCourseCompletions:next.pv.road!==2,
      showProgramPoints:next.pv.pts!==2,
      displayNameMode:['REAL','NICK','ANON'][next.nm]||'REAL',
      fieldVisibility:{
        student_number:scope(next.pv.sid),track:scope(next.pv.trk),roadmap:scope(next.pv.road),
        grade:'ME',program_points:scope(next.pv.pts),goal:scope(next.pv.goal),post:scope(next.pv.post),
        home:next.vis===1?'TRACK':'ALL'
      },
      smallGroupGuard:next.gd.small
    };
    savePrivacyApi(request)
      .then((privacyData)=>this.setApiState({privacyData,privacyError:null}))
      .catch((error)=>this.setApiState({
        vis:previous?.vis??this.state.vis,fork:previous?.fork??this.state.fork,nm:previous?.nm??this.state.nm,
        pv:previous?.pv??this.state.pv,gd:previous?.gd??this.state.gd,
        privacyError:error instanceof Error ? error.message : '공개 설정을 저장하지 못했습니다.'
      }));
  }
  renderVals() {
    if(this.state.apiLoading||this.state.apiError)return {apiLoading:this.state.apiLoading,apiError:this.state.apiError};
    const apiEnabled=liveApi&&!this.state.fallback;
    const B='/v2/';
    const m=this.state.apiMini;
    const ALL=[['BOOK_STACK','책 더미','수업','obj_BOOK_STACK.png',58],['SKETCHBOOK','스케치북','수업','obj_SKETCHBOOK.png',48],['PRACTICE_KIT','실습 도구함','수업','obj_PRACTICE_KIT.png',56],['LAPTOP','노트북','해커톤','obj_LAPTOP.png',80],['IDEA_BOARD','아이디어 보드','해커톤','obj_IDEA_BOARD.png',70],['PROTOTYPE_BOX','시제품 상자','해커톤','obj_PROTOTYPE_BOX.png',60],['ENTRY_BADGE','참가 명찰','공모전','obj_ENTRY_BADGE.png',40],['ENTRY_FRAME','출품작 액자','공모전','obj_ENTRY_FRAME.png',56],['TROPHY','트로피','공모전','obj_TROPHY.png',52],['WORKBOOK','문제집','자격증','obj_WORKBOOK.png',54],['EXAM_TIMER','시험 타이머','자격증','obj_EXAM_TIMER.png',44],['LICENSE_FRAME','자격증 액자','자격증','obj_LICENSE_FRAME.png',60],['EVENT_POSTER','행사 포스터','비교과','obj_EVENT_POSTER.png',60],['ACTIVITY_BADGE','활동 배지','비교과','obj_ACTIVITY_BADGE.png',48],['PHOTO_ALBUM','활동 사진 앨범','비교과','obj_PHOTO_ALBUM.png',52],['BLUEPRINT','설계도','프로젝트','obj_BLUEPRINT.png',70],['RESULT_STAND','결과물 전시대','프로젝트','obj_RESULT_STAND.png',90],['PROJECT_BOARD','프로젝트 보드','프로젝트','obj_PROJECT_BOARD.png',90]];
    const owned=['BOOK_STACK','ACTIVITY_BADGE','PROJECT_BOARD'];
    const POSTS=['웹프로그래밍 과제 회고','프로그래머스 코딩특강 완주','학식 메뉴 알림 웹 프로젝트'];
    const MOCK_POSTS=[
      {id:0,title:POSTS[0],categoryLabel:'수업',createdAt:'2026.10',aiSummary:'HTML·CSS·JavaScript로 동아리 소개 페이지를 만들고 반응형 레이아웃을 구현한 과제 회고.',content:'flex와 grid를 활용해 모바일 화면까지 맞췄습니다.'},
      {id:1,title:POSTS[1],categoryLabel:'비교과',createdAt:'2026.08',aiSummary:'4주 알고리즘 특강을 완주하고 비교과 포인트를 적립한 기록입니다.',content:'자료구조 복습과 매일 한 문제 풀이가 가장 도움이 됐습니다.'},
      {id:2,title:POSTS[2],categoryLabel:'프로젝트',createdAt:'2026.12',aiSummary:'학교 식단을 크롤링해 매일 아침 메뉴를 알려주는 웹 서비스를 구현했습니다.',content:'React 화면과 Spring Boot API를 연결해 첫 배포까지 진행했습니다.'}
    ];
    const s=this.state, ed=s.editing, pl=s.placed;
    const pinnedIds=s.pinned ?? (m?.pinnedPosts||[]).map((p)=>p.id);
    const rawApiPosts=s.apiPosts ?? (m ? [...m.pinnedPosts, ...m.recentPosts].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i) : null);
    const apiPosts=rawApiPosts ? rawApiPosts.map((p)=>({
      id:p.id,cat:p.categoryLabel,title:p.title,date:p.createdAt?.slice(0,10).replaceAll('-','.')||'',likes:p.likeCount,
      sum:p.aiSummary||stripImages(p.content).slice(0,120)||'',
      pinned:pinnedIds.includes(p.id),pinLabel:pinnedIds.includes(p.id)?'고정됨':'고정',
      togglePin:(e)=>{e.preventDefault();e.stopPropagation();const on=pinnedIds.includes(p.id);const next=on?pinnedIds.filter(x=>x!==p.id):[...pinnedIds,p.id];if(next.length>3){this.setState({pinError:'고정은 3개까지예요.'});return;}this.setState({pinned:next,pinError:null});call('/me/pinned-posts',{method:'PUT',headers:headers(true),body:JSON.stringify(next)}).catch((err)=>this.setState({pinned:pinnedIds,pinError:err instanceof Error?err.message:'고정하지 못했어요.'}));}
    })).sort((a,b)=>Number(b.pinned)-Number(a.pinned)) : null;
    const meta=(id)=>ALL.find(a=>a[0]===id);
    const setPl=(np)=>this.setState({placed:np});
    const showTip=(id,event)=>{
      const placement=pl[id];
      if(ed||placement.link==null) return;
      this.keepTip();
      const postId=placement.postId;
      const cachedPost=postId==null?null:[...(m?.pinnedPosts||[]),...(m?.recentPosts||[])].find((post)=>post.id===postId);
      const mockPost=postId==null?MOCK_POSTS[placement.link]:null;
      const fallbackPost={title:placement.postTitle||'게시글 상세',categoryLabel:meta(id)?.[2]||'',createdAt:'',aiSummary:'',content:''};
      this.setState({
        hoveredId:id,
        tipPos:getRoomTooltipPosition(event.currentTarget),
        tipPost:cachedPost||mockPost||fallbackPost,
        tipLoading:postId!=null&&!cachedPost,
        tipError:false
      });
      if(postId!=null&&!cachedPost){
        fetchPost(postId)
          .then((post)=>{if(this.state.hoveredId===id)this.setState({tipPost:post,tipLoading:false});})
          .catch((error)=>{if(this.state.hoveredId===id&&!this.useFallback(error))this.setState({tipLoading:false,tipError:error.message});});
      }
    };
    const placed=Object.keys(pl).filter((id)=>meta(id)).map(id=>{
      const object=meta(id),p=pl[id];
      return {
        id,label:object[1],img:B+object[3],w:object[4]+'px',x:p.x+'px',y:p.y+'px',
        flip:p.x>420&&p.y<200?'scaleX(-1)':'none',
        ring:ed&&s.sel===id?'2px dashed #003C8F':'none',
        cursor:ed?'grab':p.link==null?'default':'pointer',
        active:s.hoveredId===id,
        hover:(event)=>showTip(id,event),
        leave:()=>this.hideTip(),
        pick:()=>{if(ed)this.setState({sel:id});},
        down:(e)=>{if(!ed)return;this.setState({sel:id,drag:{id,sx:e.clientX,sy:e.clientY,ox:p.x,oy:p.y}});}
      };
    });
    const availablePosts=s.apiPosts??(m?[...m.pinnedPosts,...m.recentPosts].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i):apiEnabled&&getAuthToken()?[]:POSTS.map((title,i)=>({id:null,title,link:i})));
    const sel=s.sel&&pl[s.sel]?s.sel:null;
    return {
      pinError:s.pinError,
      mockData:!apiEnabled||!getAuthToken(),
      rings:[1,2,3,4],
      tabs:['홈','프로필','로드맵','게시글','질문함','설정'].map((l,i)=>({label:l,go:()=>this.setState({tab:i,editing:false,sel:null,hoveredId:null}),bg:i===s.tab?'#FFFFFF':'#7D879A',fg:i===s.tab?'#003C8F':'#FFFFFF',weight:i===s.tab?700:500})),
      myRoad:s.myRoad,myRoadLoading:!s.myRoad&&!!m,myFiveYear:s.myFiveYear||'',
      isHome:s.tab===0,isProfile:s.tab===1,isRoad:s.tab===2,isAct:s.tab===3,isGuest:s.tab===4,isSet:s.tab===5,
      showEditBtn:s.tab===0&&!ed,
      acts:apiPosts || (apiEnabled&&getAuthToken()?[]:[{cat:'프로젝트',title:'학식 메뉴 알림 웹 프로젝트',date:'2026.12',likes:21,sum:'식단 크롤링으로 매일 아침 메뉴 알림. React·Spring Boot 첫 배포.'},{cat:'수업',title:'웹프로그래밍 과제 회고',date:'2026.10',likes:6,sum:'동아리 소개 페이지 구현. 반응형 레이아웃을 flex·grid로 해결.'},{cat:'비교과',title:'프로그래머스 코딩특강 완주',date:'2026.08',likes:11,sum:'4주 알고리즘 특강 수료, 비교과 30P 적립.'}]),
      apiError:s.apiError,postsError:s.postsError,
      sorts:[['new','최신순'],['like','좋아요순'],['manual','직접 정렬']].map(([k,l])=>({label:l,go:()=>{
        this.setState({sort:k});
        const userId=getAuthUserId();
        if(apiEnabled&&getAuthToken()&&userId){
          fetchUserPosts(userId,undefined,k)
            .then((apiPosts)=>{if(!this.state.fallback&&this.state.sort===k)this.setState({apiPosts,postsError:null});})
            .catch((error)=>{if(!this.state.fallback&&this.state.sort===k&&!this.useFallback(error))this.setState({postsError:error.message});});
        }
      },bg:k===s.sort?'#111827':'#F3F4F6',fg:k===s.sort?'#FFFFFF':'#4B5563'})),
      manual:s.sort==='manual',
      homePosts:(()=>{if(apiPosts){
          const moveApi=(k,d)=>{
            const previous=s.apiPosts;
            const next=[...previous],j=k+d;
            if(j<0||j>=next.length)return;
            [next[k],next[j]]=[next[j],next[k]];
            this.setState({apiPosts:next});
            setPostOrder(next.map((post)=>post.id))
              .then((apiPosts)=>this.setApiState({apiPosts,postsError:null}))
              .catch((error)=>this.setApiState({apiPosts:previous,postsError:error instanceof Error?error.message:'게시글 순서를 저장하지 못했습니다.'}));
          };
          return apiPosts.slice(0,3).map((post,k)=>({...post,up:()=>moveApi(k,-1),down:()=>moveApi(k,1)}));
        }
        if(apiEnabled&&getAuthToken())return [];
        const P=[{cat:'수업',title:'웹프로그래밍 과제 회고',date:'2026.10',likes:6,t:2},{cat:'비교과',title:'프로그래머스 코딩특강 완주',date:'2026.08',likes:11,t:1},{cat:'프로젝트',title:'학식 메뉴 알림 웹 프로젝트',date:'2026.12',likes:21,t:3}];
        let idx=s.sort==='new'?[2,0,1]:s.sort==='like'?[2,1,0]:s.order;
        const mv=(k,d)=>{const o=[...s.order];const j=k+d;if(j<0||j>=o.length)return;[o[k],o[j]]=[o[j],o[k]];this.setState({order:o});};
        return idx.map((i,k)=>({...P[i],up:()=>mv(k,-1),down:()=>mv(k,1)}));})(),
      likes:m?.likes?.count ?? (m?0:17),
      qtabs:[['open','답변 전'],['done','답변함']].map(([k,l])=>({label:l+(k==='open'?' '+(s.apiQuestions?.openCount??[0,1].filter(i=>!s.ans[i]&&!s.hidden[i]).length):''),go:()=>this.setState({qf:k}),bg:k===s.qf?'#111827':'#F3F4F6',fg:k===s.qf?'#FFFFFF':'#4B5563'})),
      questionsError:s.questionsError,
      qs:(s.apiQuestions?.items??(apiEnabled&&getAuthToken()?[]:[{q:'빅데이터 트랙 2학년 때 뭐부터 들었어?',who:'익명',date:'12.27'},{q:'학식 알림 서비스 크롤링 어떻게 했어요?',who:'윤서아',date:'12.24'},{q:'코딩특강 난이도 어땠어?',who:'익명',date:'12.02',a0:'기초 알고리즘이라 1학년도 들을 만해요.'}]))
        .map((q,i)=>{
          const key=q.id??i,answer=q.answer??s.ans[key]??q.a0,answered=q.answered??!!answer;
          const reload=()=>{const userId=getAuthUserId();if(userId)this.loadQuestions(userId);};
          return {
            q:q.content??q.q,who:q.authorName??q.who,date:q.createdAt?.slice(5,10).replace('-','.')??q.date,
            i,a:answer,answered,open:!answered,fid:'qa'+key,draft:s.drafts[key]||'',
            set:(e)=>this.setState({drafts:{...s.drafts,[key]:e.target.value}}),
            send:()=>{
              const text=(s.drafts[key]||'').trim();
              if(!text)return;
              if(q.id&&apiEnabled&&getAuthToken()){
                answerQuestion(q.id,text)
                  .then(reload)
                  .catch((error)=>this.setApiState({questionsError:error instanceof Error?error.message:'답변을 저장하지 못했습니다.'}));
              }else this.setState({ans:{...s.ans,[key]:text}});
            },
            hide:()=>{
              if(!window.confirm('이 질문을 지울까요? 지우면 누구에게도 안 보여요.'))return;
              if(q.id&&apiEnabled&&getAuthToken()){
                hideQuestion(q.id)
                  .then(reload)
                  .catch((error)=>this.setApiState({questionsError:error instanceof Error?error.message:'질문을 숨기지 못했습니다.'}));
              }else this.setState({hidden:{...s.hidden,[key]:true}});
            }
          };
        })
        .filter((q)=>s.qf==='open'?q.open:q.answered),
      displayName:m?.owner?.displayName||(m?'이름 미설정':'김한성'),
      room3d:m?{ready:!!this.state.roomReady,postIds:roomPostIds(m.objects||[]),postCards:postCardsOf(rawApiPosts||[]),key:'boogi-room3d-v4-'+(m.owner?.userId??'me'),saved:this.state.roomSaved||undefined,own:roomOwn(m.objects||[]),charSrc:charSrc(m.owner?.avatarKey),charName:m.owner?.displayName||'내 캐릭터',onSave:saveRoomLayout,onShot:(url)=>void saveRoomThumb(url).catch(()=>undefined),shotOnLoad:true}:{ready:!this.state.apiLoading,key:'boogi-room3d-v4',charSrc:'/v2/char_female.png',charName:'김한성'},
      classOf:m?.owner?.classOf||(m?'':'25학번'),
      visits:m?.visits||(m?{today:0,total:0}:{today:4,total:87}),
      profileTracks:[m?.owner?.track1,m?.owner?.track2].filter(Boolean).map(id=>this.state.unitNames?.[id]||id),
      profileCareer:m?.owner?.desiredCareer||'진로 미설정',
      profileIntro:s.introData?.intro??m?.owner?.intro??m?.owner?.bio??'',
      readmeView:!s.rEdit, readmeEdit:s.rEdit,
      readmeText:s.readme,
      setReadme:(e)=>this.setState({readme:e.target.value}),
      toggleReadme:()=>{
        if(!s.rEdit){
          this.setState({readme:(s.introData?.intro??m?.owner?.intro??m?.owner?.bio??s.readme)||'',rEdit:true});
          return;
        }
        if(apiEnabled&&getAuthToken()){
          saveHomeIntro({intro:s.readme,nickname:s.nickname})
            .then((introData)=>this.setApiState({introData,rEdit:false,introError:null}))
            .catch((error)=>this.setApiState({introError:error instanceof Error?error.message:'소개글을 저장하지 못했습니다.'}));
        }else this.setState({rEdit:false});
      },
      readmeBtn:s.rEdit?'완료':'수정',
      nickname:s.nickname||s.introData?.nickname||'',
      setNickname:(e)=>this.setState({nickname:e.target.value}),
      readme:((s.introData?.intro??m?.owner?.intro??m?.owner?.bio??s.readme)||'').split('\n').filter(l=>l.trim()).map((l,i)=>i===0?{t:l,size:'15px',weight:900,color:'#111827'}:{t:l,size:'13px',weight:400,color:'#374151'}),
      introError:s.introError,
      togglePlay:()=>{
        const url=s.bgmUrl||s.introData?.bgmUrl;
        if(!url){this.setState({introError:'BGM URL을 먼저 설정해 주세요.'});return;}
        if(this.audio&&!this.audio.paused){this.audio.pause();this.setState({play:false});return;}
        if(!this.audio||this.audio.src!==url){
          this.audio=new Audio(url);
          this.audio.addEventListener('ended',()=>this.setState({play:false}),{once:true});
        }
        this.audio.play()
          .then(()=>this.setState({play:true,introError:null}))
          .catch((error)=>this.setState({play:false,introError:error instanceof Error?error.message:'이 URL은 오디오로 재생할 수 없습니다.'}));
      }, playIcon:s.play?'❚❚':'▶', playLabel:s.play?'일시정지':'재생',
      song:{t:s.bgmTitle||s.introData?.bgmTitle||(m?'BGM 미설정':'공부할 때 듣는 플레이리스트'),a:s.bgmUrl||s.introData?.bgmUrl||'BGM을 설정해 주세요'},
      songUrl:s.introData?.bgmUrl||s.bgmUrl||null,songEmbed:!!bgmKind(s.introData?.bgmUrl||s.bgmUrl),
      bgmEditing:s.bgmEditing,bgmTitle:s.bgmTitle,bgmUrl:s.bgmUrl,
      setBgmTitle:(e)=>this.setState({bgmTitle:e.target.value}),
      setBgmUrl:(e)=>this.setState({bgmUrl:e.target.value}),
      editBgm:()=>this.setState({bgmEditing:!s.bgmEditing,bgmTitle:s.introData?.bgmTitle||s.bgmTitle,bgmUrl:s.introData?.bgmUrl||s.bgmUrl}),
      bgmBusy:!!s.bgmBusy,
      saveBgmWith:(title,url)=>{
        if(apiEnabled&&getAuthToken()){
          this.setState({bgmBusy:true});
          saveHomeIntro({bgmTitle:title,bgmUrl:url})
            .then((introData)=>this.setApiState({introData,bgmTitle:title,bgmUrl:url,bgmEditing:false,bgmBusy:false,introError:null}))
            .catch((error)=>this.setApiState({bgmBusy:false,introError:error instanceof Error?error.message:'BGM 설정을 저장하지 못했습니다.'}));
        }else this.setState({introData:{...s.introData,bgmTitle:title,bgmUrl:url},bgmEditing:false});
      },
      saveBgm:()=>{
        if(apiEnabled&&getAuthToken()){
          saveHomeIntro({bgmTitle:s.bgmTitle,bgmUrl:s.bgmUrl})
            .then((introData)=>this.setApiState({introData,bgmEditing:false,introError:null}))
            .catch((error)=>this.setApiState({introError:error instanceof Error?error.message:'BGM 설정을 저장하지 못했습니다.'}));
        }else this.setState({introData:{...s.introData,bgmTitle:s.bgmTitle,bgmUrl:s.bgmUrl},bgmEditing:false});
      },
      toggleAdd:()=>this.setState({adding:!s.adding}), adding:s.adding, gName:s.gName, gDate:s.gDate, setGName:(e)=>this.setState({gName:e.target.value}), setGDate:(e)=>this.setState({gDate:e.target.value}),
      addGoal:()=>{
        const title=s.gName.trim();
        if(!title)return;
        const userId=getAuthUserId();
        if(apiEnabled&&getAuthToken()){
          if(!userId){this.setState({goalError:'사용자 정보를 확인할 수 없어 목표를 저장하지 못했습니다.'});return;}
          createGoal({title,dueDate:s.gDate||undefined,progress:0})
            .then(()=>fetchMinihome(userId))
            .then((apiMini)=>this.setApiState({apiMini,gName:'',gDate:'',adding:false,goalError:null}))
            .catch((error)=>this.setApiState({goalError:error instanceof Error?error.message:'목표를 저장하지 못했습니다.'}));
          return;
        }
        this.setState({myGoals:s.myGoals.concat([{t:title,date:s.gDate,p:0}]),gName:'',gDate:'',adding:false,goalError:null});
      },
      goals:(m?m.goals:(apiEnabled&&getAuthToken()?[]:[{id:null,title:'SQLD 합격',dueDate:'2027-03-08',progress:70},{id:null,title:'2027-1 학점 3.8',dueDate:'2027-06-20',progress:40},{id:null,title:'비교과 400P',dueDate:'2027-08-31',progress:50}].concat(s.myGoals.map((g)=>({id:null,title:g.t,dueDate:g.date,progress:g.p}))))).map((g)=>{
        const dDay=g.dDay??(g.dueDate?Math.ceil((new Date(g.dueDate)-new Date())/864e5):null);
        const progress=g.progress??0,near=dDay!==null&&dDay<=14;
        const updateProgress=(next)=>updateGoal(g.id,{progress:next})
          .then((updated)=>this.setApiState({apiMini:{...m,goals:m.goals.map((goal)=>goal.id===g.id?updated:goal)},goalError:null}))
          .catch((error)=>this.setApiState({goalError:error instanceof Error?error.message:'목표 진행률을 저장하지 못했습니다.'}));
        return {
          id:g.id,t:g.title,d:g.done?'달성':dDay===null?'날짜 없음':dDay<0?`D+${-dDay}`:`D-${dDay}`,
          dBg:near?'#FDE7DA':'#EEF3FB',dFg:near?'#9A3412':'#003C8F',w:progress+'%',p:progress+'%',
          increase:g.id==null?null:()=>updateProgress(Math.min(100,progress+10)),
          remove:g.id==null?null:()=>deleteGoal(g.id)
            .then(()=>this.setApiState({apiMini:{...m,goals:m.goals.filter((goal)=>goal.id!==g.id)},goalError:null}))
            .catch((error)=>this.setApiState({goalError:error instanceof Error?error.message:'목표를 삭제하지 못했습니다.'}))
        };
      }),
      goalError:s.goalError,
      names:[['실명','REAL'],['별명','NICK'],['익명','ANON']].map(([l,_],i)=>({label:l,go:()=>{
        const next={...s,nm:i};this.setState({nm:i});
        if(apiEnabled&&getAuthToken())this.persistPrivacy(next,s);
      },bg:i===s.nm?'#111827':'#FFFFFF',fg:i===s.nm?'#FFFFFF':'#4B5563',border:i===s.nm?'1px solid #111827':'1px solid #E5E9F0'})),
      pvRows:[['sid','학번'],['trk','트랙·진로'],['road','로드맵'],['grade','성적'],['pts','비교과 포인트'],['goal','목표'],['post','게시글']].map(([k,l])=>({k:l,opts:['전체','같은 트랙','나만'].map((t,i)=>{const on=s.pv[k]===i,locked=k==='grade';return {on,aria:l+' '+t,mark:on?'●':(locked?'—':''),go:()=>{
        if(locked)return;
        const pv={...s.pv,[k]:i},next={...s,pv};this.setState({pv});
        if(apiEnabled&&getAuthToken())this.persistPrivacy(next,s);
      },bg:on?'#003C8F':locked?'#F3F4F6':'#FFFFFF',fg:on?'#FFFFFF':'#9CA3AF',border:on?'1px solid #003C8F':'1px solid #E5E9F0'};})})),
      guards:[['small','소수 조합 보호','같은 학번·트랙이 5명 미만이면 학번을 "20학번대"로'],['grade','성적은 항상 나만','성적은 누구에게도 보이지 않아요'],['port','포트폴리오 링크는 실명','이 항목은 아직 API가 없어 미리보기용입니다']].map(([k,t,d])=>({t,d,disabled:k==='grade',go:()=>{
        if(k==='grade')return;
        const gd={...s.gd,[k]:!s.gd[k]},next={...s,gd};this.setState({gd});
        if(k==='small'&&apiEnabled&&getAuthToken())this.persistPrivacy(next,s);
      },track:s.gd[k]?'#003C8F':'#CBD2DC',knob:s.gd[k]?'16px':'2px'})),
      viewers:['같은 트랙 학생','다른 트랙 학생','로그인 안 한 사람'].map((l,i)=>({label:l,go:()=>this.setState({viewer:i}),bg:i===s.viewer?'#111827':'#FFFFFF',fg:i===s.viewer?'#FFFFFF':'#4B5563',border:i===s.viewer?'1px solid #111827':'1px solid #E5E9F0'})),
      pv:(()=>{const v=s.viewer, see=(k)=>v===2?false:(s.pv[k]===0||(s.pv[k]===1&&v===0));
        if(v===2&&s.vis!==0) return {name:'비공개 부기홈',lines:[{t:'로그인한 학생에게만 보여요',c:'#6B7280'}]};
        if(s.vis===1&&v===1) return {name:'같은 트랙만 볼 수 있는 부기홈',lines:[{t:'웹공학·빅데이터 학생에게만 공개',c:'#6B7280'}]};
        if(s.vis===2) return {name:'비공개 부기홈',lines:[{t:'나만 보기',c:'#6B7280'}]};
        const nm=['김한성',s.nickname||s.introData?.nickname||'별명 미설정','익명'][s.nm], sid=s.gd.small?'20학번대':'25학번';
        const L=[];
        if(see('sid')) L.push({t:sid+(s.gd.small?' (소수 조합 보호)':''),c:'#374151'}); else L.push({t:'학번 숨김',c:'#9CA3AF'});
        L.push(see('trk')?{t:'웹공학 · 빅데이터 → 백엔드 개발자',c:'#374151'}:{t:'트랙 숨김',c:'#9CA3AF'});
        L.push(see('road')?{t:'로드맵 보기 가능',c:'#374151'}:{t:'로드맵 숨김',c:'#9CA3AF'});
        L.push(see('grade')?{t:'성적 공개',c:'#374151'}:{t:'성적 숨김',c:'#9CA3AF'});
        L.push(see('pts')?{t:'비교과 200P',c:'#374151'}:{t:'비교과 숨김',c:'#9CA3AF'});
        return {name:nm,lines:L};})(),
      privacyError:s.privacyError,
      vis:['전체 공개','같은 트랙만','나만 보기'].map((l,i)=>({label:l,go:()=>{
        const vis=i,fork=i===2?false:s.fork,next={...s,vis,fork};this.setState({vis,fork});
        if(apiEnabled&&getAuthToken())this.persistPrivacy(next,s);
      },bg:i===s.vis?'#111827':'#FFFFFF',fg:i===s.vis?'#FFFFFF':'#4B5563',border:i===s.vis?'1px solid #111827':'1px solid #E5E9F0'})),
      toggleAnon:()=>this.setState({anon:!s.anon}), anonLabel:s.anon?'익명 켜짐':'익명 꺼짐', anonBg:s.anon?'#003C8F':'#F3F4F6', anonFg:s.anon?'#FFFFFF':'#4B5563', anonNote:s.anon?'익명으로 질문합니다':'실명으로 질문합니다',
      toggleFork:()=>{
        const fork=!s.fork,vis=fork&&s.vis===2?0:s.vis,next={...s,fork,vis};this.setState({fork,vis});
        if(apiEnabled&&getAuthToken())this.persistPrivacy(next,s);
      }, forkLabel:s.fork?'허용':'안 함', forkBg:s.fork?'#003C8F':'#F3F4F6', forkFg:s.fork?'#FFFFFF':'#4B5563',
      tcats:['전체','수업','해커톤','공모전','자격증','비교과','프로젝트'].map(c=>({label:c,go:()=>this.setState({tcat:c}),bg:c===s.tcat?'#111827':'#FFFFFF',fg:c===s.tcat?'#FFFFFF':'#4B5563'})),
      editing:ed, notEditing:!ed,
      modeLabel: ed?'꾸미는 중':'부기룸',
      roomBorder: ed?'2px dashed #003C8F':'1px solid #DDE2EA',
      startEdit:()=>this.setState({editing:true}),
      cancel:()=>this.setState({editing:false,placed:this.start.placed,sel:null,cancelN:(s.cancelN||0)+1}),
      cancelN:s.cancelN||0,
      save:()=>{this.start={placed:pl};this.setState({editing:false,sel:null});},
      move:(e)=>{const d=s.drag; if(!d) return; const np={...pl}; np[d.id]={...pl[d.id],x:Math.max(0,Math.min(700,d.ox+e.clientX-d.sx)),y:Math.max(0,Math.min(370,d.oy+e.clientY-d.sy))}; this.setState({placed:np});},
      up:()=>{ if(s.drag) this.setState({drag:null}); },
      placed,
      tip:!ed&&s.hoveredId&&pl[s.hoveredId]?.link!=null?{
        position:s.tipPos,
        category:s.tipPost?.categoryLabel||meta(s.hoveredId)?.[2]||'',
        date:s.tipPost?.createdAt?.slice(0,10).replaceAll('-','.')||'',
        title:s.tipPost?.title||'게시글 상세',
        summary:s.tipError?s.tipError:s.tipLoading?'게시글 내용을 불러오는 중…':s.tipPost?.aiSummary||stripImages(s.tipPost?.content)||'등록된 본문이 없습니다.',
        keep:()=>this.keepTip(),
        leave:()=>this.hideTip()
      }:null,
      showPop: ed&&!!sel,
      selLabel: sel?meta(sel)[1]:'', selCat: sel?meta(sel)[2]:'',
      roomError:s.roomError,
      removeDisabled:!!m||(apiEnabled&&!!getAuthToken()),
      postOpts: availablePosts.map((post,i)=>{const postId=m?post.id:null,link=m?post.id:i,on=sel&&(m?pl[sel].postId===post.id:pl[sel].link===i);return {title:post.title,bg:on?'#EEF3FB':'#FFFFFF',fg:on?'#003C8F':'#374151',weight:on?700:400,dot:on?'5px solid #003C8F':'1px solid #CBD2DC',fill:'#FFFFFF',pick:()=>{const np={...pl};np[sel]={...pl[sel],link,postId,postTitle:post.title};setPl(np);}};}),
      removeSel:()=>{
        if(m){this.setState({roomError:'글로 받은 물건은 글을 지우면 같이 빠져요.'});return;}
        const np={...pl};delete np[sel];this.setState({placed:np,sel:null});
      },
      trayNote:apiEnabled&&getAuthToken()?m?'글을 쓰면 물건을 받아요. 물건을 누르면 연결된 글로 가요.':'부기홈 데이터를 불러오면 편집할 수 있습니다.':'',
      tray: apiEnabled&&getAuthToken()?[]:ALL.filter(a=>s.tcat==='전체'||a[2]===s.tcat).map(a=>{const own=owned.includes(a[0]),on=!!pl[a[0]];return {label:a[1],img:B+a[3],op:own?1:0.25,state:own?(on?'놓음':a[1]):'잠김',fg:own?'#374151':'#9CA3AF',border:own&&!on?'2px solid #2C82C9':'1px solid #E5E9F0',
        add:()=>{ if(!own||on) return; const np={...pl}; np[a[0]]={x:120,y:290,link:null}; this.setState({placed:np,sel:a[0]}); }};})
    };
  }
}
