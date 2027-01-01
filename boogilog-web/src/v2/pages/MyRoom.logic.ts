/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { fetchMinihome, fetchPost, liveApi } from "../api/v2Api";
import { getAuthToken, getAuthUserId } from "../../pages/auth/authApi";
import { getRoomTooltipPosition } from "../roomTooltip";

export default class MyRoomLogic extends DCLogic {
  constructor(p){ super(p);
    this.start = { placed: { BOOK_STACK:{x:168,y:140,link:0}, ACTIVITY_BADGE:{x:610,y:92,link:1} }, sel: null };
    this.state = { editing: false, placed: this.start.placed, sel: null, hoveredId: null, tipPos: null, tipPost: null, tipLoading: false, tipError: false, drag: null, tab: 0, readme: '안녕하세요, 김한성입니다\n웹공학·빅데이터 트랙 2학년\n관심: 백엔드, 크롤링\n요즘: Spring Boot 공부 중', rEdit: false, play: false, adding: false, gName: '', gDate: '', myGoals: [], tcat: '전체', vis: 1, fork: true, anon: false, nm: 1, pv: {sid:1,trk:0,road:0,grade:2,pts:1,goal:0,post:0}, gd: {small:true,grade:true,port:true}, viewer: 1, sort: 'new', order: [2,0,1], qf: 'open', ans: {}, drafts: {}, hidden: {} };
  }
  didMount(){
    const userId=getAuthUserId();
    if(liveApi && getAuthToken() && userId){
      fetchMinihome(userId)
        .then((mini)=>{
          const placed=Object.fromEntries(mini.objects.map((object)=>[
            object.type,
            {x:object.x,y:object.y,link:object.postId,postId:object.postId,postTitle:object.postTitle}
          ]));
          this.start={placed};
          this.setState({apiMini:mini,placed});
        })
        .catch(()=>this.setState({apiError:true}));
    }
  }
  willUnmount(){ clearTimeout(this.tipTimer); }
  hideTip(){
    clearTimeout(this.tipTimer);
    this.tipTimer=setTimeout(()=>this.setState({hoveredId:null,tipPost:null,tipLoading:false,tipError:false}),120);
  }
  keepTip(){ clearTimeout(this.tipTimer); }
  renderVals() {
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
    const apiPosts=m ? [...m.pinnedPosts, ...m.recentPosts].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).map((p)=>({
      cat:p.categoryLabel,title:p.title,date:p.createdAt?.slice(0,10).replaceAll('-','.')||'',likes:0,
      sum:p.aiSummary||p.content?.slice(0,120)||''
    })) : null;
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
          .catch(()=>{if(this.state.hoveredId===id)this.setState({tipLoading:false,tipError:true});});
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
        pick:(event)=>{if(ed)this.setState({sel:id});else showTip(id,event);},
        down:(e)=>{if(!ed)return;this.setState({sel:id,drag:{id,sx:e.clientX,sy:e.clientY,ox:p.x,oy:p.y}});}
      };
    });
    const sel=s.sel&&pl[s.sel]?s.sel:null;
    return {
      rings:[1,2,3,4],
      tabs:['홈','프로필','로드맵','게시글','질문함','설정'].map((l,i)=>({label:l,go:()=>this.setState({tab:i,editing:false,sel:null,hoveredId:null}),bg:i===s.tab?'#FFFFFF':'#7D879A',fg:i===s.tab?'#003C8F':'#FFFFFF',weight:i===s.tab?700:500})),
      isHome:s.tab===0,isProfile:s.tab===1,isRoad:s.tab===2,isAct:s.tab===3,isGuest:s.tab===4,isSet:s.tab===5,
      showEditBtn:s.tab===0&&!ed,
      acts:apiPosts || [{cat:'프로젝트',title:'학식 메뉴 알림 웹 프로젝트',date:'2026.12',likes:21,sum:'식단 크롤링으로 매일 아침 메뉴 알림. React·Spring Boot 첫 배포.'},{cat:'수업',title:'웹프로그래밍 과제 회고',date:'2026.10',likes:6,sum:'동아리 소개 페이지 구현. 반응형 레이아웃을 flex·grid로 해결.'},{cat:'비교과',title:'프로그래머스 코딩특강 완주',date:'2026.08',likes:11,sum:'4주 알고리즘 특강 수료, 비교과 30P 적립.'}],
      sorts:[['new','최신순'],['like','좋아요순'],['manual','직접 정렬']].map(([k,l])=>({label:l,go:()=>this.setState({sort:k}),bg:k===s.sort?'#111827':'#F3F4F6',fg:k===s.sort?'#FFFFFF':'#4B5563'})),
      manual:s.sort==='manual',
      homePosts:(()=>{const P=[{cat:'수업',title:'웹프로그래밍 과제 회고',date:'2026.10',likes:6,t:2},{cat:'비교과',title:'프로그래머스 코딩특강 완주',date:'2026.08',likes:11,t:1},{cat:'프로젝트',title:'학식 메뉴 알림 웹 프로젝트',date:'2026.12',likes:21,t:3}];
        let idx=s.sort==='new'?[2,0,1]:s.sort==='like'?[2,1,0]:s.order;
        const mv=(k,d)=>{const o=[...s.order];const j=k+d;if(j<0||j>=o.length)return;[o[k],o[j]]=[o[j],o[k]];this.setState({order:o});};
        return idx.map((i,k)=>({...P[i],up:()=>mv(k,-1),down:()=>mv(k,1)}));})(),
      likes:m?.likes?.likeCount ?? 17,
      qtabs:[['open','답변 전'],['done','답변함']].map(([k,l])=>({label:l+(k==='open'?' '+[0,1].filter(i=>!s.ans[i]&&!s.hidden[i]).length:''),go:()=>this.setState({qf:k}),bg:k===s.qf?'#111827':'#F3F4F6',fg:k===s.qf?'#FFFFFF':'#4B5563'})),
      qs:[{q:'빅데이터 트랙 2학년 때 뭐부터 들었어?',who:'익명',date:'12.27'},{q:'학식 알림 서비스 크롤링 어떻게 했어요?',who:'윤서아',date:'12.24'},{q:'코딩특강 난이도 어땠어?',who:'익명',date:'12.02',a0:'기초 알고리즘이라 1학년도 들을 만해요.'}]
        .map((q,i)=>{const a=s.ans[i]||q.a0;return {...q,i,a,answered:!!a,open:!a,fid:'qa'+i,draft:s.drafts[i]||'',set:(e)=>this.setState({drafts:{...s.drafts,[i]:e.target.value}}),send:()=>{const t=(s.drafts[i]||'').trim();if(t)this.setState({ans:{...s.ans,[i]:t}});},hide:()=>this.setState({hidden:{...s.hidden,[i]:true}})};})
        .filter(q=>!s.hidden[q.i]&&(s.qf==='open'?q.open:q.answered)),
      readmeView:!s.rEdit, readmeEdit:s.rEdit, readmeText:m?.owner?.bio || s.readme, setReadme:(e)=>this.setState({readme:e.target.value}), toggleReadme:()=>this.setState({rEdit:!s.rEdit}), readmeBtn:s.rEdit?'완료':'수정',
      readme:(m?.owner?.bio || s.readme).split('\n').filter(l=>l.trim()).map((l,i)=>i===0?{t:l,size:'15px',weight:900,color:'#111827'}:{t:l,size:'13px',weight:400,color:'#374151'}),
      togglePlay:()=>this.setState({play:!s.play}), playIcon:s.play?'❚❚':'▶', playLabel:s.play?'일시정지':'재생', song:{t:'공부할 때 듣는 플레이리스트',a:'Spotify · 내 플레이리스트'},
      toggleAdd:()=>this.setState({adding:!s.adding}), adding:s.adding, gName:s.gName, gDate:s.gDate, setGName:(e)=>this.setState({gName:e.target.value}), setGDate:(e)=>this.setState({gDate:e.target.value}),
      addGoal:()=>{const t=s.gName.trim(); if(!t) return; this.setState({myGoals:s.myGoals.concat([{t,date:s.gDate,p:0}]),gName:'',gDate:'',adding:false});},
      goals:[{t:'SQLD 합격',date:'2027-03-08',p:70},{t:'2027-1 학점 3.8',date:'2027-06-20',p:40},{t:'비교과 400P',date:'2027-08-31',p:50}].concat(s.myGoals).map(g=>{const d=g.date?Math.ceil((new Date(g.date)-new Date('2026-12-29'))/864e5):null;const near=d!==null&&d<=14;return {t:g.t,d:d===null?'날짜 없음':'D-'+d,dBg:near?'#FDE7DA':'#EEF3FB',dFg:near?'#9A3412':'#003C8F',w:g.p+'%',p:g.p+'%'};}),
      names:[['실명','김한성'],['별명','한성부기'],['익명','익명']].map(([l,_],i)=>({label:l,go:()=>this.setState({nm:i}),bg:i===s.nm?'#111827':'#FFFFFF',fg:i===s.nm?'#FFFFFF':'#4B5563',border:i===s.nm?'1px solid #111827':'1px solid #E5E9F0'})),
      pvRows:[['sid','학번'],['trk','트랙·진로'],['road','로드맵'],['grade','성적'],['pts','비교과 포인트'],['goal','목표'],['post','게시글']].map(([k,l])=>({k:l,opts:['전체','같은 트랙','나만'].map((t,i)=>{const on=s.pv[k]===i;const locked=k==='grade'&&s.gd.grade&&i<2;return {on,aria:l+' '+t,mark:on?'●':(locked?'—':''),go:()=>{if(locked)return;this.setState({pv:{...s.pv,[k]:i}});},bg:on?'#003C8F':locked?'#F3F4F6':'#FFFFFF',fg:on?'#FFFFFF':'#9CA3AF',border:on?'1px solid #003C8F':'1px solid #E5E9F0'};})})),
      guards:[['small','소수 조합 보호','같은 학번·트랙이 5명 미만이면 학번을 "20학번대"로'],['grade','성적은 항상 나만','상담용 한 장에만 들어감'],['port','포트폴리오 링크는 실명','기업에 보낼 때만 따로 공개']].map(([k,t,d])=>({t,d,go:()=>this.setState({gd:{...s.gd,[k]:!s.gd[k]}}),track:s.gd[k]?'#003C8F':'#CBD2DC',knob:s.gd[k]?'16px':'2px'})),
      viewers:['같은 트랙 학생','다른 트랙 학생','로그인 안 한 사람'].map((l,i)=>({label:l,go:()=>this.setState({viewer:i}),bg:i===s.viewer?'#111827':'#FFFFFF',fg:i===s.viewer?'#FFFFFF':'#4B5563',border:i===s.viewer?'1px solid #111827':'1px solid #E5E9F0'})),
      pv:(()=>{const v=s.viewer, see=(k)=>v===2?false:(s.pv[k]===0||(s.pv[k]===1&&v===0));
        if(v===2&&s.vis!==0) return {name:'비공개 부기홈',lines:[{t:'로그인한 학생에게만 보여요',c:'#6B7280'}]};
        if(s.vis===1&&v===1) return {name:'같은 트랙만 볼 수 있는 부기홈',lines:[{t:'웹공학·빅데이터 학생에게만 공개',c:'#6B7280'}]};
        if(s.vis===2) return {name:'비공개 부기홈',lines:[{t:'나만 보기',c:'#6B7280'}]};
        const nm=['김한성','한성부기','익명'][s.nm], sid=s.gd.small?'20학번대':'25학번';
        const L=[];
        if(see('sid')) L.push({t:sid+(s.gd.small?' (소수 조합 보호)':''),c:'#374151'}); else L.push({t:'학번 숨김',c:'#9CA3AF'});
        L.push(see('trk')?{t:'웹공학 · 빅데이터 → 백엔드 개발자',c:'#374151'}:{t:'트랙 숨김',c:'#9CA3AF'});
        L.push(see('road')?{t:'로드맵 보기 가능',c:'#374151'}:{t:'로드맵 숨김',c:'#9CA3AF'});
        L.push(see('grade')?{t:'성적 공개',c:'#374151'}:{t:'성적 숨김',c:'#9CA3AF'});
        L.push(see('pts')?{t:'비교과 200P',c:'#374151'}:{t:'비교과 숨김',c:'#9CA3AF'});
        return {name:nm,lines:L};})(),
      vis:['전체 공개','같은 트랙만','나만 보기'].map((l,i)=>({label:l,go:()=>this.setState({vis:i}),bg:i===s.vis?'#111827':'#FFFFFF',fg:i===s.vis?'#FFFFFF':'#4B5563',border:i===s.vis?'1px solid #111827':'1px solid #E5E9F0'})),
      toggleAnon:()=>this.setState({anon:!s.anon}), anonLabel:s.anon?'익명 켜짐':'익명 꺼짐', anonBg:s.anon?'#003C8F':'#F3F4F6', anonFg:s.anon?'#FFFFFF':'#4B5563', anonNote:s.anon?'다른 학생에게 "25학번 웹공학·빅데이터"로 보임':'다른 학생에게 "김한성"로 보임',
      toggleFork:()=>this.setState({fork:!s.fork}), forkLabel:s.fork?'허용':'안 함', forkBg:s.fork?'#003C8F':'#F3F4F6', forkFg:s.fork?'#FFFFFF':'#4B5563',
      tcats:['전체','수업','해커톤','공모전','자격증','비교과','프로젝트'].map(c=>({label:c,go:()=>this.setState({tcat:c}),bg:c===s.tcat?'#111827':'#FFFFFF',fg:c===s.tcat?'#FFFFFF':'#4B5563'})),
      editing:ed, notEditing:!ed,
      modeLabel: ed?'꾸미는 중':'부기룸',
      roomBorder: ed?'2px dashed #003C8F':'1px solid #DDE2EA',
      startEdit:()=>this.setState({editing:true}),
      cancel:()=>this.setState({editing:false,placed:this.start.placed,sel:null}),
      save:()=>{this.start={placed:pl};this.setState({editing:false,sel:null});},
      move:(e)=>{const d=s.drag; if(!d) return; const np={...pl}; np[d.id]={...pl[d.id],x:Math.max(0,Math.min(700,d.ox+e.clientX-d.sx)),y:Math.max(0,Math.min(370,d.oy+e.clientY-d.sy))}; this.setState({placed:np});},
      up:()=>{ if(s.drag) this.setState({drag:null}); },
      placed,
      tip:!ed&&s.hoveredId&&pl[s.hoveredId]?.link!=null?{
        position:s.tipPos,
        category:s.tipPost?.categoryLabel||meta(s.hoveredId)?.[2]||'',
        date:s.tipPost?.createdAt?.slice(0,10).replaceAll('-','.')||'',
        title:s.tipPost?.title||'게시글 상세',
        summary:s.tipError?'게시글을 불러오지 못했습니다.':s.tipLoading?'게시글 내용을 불러오는 중…':s.tipPost?.aiSummary||s.tipPost?.content||'등록된 본문이 없습니다.',
        keep:()=>this.keepTip(),
        leave:()=>this.hideTip()
      }:null,
      showPop: ed&&!!sel,
      selLabel: sel?meta(sel)[1]:'', selCat: sel?meta(sel)[2]:'',
      postOpts: POSTS.map((t,i)=>{const on=sel&&pl[sel].link===i;return {title:t,bg:on?'#EEF3FB':'#FFFFFF',fg:on?'#003C8F':'#374151',weight:on?700:400,dot:on?'5px solid #003C8F':'1px solid #CBD2DC',fill:'#FFFFFF',pick:()=>{const np={...pl};np[sel]={...pl[sel],link:i,postId:null,postTitle:null};setPl(np);}};}),
      removeSel:()=>{const np={...pl};delete np[sel];this.setState({placed:np,sel:null});},
      tray: ALL.filter(a=>s.tcat==='전체'||a[2]===s.tcat).map(a=>{const own=owned.includes(a[0]),on=!!pl[a[0]];return {label:a[1],img:B+a[3],op:own?1:0.25,state:own?(on?'놓음':a[1]):'잠김',fg:own?'#374151':'#9CA3AF',border:own&&!on?'2px solid #2C82C9':'1px solid #E5E9F0',
        add:()=>{ if(!own||on) return; const np={...pl}; np[a[0]]={x:120,y:290,link:null}; this.setState({placed:np,sel:a[0]}); }};})
    };
  }
}
