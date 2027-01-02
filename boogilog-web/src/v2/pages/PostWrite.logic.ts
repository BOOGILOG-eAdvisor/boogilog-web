/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { createPost, liveApi } from "../api/v2Api";
import { getAuthToken } from "../../pages/auth/authApi";
import { uploadImage, imageSrc } from "../postImages";

export default class PostWriteLogic extends DCLogic {
  constructor(p){ super(p); this.n=10;
    const apiMode=liveApi&&!!getAuthToken();
    this.state = { title:apiMode?'':'운전면허시험 후기 1편 · 필기', cat:apiMode?'':'자격증', tags:[], tagInput:'', vis:'PUBLIC', showPublish:false, draftSaved:null, ser:apiMode?0:1, ach:!apiMode, preview:false, published:false, sel:null, publishError:null, publishing:false,
    blocks:apiMode?[{id:1,type:'text',text:''}]:[
      {id:1,type:'text',text:'방학 동안 운전면허를 따기로 했다. 첫 단계는 학과(필기) 시험. 앱으로 문제은행을 3일 동안 풀었다.'},
      {id:2,type:'photo',n:1,cap:'시험장 가는 길'},
      {id:3,type:'text',text:'문제는 생각보다 쉬웠지만 표지판 문제가 헷갈렸다. 결과는 92점으로 합격!'},
      {id:4,type:'photo',n:2,cap:'합격 문자 · 문제집'},
      {id:5,type:'quote',text:'다음 편: 기능 시험 (T자 코스에서 멈춘 이야기)'}
    ] };
    if(apiMode){try{const d=JSON.parse(localStorage.getItem('boogi-post-draft')||'null');if(d&&d.blocks){Object.assign(this.state,{title:d.title||'',cat:d.cat||'',tags:d.tags||[],blocks:d.blocks,draftSaved:d.at||null});this.n=Math.max(10,...d.blocks.map(b=>b.id||0));}}catch(e){}}
  }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const B='/v2/';
    const OBJ={수업:['책 더미','obj_BOOK_STACK.png'],해커톤:['노트북','obj_LAPTOP.png'],공모전:['참가 명찰','obj_ENTRY_BADGE.png','트로피','obj_TROPHY.png'],자격증:['문제집','obj_WORKBOOK.png','자격증 액자','obj_LICENSE_FRAME.png'],비교과:['활동 배지','obj_ACTIVITY_BADGE.png'],프로젝트:['프로젝트 보드','obj_PROJECT_BOARD.png']};
    const s=this.state, ed=!s.preview, apiMode=liveApi&&!!getAuthToken();
    const ob=OBJ[s.cat]||['방 물건','obj_PHOTO_ALBUM.png'], big=s.ach&&ob.length>2, objName=big?ob[2]:ob[0], objImg=B+(big?ob[3]:ob[1]);
    const bl=s.blocks;
    const set=(nb)=>this.setState({blocks:nb,published:false});
    const upd=(id,patch)=>set(bl.map(b=>b.id===id?{...b,...patch}:b));
    const move=(i,d)=>{const j=i+d; if(j<0||j>=bl.length) return; const nb=bl.slice(); const t=nb[i]; nb[i]=nb[j]; nb[j]=t; set(nb);};
    const add=(b)=>set(bl.concat({id:++this.n,...b}));
    const texts=bl.filter(b=>b.type==='text').map(b=>b.text).join(' ');
    const sents=texts.split(/[.!?]/).map(x=>x.trim()).filter(Boolean).slice(0,3);
    const seriesNames=['없음','운전면허 따기','새 시리즈'];
    return {
      editing:ed, previewing:!ed, previewLabel:ed?'미리보기':'편집',
      togglePreview:()=>this.setState({preview:!s.preview}),
      publish:async ()=>{
        if(liveApi){
          if(!getAuthToken()){this.setState({publishError:'게시글을 발행하려면 로그인해 주세요.'});return;}
          const title=s.title.trim();
          const content=bl.map((block)=>block.type==='text'||block.type==='quote'?block.text:block.type==='photo'?[...(block.urls||[]).filter(Boolean).map(u=>`![${(block.cap||'사진').replace(/[\[\]]/g,'')}](${u})`),block.cap].filter(x=>x?.trim()).join('\n'):'').filter((text)=>text?.trim()).join('\n\n');
          if(bl.some(b=>b.uploading)){this.setState({publishError:'사진을 올리는 중이에요. 잠시 뒤 다시 눌러 주세요.'});return;}
          if(!title||!content){this.setState({publishError:'제목과 본문을 입력해 주세요.'});return;}
          if(!s.cat){this.setState({publishError:'카테고리를 골라 주세요.',showPublish:true});return;}
          const categoryMap={수업:'CLASS',해커톤:'HACKATHON',공모전:'CONTEST',자격증:'CERTIFICATE',비교과:'EXTRACURRICULAR',프로젝트:'PROJECT',기타:'ETC'};
          const full=s.tags.length?content+'\n\n'+s.tags.map(t=>'#'+t).join(' '):content;
          this.setState({publishing:true,publishError:null});
          try{
            const result=await createPost({category:categoryMap[s.cat],title,content:full,achieved:(s.cat==='공모전'||s.cat==='자격증')&&s.ach,visibility:s.vis});
            try{localStorage.removeItem('boogi-post-draft');}catch(e){}
            this.setState({published:true,preview:true,publishing:false,publishError:null,showPublish:false,publishedObject:result.grantedObject.typeLabel,publishedImg:'/v2/obj_'+result.grantedObject.type+'.png'});
          }catch(error){
            this.setState({publishing:false,publishError:error instanceof Error?error.message:'게시글을 발행하지 못했습니다.'});
          }
          return;
        }
        this.setState({published:true,preview:true});
      }, published:s.published,publishError:s.publishError,publishing:!!s.publishing,
      mockData:!apiMode,localPreview:!liveApi,photoMock:false,
      publishedObject:s.publishedObject||objName,
      title:s.title, setTitle:(e)=>this.setState({title:e.target.value}),
      seriesLabel: s.ser===1?'운전면허 따기 · 1편':(s.ser===2?'새 시리즈 · 1편':' '),
      addText:()=>add({type:'text',text:''}), addPhoto1:()=>add({type:'photo',n:1,cap:''}), addPhoto2:()=>add({type:'photo',n:2,cap:''}), addPhoto3:()=>add({type:'photo',n:3,cap:''}), addQuote:()=>add({type:'quote',text:'인용 문구'}), addLine:()=>add({type:'line'}),
      blocks: bl.map((b,i)=>({...b,isText:b.type==='text',isPhoto:b.type==='photo',isQuote:b.type==='quote',isLine:b.type==='line',edit:ed,view:!ed,
        pad:ed?'8px':'0', ring:ed?'1px dashed #E1E6EE':'none',
        tiles: b.type==='photo'?Array.from({length:b.n},(_,k)=>({k,src:b.urls?.[k]?imageSrc(b.urls[k]):null,canUpload:ed&&apiMode,
          pick:async(e)=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
            const cur=()=>this.state.blocks.find(x=>x.id===b.id);
            this.setState({blocks:this.state.blocks.map(x=>x.id===b.id?{...x,uploading:(x.uploading||0)+1}:x),publishError:null});
            try{const url=await uploadImage(f);const urls=[...(cur()?.urls||[])];urls[k]=url;this.setState({blocks:this.state.blocks.map(x=>x.id===b.id?{...x,urls,uploading:Math.max(0,(x.uploading||1)-1)}:x),published:false});}
            catch(err){this.setState({blocks:this.state.blocks.map(x=>x.id===b.id?{...x,uploading:Math.max(0,(x.uploading||1)-1)}:x),publishError:err instanceof Error?err.message:'사진을 올리지 못했어요.'});}
          }})):[], ph: b.n===1?'320px':(b.n===2?'220px':'170px'),
        layouts:[[1,'1장'],[2,'2장'],[3,'3장']].map(([n,l])=>({label:l,go:()=>upd(b.id,{n}),bg:b.n===n?'#003C8F':'#F3F4F6',fg:b.n===n?'#FFFFFF':'#4B5563'})),
        setText:(e)=>upd(b.id,{text:e.target.value}), setCap:(e)=>upd(b.id,{cap:e.target.value}),
        up:()=>move(i,-1), down:()=>move(i,1), del:()=>set(bl.filter(x=>x.id!==b.id))})),
      cats:['수업','해커톤','공모전','자격증','비교과','프로젝트','기타'].map(c=>chip(c,c===s.cat,()=>this.setState({cat:c,ach:false}))),
      series:seriesNames.map((n,i)=>({...chip(n,i===s.ser,()=>this.setState({ser:i})),disabled:apiMode})),
      apiMode, tags:s.tags.map(t=>({label:'#'+t,remove:()=>this.setState({tags:s.tags.filter(x=>x!==t)})})), tagInput:s.tagInput,
      setTagInput:(e)=>{const v=e.target.value;if(/[ ,]$/.test(v)){const t=v.replace(/[#, ]/g,'').trim();this.setState({tagInput:'',tags:t&&!s.tags.includes(t)&&s.tags.length<10?[...s.tags,t]:s.tags});}else this.setState({tagInput:v});},
      addTag:()=>{const t=s.tagInput.replace(/[#, ]/g,'').trim();if(t&&!s.tags.includes(t)&&s.tags.length<10)this.setState({tags:[...s.tags,t],tagInput:''});},
      openPublish:()=>this.setState({showPublish:!s.showPublish,publishError:null}), showPublish:s.showPublish,
      visOpts:[['PUBLIC','전체 공개'],['PRIVATE','나만 보기']].map(([k,l])=>chip(l,s.vis===k,()=>this.setState({vis:k}))),
      canAch:s.cat==='공모전'||s.cat==='자격증', achText:s.cat==='공모전'?'수상했어요':'합격했어요', achOn:!!s.ach,
      saveDraft:()=>{const at=new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});try{localStorage.setItem('boogi-post-draft',JSON.stringify({title:s.title,cat:s.cat,tags:s.tags,blocks:bl.map(b=>({...b,uploading:0})),at}));this.setState({draftSaved:at});}catch(e){}},
      draftSaved:s.draftSaved, catLabel:s.cat||'카테고리 선택', publishedImg:s.publishedImg,
      objName, objImg,
      toggleAch:()=>this.setState({ach:!s.ach}), achLabel: ob.length>2?(s.ach?(s.cat==='공모전'?'수상함':'합격함'):(s.cat==='공모전'?'수상 안 함':'합격 전')):'해당 없음', achBg:s.ach&&ob.length>2?'#003C8F':'#F3F4F6', achFg:s.ach&&ob.length>2?'#FFFFFF':'#4B5563',
      summary: sents.length?sents:['본문 없음']
    };
  }
}
