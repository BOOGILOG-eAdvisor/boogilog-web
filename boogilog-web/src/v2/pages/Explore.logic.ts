/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { ReadLogic } from "../api/ReadLogic";
import { fetchMinihomes, fetchRoomLayout, fetchRoomThumb, liveApi } from "../api/v2Api";
import { imageSrc } from "../postImages";
import { shootRoom } from "../room3d/roomShots";
import { getAuthToken } from "../../pages/auth/authApi";
import { getMe } from "./../api/studentApi";
import { charSrc } from "../ui";

export default class ExploreLogic extends ReadLogic {
  constructor(p){ super(p); this.state = { tr: '전체', sort: 'likes', q: '', apiLoading:liveApi }; }
  didMount(){
    if (liveApi) {
      return this.loadScreen(async()=>{
        const [apiHomes,me]=await Promise.all([fetchMinihomes(undefined, "likes"),getAuthToken()?getMe().catch(()=>null):Promise.resolve(null)]);
        const mine=apiHomes.find(h=>me&&h.userId===me.userId);
        return {apiHomes,myTags:mine?[mine.track1Name,mine.track2Name].filter(Boolean).map(n=>String(n).replace(/트랙$/,'')):[]};
      });
    }
  }
  willUnmount(){ this.gone=true; }
  async shoot(homes){
    for(const h of homes){
      if(this.gone)return;
      if((this.state.shots||{})[h.userId]||this.busy?.has(h.userId))continue;
      (this.busy??=new Set()).add(h.userId);
      const thumb=await fetchRoomThumb(h.userId);
      let url=thumb?imageSrc(thumb):null;
      if(!url){
        const layout=await fetchRoomLayout(h.userId);
        const own={};(h.objectTypes||[]).forEach(t=>{own[t]=['게시글'];});
        url=await shootRoom({key:'home-'+h.userId+'-'+(layout?JSON.stringify(layout).length:0),layout:layout||undefined,own,charSrc:charSrc(h.avatarKey),charName:h.displayName});
      }
      if(url&&!this.gone)this.setState({shots:{...(this.state.shots||{}),[h.userId]:url}});
    }
  }
  renderVals() {
    const apiEnabled=liveApi&&!this.state.fallback;
    const B='/v2/', M=B+'char_male.png', F=B+'char_female.png';
    const TYPES=['TROPHY','LAPTOP','BOOK_STACK','RESULT_STAND','PHOTO_ALBUM','SKETCHBOOK','LICENSE_FRAME','IDEA_BOARD','WORKBOOK','EVENT_POSTER','PROJECT_BOARD','ACTIVITY_BADGE','PRACTICE_KIT','PROTOTYPE_BOX','ENTRY_BADGE','ENTRY_FRAME','EXAM_TIMER','BLUEPRINT'];
    const IMG=Object.fromEntries(TYPES.map(t=>[t,'obj_'+t+'.png']));
    const ZONE={TROPHY:'shelf',BOOK_STACK:'shelf',WORKBOOK:'shelf',LICENSE_FRAME:'shelf',SKETCHBOOK:'shelf',EXAM_TIMER:'shelf',ENTRY_FRAME:'shelf',LAPTOP:'desk',PHOTO_ALBUM:'desk',ACTIVITY_BADGE:'desk',ENTRY_BADGE:'desk',PRACTICE_KIT:'desk',RESULT_STAND:'floor',IDEA_BOARD:'floor',PROJECT_BOARD:'floor',EVENT_POSTER:'floor',PROTOTYPE_BOX:'floor',BLUEPRINT:'floor'};
    const SLOT={shelf:[[170,42,52],[168,140,58],[172,92,50]],desk:[[520,52,80],[620,96,52],[470,80,46]],floor:[[210,300,92],[80,300,84],[590,300,84]]};
    const place=(types)=>{const used={shelf:0,desk:0,floor:0};return types.filter(t=>ZONE[t]).flatMap(t=>{const z=ZONE[t],k=used[z]++,sl=SLOT[z][k];return sl?[{img:B+IMG[t],x:sl[0]+'px',y:sl[1]+'px',w:sl[2]+'px',flip:z==='desk'?'scaleX(-1)':'none'}]:[];});};
    const WALLS=[['#F4F6FA','#EEF1F7'],['#F7F1F4','#F3ECF0'],['#F1F6F3','#EBF2EE'],['#F3F2FA','#EDECF6'],['#F6F4EF','#F1EEE7']];
    const short=(n)=>n?String(n).replace(/트랙$/,''):'';
    const H=[
      {name:'이도윤 학우',year:'23학번',track:'웹공학 · 빅데이터',tags:['웹공학','빅데이터'],career:'백엔드 개발자',img:M,types:['TROPHY','BOOK_STACK','LAPTOP','PHOTO_ALBUM','RESULT_STAND'],fork:12,visit:1280,wallL:'#F4F6FA',wallR:'#EEF1F7'},
      {name:'최지우 학우',year:'23학번',track:'웹공학 · UX/UI',tags:['웹공학','UX/UI'],career:'프론트엔드 개발자',img:F,types:['SKETCHBOOK','LICENSE_FRAME','LAPTOP','IDEA_BOARD','EVENT_POSTER'],fork:8,visit:940,wallL:'#F7F1F4',wallR:'#F3ECF0'},
      {name:'정하린 학우',year:'22학번',track:'모바일 · 웹공학',tags:['모바일','웹공학'],career:'모바일 개발자',img:M,types:['BOOK_STACK','LAPTOP','IDEA_BOARD','RESULT_STAND'],fork:5,visit:610,wallL:'#F1F6F3',wallR:'#EBF2EE'},
      {name:'한민재 학우',year:'22학번',track:'빅데이터 · AI',tags:['빅데이터','AI'],career:'데이터 분석가',img:F,types:['WORKBOOK','LICENSE_FRAME','BOOK_STACK','LAPTOP','ACTIVITY_BADGE','PROJECT_BOARD','EVENT_POSTER'],fork:9,visit:1105,wallL:'#F3F2FA',wallR:'#EDECF6'},
      {name:'강태오 학우',year:'21학번',track:'AI · 빅데이터',tags:['AI','빅데이터'],career:'AI 엔지니어',img:M,types:['TROPHY','WORKBOOK','LAPTOP','PROJECT_BOARD','RESULT_STAND'],fork:6,visit:720,wallL:'#F6F4EF',wallR:'#F1EEE7'},
      {name:'오수빈 학우',year:'23학번',track:'UX/UI · 모바일',tags:['UX/UI','모바일'],career:'UX 디자이너',img:F,types:['SKETCHBOOK','PHOTO_ALBUM','EVENT_POSTER'],fork:3,visit:410,wallL:'#F4F6FA',wallR:'#EEF1F7'}
    ].map((h,i)=>({...h,placed:place(h.types),count:h.types.length,badge:['우수 졸업생','교수 추천','','','',''][i],hasBadge:i<2}));
    const s=this.state, q=s.q.trim(), myTags=(s.myTags||[]);
    const apiHomes=s.apiHomes?.map((h)=>{
      const names=[h.track1Name,h.track2Name].filter(Boolean).map(short);
      const types=[...new Set(h.objectTypes||[])];
      const wall=WALLS[Number(h.userId)%WALLS.length];
      return {
        userId:h.userId,shot:(s.shots||{})[h.userId]||null,name:h.displayName||'부기',year:[h.classOf,h.currentGrade?`${h.currentGrade}학년`:''].filter(Boolean).join(' · '),track:names.join(' · ')||'트랙 비공개',
        tags:names,career:h.desiredCareer||'',bio:String(h.bio||'').replace(/^\[가상 학생\]\s*/,''),img:charSrc(h.avatarKey),types,placed:place(types),likes:h.likeCount,
        visit:h.totalVisits,stats:[{label:'게시글',value:h.postCount},{label:'좋아요',value:h.likeCount},{label:'방문',value:h.totalVisits}],
        wallL:wall[0],wallR:wall[1],
        badge:'',hasBadge:false
      };
    });
    const hasLiveApi=apiEnabled;
    const source=hasLiveApi?(apiHomes??[]):H; // 서버 모드에서는 불러오는 동안에도 예시(2D) 카드를 보여 주지 않는다
    let list=source.filter(h=>(s.tr==='전체'||h.tags.includes(s.tr))&&(!q||h.name.includes(q)||String(h.career||'').includes(q)||String(h.bio||'').includes(q)||h.track.includes(q)));
    list=list.slice().sort((a,b)=>s.sort==='likes'?(b.likes??b.fork)-(a.likes??a.fork):b.visit-a.visit);
    const freq={};(hasLiveApi?(apiHomes??[]):[]).forEach(h=>h.tags.forEach(t=>{freq[t]=(freq[t]||0)+1;}));
    const topTags=Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([t])=>t);
    const PER=6;
    if(hasLiveApi){
      const pg=Math.min(s.page||0,Math.max(0,Math.ceil(list.length/PER)-1));
      const need=list.slice(pg*PER,pg*PER+PER).filter(h=>!(s.shots||{})[h.userId]&&!this.busy?.has(h.userId)).map(h=>s.apiHomes.find(a=>a.userId===h.userId)).filter(Boolean);
      if(need.length)queueMicrotask(()=>void this.shoot(need));
    }
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    return {
      q:s.q, setQ:(e)=>this.setState({q:e.target.value,page:0}),
      tracks:['전체',...(hasLiveApi?topTags:['웹공학','빅데이터','모바일','AI','UX/UI'])].map(t=>chip(t,t===s.tr,()=>this.setState({tr:t,page:0}))),
      sorts:[['likes','좋아요 많은 순'],['visit','방문 많은 순']].map(([k,l])=>chip(l,k===s.sort,()=>this.setState({sort:k,page:0}))),
      ...(()=>{const pages=Math.max(1,Math.ceil(list.length/PER)),pg=Math.min(s.page||0,pages-1);return {page:pg+1,pages,prev:pg>0?()=>this.setState({page:pg-1}):null,next:pg<pages-1?()=>this.setState({page:pg+1}):null};})(),
      homes:list.slice(Math.min(s.page||0,Math.max(0,Math.ceil(list.length/PER)-1))*PER).slice(0,PER).map(h=>({...h,same:hasLiveApi?h.tags.some(t=>myTags.includes(t)):h.tags.includes('웹공학')&&h.tags.includes('빅데이터')})),
      none:list.length===0,apiLoading:!!s.apiLoading,apiError:s.apiError,mockData:!hasLiveApi
    };
  }
}
