/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { fetchMinihome, likeMinihome, unlikeMinihome, liveApi } from "../api/v2Api";
import { getAuthToken } from "../../pages/auth/authApi";
import { getRoomTooltipPosition } from "../roomTooltip";

export default class BoogiHomeLogic extends DCLogic {
  constructor(p){ super(p); this.state = { tab: 0, sel: 'trophy', hoveredId: null, tipPos: null, draft: '', mine: [], anon: true, liked: false, likeError: null, play: false }; }
  didMount(){
    if (liveApi) {
      const userId=Number(new URLSearchParams(window.location.search).get("userId")) || 2;
      fetchMinihome(userId)
        .then((mini) => this.setState({ apiMini: mini }))
        .catch(() => this.setState({ apiError: true }));
    }
  }
  willUnmount(){ clearTimeout(this.tipTimer); }
  hideTip(){
    clearTimeout(this.tipTimer);
    this.tipTimer=setTimeout(()=>this.setState({hoveredId:null}),100);
  }
  keepTip(){ clearTimeout(this.tipTimer); }
  renderVals() {
    const B='/v2/';
    const m=this.state.apiMini;
    const O = [
      {id:'trophy',label:'트로피',img:B+'obj_TROPHY.png',x:170,y:42,w:52,flip:false,cat:'공모전',date:'2025.05',title:'SW중심대학 경진대회 우수상',sum:'스터디 매칭 서비스로 우수상. 기획부터 배포까지 팀장으로 참여.',tx:230,ty:30},
      {id:'books',label:'책 더미',img:B+'obj_BOOK_STACK.png',x:168,y:140,w:58,flip:false,cat:'수업',date:'2025.06',title:'데이터베이스 기말 프로젝트',sum:'수강신청 시스템 ERD 설계와 MySQL 구현. 정규화를 직접 적용.',tx:236,ty:120},
      {id:'laptop',label:'노트북',img:B+'obj_LAPTOP.png',x:520,y:52,w:80,flip:true,cat:'해커톤',date:'2024.11',title:'교내 해커톤 24시간 후기',sum:'공강 시간표 매칭 서비스를 만들고 처음으로 배포까지 완료.',tx:250,ty:40},
      {id:'album',label:'활동 사진 앨범',img:B+'obj_PHOTO_ALBUM.png',x:620,y:96,w:52,flip:true,cat:'비교과',date:'2025.11',title:'취업멘토링에서 배운 것',sum:'현직 백엔드 멘토의 이력서 피드백. 프로젝트 성과를 숫자로 쓰기.',tx:360,ty:150},
      {id:'stand',label:'결과물 전시대',img:B+'obj_RESULT_STAND.png',x:210,y:300,w:92,flip:false,cat:'프로젝트',date:'2026.06',title:'웹공학 캡스톤: 동아리 관리 플랫폼',sum:'Spring Boot와 React로 모집·출석·회비 관리 서비스를 구현.',tx:310,ty:250}
    ];
    const sel = O.find(o=>o.id===this.state.sel) || O[0];
    const hovered = O.find(o=>o.id===this.state.hoveredId);
    const tabs = ['홈','프로필','로드맵','게시글','질문함'];
    const t = this.state.tab;
    const all = [
      {cat:'공모전',title:'SW중심대학 경진대회 우수상',date:'2025.05',bg:'#FFF4D6',fg:'#92400E',likes:34,sum:O[0].sum},
      {cat:'해커톤',title:'교내 해커톤 24시간 후기',date:'2024.11',bg:'#EEF3FB',fg:'#003C8F',likes:21,sum:O[2].sum},
      {cat:'수업',title:'데이터베이스 기말 프로젝트',date:'2025.06',bg:'#E3F4EE',fg:'#0F7B6C',likes:15,sum:O[1].sum},
      {cat:'프로젝트',title:'웹공학 캡스톤: 동아리 관리 플랫폼',date:'2026.06',bg:'#F3F4F6',fg:'#374151',likes:42,sum:O[4].sum},
      {cat:'비교과',title:'취업멘토링에서 배운 것',date:'2025.11',bg:'#F1ECFA',fg:'#6D3FC0',likes:9,sum:O[3].sum}
    ];
    const apiPosts=m ? [...m.pinnedPosts, ...m.recentPosts].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).map((p)=>({
      cat:p.categoryLabel,title:p.title,date:p.createdAt?.slice(0,10).replaceAll('-','.')||'',
      bg:'#EEF3FB',fg:'#003C8F',likes:0,sum:p.aiSummary||p.content?.slice(0,120)||''
    })) : null;
    return {
      rings:[1,2,3,4],
      tabs: tabs.map((l,i)=>({label:l,go:()=>this.setState({tab:i}),bg:i===t?'#FFFFFF':'#7D879A',fg:i===t?'#003C8F':'#FFFFFF',weight:i===t?700:500})),
      tabTitle: tabs[t],
      isHome:t===0,isProfile:t===1,isRoadmap:t===2,isPosts:t===3,isGuest:t===4,
      objs: O.map(o=>({
        label:o.label,img:o.img,x:o.x+'px',y:o.y+'px',w:o.w+'px',
        flip:o.flip?'scaleX(-1)':'none',
        ring:o.id===sel.id?'2px solid #2C82C9':'none',
        active:o.id===this.state.hoveredId,
        pick:(event)=>{this.keepTip();this.setState({sel:o.id,hoveredId:o.id,tipPos:getRoomTooltipPosition(event.currentTarget)});},
        hover:(event)=>{this.keepTip();this.setState({hoveredId:o.id,tipPos:getRoomTooltipPosition(event.currentTarget)});},
        leave:()=>this.hideTip()
      })),
      tip:hovered?{
        position:this.state.tipPos,
        cat:hovered.cat,date:hovered.date,title:hovered.title,sum:hovered.sum,
        keep:()=>this.keepTip(),leave:()=>this.hideTip()
      }:null,
      posts: (apiPosts || all).slice(0,3),
      allPosts: apiPosts || all,
      sems:[{name:'3학년 1학기',credit:'15학점',list:['웹프레임워크1','웹서버프로그래밍','데이터베이스설계','빅데이터프로그래밍','AI 응용']},{name:'3학년 2학기',credit:'12학점',list:['웹프레임워크2','클라우드 컴퓨팅','데이터마이닝','인공지능']}],
      askLabel:'선배에게 질문', openAsk:()=>this.setState({tab:4}),
      askTags:['3학년 1학기 과목','인턴 준비','캡스톤 팀'].map(t=>({label:t,go:()=>this.setState({draft:t+' 관련해서 궁금해요. '})})),
      goRoad:()=>this.setState({tab:2}), goPosts:()=>this.setState({tab:3}), goGuest:()=>this.setState({tab:4}),
      draft:this.state.draft, setDraft:(e)=>this.setState({draft:e.target.value}),
      anon:this.state.anon, toggleAnon:()=>this.setState({anon:!this.state.anon}), anonBg:this.state.anon?'#003C8F':'#FFFFFF', anonFg:this.state.anon?'#FFFFFF':'#4B5563',
      readme:m ? [
        {t:`${m.owner.displayName}${m.owner.desiredCareer ? ` · ${m.owner.desiredCareer}` : ''}`,size:'15px',weight:900,color:'#111827'},
        {t:[m.owner.classOf,[m.owner.track1,m.owner.track2].filter(Boolean).join(' · ')].filter(Boolean).join(' · '),size:'13px',weight:400,color:'#4B5563'},
        {t:m.owner.bio||'',size:'13px',weight:400,color:'#374151'}
      ].filter((line)=>line.t) : [{t:'이도윤 · 백엔드 개발자',size:'15px',weight:900,color:'#111827'}],
      togglePlay:()=>this.setState({play:!this.state.play}), playIcon:this.state.play?'❚❚':'▶', playLabel:this.state.play?'일시정지':'재생', song:{t:'출근길 플레이리스트',a:'Spotify · 이도윤'},
      goals:[{t:'정보처리기사 실기',d:'달성',dBg:'#E3F4EE',dFg:'#0F7B6C',w:'100%',p:'100%'},{t:'AWS SAA',d:'D-61',dBg:'#EEF3FB',dFg:'#003C8F',w:'60%',p:'60%'}],
      liked:m?.likes?.likedByMe ?? this.state.liked,
      toggleLike:()=>{
        const userId=m?.owner?.userId || 2;
        const next=!(m?.likes?.likedByMe ?? this.state.liked);
        if(liveApi && getAuthToken() && m){
          this.setState({likeError:null});
          const update=next
            ? likeMinihome(userId).then((likes)=>this.setState({apiMini:{...m,likes}}))
            : unlikeMinihome(userId)
              .then(()=>fetchMinihome(userId))
              .then((apiMini)=>this.setState({apiMini}));
          update.catch((error)=>this.setState({
            likeError:error instanceof Error ? error.message : '좋아요를 변경하지 못했습니다.'
          }));
        }else{
          this.setState({liked:next,likeError:null});
        }
      },
      heart:(m?.likes?.likedByMe ?? this.state.liked)?'♥':'♡', likeCount:m?.likes?.count ?? (48+(this.state.liked?1:0)), likeFg:(m?.likes?.likedByMe ?? this.state.liked)?'#E0457B':'#111827',
      likeError:this.state.likeError,
      addGuest:()=>{const t=this.state.draft.trim(); if(!t) return; this.setState({mine:[{q:t,who:this.state.anon?'익명':'김한성',date:'방금',answered:false,waiting:true}].concat(this.state.mine),draft:''});},
      qCount: 3+this.state.mine.length,
      qs:this.state.mine.concat([
        {q:'3학년 1학기에 웹프레임워크1이랑 빅데이터프로그래밍 같이 들어도 괜찮을까요?',who:'익명',date:'12.20',answered:true,waiting:false,a:'같이 들었어요. 과제가 둘 다 프로젝트형이라 중간고사 주간만 조심하면 돼요.'},
        {q:'현장실습은 언제 신청하셨어요?',who:'김한성',date:'12.14',answered:true,waiting:false,a:'3학년 겨울방학이요. 공고는 11월에 올라와서 그때 이력서 미리 준비했어요.'},
        {q:'캡스톤 팀은 어떻게 구하셨어요?',who:'익명',date:'12.11',answered:true,waiting:false,a:'트랙 조합 게시판에서 구했어요. 웹·빅데이터 조합이 생각보다 적어서 금방 모였어요.'}
      ])
    };
  }
}
