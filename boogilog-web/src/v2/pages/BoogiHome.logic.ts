/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { stripImages } from "../postImages";
import { bgmKind } from "../bgm";
import { readTogether } from "../api/client";
import { ReadLogic } from "../api/ReadLogic";
import { fetchUnits } from "../../pages/academicPlan/advisingApi";
import { createQuestion, fetchRoomLayout, roomOwn, roomPostIds, fetchMinihome, fetchPost, fetchQuestions, likeMinihome, unlikeMinihome, liveApi, fetchUserRoadmap, fetchUserPosts, forkRoadmap, postCardsOf } from "../api/v2Api";
import { getAuthToken } from "../../pages/auth/authApi";
import { getRoomTooltipPosition } from "../roomTooltip";
import { charSrc } from "../ui";

export default class BoogiHomeLogic extends ReadLogic {
  constructor(p){ super(p); this.state = { apiLoading:liveApi, tab: 0, sel: 'trophy', hoveredId: null, tipPos: null, tipPost: null, tipLoading: false, draft: '', mine: [], anon: true, liked: false, likeError: null, questionError: null, apiQuestions: null, play: false }; }
  didMount(){
    if (liveApi) {
      const userId=Number(new URLSearchParams(window.location.search).get("userId")) || 2;
      return this.loadScreen(async()=>{
        const [apiMini,apiQuestions,roomLayout,units]=await readTogether([fetchMinihome(userId),fetchQuestions(userId),fetchRoomLayout(userId),fetchUnits(new AbortController().signal).catch(()=>[])]);
        const [userRoadmap,userPosts]=await Promise.all([fetchUserRoadmap(userId).catch(()=>null),fetchUserPosts(userId,undefined,'like').catch(()=>[])]);
        return {apiMini,apiQuestions,roomLayout,userRoadmap,userPosts,topPost:userPosts[0]||null,unitNames:Object.fromEntries(units.map(u=>[u.unitId,u.name])),sel:apiMini.objects[0]?.id??null};
      });
    }
  }
  willUnmount(){ clearTimeout(this.tipTimer); }
  hideTip(){
    clearTimeout(this.tipTimer);
    this.tipTimer=setTimeout(()=>this.setState({hoveredId:null}),100);
  }
  keepTip(){ clearTimeout(this.tipTimer); }
  renderVals() {
    if(this.state.apiLoading||this.state.apiError)return {apiLoading:this.state.apiLoading,apiError:this.state.apiError};
    const apiEnabled=liveApi&&!this.state.fallback;
    const B='/v2/';
    const m=this.state.apiMini;
    const tn=(id)=>this.state.unitNames?.[id]||id;
    const mockObjects = [
      {id:'trophy',label:'트로피',img:B+'obj_TROPHY.png',x:170,y:42,w:52,flip:false,cat:'공모전',date:'2025.05',title:'SW중심대학 경진대회 우수상',sum:'스터디 매칭 서비스로 우수상. 기획부터 배포까지 팀장으로 참여.',tx:230,ty:30},
      {id:'books',label:'책 더미',img:B+'obj_BOOK_STACK.png',x:168,y:140,w:58,flip:false,cat:'수업',date:'2025.06',title:'데이터베이스 기말 프로젝트',sum:'수강신청 시스템 ERD 설계와 MySQL 구현. 정규화를 직접 적용.',tx:236,ty:120},
      {id:'laptop',label:'노트북',img:B+'obj_LAPTOP.png',x:520,y:52,w:80,flip:true,cat:'해커톤',date:'2024.11',title:'교내 해커톤 24시간 후기',sum:'공강 시간표 매칭 서비스를 만들고 처음으로 배포까지 완료.',tx:250,ty:40},
      {id:'album',label:'활동 사진 앨범',img:B+'obj_PHOTO_ALBUM.png',x:620,y:96,w:52,flip:true,cat:'비교과',date:'2025.11',title:'취업멘토링에서 배운 것',sum:'현직 백엔드 멘토의 이력서 피드백. 프로젝트 성과를 숫자로 쓰기.',tx:360,ty:150},
      {id:'stand',label:'결과물 전시대',img:B+'obj_RESULT_STAND.png',x:210,y:300,w:92,flip:false,cat:'프로젝트',date:'2026.06',title:'웹공학 캡스톤: 동아리 관리 플랫폼',sum:'Spring Boot와 React로 모집·출석·회비 관리 서비스를 구현.',tx:310,ty:250}
    ];
    const objectArt = {
      BOOK_STACK:{label:'책 더미',img:B+'obj_BOOK_STACK.png',w:58,cat:'수업'},
      SKETCHBOOK:{label:'스케치북',img:B+'obj_SKETCHBOOK.png',w:48,cat:'수업'},
      PRACTICE_KIT:{label:'실습 도구함',img:B+'obj_PRACTICE_KIT.png',w:56,cat:'수업'},
      LAPTOP:{label:'노트북',img:B+'obj_LAPTOP.png',w:80,cat:'해커톤'},
      IDEA_BOARD:{label:'아이디어 보드',img:B+'obj_IDEA_BOARD.png',w:70,cat:'해커톤'},
      PROTOTYPE_BOX:{label:'시제품 상자',img:B+'obj_PROTOTYPE_BOX.png',w:60,cat:'해커톤'},
      ENTRY_BADGE:{label:'참가 명찰',img:B+'obj_ENTRY_BADGE.png',w:40,cat:'공모전'},
      ENTRY_FRAME:{label:'출품작 액자',img:B+'obj_ENTRY_FRAME.png',w:56,cat:'공모전'},
      TROPHY:{label:'트로피',img:B+'obj_TROPHY.png',w:52,cat:'공모전'},
      WORKBOOK:{label:'문제집',img:B+'obj_WORKBOOK.png',w:54,cat:'자격증'},
      EXAM_TIMER:{label:'시험 타이머',img:B+'obj_EXAM_TIMER.png',w:44,cat:'자격증'},
      LICENSE_FRAME:{label:'자격증 액자',img:B+'obj_LICENSE_FRAME.png',w:60,cat:'자격증'},
      EVENT_POSTER:{label:'행사 포스터',img:B+'obj_EVENT_POSTER.png',w:60,cat:'비교과'},
      ACTIVITY_BADGE:{label:'활동 배지',img:B+'obj_ACTIVITY_BADGE.png',w:48,cat:'비교과'},
      PHOTO_ALBUM:{label:'활동 사진 앨범',img:B+'obj_PHOTO_ALBUM.png',w:52,cat:'비교과'},
      BLUEPRINT:{label:'설계도',img:B+'obj_BLUEPRINT.png',w:70,cat:'프로젝트'},
      RESULT_STAND:{label:'결과물 전시대',img:B+'obj_RESULT_STAND.png',w:92,cat:'프로젝트'},
      PROJECT_BOARD:{label:'프로젝트 보드',img:B+'obj_PROJECT_BOARD.png',w:90,cat:'프로젝트'}
    };
    const miniPosts=m?[...m.pinnedPosts,...m.recentPosts].filter((post,index,posts)=>posts.findIndex((item)=>item.id===post.id)===index):[];
    const O = m ? m.objects.flatMap((object)=>{
      const art=objectArt[object.type];
      if(!art)return [];
      const post=miniPosts.find((item)=>item.id===object.postId);
      return [{
        ...art,id:object.id,type:object.type,postId:object.postId,x:object.x,y:object.y,flip:object.x>420,
        cat:post?.categoryLabel||art.cat,date:post?.createdAt?.slice(0,10).replaceAll('-','.')||'',
        title:post?.title||object.postTitle||'연결된 게시글',sum:post?.aiSummary||stripImages(post?.content).slice(0,120)||''
      }];
    }) : mockObjects;
    const sel = O.find(o=>o.id===this.state.sel) || O[0] || {id:null};
    const hovered = O.find(o=>o.id===this.state.hoveredId);
    const tabs = ['홈','프로필','로드맵','게시글','질문함'];
    const t = this.state.tab;
    const all = [
      {cat:'공모전',title:'SW중심대학 경진대회 우수상',date:'2025.05',bg:'#FFF4D6',fg:'#92400E',likes:34,sum:mockObjects[0].sum},
      {cat:'해커톤',title:'교내 해커톤 24시간 후기',date:'2024.11',bg:'#EEF3FB',fg:'#003C8F',likes:21,sum:mockObjects[2].sum},
      {cat:'수업',title:'데이터베이스 기말 프로젝트',date:'2025.06',bg:'#E3F4EE',fg:'#0F7B6C',likes:15,sum:mockObjects[1].sum},
      {cat:'프로젝트',title:'웹공학 캡스톤: 동아리 관리 플랫폼',date:'2026.06',bg:'#F3F4F6',fg:'#374151',likes:42,sum:mockObjects[4].sum},
      {cat:'비교과',title:'취업멘토링에서 배운 것',date:'2025.11',bg:'#F1ECFA',fg:'#6D3FC0',likes:9,sum:mockObjects[3].sum}
    ];
    const showTip=(object,event)=>{
      if(m&&object.postId==null)return;
      this.keepTip();
      const cached=object.postId==null?null:miniPosts.find((post)=>post.id===object.postId);
      this.setState({sel:object.id,hoveredId:object.id,tipPos:getRoomTooltipPosition(event.currentTarget),tipPost:cached,tipLoading:object.postId!=null&&!cached,tipError:false});
      if(object.postId!=null&&!cached){
        fetchPost(object.postId)
          .then((post)=>{if(this.state.hoveredId===object.id)this.setState({tipPost:post,tipLoading:false});})
          .catch((error)=>{if(this.state.hoveredId===object.id&&!this.useFallback(error))this.setState({tipLoading:false,tipError:error.message});});
      }
    };
    const apiPosts=m ? miniPosts.map((p)=>({
      cat:p.categoryLabel,title:p.title,date:p.createdAt?.slice(0,10).replaceAll('-','.')||'',
      bg:'#EEF3FB',fg:'#003C8F',likes:p.likeCount,sum:p.aiSummary||stripImages(p.content).slice(0,120)||''
    })) : null;
    return {
      rings:[1,2,3,4],
      tabs: tabs.map((l,i)=>({label:l,go:()=>this.setState({tab:i}),bg:i===t?'#FFFFFF':'#7D879A',fg:i===t?'#003C8F':'#FFFFFF',weight:i===t?700:500})),
      tabTitle: tabs[t],
      isHome:t===0,isProfile:t===1,isRoadmap:t===2,isPosts:t===3,isGuest:t===4,
      displayName:m?.owner?.displayName||(m?'이름 미설정':'이도윤 학우'),
      ownerId:m?.owner?.userId??null,ownerChar:m?charSrc(m.owner?.avatarKey):'/v2/char_male.png',
      classOf:m?.owner?.classOf||(m?'':'23학번'),
      profileTracks:[m?.owner?.track1,m?.owner?.track2].filter(Boolean).map(tn),
      room3d:m?{live:true,postIds:roomPostIds(m.objects||[]),postCards:postCardsOf([...(this.state.userPosts||[]),...miniPosts]),layout:this.state.roomLayout||undefined,own:roomOwn(m.objects||[]),charSrc:charSrc(m.owner?.avatarKey),charName:m.owner?.displayName||'부기'}:{live:false},
      profileCareer:m?.owner?.desiredCareer||'진로 미설정',
      visits:m?.visits||(m?{today:0,total:0}:{today:63,total:1280}),
      objs: O.map(o=>({
        label:o.label,img:o.img,x:o.x+'px',y:o.y+'px',w:o.w+'px',
        flip:o.flip?'scaleX(-1)':'none',
        cursor:m&&o.postId==null?'default':'pointer',
        ring:o.id===sel.id?'2px solid #2C82C9':'none',
        active:o.id===this.state.hoveredId,
        hover:(event)=>showTip(o,event),
        leave:()=>this.hideTip()
      })),
      tip:hovered?{
        position:this.state.tipPos,
        cat:this.state.tipPost?.categoryLabel||hovered.cat,date:this.state.tipPost?.createdAt?.slice(0,10).replaceAll('-','.')||hovered.date,
        title:this.state.tipPost?.title||hovered.title,sum:this.state.tipPost?.aiSummary||stripImages(this.state.tipPost?.content).slice(0,120)||hovered.sum,
        loading:this.state.tipLoading,error:this.state.tipError,
        keep:()=>this.keepTip(),leave:()=>this.hideTip()
      }:null,
      apiError:this.state.apiError,offline:!apiEnabled,mockData:!apiEnabled,
      posts: (apiPosts || (apiEnabled?[]:all)).slice(0,3),
      allPosts: apiPosts || (apiEnabled?[]:all),
      forkBusy:!!this.state.forkBusy, forkMsg:this.state.forkMsg||'',
      fork:async()=>{
        if(!getAuthToken()){this.props.navigate?.('/v2/login');return;}
        const rm=this.state.userRoadmap;
        if(!rm){this.setState({forkMsg:'이 학우는 로드맵을 공개하지 않았어요.'});return;}
        this.setState({forkBusy:true,forkMsg:''});
        try{const r=await forkRoadmap(rm.roadmapId,{asIs:true});this.props.navigate?.(`/v2/roadmap?rm=${r.roadmapId}&cmp=1`);}
        catch(e){this.setState({forkBusy:false,forkMsg:e instanceof Error?e.message:'로드맵을 가져오지 못했어요.'});}
      },
      realRoadmap:!!this.state.userRoadmap,topPostTitle:this.state.topPost?.title||'',fiveYear:(this.state.userRoadmap?.postgradPlan||'').split('\n').map(l=>l.replace(/^\d년차:\s*/,'').trim()).filter(Boolean).join(' → '),
      sems:this.state.userRoadmap?this.state.userRoadmap.semesters.filter(x=>x.blocks.length).map(x=>({name:`${x.year}학년 ${x.semester}학기`,credit:`${x.credits}학점`,list:x.blocks.map(b=>b.title)})):
[{name:'3학년 1학기',credit:'15학점',list:['웹프레임워크1','웹서버프로그래밍','데이터베이스설계','빅데이터프로그래밍','AI 응용']},{name:'3학년 2학기',credit:'12학점',list:['웹프레임워크2','클라우드 컴퓨팅','데이터마이닝','인공지능']}],
      askLabel:'학우에게 질문', openAsk:()=>this.setState({tab:4}),
      askTags:['3학년 1학기 과목','인턴 준비','캡스톤 팀'].map(t=>({label:t,go:()=>this.setState({draft:t+' 관련해서 궁금해요. '})})),
      goRoad:()=>this.setState({tab:2}), goPosts:()=>this.setState({tab:3}), goGuest:()=>this.setState({tab:4}),
      draft:this.state.draft, setDraft:(e)=>this.setState({draft:e.target.value}),
      anon:this.state.anon, toggleAnon:()=>this.setState({anon:!this.state.anon}), anonBg:this.state.anon?'#003C8F':'#FFFFFF', anonFg:this.state.anon?'#FFFFFF':'#4B5563',
      readme:m ? [
        {t:`${m.owner.displayName}${m.owner.desiredCareer ? ` · ${m.owner.desiredCareer}` : ''}`,size:'15px',weight:900,color:'#111827'},
        {t:[m.owner.classOf,[m.owner.track1,m.owner.track2].filter(Boolean).map(tn).join(' · ')].filter(Boolean).join(' · '),size:'13px',weight:400,color:'#4B5563'},
        ...String(m.owner.intro||m.owner.bio||'').split('\n').filter(l=>l.trim()).map(l=>({t:l,size:'13px',weight:400,color:'#374151'}))
      ].filter((line)=>line.t) : [{t:'이도윤 · 백엔드 개발자',size:'15px',weight:900,color:'#111827'}],
      togglePlay:()=>this.setState({play:!this.state.play}), playIcon:this.state.play?'❚❚':'▶', playLabel:this.state.play?'일시정지':'재생',       song:{t:m?.owner?.bgmTitle||(m?'BGM 미설정':'출근길 플레이리스트'),a:bgmKind(m?.owner?.bgmUrl)?'':(m?.owner?.bgmUrl||(m?'':'Spotify · 이도윤'))},songUrl:m?.owner?.bgmUrl||null,songEmbed:!!bgmKind(m?.owner?.bgmUrl),
      goals:m?m.goals.map((goal)=>({
        t:goal.title,d:goal.done?'달성':goal.dDay==null?'날짜 없음':goal.dDay<0?`D+${-goal.dDay}`:`D-${goal.dDay}`,
        dBg:goal.done?'#E3F4EE':'#EEF3FB',dFg:goal.done?'#0F7B6C':'#003C8F',w:`${goal.progress}%`,p:`${goal.progress}%`
      })):(apiEnabled?[]:[{t:'정보처리기사 실기',d:'달성',dBg:'#E3F4EE',dFg:'#0F7B6C',w:'100%',p:'100%'},{t:'AWS SAA',d:'D-61',dBg:'#EEF3FB',dFg:'#003C8F',w:'60%',p:'60%'}]),
      liked:m?.likes?.likedByMe ?? this.state.liked,
      toggleLike:()=>{
        const userId=m?.owner?.userId || 2;
        const next=!(m?.likes?.likedByMe ?? this.state.liked);
        if(apiEnabled && getAuthToken() && m){
          this.setState({likeError:null});
          const update=next
            ? likeMinihome(userId).then((likes)=>this.setApiState({apiMini:{...m,likes}}))
            : unlikeMinihome(userId)
              .then(()=>fetchMinihome(userId))
              .then((apiMini)=>this.setApiState({apiMini}));
          update.catch((error)=>this.setApiState({
            likeError:error instanceof Error ? error.message : '좋아요를 변경하지 못했습니다.'
          }));
        }else if(apiEnabled){
          this.setState({likeError:getAuthToken()?'부기홈을 불러온 후 다시 시도해 주세요.':'좋아요를 누르려면 로그인해 주세요.'});
        }else{
          this.setState({liked:next,likeError:null});
        }
      },
      heart:(m?.likes?.likedByMe ?? this.state.liked)?'♥':'♡', likeCount:m?.likes?.count ?? (m?0:48+(this.state.liked?1:0)), likeFg:(m?.likes?.likedByMe ?? this.state.liked)?'#E0457B':'#111827',
      likeError:this.state.likeError,
      questionError:this.state.questionError,
      addGuest:()=>{
        const content=this.state.draft.trim();
        if(!content)return;
        const userId=m?.owner?.userId||Number(new URLSearchParams(window.location.search).get("userId"))||2;
        if(apiEnabled){
          if(!getAuthToken()){this.setState({questionError:'질문을 남기려면 로그인해 주세요.'});return;}
          createQuestion(userId,content,this.state.anon)
            .then(()=>fetchQuestions(userId))
            .then((apiQuestions)=>this.setApiState({apiQuestions,draft:'',questionError:null}))
            .catch((error)=>this.setApiState({questionError:error instanceof Error?error.message:'질문을 등록하지 못했습니다.'}));
          return;
        }
        this.setState({mine:[{q:content,who:this.state.anon?'익명':'예시 학생',date:'방금',answered:false,waiting:true}].concat(this.state.mine),draft:'',questionError:null});
      },
      qCount: this.state.apiQuestions?.items.length ?? 3+this.state.mine.length,
      qs:this.state.apiQuestions?.items.map((question)=>({
        q:question.content,who:question.authorName,date:question.createdAt?.slice(5,10).replace('-','.')||'',
        answered:question.answered,waiting:!question.answered,a:question.answer
      })) ?? (apiEnabled?[]:this.state.mine.concat([
        {q:'3학년 1학기에 웹프레임워크1이랑 빅데이터프로그래밍 같이 들어도 괜찮을까요?',who:'익명',date:'12.20',answered:true,waiting:false,a:'같이 들었어요. 과제가 둘 다 프로젝트형이라 중간고사 주간만 조심하면 돼요.'},
        {q:'현장실습은 언제 신청하셨어요?',who:'예시 학생',date:'12.14',answered:true,waiting:false,a:'3학년 겨울방학이요. 공고는 11월에 올라와서 그때 이력서 미리 준비했어요.'},
        {q:'캡스톤 팀은 어떻게 구하셨어요?',who:'익명',date:'12.11',answered:true,waiting:false,a:'트랙 조합 게시판에서 구했어요. 웹·빅데이터 조합이 생각보다 적어서 금방 모였어요.'}
      ]))
    };
  }
}
