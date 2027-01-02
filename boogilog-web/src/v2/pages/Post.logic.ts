/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { stripImages } from "../postImages";
import { ReadLogic } from "../api/ReadLogic";
import { createPost, fetchFeed, fetchPost, fetchUserPosts, likePost, liveApi, unlikePost } from "../api/v2Api";
import { charSrc } from "../ui";
import { myCharNow } from "../myAvatar";
import { getAuthDisplayName, getAuthToken, getAuthUserId } from "../../pages/auth/authApi";

export default class PostLogic extends ReadLogic {
  constructor(p){ super(p); this.state = { cat: '전체', id: 0, writing: false, wc: '해커톤', wt: '', wb: '', ach: false, mine: [], liked: {}, submitError: null, likeError: null, apiLoading:liveApi&&!!getAuthToken() }; }
  didMount(){
    const userId=getAuthUserId();
    if(liveApi && getAuthToken() && !userId)this.setState({apiLoading:false,apiError:'사용자 정보를 확인할 수 없어 게시글을 불러오지 못했습니다.'});
    if(liveApi){
      return this.loadScreen(async()=>({apiPosts:await this.loadPosts()}));
    }
  }
  /** 전체 피드(모두의 공개 글) 또는 내 글 */
  async loadPosts(scope=this.state.scope||'all'){
    const userId=getAuthUserId();
    if(scope==='mine'&&userId)return (await fetchUserPosts(userId)).map(p=>({post:p,authorName:getAuthDisplayName()||'나',avatarKey:null,objectType:null,objectLabel:null,mine:true}));
    const list=await fetchFeed(0);
    const want=Number(new URLSearchParams(window.location.search).get('post'));
    if(!want)return list;
    const hit=list.find(f=>f.post.id===want);
    if(hit)return [hit,...list.filter(f=>f!==hit)];
    try{const p=await fetchPost(want);return [{post:p,authorName:'',avatarKey:null,objectType:null,objectLabel:null},...list];}catch{return list;}
  }
  renderVals() {
    const apiEnabled=liveApi&&!this.state.fallback;
    const B='/v2/', F=B+'char_female.png', M=B+'char_male.png';
    const st=this.state;
    const col={수업:['#E3F4EE','#0F7B6C'],해커톤:['#EEF3FB','#003C8F'],공모전:['#FFF4D6','#92400E'],비교과:['#F1ECFA','#6D3FC0'],프로젝트:['#F3F4F6','#374151'],자격증:['#FCEDE2','#9A3412'],기타:['#EEF1F5','#4B5563']};
    const mockPosts=[
      {cat:'자격증',title:'운전면허시험 후기 1편 · 필기',who:'예시 학생',track:'웹공학 · 빅데이터',char:F,date:'2026.12.27',obj:B+'obj_LICENSE_FRAME.png',objName:'자격증 액자',room:'/v2/home',sum:['방학 동안 운전면허 도전, 첫 단계 학과 시험','앱 문제은행 3일 풀이 후 92점 합격','다음 편은 기능 시험 후기'],tags:['운전면허','시리즈 1편'],body:'',blocks:[{type:'text',text:'방학 동안 운전면허를 따기로 했다. 첫 단계는 학과(필기) 시험. 앱으로 문제은행을 3일 동안 풀었다.'},{type:'photo',n:1,cap:'시험장 가는 길'},{type:'text',text:'문제는 생각보다 쉬웠지만 표지판 문제가 헷갈렸다. 결과는 92점으로 합격!'},{type:'photo',n:2,cap:'합격 문자 · 문제집'},{type:'quote',text:'다음 편: 기능 시험 (T자 코스에서 멈춘 이야기)'}]},
      {cat:'프로젝트',title:'학식 메뉴 알림 웹 프로젝트',who:'예시 학생',track:'웹공학 · 빅데이터',char:F,date:'2026.12.18',obj:B+'obj_PROJECT_BOARD.png',objName:'프로젝트 보드',room:'/v2/home',sum:['학교 식단 페이지를 크롤링해 매일 아침 메뉴를 알려주는 웹 서비스','React 화면과 Spring Boot API를 혼자 연결해 첫 배포 경험','다음 목표: 알림 구독 기능과 DB 설계 보강'],tags:['React','Spring Boot','크롤링'],body:'점심마다 학식 메뉴를 찾아보는 게 귀찮아서 직접 만들었다. 처음엔 크롤링이 자꾸 깨져서 고생했지만, 서버를 직접 띄워보면서 API 구조를 이해하게 됐다. 친구 열 명 정도가 매일 쓰고 있다.'},
      {cat:'수업',title:'웹프로그래밍 과제 회고',who:'예시 학생',track:'웹공학 · 빅데이터',char:F,date:'2026.10.30',obj:B+'obj_BOOK_STACK.png',objName:'책 더미',room:'/v2/home',sum:['HTML·CSS·JS로 동아리 소개 페이지 구현','반응형 레이아웃에서 가장 오래 막힘','다음 학기 웹프레임워크1로 이어짐'],tags:['HTML','CSS','JavaScript'],body:'과제 세 개를 하면서 화면을 직접 만드는 재미를 알았다. 특히 모바일 화면 맞추는 게 어려웠는데, flex랑 grid를 제대로 쓰고 나서 훨씬 편해졌다.'},
      {cat:'비교과',title:'프로그래머스 코딩특강 완주',who:'예시 학생',track:'웹공학 · 빅데이터',char:F,date:'2026.08.21',obj:B+'obj_ACTIVITY_BADGE.png',objName:'활동 배지',room:'/v2/home',sum:['여름방학 4주 알고리즘 특강 수료','비교과 30P 적립','자료구조 복습이 가장 도움'],tags:['알고리즘','비교과 30P'],body:'방학 동안 매일 한 문제씩 풀었다. 처음엔 쉬운 문제도 오래 걸렸지만 마지막 주에는 중급 문제도 풀 수 있게 됐다.'},
      {cat:'공모전',title:'SW중심대학 경진대회 우수상',who:'이도윤 학우',track:'웹공학 · 빅데이터',char:M,date:'2025.05.30',obj:B+'obj_TROPHY.png',objName:'트로피',room:'/v2/home/senior',sum:['스터디 매칭 서비스로 우수상','기획부터 배포까지 팀장으로 참여','졸업작품의 출발점이 된 프로젝트'],tags:['팀장','우수상','Spring Boot'],body:'졸업작품 전 단계로 만든 스터디 매칭 서비스로 우수상을 받았다. 발표 준비를 하면서 기능보다 사용자 문제를 먼저 설명하는 게 중요하다는 걸 배웠다.'},
      {cat:'해커톤',title:'교내 해커톤 24시간 후기',who:'이도윤 학우',track:'웹공학 · 빅데이터',char:M,date:'2024.11.03',obj:B+'obj_LAPTOP.png',objName:'노트북',room:'/v2/home/senior',sum:['공강 시간표 매칭 서비스 개발','처음으로 배포까지 완료','협업 툴 사용법을 익힘'],tags:['해커톤','배포'],body:'공강 시간표 매칭 서비스를 만들었다. 배포까지 한 건 처음이었는데, 밤새 서버 오류를 잡으면서 로그 보는 법을 배웠다.'},
      {cat:'자격증',title:'정보처리기사 필기 합격',who:'최지우 학우',track:'웹공학 · UX/UI',char:F,date:'2025.03.21',obj:B+'obj_LICENSE_FRAME.png',objName:'자격증 액자',room:'/v2/home/senior',sum:['3주 준비로 필기 합격','기출 5회독이 핵심','실기는 6월 응시 예정'],tags:['자격증','정보처리기사'],body:'3학년 1학기에 맞춰 준비했다. 전공 수업에서 배운 내용이 많이 나와서 생각보다 수월했다.'}
    ];
    const apiPosts=st.apiPosts?.map((f)=>({...f.post?f:{post:f,authorName:getAuthDisplayName()||'나'}})).map((f)=>({p:f.post,f})).map(({p,f})=>({
      id:p.id,userId:p.userId,api:true,category:p.category,likeCount:p.likeCount,likedByMe:p.likedByMe,
      cat:p.categoryLabel,title:p.title,who:f.authorName||'익명',track:'',char:f.avatarKey?charSrc(f.avatarKey):(f.mine||String(p.userId)===String(getAuthUserId())?(myCharNow()||M):F),
      date:p.createdAt?.slice(0,10).replaceAll('-','.')||'',obj:B+'obj_'+(f.objectType||'PROJECT_BOARD')+'.png',objName:f.objectLabel||'방 물건',
      room:String(p.userId)===String(getAuthUserId())?'/v2/home':`/v2/home/senior?userId=${p.userId}`,sum:p.aiSummary?[p.aiSummary]:[stripImages(p.content).slice(0,120)||''],
      tags:[p.categoryLabel],body:p.content||'',blocks:null
    }));
    const P=apiEnabled?(apiPosts||[]):mockPosts;
    const OBJ={수업:['책 더미','obj_BOOK_STACK.png'],해커톤:['노트북','obj_LAPTOP.png'],공모전:['참가 명찰','obj_ENTRY_BADGE.png','트로피','obj_TROPHY.png'],자격증:['문제집','obj_WORKBOOK.png','자격증 액자','obj_LICENSE_FRAME.png'],비교과:['활동 배지','obj_ACTIVITY_BADGE.png'],프로젝트:['프로젝트 보드','obj_PROJECT_BOARD.png']};
    const ob=OBJ[st.wc], big=st.ach&&ob.length>2, objName=big?ob[2]:ob[0], objImg=B+(big?ob[3]:ob[1]);
    if(!apiEnabled)P.unshift(...st.mine);
    const cats=['전체','수업','해커톤','공모전','자격증','비교과','프로젝트','기타'];
    const list=P.map((p,i)=>({...p,i})).filter(p=>this.state.cat==='전체'||p.cat===this.state.cat);
    const cur0=P[this.state.id]||P[0]||{cat:'프로젝트',title:'게시글이 없습니다',who:'',track:'',char:F,date:'',obj:B+'obj_PROJECT_BOARD.png',objName:'프로젝트 보드',room:'/v2/home',sum:[],tags:[],body:'',blocks:null};
    const blocks=(cur0.blocks||[]).map(b=>({...b,isText:b.type==='text',isQuote:b.type==='quote',isPhoto:b.type==='photo',tiles:b.type==='photo'?Array.from({length:b.n},(_,k)=>k):[],ph:b.n===1?'300px':'200px'}));
    const BASE=[12,21,6,11,34,21,18];
    const LK=(i,p)=>{const on=p?.api?p.likedByMe:!!st.liked[i];return {liked:on,likeN:p?.api?p.likeCount:(BASE[i-st.mine.length]||0)+(on?1:0),heart:on?'♥':'♡',likeFg:on?'#E0457B':'#6B7280',likeBd:on?'#E0457B':'#D9DEE6'};};
    const ci=P[this.state.id]?this.state.id:0;
    const cur={...cur0,hasPost:P.length>0,bg:(col[cur0.cat]||col.기타)[0],fg:(col[cur0.cat]||col.기타)[1],blocks,plain:!cur0.blocks,...LK(ci,cur0),like:()=>{
      if(cur0.api&&apiEnabled&&getAuthToken()){
        this.setState({likeError:null});
        const update=cur0.likedByMe?unlikePost(cur0.id):likePost(cur0.id);
        update
          .then((result)=>this.setState({apiPosts:st.apiPosts.map((f)=>{const post=f.post||f;const next=post.id===cur0.id?{...post,likeCount:result.likeCount,likedByMe:result.likedByMe}:post;return f.post?{...f,post:next}:next;})}))
          .catch((error)=>this.setState({likeError:error instanceof Error?error.message:'좋아요를 변경하지 못했습니다.'}));
        return;
      }
      this.setState({liked:{...st.liked,[ci]:!st.liked[ci]},likeError:null});
    }};
    const sumOf=(t)=>{const parts=t.split(/[.!?\n]/).map(x=>x.trim()).filter(Boolean);return parts.length?parts.slice(0,3):['본문 없음'];};
    return {
      localWrite:!!st.fallback, writing:st.writing, reading:!st.writing,
      openWrite:()=>this.setState({writing:true}), closeWrite:()=>this.setState({writing:false}),
      wcats:['수업','해커톤','공모전','자격증','비교과','프로젝트'].map(c=>({label:c,go:()=>this.setState({wc:c,ach:false}),bg:c===st.wc?'#111827':'#FFFFFF',fg:c===st.wc?'#FFFFFF':'#4B5563',border:c===st.wc?'1px solid #111827':'1px solid #E5E9F0'})),
      wTitle:st.wt, wBody:st.wb, setTitle:(e)=>this.setState({wt:e.target.value}), setBody:(e)=>this.setState({wb:e.target.value}),
      wObj:objImg, wObjName:objName,
      toggleAch:()=>this.setState({ach:!st.ach}), achLabel:ob.length>2?(st.ach?(st.wc==='공모전'?'수상함':'합격함'):(st.wc==='공모전'?'수상 안 함':'합격 전')):'해당 없음', achBg:st.ach?'#003C8F':'#F3F4F6', achFg:st.ach?'#FFFFFF':'#4B5563',
      submit:async ()=>{
        const t=st.wt.trim()||'제목 없는 글';
        const np={cat:st.wc,title:t,who:'예시 학생',track:'웹공학 · 빅데이터',char:F,date:'방금',obj:objImg,objName,room:'/v2/home',sum:sumOf(st.wb),tags:[st.wc,'새 글'],body:st.wb||'내용 없음'};
        if(apiEnabled){
          if(!getAuthToken()){this.setState({submitError:'게시글을 등록하려면 로그인해 주세요.'});return;}
          if(!st.wt.trim()||!st.wb.trim()){this.setState({submitError:'제목과 내용을 입력해 주세요.'});return;}
          const categoryMap={수업:'CLASS',해커톤:'HACKATHON',공모전:'CONTEST',자격증:'CERTIFICATE',비교과:'EXTRACURRICULAR',프로젝트:'PROJECT'};
          this.setState({submitting:true,submitError:null});
          try{
            const created=await createPost({category:categoryMap[st.wc],title:t,content:st.wb,achieved:st.ach,visibility:'PUBLIC'});
            this.setState({writing:false,wt:'',wb:'',ach:false,id:0,cat:'전체',submitting:false,submitError:null,gotObject:created.grantedObject?.typeLabel||created.grantedObject?.label||null});
            this.loadPosts().then((posts)=>this.setState({apiPosts:posts,apiError:null})).catch((error)=>this.setState({apiError:error instanceof Error?error.message:'게시글 목록을 새로고침하지 못했습니다.'}));
          }catch(error){
            this.setState({submitting:false,submitError:error instanceof Error?error.message:'게시글을 등록하지 못했습니다.'});
          }
          return;
        }
        this.setState({mine:[np].concat(st.mine),liked:Object.fromEntries(Object.entries(st.liked).map(([i,on])=>[Number(i)+1,on])),submitError:null});
        this.setState({writing:false,wt:'',wb:'',ach:false,id:0,cat:'전체'});
      },
      cats: cats.map(c=>{const on=c===this.state.cat;return {label:c,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0',go:()=>this.setState({cat:c})};}),
      list: list.map(p=>({...p,...LK(p.i,p),bg:(col[p.cat]||col.기타)[0],fg:(col[p.cat]||col.기타)[1],border:p.i===this.state.id?'2px solid #2C82C9':'1px solid #E5E9F0',pick:()=>this.setState({id:p.i})})),
      apiError:st.apiError,likeError:st.likeError,submitError:st.submitError,submitting:!!st.submitting,
      apiLoading:!!st.apiLoading,mockData:!apiEnabled,empty:!P.length,
      scopes:apiEnabled&&getAuthToken()?[['all','모두의 글'],['mine','내 글']].map(([k,l])=>{const on=(st.scope||'all')===k;return {label:l,bg:on?'#003C8F':'#FFFFFF',fg:on?'#FFFFFF':'#374151',border:'1px solid #C9D6EA',go:()=>{this.setState({scope:k,id:0});this.loadPosts(k).then((posts)=>this.setState({apiPosts:posts,apiError:null})).catch((e)=>this.setState({apiError:e instanceof Error?e.message:'게시글을 불러오지 못했어요.'}));}};}):[],
      gotObject:st.gotObject,
      cur
    };
  }
}
