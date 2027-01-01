/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { fetchMinihomes, liveApi } from "../api/v2Api";
import { getAuthToken } from "../../pages/auth/authApi";

export default class ExploreLogic extends DCLogic {
  constructor(p){ super(p); this.state = { tr: '전체', sort: 'likes', q: '', apiLoading:liveApi&&!!getAuthToken() }; }
  didMount(){
    if (liveApi && getAuthToken()) {
      fetchMinihomes(undefined, "likes")
        .then((cards) => this.setState({ apiHomes: cards,apiLoading:false }))
        .catch((error) => this.setState({ apiError: error instanceof Error?error.message:'부기홈 목록을 불러오지 못했습니다.',apiLoading:false }));
    }
  }
  renderVals() {
    const B='/v2/', M=B+'char_male.png', F=B+'char_female.png';
    const IMG={TROPHY:'obj_TROPHY.png',LAPTOP:'obj_LAPTOP.png',BOOK_STACK:'obj_BOOK_STACK.png',RESULT_STAND:'obj_RESULT_STAND.png',PHOTO_ALBUM:'obj_PHOTO_ALBUM.png',SKETCHBOOK:'obj_SKETCHBOOK.png',LICENSE_FRAME:'obj_LICENSE_FRAME.png',IDEA_BOARD:'obj_IDEA_BOARD.png',WORKBOOK:'obj_WORKBOOK.png',EVENT_POSTER:'obj_EVENT_POSTER.png',PROJECT_BOARD:'obj_PROJECT_BOARD.png',ACTIVITY_BADGE:'obj_ACTIVITY_BADGE.png'};
    const ZONE={TROPHY:'shelf',BOOK_STACK:'shelf',WORKBOOK:'shelf',LICENSE_FRAME:'shelf',SKETCHBOOK:'shelf',LAPTOP:'desk',PHOTO_ALBUM:'desk',ACTIVITY_BADGE:'desk',RESULT_STAND:'floor',IDEA_BOARD:'floor',PROJECT_BOARD:'floor',EVENT_POSTER:'floor'};
    const SLOT={shelf:[[170,42,52],[168,140,58],[172,92,50]],desk:[[520,52,80],[620,96,52],[470,80,46]],floor:[[210,300,92],[80,300,84],[590,300,84]]};
    const place=(types)=>{const used={shelf:0,desk:0,floor:0};return types.map(t=>{const z=ZONE[t],k=used[z]++,sl=SLOT[z][k]||SLOT[z][0];return {img:B+IMG[t],x:sl[0]+'px',y:sl[1]+'px',w:sl[2]+'px',flip:z==='desk'?'scaleX(-1)':'none'};});};
    const H=[
      {name:'이도윤 선배',year:'23학번',track:'웹공학 · 빅데이터',tags:['웹공학','빅데이터'],career:'백엔드 개발자',img:M,types:['TROPHY','BOOK_STACK','LAPTOP','PHOTO_ALBUM','RESULT_STAND'],fork:12,visit:1280,wallL:'#F4F6FA',wallR:'#EEF1F7'},
      {name:'최지우 선배',year:'23학번',track:'웹공학 · UX/UI',tags:['웹공학','UX/UI'],career:'프론트엔드 개발자',img:F,types:['SKETCHBOOK','LICENSE_FRAME','LAPTOP','IDEA_BOARD','EVENT_POSTER'],fork:8,visit:940,wallL:'#F7F1F4',wallR:'#F3ECF0'},
      {name:'정하린 선배',year:'22학번',track:'모바일 · 웹공학',tags:['모바일','웹공학'],career:'모바일 개발자',img:M,types:['BOOK_STACK','LAPTOP','IDEA_BOARD','RESULT_STAND'],fork:5,visit:610,wallL:'#F1F6F3',wallR:'#EBF2EE'},
      {name:'한민재 선배',year:'22학번',track:'빅데이터 · AI',tags:['빅데이터','AI'],career:'데이터 분석가',img:F,types:['WORKBOOK','LICENSE_FRAME','BOOK_STACK','LAPTOP','ACTIVITY_BADGE','PROJECT_BOARD','EVENT_POSTER'],fork:9,visit:1105,wallL:'#F3F2FA',wallR:'#EDECF6'},
      {name:'강태오 선배',year:'21학번',track:'AI · 빅데이터',tags:['AI','빅데이터'],career:'AI 엔지니어',img:M,types:['TROPHY','WORKBOOK','LAPTOP','PROJECT_BOARD','RESULT_STAND'],fork:6,visit:720,wallL:'#F6F4EF',wallR:'#F1EEE7'},
      {name:'오수빈 선배',year:'23학번',track:'UX/UI · 모바일',tags:['UX/UI','모바일'],career:'UX 디자이너',img:F,types:['SKETCHBOOK','PHOTO_ALBUM','EVENT_POSTER'],fork:3,visit:410,wallL:'#F4F6FA',wallR:'#EEF1F7'}
    ].map((h,i)=>({...h,placed:place(h.types),count:h.types.length,badge:['우수 졸업생','교수 추천','','','',''][i],hasBadge:i<2}));
    const s=this.state, q=s.q.trim();
    const apiHomes=s.apiHomes?.map((h,i)=>{
      const track=[h.track1,h.track2].filter(Boolean).join(' · ');
      const tags=[h.track1,h.track2].filter(Boolean);
      return {
        userId:h.userId,name:h.displayName,year:h.currentGrade ? `${h.currentGrade}학년` : '',track,
        tags,bio:h.bio||'',img:i%2===0?M:F,types:[],placed:[],likes:h.likeCount,
        visit:h.totalVisits,stats:[{label:'게시글',value:h.postCount},{label:'좋아요',value:h.likeCount},{label:'방문',value:h.totalVisits}],
        wallL:'#F4F6FA',wallR:'#EEF1F7',
        badge:'',hasBadge:false
      };
    });
    const hasLiveApi=liveApi&&!!getAuthToken();
    const source=hasLiveApi?(apiHomes??[]):H;
    let list=source.filter(h=>(s.tr==='전체'||h.tags.includes(s.tr))&&(!q||h.name.includes(q)||String(h.career||'').includes(q)||String(h.bio||'').includes(q)||h.track.includes(q)));
    list=list.slice().sort((a,b)=>s.sort==='likes'?(b.likes??b.fork)-(a.likes??a.fork):b.visit-a.visit);
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    return {
      q:s.q, setQ:(e)=>this.setState({q:e.target.value}),
      tracks:['전체','웹공학','빅데이터','모바일','AI','UX/UI'].map(t=>chip(t,t===s.tr,()=>this.setState({tr:t}))),
      sorts:[['likes','좋아요 많은 순'],['visit','방문 많은 순']].map(([k,l])=>chip(l,k===s.sort,()=>this.setState({sort:k}))),
      homes:list.map(h=>({...h,same:h.tags.includes('웹공학')&&h.tags.includes('빅데이터')})),
      none:list.length===0,apiLoading:!!s.apiLoading,apiError:s.apiError,mockData:!hasLiveApi
    };
  }
}
