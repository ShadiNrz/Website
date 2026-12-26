'use strict';
const $=s=>document.querySelector(s), frame=$('#canvas'), panel=$('#panel'), dialog=$('#dialog');
const paths={
 plus:'M12 4v16M4 12h16',
 trash:'M3 6h18M9 6V3h6v3M5 6l1.5 15h11L19 6M10 10v7m4-7v7',
 box:'M4 4h16v16H4zM4 10h16M10 10v10',
 parent:'M4 15V4h11M4 4l7 7M10 21h11V10h-4M10 17z',
 move:'M12 2v20M2 12h20M5 9l-3 3 3 3M19 9l3 3-3 3M9 5l3-3 3 3M9 19l3 3 3-3',
 center:'M12 2v20M5 6h14v4H5zM7 14h10v4H7z',
 restore:'M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l3 2',
 text:'M4 7V4h16v3m-8-3v16m-4 0h8',
 expand:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5',
 clip:'M8 4H4v17h16V4h-4M8 3h8v4H8z',

 undo:'M9 4 3 10l6 6 M4 10h11a6 6 0 0 1 0 12',redo:'m15 4 6 6-6 6 M20 10H9a6 6 0 0 0 0 12',
 screen:'M3 3h18v13H3z M12 16v5m-5 0h10',phone:'M6 2h12v20H6z M11 18h2',
 eye:'M2 12Q12 -4 22 12 12 28 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 edit:'m4 16-1 5 5-1L21 7l-4-4z M14 6l4 4',export:'M12 16V3m-5 5 5-5 5 5M4 14v7h16v-7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
 layers:'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 palette:'M12 2a10 10 0 1 0 0 20c4 0-2-7 4-7h2c6 0 5-13-6-13ZM6 12h.3M9 7h.3M14 6h.3M18 10h.3',
 close:'M6 6l12 12M6 18 18 6',up:'M12 20V4m-6 6 6-6 6 6',down:'M12 4v16m-6-6 6 6 6-6',
 grip:'M9 6h.2M9 12h.2M9 18h.2M15 6h.2M15 12h.2M15 18h.2',
 reset:'M3 4v6h6M3.5 10a9 9 0 1 1 1 7',load:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',swap:'M3 7h17l-4-4M21 17H4l4 4'
};
function icon(k,w=17){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='grip'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.i));if(b.title)b.setAttribute('aria-label',b.title)});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), clone=x=>JSON.parse(JSON.stringify(x));
const colors={Original:['#2456bd','#17948c','#ffcb32','#f0f5fc','#ffffff','#10264a','#30415b'],
 Lagoon:['#086b74','#349883','#f6bd50','#e6f5f2','#fbfefd','#103b44','#304f56'],
 Berry:['#923859','#ac5778','#e9ad3b','#faf0f3','#fffcfc','#42233b','#584455'],
 Iris:['#6650bd','#438caa','#f5bf47','#f1effc','#ffffff','#292045','#48435c']};
const paletteKeys=['primary','green','yellow','band','page','heading','body'];
const palette=name=>Object.fromEntries(paletteKeys.map((k,i)=>[k,colors[name][i]]));
const formats=['Original','Editorial','Centered'];
const fonts=['DM Sans','Georgia','Arial','Trebuchet MS'];
const limits={gw:[8,2600],gh:[8,2600],basis:[1,8000],weightLine:[0,18],angle:[-180,180],level:[-1,15],width:[8,190],height:[18,18000],opacity:[5,100],size:[10,86],weight:[200,900],radius:[0,100],pad:[0,95],x:[-1800,1800],y:[-12000,24000],space:[-40,140],leading:[95,230],border:[0,8],column:[24,57],gap:[0,90],max:[780,1500],scale:[75,135]};
const choices={ratio:['Keep','Free'],crop:['Fit','Cover'],paint:['Solid','Gradient','Outline'],pattern:['Solid','Dashed','Dotted'],align:['left','center','right'],font:fonts,side:['Left','Right','Above'],shadow:['None','Soft','Lifted'],template:formats};
const pigments=[...paletteKeys,'bg','ink','edge','accent','tint'];
// Added elements have stable IDs and a constrained, existing block as their host.
const extraID=/^extra[1-9][0-9]{0,4}$/;
const extraTypes=['Heading','Text','Box','Shape','Image','Icon'];
function addElement(type){
 const el=sel?node(sel):d.elementFromPoint(w.innerWidth*.48,w.innerHeight*.45);
 const target=el?.closest('.hero-copy,.research-copy,.publication-copy,.research-topic,.research-intro,.research-card,.research-interests,main>section');
 const host=target?.dataset.studio||state.order.sections.find(k=>!removed(k));
 if(!host||removed(host)){toast('Restore a page section in Layers first.');return}
 let n=1;while(state.items['extra'+n])n++;
 const id='extra'+n;
 const props={host,type,text:type==='Heading'?'Your heading':type==='Text'?'Your text':'Your text here',space:16};
 if(type==='Heading')Object.assign(props,{size:29,weight:680,leading:118,ink:state.theme.heading});
 else if(type==='Box')Object.assign(props,{bg:'#eef1fc',radius:16,pad:22,size:17,ink:state.theme.heading,height:120});
 else Object.assign(props,{size:17,ink:state.theme.body});
 change(()=>state.items[id]=props,false);
 choose(id,true,true);
 if(type!=='Box')editText();
}
function mountAdditions(){
 for(const [id,item] of Object.entries(defs)){
  if(!item.added)continue;
  const p=state.items[id];
  if(p&&item.artType&&p.type===item.artType&&p.host!==item.host){
   node(p.host).append(item.el);
   item.parent=item.host=p.host;
  }
  if(!p||p.host!==item.host||p.type!==(item.artType||item.name)){
   item.el.remove();delete defs[id];
   if(id===sel&&!p)sel='';
  }
 }
 for(const [id,p] of Object.entries(state.items)){
  if(!extraID.test(id)||defs[id])continue;
  if(isArtwork(p.type)){mountGraphic(id,p);continue}
  const host=node(p.host);
  let container=host;
  if(host.id==='about')container=host.querySelector('.hero-copy');
  else if(host.id==='research')container=host.querySelector('.shell');
  else if(host.id==='contact')container=host.querySelector('.contact-layout>div');
  else if(host.matches('.research-card'))container=host.querySelector('.research-copy');
  else if(host.matches('.publication'))container=host.querySelector('.publication-copy');
  else if(host.matches('.research-intro'))container=host.querySelector('.about-prose');
  else if(host.id==='interests')container=host.querySelector('.research-interests');
  if(removed(container.dataset.studio))container=host;
  const el=d.createElement('div');
  el.className='studio-added';
  container.append(el);
  add(el,p.type,p.type==='Box'?'custom':'text',id);
  Object.assign(defs[id],{host:p.host,added:true,original:'',parent:container.closest('[data-studio]')?.dataset.studio||p.host});
 }
}
$('#add').onclick=()=>library();
const storageKey='shadi.portfolio.studio.1'+(window.portfolioSeed?.key||'');
const defs={},groups={},historyBack=[],historyFwd=[];
let quick,boxPick,meter,inline,styleCopy,refreshTimer,resizeQueue,boxHover;
let d,w,state,initial,sel='',tab='design',phone=innerWidth<=710,view=false,scale=1,overlay,hover,styles,motion,notice,layerDrag;
const node=id=>defs[id].el,query=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)];
const current=()=>sel?state.items[sel]||{}:state.theme;
const css=e=>w.getComputedStyle(e);
function toast(s){$('#toast').hidden=false;$('#toast').textContent=s;clearTimeout(notice);notice=setTimeout(()=>$('#toast').hidden=true,2700)}
function add(el,name,kind,id){
 if(!el||el.dataset.studio)return;
 id=id||el.id||'part'+Object.keys(defs).length;
 el.dataset.studio=id;
 defs[id]={el,name,kind,id,base:el.getAttribute('style')||''};
}
function group(key,name,nodes){
 const ids=nodes.map(e=>e.dataset.studio);
 groups[key]={name,ids};
 ids.forEach(k=>defs[k].group=key);
}
function register(){
 add(query('.site-header'),'Navigation','header','nav');
 const sections=all('main>section'), topics=all('.research-topic'), pubs=all('.publication');
 sections.forEach((e,i)=>add(e,['Introduction','Research interests','Research projects','Selected publications','Contact'][i],'section'));
 group('sections','Page sections',sections);
 add(query('.research-intro'),'About my work','box','intro');
 topics.forEach((e,i)=>add(e,['Care, connection & AI','GenAI survey','Community AI bots','Privacy & security'][i],'topic','topic'+i));
 group('topics','Research groups',topics);
 all('.research-card').forEach((e,i)=>add(e,['Reddit study','Online care','CaringBridge','GenAI project','CSSpark Bot','Security project'][i],'card'));
 group('projects','Care, connection & AI',[...topics[0].querySelectorAll('.research-card')]);
 pubs.forEach(e=>add(e,e.querySelector('.publication-venue').textContent.replace(/\s+/g,' ').trim()+' · '+e.querySelector('h3').textContent.trim().slice(0,26)+'…','paper'));
 group('papers','Publications',pubs);
 add(query('footer'),'Footer','box','footer');
 add(query('.headshot'),'Portrait','portrait','portrait');
 add(query('.hero-copy'),'Introduction text','box','hero-copy');
 add(query('.socials'),'Social links','box','socials');
 add(query('.contact-links'),'Contact links','box','contacts');
 all('.paper-preview,.candle-screen').forEach(e=>add(e,'Project visual','media',e.closest('article').id+'-visual'));
 all('.tags,.education-line,.publication-venue,.publication-filters').forEach(e=>add(e,e.matches('.tags')?'Project labels':e.matches('.education-line')?'Education':e.matches('.publication-venue')?'Venue':'Year filters','labels'));
 // Use the former summary's registration slot for the expanded paragraph wrapper.
 all('main .read-more,main h1,main h2,main h3,main h4,main p,main summary,.socials a,.contact-links a,.button,.text-link,.tags span,.award,.paper-link,.related,figcaption,.nav-links a,footer p').forEach(e=>{
  if(e.matches('.read-more')){add(e,'Extra paragraph','box','extra-copy');return}
  if(e.closest('.sr-only,.spark-movie,.reddit-film')||e.classList.contains('sr-only'))return;
  add(e,e.matches('h1,h2,h3,h4')?'Heading':e.matches('.tags span,.award')?'Label':e.matches('a,summary')?'Link':'Text','text');
 });
 all('h1 span,#interests-title span').forEach(e=>add(e,'Highlighted text','text'));
 add(query('.brand'),'Logo','box','logo');
 add(query('.research-intro .about-prose'),'About my work text','box','work-copy');
 add(query('.research-interests'),'Interests text','box','interest-copy');

 add(query('.nav-links'),'Navigation links','box','nav-list');
 add(query('.profile-bio'),'Biography','box','bio');
 add(query('.contact-layout>div:first-child'),'Contact introduction','box','contact-text');
 all('main .section-heading').forEach((el,i)=>add(el,'Section title','box','section-head'+i));
 all('.research-copy').forEach((el,i)=>add(el,'Project description','box','copy'+i));
 all('.publication-copy').forEach((el,i)=>add(el,'Publication details','box','pub-copy'+i));
 all('.research-card details').forEach((el,i)=>add(el,'More about this research','box','more'+i));
 registerIcons();
 defs.portrait.source=query('.portrait').getAttribute('src');
 for(const item of Object.values(defs)){
  item.parent=item.el.parentElement.closest('[data-studio]')?.dataset.studio;
  if(item.kind==='text'){
   if(item.el.children.length===0)item.original=item.el.textContent;
   else {
    const walker=d.createTreeWalker(item.el,4);
    const parts=[];
    while(walker.nextNode()){
     const n=walker.currentNode;
     if(n.textContent.trim()&&!n.parentElement.closest('svg,[aria-hidden=true]')&&n.parentElement.closest('[data-studio]')===item.el)
      parts.push({node:n,value:n.textContent});
    }
    if(parts.length)item.parts=parts;
   }
  }
 }
 initial={version:1,theme:{template:'Original',...palette('Original')},items:{},order:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.ids.slice()]))};
}
function validate(o){
 if(!o||o.version!==1||!o.order||!o.theme||!o.items)throw Error();
 const out=clone(initial);
 for(const [k,a] of Object.entries(out.order)){
  const ids=o.order[k];
  if(!Array.isArray(ids)||JSON.stringify([...ids].sort())!==JSON.stringify([...a].sort()))throw Error();
  out.order[k]=ids;
 }
 function read(src,target,id){
  for(const [k,v] of Object.entries(src)){
   if(Object.hasOwn(limits,k)&&Number.isFinite(v))target[k]=clamp(v,...limits[k]);
   else if(Object.hasOwn(choices,k)&&choices[k].includes(v))target[k]=v;
   else if(pigments.includes(k)&&typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))target[k]=v;
   else if(k==='graphic'&&id&&(nativeIcon(id)?symbolNames.includes(v):extraID.test(id)&&(shapeNames.includes(v)||symbolNames.includes(v))))target[k]=v;
   else if(['flipH','flipV','locked'].includes(k)&&id&&v===true)target[k]=true;
   else if(k==='photo'&&(id==='portrait'||extraID.test(id))&&typeof v==='string'&&v.length<=3400000&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))target[k]=v;
   else if(k==='removed'&&id&&v===true)target.removed=true;
   else if(k==='runs'&&id&&Array.isArray(v)&&defs[id].parts?.length===v.length&&v.every(a=>typeof a==='string'&&a.length<=10000))target.runs=v;
   else if(id&&extraID.test(id)&&['host','type'].includes(k))target[k]=v;
   else if(k==='text'&&id&&(extraID.test(id)||defs[id].original!=null)&&typeof v==='string')target.text=v.slice(0,10000);
   else throw Error();
  }
 }
 read(o.theme,out.theme);
 for(const [id,props] of Object.entries(o.items)){
  if(extraID.test(id)){
   if(!extraTypes.includes(props.type)||typeof props.host!=='string'||!Object.hasOwn(defs,props.host)||extraID.test(props.host)||!node(props.host).matches('.hero-copy,.research-copy,.publication-copy,.research-topic,.research-intro,.research-card,.research-interests,main>section'))throw Error();
  }else if(!Object.hasOwn(defs,id))throw Error();
  read(props,out.items[id]={},id);
  if(isArtwork(props.type))checkArt(out.items[id]);
 }
 return out;
}
function persist(){
 if($('#toast').querySelector('button'))$('#toast').hidden=true;
 const status=$('#status');
 try{localStorage.setItem(storageKey,JSON.stringify(state));status.textContent='Saved locally';status.className='ok'}
 catch{status.textContent='Session only';status.className='';toast('Browser storage is full or unavailable. Export your design to keep it.')}
 $('#undo').disabled=!historyBack.length;$('#redo').disabled=!historyFwd.length;
}
function record(old){
 if(JSON.stringify(old)===JSON.stringify(state))return;
 historyBack.push(old);if(historyBack.length>(Object.values(old.items).some(p=>p.photo)?24:100))historyBack.shift();
 historyFwd.length=0;persist();
}
function change(fn,rebuild=true){
 const old=clone(state);fn();record(old);render();if(rebuild)paint(false);
}
function undo(redo){
 $('#toast').hidden=true;
 const from=redo?historyFwd:historyBack,to=redo?historyBack:historyFwd;
 if(!from.length)return;
 to.push(state);state=from.pop();render();persist();paint(false);
}
function mix(a,b,n){
 const c=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-n)+parseInt(b.slice(i,i+2),16)*n));
 return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
}
function accents(color){return '--accent:'+color+';--deep:'+mix(color,'#102235',.55)+';--pale:'+mix(color,'#ffffff',.81)+';'}
function themeRules(t){
 const editorial=t.template==='Editorial',center=t.template==='Centered';
 let s=':root{--blue:'+t.primary+';--gold:'+t.yellow+';--ink:'+t.heading+';--text:'+t.body+';--max:'+(t.max||1140)+'px}body{background:'+t.page+';font-family:"'+(t.font||'DM Sans')+'",sans-serif}#research{background:'+t.band+'}';
 if(t.primary!==colors.Original[0])s+='.headshot:before{background:'+mix(t.primary,'#ffffff',.84)+'}.headshot:after{border-color:'+mix(t.primary,'#ffffff',.38)+'}';
 if(t.heading!==colors.Original[5])s+='#research-heading{color:var(--ink)}';
 if(t.green!==colors.Original[1])s+='.research-topic:not(.gold){'+accents(t.green)+'}';
 if(t.yellow!==colors.Original[2])s+='.research-topic.gold{'+accents(t.yellow)+'}';
 if(editorial)s+='h1,h2,h3,h4{font-family:Georgia,serif;letter-spacing:-.025em;font-weight:500}.research-topic{border-radius:2px;border-width:0 0 0 4px;border-color:var(--accent)}.headshot img,.headshot:before,.headshot:after{border-radius:48% 48% 8px 8px}.headshot:after{display:none}';
 if(center)s+='.research-topic{border-radius:30px;box-shadow:0 6px 20px #3452820c}.introduction{padding-block:45px}';
 if(t.radius!=null)s+='.research-topic{border-radius:'+t.radius+'px}';
 if(t.gap!=null)s+='.research-grid{gap:'+t.gap+'px}';
 if(t.scale!=null)s+='main :is(h1,h2,h3,h4,p:not(.tags)){zoom:'+t.scale/100+'}';
 return s+'main :is(h1,h2,h3,h4,p,a),main [data-studio]{overflow-wrap:anywhere}';
}
function layout(id,p){
 const about=id==='about',card=defs[id].kind==='card',contact=id==='contact';
 if(!about&&!card&&!contact)return '';
 const k='#'+id, col=p.column??(about?35:37);
 const side=p.side||(about?['Right','Left','Above'][formats.indexOf(state.theme.template)]:'Left');
 if(!p.side&&!p.column&&(!about||state.theme.template==='Original'))return '';
 const right=side==='Right',above=side==='Above';
 if(contact)return '@media(min-width:801px){#contact .contact-layout{grid-template-columns:'+(right?'1.12fr 1fr 14%':'14% 1.12fr 1fr')+'}#contact .contact-layout:before{grid-column:'+(right?3:1)+'}#contact .contact-layout>div:first-child{grid-column:'+(right?1:2)+'}#contact .contact-links{grid-column:'+(right?2:3)+'}}';
 const box=about?k+' .introduction':k, image=about?'.headshot':':is(.paper-preview,.candle-screen)',txt=about?'.hero-copy':'.research-copy';
 let rules=box+'{grid-template-columns:'+(right?'1fr '+col+'%':col+'% 1fr')+';column-gap:5%}'+box+'>'+image+'{grid-area:1/'+(right?2:1)+'}'+box+'>'+txt+'{grid-area:1/'+(right?1:2)+'}';
 if(above)rules=box+'{display:flex;flex-direction:column;gap:24px;align-items:center}'+box+'>'+image+'{order:-1;width:'+(about?'min(210px,45%)':'100%')+'}'+box+'>'+txt+'{width:100%;max-width:'+(about?'820px':'none')+'}'+(about?'.hero-copy{text-align:center}.profile-bio{margin:auto}.socials{justify-content:center}':'');
 if(id==='candle')rules+='#candle .research-copy{padding:28px}';
 return '@media(min-width:801px){'+rules+'}';
}
function removed(id){
 while(id){if(state.items[id]?.removed)return true;id=defs[id]?.parent}
 return false;
}
function render(){
 mountAdditions();
 let rules=themeRules(state.theme);
 for(const [k,ids] of Object.entries(state.order)){
  const parent=node(ids[0]).parentNode;
  const prev=[...parent.children].filter(e=>ids.includes(e.dataset.studio));
  if(prev.some((e,i)=>e!==node(ids[i])))ids.forEach(id=>parent.append(node(id)));
 }
 for(const {el,id,kind,base,original} of Object.values(defs)){
  const p=state.items[id]||{},q='[data-studio="'+id+'"]';
  if(el.style.cssText||base)el.style.cssText=base;
  if(isVisual(id)){drawGraphic(defs[id],p);continue}
  if(id==='portrait'){
   const photo=el.querySelector('img'),source=p.photo||defs[id].source;
   if(photo.getAttribute('src')!==source)photo.src=source;
  }
  if(original!=null&&el.textContent!==(p.text??original))el.textContent=p.text??original;
  const parts=defs[id].parts;
  if(parts)parts.forEach(({node,value},i)=>{const txt=p.runs?.[i]??value;if(node.textContent!==txt)node.textContent=txt});
  rules+=layout(id,p);
  if(!Object.keys(p).length)continue;
  const st=el.style;
  if(p.removed){st.setProperty('display','none','important');continue}
  if(p.opacity!=null)st.opacity=p.opacity/100;
  if(p.bg)st.backgroundColor=p.bg;
  if(p.ink){st.color=p.ink;rules+=q+' :is(a,span,small,strong){color:inherit!important}'}
  if(p.accent){const v=accents(p.accent);st.cssText+=';'+v;rules+=q+' .topic-heading{color:var(--deep)}'}
  if(p.font)st.fontFamily='"'+p.font+'",sans-serif';
  if(p.size)st.fontSize=p.size+'px';
  if(p.leading)st.lineHeight=p.leading/100;
  if(p.weight)st.fontWeight=p.weight;
  if(p.align){st.textAlign=p.align;if(css(el).display.includes('flex'))st.justifyContent=({left:'flex-start',right:'flex-end',center:'center'})[p.align]}
  if(p.pad!=null)st.padding=p.pad+'px';
  if(p.space!=null)st.marginTop=p.space+'px';
  if(p.border!=null||p.edge)st.border=(p.border??1)+'px solid '+(p.edge||'#d1d8e3');
  if(p.radius!=null)st.borderRadius=p.radius+'px';
  if(p.shadow)st.boxShadow=({'None':'none','Soft':'0 4px 18px #15214217','Lifted':'0 12px 34px #15214226'})[p.shadow];
  if(kind==='portrait'){
   if(p.radius!=null)rules+='.headshot img,.headshot:before,.headshot:after{border-radius:'+p.radius+'%}';
   if(p.tint)rules+='.headshot:before{background:'+p.tint+'}.headshot:after{border-color:'+p.tint+'}';
  }
  if(kind==='media'&&p.radius!=null)rules+=q+' :is(.paper-image-link,.reddit-film,.spark-movie){border-radius:'+p.radius+'px}';
  if(p.width!=null){
   st.minWidth='0';st.flexShrink='0';
   st.width=p.width+'%';st.maxWidth='none';st.marginInline='auto';
   if(p.width>100){st.marginInline=(100-p.width)/2+'%';st.justifySelf='start'}
   if(kind==='portrait')rules+='@media(max-width:800px){.headshot{max-width:280px}}';
   if(kind==='media')rules+=q+' .paper-image-link img{height:calc(clamp(176px,17vw,255px)*'+(p.width/100)+')}';
  }
  if(p.x||p.y){st.translate=(p.x||0)+'px '+(p.y||0)+'px';if(css(el).position==='static')st.position='relative';if(kind!=='header')st.zIndex='1'}
  if(kind==='text'&&el.matches('span,a,small')&&(p.x||p.y||p.width||p.pad)&&css(el).display==='inline')st.display='inline-block';
 }
 rules+=flowStyles();
 if(styles.textContent!==rules)styles.textContent=rules;
 for(const el of all('[data-fit-media]')){
  el.style.height='';el.style.objectFit='';delete el.dataset.fitMedia;
 }
 // Size inner boxes first so outer groups measure their final content.
 for(const id of Object.keys(state.items).filter(k=>state.items[k].height&&!removed(k)&&!isVisual(k)).sort((a,b)=>depth(b)-depth(a)))fitHeight(id);
 // Keep repositioned elements inside the narrower phone canvas.
 if(w.innerWidth<=800){
  for(const id of Object.keys(state.items)){
   const p=state.items[id],el=node(id);
   if(!p.x||removed(id)||isVisual(id))continue;
   const r=el.getBoundingClientRect(),z=zoomOf(el);
   const correction=r.left<0?-r.left:r.right>w.innerWidth?w.innerWidth-r.right:0;
   if(correction)el.style.translate=(p.x+correction/z)+'px '+(p.y||0)+'px';
  }
 }
 if(sel&&(!defs[sel]||removed(sel)))sel='';
 if(w.studioSections)w.studioSections.splice(0,w.studioSections.length,...state.order.sections.filter(id=>id!=='interests'&&!removed(id)).map(node),...(!state.order.sections.some(id=>id!=='interests'&&!removed(id))?[node('about')]:[]));
 if(w.updateNavigation)w.updateNavigation();
 alignProjectMarker();
 w.dispatchEvent(new w.Event('portfolio-layout'));
 position();
}
// Snap a yellow dot from an earlier Studio draft into the heading's reserved space.
// Don't change the coordinates stored in the user's design.
function alignProjectMarker(){
 const heading=query('#research-heading');
 heading.classList.remove('has-marker');
 if(!heading.offsetWidth)return;
 const box=heading.getBoundingClientRect();
 for(const [id,p] of Object.entries(state.items)){
  if(p.type!=='Shape'||p.graphic!=='Circle'||removed(id)||!p.ink)continue;
  const [red,green,blue]=p.ink.slice(1).match(/../g).map(v=>parseInt(v,16));
  if(red<190||green<130||blue>green*.8)continue;
  const el=node(id),r=el.getBoundingClientRect();
  if(r.bottom<box.top-8||r.top>box.bottom+8||r.right<box.left-30||r.left>box.right+15)continue;
  heading.classList.add('has-marker');
  const diameter=parseFloat(css(heading).fontSize)*.4;
  el.style.width=el.style.height=diameter+'px';
  el.style.translate=(box.left-r.left)+'px '+(box.top+(box.height-diameter)/2-r.top)+'px';
  break;
 }
}

function resize(){
 const rect=$('#stage').getBoundingClientRect();
 const width=phone?390:view?rect.width:Math.max(1120,rect.width);
 scale=Math.min(1,rect.width/width);
 const height=Math.max(1,Math.floor(rect.height/scale));
 Object.assign(frame.style,{width:width+'px',height:height+'px',transform:'scale('+scale+')'});
 Object.assign($('#page').style,{width:width*scale+'px',height:height*scale+'px'});
 $('#zoom').textContent=Math.round(scale*100)+'% · '+Math.round(width)+' px';
 $('#desktop').setAttribute('aria-pressed',!phone);$('#phone').setAttribute('aria-pressed',phone);
 if(d)w.requestAnimationFrame(position);
}
function jump(id){
 if(!id||removed(id))return;
 const el=node(id);
 if(el.closest('details')&&!el.matches('summary'))el.closest('details').open=true;
 if(el.closest('.publication[hidden]'))query('.filter[data-filter="all"]').click();
 el.scrollIntoView({block:el.offsetHeight>w.innerHeight*.64?'start':'center',behavior:'instant'});
 position();
}
function choose(id,show=true,scroll=false){
 if(id&&removed(id))return;
 if(inline)endText(true);
 boxPick.hidden=true;
 sel=id;
 hover.hidden=true;
 if(show)tab=id?'edit':'design';
 if(scroll)jump(id);
 position();paint();
}
function fit(box,el){
 const r=el.getBoundingClientRect();
 const left=Math.max(2,r.x),right=Math.min(w.innerWidth-3,r.right);
 Object.assign(box.style,{left:left+'px',top:r.y+'px',width:Math.max(1,right-left)+'px',height:r.height+'px'});
 return r;
}
function depth(id){
 let n=0;
 while(id){n++;id=defs[id].parent}
 return n;
}
function flowStyles(){
 let rules='html{overflow-x:clip} [data-studio]{min-width:0}';
 for(const id of state.order.sections){
  if(removed(id))rules+='.nav-links a[href="#'+id+'"]{display:none}';
 }
 if(removed('candle'))rules+='.related[href="#candle"]{display:none}';
 if(removed('portrait')||removed('hero-copy'))rules+='#about .introduction{display:flex;justify-content:center}#about .hero-copy{max-width:820px}';
 if(removed('contacts'))rules+='@media(min-width:801px){#contact .contact-layout{grid-template-columns:18% 1fr}#contact .contact-layout:before{grid-column:1}#contact .contact-layout>div:first-child{grid-column:2}}';
 for(const el of all('.research-card')){
  const pic=el.querySelector('.paper-preview,.candle-screen').dataset.studio;
  const desc=el.querySelector('.research-copy').dataset.studio;
  if(removed(pic)||removed(desc))rules+='#'+el.id+'.research-card{display:block}#'+el.id+' .research-copy{max-width:none}#candle .research-copy{padding:26px}';
 }
 if(removed('interest-copy'))rules+='#interests{display:block}';
 if(removed('work-copy'))rules+='.research-intro{display:block}';
 return rules;
}
function zoomOf(el){
 let z=1;
 for(let e=el;e&&e!==d.body;e=e.parentElement)z*=parseFloat(css(e).zoom)||1;
 return z;
}
function fitHeight(id){
 const el=node(id),p=state.items[id],kind=defs[id].kind;
 const ancestorZoom=zoomOf(el.parentElement);
 if(!el.getClientRects().length)return;
 const h=p.height/ancestorZoom;
 const st=el.style;
 if(kind==='media'||kind==='portrait'){
  st.height=h+'px';st.minHeight='0';
  if(kind==='portrait'){
   const img=el.querySelector('img');img.dataset.fitMedia='1';img.style.height='100%';img.style.objectFit='cover';
  }else{
   const content=el.querySelector('.paper-image-link,.spark-movie,.reddit-film,picture');
   if(content){
    const cap=el.querySelector('figcaption');
    content.dataset.fitMedia='1';content.style.height=Math.max(10,h-(cap?cap.offsetHeight+9:0))+'px';
    const img=content.querySelector('img');
    if(img&&content.matches('.paper-image-link,picture')){img.dataset.fitMedia='1';img.style.height='100%'}
   }
  }
  return;
 }
 // Shrink content when a short frame would clip it. Never hide text.
 const start=el.getBoundingClientRect().height;
 let amount=1;
 if(start>p.height+1){
  const min=kind==='section'?.68:.35;
  for(let i=0;i<4;i++){
   const actual=el.getBoundingClientRect().height;
   if(actual<=p.height+1||amount<=min)break;
   amount=Math.max(min,amount*p.height/actual);
   st.zoom=amount;
  }
 }
 st.minHeight=h/amount+'px';
 if((kind==='topic'||kind==='card')&&p.height>start+2)st.alignContent='center';
}
function boxFor(id){
 const el=node(id);
 const box=el.closest('.research-topic, .publication, .hero-copy, .research-intro, .research-interests, main>section, .site-header, footer');
 const key=box?.dataset.studio;
 return key&&key!==id?key:defs[id].parent;
}
function position(){
 if(!overlay)return;
 overlay.hidden=quick.hidden=meter.hidden=!sel||view||!!inline;
 if(overlay.hidden)return;
 const el=node(sel),r=fit(overlay,el);
 if(!r.height||r.bottom<0||r.top>w.innerHeight||!r.width){overlay.hidden=quick.hidden=meter.hidden=true;return}
 const s=Math.min(1.65,1/scale);
 const size=Math.round(r.width)+' × '+Math.round(r.height);
 overlay.dataset.type=defs[sel].kind;
 overlay.classList.toggle('compact',r.width<55||r.height<39);
 overlay.style.setProperty('--handle',Math.round(12*s)+'px');
 const topLimit=el.closest('.site-header')?4:Math.max(4,query('.site-header')?.getBoundingClientRect().bottom+4||4);
 const mid=clamp(r.top+r.height/2,Math.min(topLimit+22,r.bottom-8),Math.max(r.top+8,w.innerHeight-22));
 overlay.style.setProperty('--mid',mid-r.top+'px');
 const label=quick.querySelector('.tag');
 label.textContent=defs[sel].name;
 quick.querySelector('[data-act=parent]').hidden=!defs[sel].parent;
 quick.querySelector('[data-act=box]').hidden=defs[sel].kind==='custom'||!boxFor(sel)||!['topic','paper','box','card'].includes(defs[boxFor(sel)].kind);
 if(!quick.querySelector('[data-act=box]').hidden&&boxFor(sel)===defs[sel].parent)quick.querySelector('[data-act=parent]').hidden=true;
 quick.querySelector('[data-act=edit]').hidden=!canWrite(sel);
 quick.querySelector('[data-act=duplicate]').hidden=!defs[sel].added;
 if(isVisual(sel)){quick.querySelector('[data-act=box]').hidden=true;quick.querySelector('[data-act=center]').hidden=nativeIcon(sel)}else quick.querySelector('[data-act=center]').hidden=false;
 quick.hidden=!!motion?.active||r.bottom<topLimit;
 meter.hidden=!motion?.active;
 if(!quick.hidden){
  const spin=overlay.querySelector('.spin');
  spin.style.bottom=r.top-56<topLimit?'-76px':'-43px';
  quick.style.zoom=s;
  const qw=quick.offsetWidth*s, qh=quick.offsetHeight*s;
  const top=r.top-qh-12*s;
  const y=top>=topLimit?top:r.bottom+qh+16*s<w.innerHeight?r.bottom+12*s:topLimit+6;
  quick.style.left=clamp(r.left+r.width/2-qw/2,5,w.innerWidth-qw-5)/s+'px';
  quick.style.top=y/s+'px';
 }
 if(!meter.hidden){
  meter.textContent=motion.mode==='rotate'?current().angle+'°':motion.mode==='move'?'X '+(current().x||0)+'   Y '+(current().y||0):size;
  meter.style.left=clamp(r.x+r.width/2,65,w.innerWidth-65)+'px';
  meter.style.top=clamp(r.bottom+14,topLimit,w.innerHeight-40)+'px';
 }
}
function widthNow(el){
 const p=el.parentElement,c=css(p);
 let basis=p.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);
 if(c.display==='grid'){
  const cols=c.gridTemplateColumns.split(' ').map(parseFloat);
  if(cols.length>1){
   const r=el.getBoundingClientRect(), b=p.getBoundingClientRect();
   let offset=(r.left-b.left)/zoomOf(p)-parseFloat(c.paddingLeft)-(state.items[el.dataset.studio]?.x||0);
   for(const v of cols){if(offset<v){basis=v;break}offset-=v+(parseFloat(c.columnGap)||0)}
  }
 }
 return clamp(100*el.getBoundingClientRect().width/(basis*zoomOf(p)||1),...limits.width);
}
function startMeasure(id){
 const el=node(id),p=state.items[id]||{},r=el.getBoundingClientRect();
 return {id,rect:r,x:p.x||0,y:p.y||0,width:p.width??widthNow(el),size:parseFloat(css(el).fontSize),zoom:zoomOf(el),old:clone(state)};
}
function setExtent(m,width,height,anchorX,anchorY){
 const p=state.items[m.id]??={},r=m.rect,el=node(m.id);
 if(isVisual(m.id))return graphicResize(m,width,height,anchorX,anchorY);
 if(width!=null)p.width=+clamp(m.width*width/Math.max(r.width,1),...limits.width).toFixed(3);
 if(height!=null)p.height=clamp(Math.round(height),...limits.height);
 if(width!=null)p.x=m.x;
 if(height!=null)p.y=m.y;
 render();
 const now=el.getBoundingClientRect(),z=zoomOf(el);
 if(width!=null&&anchorX!=null)p.x=clamp(Math.round(m.x+(r.left-now.left+anchorX*(r.width-now.width))/z),...limits.x);
 if(height!=null&&anchorY!=null)p.y=clamp(Math.round(m.y+(r.top-now.top+anchorY*(r.height-now.height))/z),...limits.y);
 if(anchorX!=null||anchorY!=null)render();
}
function begin(e){
 if(view||e.button!==0)return;
 if(inline){if(e.target===inline.input)return;endText(true)}
 const handle=e.target.closest('[data-handle]')?.dataset.handle;
 if(!handle&&e.target.closest('.studio-tool,summary,.filter,.menu-toggle,.nav-links a[href^="#"],.brand'))return;
 let id=handle?sel:e.target.closest('[data-studio]')?.dataset.studio;
 if(!id)return;
 if(e.altKey)id=boxFor(id)||id;
 if(state.items[id]?.locked)return;
 if(e.pointerType==='touch'&&!handle)return;
 e.preventDefault();hover.hidden=boxPick.hidden=true;
 motion={...startMeasure(id),mode:handle||'move',sx:e.clientX,sy:e.clientY};
 e.target.setPointerCapture?.(e.pointerId);
}
function move(e){
 if(view||inline)return;
 if(!motion){
  if(e.target.closest('.studio-tool'))return;
  const hit=e.target.closest('[data-studio]');
  hover.hidden=!hit||hit.dataset.studio===sel||!!e.target.closest('summary,.filter,.nav-links a[href^="#"],.brand');
  if(!hover.hidden)fit(hover,hit);
  const box=hit?.closest('.research-topic,.hero-copy,.research-intro,.publication,.research-interests');
  boxHover=box?.dataset.studio;
  boxPick.hidden=!box||boxHover===sel||!!sel&&box.contains(node(sel));
  if(!boxPick.hidden){
   const r=box.getBoundingClientRect();
   boxPick.style.top=clamp(r.top-22,80,Math.max(80,r.bottom-36))+'px';
   boxPick.style.left=Math.max(6,r.left-6)+'px';
  }
  return;
 }
 const m=motion,dx=e.clientX-m.sx,dy=e.clientY-m.sy;
 if(!m.active&&Math.hypot(dx,dy)<3)return;
 if(!m.active){
  m.active=true;sel=m.id;tab='edit';
  d.body.classList.add('adjusting');
  if(floating(sel))node(state.items[sel].host).classList.add('studio-moving');
  paint();
 }
 const p=state.items[sel]??={},r=m.rect;
 if(m.mode==='rotate'){
  const angleAt=(x,y)=>Math.atan2(y-r.top-r.height/2,x-r.left-r.width/2);
  const raw=(m.old.items[sel]?.angle||0)+(angleAt(e.clientX,e.clientY)-angleAt(m.sx,m.sy))*180/Math.PI;
  const step=e.shiftKey?15:1;
  p.angle=((Math.round(raw/step)*step+540)%360)-180;
  render();
 }else if(m.mode==='move'){
  const x=clamp(Math.round(m.x+dx/m.zoom/graphicScale(sel)),Math.max(-1800,Math.ceil(m.x-r.left/m.zoom/graphicScale(sel))),Math.min(1800,Math.floor(m.x+(w.innerWidth-r.right)/m.zoom/graphicScale(sel))));
  p.x=Math.abs(x)<3?0:x;
  p.y=clamp(Math.round(m.y+dy/m.zoom),Math.max(limits.y[0],Math.round(m.y+(-r.top-w.scrollY)/m.zoom)),limits.y[1]);if(Math.abs(p.y)<3)p.y=0;
  render();
 }else{
  const h=m.mode,west=['left','nw','sw'].includes(h),north=['top','nw','ne'].includes(h);
  const horizontal=!['top','bottom'].includes(h),vertical=!['left','right'].includes(h);
  const corner=horizontal&&vertical;
  const deltaW=west?-dx:dx, deltaH=north?-dy:dy;
  if(corner&&defs[sel].kind==='text'){
   p.size=clamp(Math.round(m.size+(Math.abs(deltaW)>Math.abs(deltaH)?deltaW:deltaH)/3),...limits.size);
   render();
  }else{
   let width=horizontal?Math.max(isVisual(sel)?8:28,r.width+deltaW):null;
   let height=vertical?Math.max(isVisual(sel)?8:24,r.height+deltaH):null;
   if(corner&&(e.shiftKey||defs[sel].kind==='portrait')){
    if(Math.abs(deltaW)>Math.abs(deltaH))height=width*r.height/r.width;
    else width=height*r.width/r.height;
   }
   if(horizontal)width=Math.min(width,west?r.right-2:w.innerWidth-r.left-2);
   setExtent(m,width,height,horizontal?(west?1:0):null,vertical?(north?1:0):null);
  }
 }
 syncInputs();
}
function finish(e){
 if(!motion)return;
 const m=motion;motion=null;
 d.body.classList.remove('adjusting');
 query('.studio-moving')?.classList.remove('studio-moving');
 if(e.type!=='pointercancel')dropInSection(m);
 if(e.type==='pointercancel'){state=m.old;render();paint(false);return}
 if(m.active){record(m.old);paint(false);position()}
 else choose(m.id);
}
function canWrite(id){return defs[id]?.original!=null||!!defs[id]?.parts}
function editText(){
 if(!sel||!canWrite(sel)||inline)return;
 const item=defs[sel];
 if(item.parts?.length>1){
  panel.querySelector('[data-run]')?.focus();
  return;
 }
 const el=item.el,c=css(el),r=el.getBoundingClientRect();
 const input=d.createElement('textarea');
 const v=item.parts?item.parts[0].node.textContent:el.textContent;
 input.className='studio-tool writing';input.value=v.trim().replace(/\s+/g,' ');input.maxLength=10000;
 const width=clamp(r.width+18,150,w.innerWidth-16);
 Object.assign(input.style,{left:clamp(r.left-6,8,w.innerWidth-width-8)+'px',top:clamp(r.top-6,8,w.innerHeight-76)+'px',width:width+'px',fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,lineHeight:c.lineHeight,letterSpacing:c.letterSpacing,textAlign:c.textAlign});
 inline={id:sel,input,initial:input.value};
 d.body.append(input);
 input.oninput=()=>{input.style.height='auto';input.style.height=Math.min(w.innerHeight-15-parseFloat(input.style.top),input.scrollHeight+6)+'px'};
 input.oninput();
 input.onkeydown=e=>{if(e.key==='Escape'||e.key==='Enter'&&!e.shiftKey){e.preventDefault();endText(e.key==='Enter')}};
 input.onblur=()=>endText(true);
 position();hover.hidden=boxPick.hidden=true;input.focus();input.select();
}
function endText(save){
 if(!inline)return;
 const {id,input,initial}=inline;inline=null;
 const value=input.value;input.remove();
 if(save&&value!==initial){
  change(()=>{const p=state.items[id]??={};if(defs[id].parts)p.runs=[value];else p.text=value});
 }
 position();
}

function connect(){
 styles=d.createElement('style');d.head.append(styles);
 const getSections=d.createElement('script');
 getSections.textContent="if(typeof sections!=='undefined')window.studioSections=sections";
 d.body.append(getSections);getSections.remove();
 const editor=d.createElement('style');
 editor.textContent=`
 main>section{position:relative;isolation:isolate}
 main>section.studio-moving{z-index:12}
 #selection-box[data-type=nativeIcon] i.corner{width:12px;height:12px}
 #selection-box[data-type=nativeIcon] i.corner:after{width:8px;height:8px;border-radius:2px}
 #selection-box[data-type=nativeIcon] i[data-handle=nw]{translate:-70% -70%}
 #selection-box[data-type=nativeIcon] i[data-handle=ne]{translate:70% -70%}
 #selection-box[data-type=nativeIcon] i[data-handle=sw]{translate:-70% 70%}
 #selection-box[data-type=nativeIcon] i[data-handle=corner]{translate:70% 70%}
 #selection-box .spin{position:absolute;left:50%;bottom:-43px;translate:-50%;display:none;border:1px solid #c1b8fa;border-radius:50%;width:26px;height:26px;background:white;color:#5945ca;box-shadow:0 2px 8px #0002;pointer-events:auto;touch-action:none;cursor:grab}
 #selection-box[data-type=graphic] .spin{display:grid;place-items:center}
 #selection-box .spin svg{pointer-events:none}
 #selection-box .spin:hover{color:white;background:#5945ca}
 .studio-art{position:absolute;display:block;line-height:0;touch-action:none;user-select:none}
 .studio-art>*,.studio-art *{pointer-events:none}
 html.previewing .studio-art{pointer-events:none}
 .studio-native-icon{flex-shrink:0;transform-origin:center;pointer-events:all}
 html:not(.previewing) .studio-native-icon *{pointer-events:none}
 html:not(.previewing) .studio-native-icon:hover{outline:2px solid #6c4ce3;outline-offset:3px;border-radius:2px}
 .headshot img{aspect-ratio:1;object-fit:cover}
 html{overflow-anchor:none} .studio-added{white-space:pre-line;overflow-wrap:anywhere}
 html:not(.previewing){scroll-behavior:auto;overflow-x:clip}
 html:not(.previewing) [data-studio]{cursor:grab;user-select:none}
 html:not(.previewing) :is(.filter,summary,.nav-links a[href^="#"],.brand){cursor:pointer}
 .adjusting *{cursor:grabbing!important}
 .studio-tool{position:fixed;z-index:301;font:600 13px/1.25 "DM Sans",sans-serif;letter-spacing:0}
 .studio-tool[hidden],.studio-tool [hidden],html.previewing .studio-tool{display:none!important}
 #selection-box,#hover-box{outline:2px solid #6149ed;outline-offset:-1px;z-index:300;pointer-events:none;border-radius:2px}
 #hover-box{outline:1.5px dashed #8161f6;background:#795cff06;z-index:200}
 #selection-box i{position:absolute;pointer-events:auto;touch-action:none;display:grid;place-items:center}
 #selection-box i[data-handle=left],#selection-box i[data-handle=right]{top:0;height:100%;width:calc(var(--handle)*1.6);cursor:ew-resize}
 #selection-box i[data-handle=left]{left:0;transform:translateX(-45%)}
 #selection-box i[data-handle=right]{right:0;transform:translateX(45%)}
 #selection-box i[data-handle=top],#selection-box i[data-handle=bottom]{left:0;width:100%;height:calc(var(--handle)*1.6);cursor:ns-resize}
 #selection-box i[data-handle=top]{top:0;transform:translateY(-45%)}
 #selection-box i[data-handle=bottom]{bottom:0;transform:translateY(45%)}
 #selection-box i:after{content:"";position:absolute;background:white;box-shadow:0 0 0 1px #ffffffb0;border:2px solid #6149ed;border-radius:4px;width:var(--handle);height:var(--handle);box-sizing:border-box}
 #selection-box i:hover:after{background:#6149ed}
 #selection-box i.side:after{height:calc(1.7 * var(--handle));width:calc(.74 * var(--handle));top:var(--mid);transform:translateY(-50%)}
 #selection-box i.horiz:after{width:calc(1.7 * var(--handle));height:calc(.74 * var(--handle))}
 #selection-box i.corner{height:calc(var(--handle)*2);width:calc(var(--handle)*2);cursor:nwse-resize}
 #selection-box i[data-handle=nw]{top:0;left:0;translate:-36% -36%}
 #selection-box i[data-handle=ne]{top:0;right:0;translate:36% -36%;cursor:nesw-resize}
 #selection-box i[data-handle=sw]{bottom:0;left:0;translate:-36% 36%;cursor:nesw-resize}
 #selection-box i[data-handle=corner]{bottom:0;right:0;translate:36% 36%}
 #selection-box.compact i.side,#selection-box.compact i.horiz{display:none}
 #selection-box.compact i.corner{height:16px;width:16px}
 #quick{display:flex;align-items:center;gap:2px;background:#212238;color:white;padding:4px;box-shadow:0 4px 18px #1a20442d,0 1px 4px #18183028;border-radius:11px}
 #quick button,#pick-box{display:flex;align-items:center;justify-content:center;color:inherit;padding:7px;gap:5px;border-radius:7px;line-height:1.3}
 #quick button:hover{background:#ffffff24}
 #quick .move{cursor:grab;touch-action:none}
 #quick .tag{white-space:nowrap;text-overflow:ellipsis;max-width:122px;overflow:hidden}
 #quick button[data-act=delete]{color:#ffaaa6}
 #quick button[data-act=delete]:hover{background:#be3543;color:white}
 #quick button[data-act=box]{background:#44396e;color:#f2efff}
 #pick-box{background:#5b43d3;color:white;border:1px solid white;box-shadow:0 1px 6px #1f345429;padding:5px 9px}
 #size-meter{background:#5943d4;border-radius:6px;padding:5px 9px;color:white;translate:-50% 0;pointer-events:none}
 .writing{z-index:405;resize:none;outline:2px solid #644ce7;border:none;padding:6px;border-radius:5px;box-shadow:0 5px 20px #100c4020;background:white;color:#152538}
 `;
 d.head.append(editor);
 if(showDraft)return;
 function tool(id,tag='div'){
  const el=d.createElement(tag);el.className='studio-tool';el.id=id;el.hidden=true;d.body.append(el);return el;
 }
 hover=tool('hover-box');overlay=tool('selection-box');quick=tool('quick');meter=tool('size-meter');boxPick=tool('pick-box','button');
 boxPick.innerHTML=icon('box',15)+' Select box';
 boxPick.onclick=()=>choose(boxHover);
 overlay.innerHTML=['left','right','top','bottom','nw','ne','sw','corner'].map((key,i)=>'<i class="'+(i<2?'side':i<4?'horiz':'corner')+'" data-handle="'+key+'"></i>').join('');
 overlay.insertAdjacentHTML('beforeend','<button class="spin" title="Rotate · Hold Shift for 15° steps" data-handle="rotate">'+icon('reset',16)+'</button>');
 const action=(key,label,ico,caption='')=>'<button data-act="'+key+'" title="'+label+'" aria-label="'+label+'">'+icon(ico,16)+caption+'</button>';
 quick.innerHTML='<button class="move" data-handle="move" title="Drag to move">'+icon('move',15)+'<span class="tag"></span></button>'+action('box','Select whole box','box','Box')+action('parent','Select parent (Esc)','parent')+action('edit','Edit text','edit')+action('center','Center horizontally','center')+action('duplicate','Duplicate (⌘ / Ctrl D)','copy')+action('delete','Delete selection','trash');
 quick.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.act;
  if(!key||!sel)return;
  if(key==='box')choose(boxFor(sel));
  if(key==='parent')choose(defs[sel].parent);
  if(key==='edit')editText();
  if(key==='center')centerItem();
  if(key==='duplicate')duplicate(sel);
  if(key==='delete')removeItem(sel);
 });

 d.addEventListener('pointerdown',begin,true);d.addEventListener('pointermove',move,true);
 d.addEventListener('pointerup',finish,true);d.addEventListener('pointercancel',finish,true);
 d.addEventListener('pointerleave',()=>{hover.hidden=boxPick.hidden=true});
 d.addEventListener('dblclick',e=>{
  if(view||inline||e.target.closest('.studio-tool'))return;
  const id=e.target.closest('[data-studio]')?.dataset.studio;
  if(id&&canWrite(id)){e.preventDefault();choose(id);editText()}
 },true);
 d.addEventListener('dragstart',e=>{if(!view)e.preventDefault()});
 d.addEventListener('click',e=>{
  const a=e.target.closest('a'),id=e.target.closest('[data-studio]')?.dataset.studio;
  if(e.target.closest('.studio-tool')||e.target===d.body||e.target===d.documentElement)return;
  if(a&&a.getAttribute('href')?.startsWith('#')&&(view||a.closest('nav'))){
   e.preventDefault();const target=d.getElementById(a.getAttribute('href').slice(1));
   if(target)target.scrollIntoView({behavior:'instant'});
   if(!view&&defs[target?.id])choose(target.id);
   return;
  }
  if(view)return;
  if(e.target.closest('.menu-toggle,.filter,summary')){setTimeout(position);return}
  e.preventDefault();e.stopImmediatePropagation();
  if(e.pointerType==='touch'||(!e.detail&&id)||!id)choose(id||'');
 },true);
 w.addEventListener('scroll',()=>{hover.hidden=boxPick.hidden=true;position()},{passive:true});
 w.addEventListener('resize',()=>{position();clearTimeout(resizeQueue);resizeQueue=setTimeout(()=>{if(!motion&&!inline){render();syncGeometry()}},80)});
 d.addEventListener('toggle',()=>{if(!inline&&!motion)render()},true);
 new ResizeObserver(position).observe(d.body);
 d.addEventListener('keydown',keys);installUploads();
}
function setView(){
 if(inline)endText(true);
 view=!view;boxPick.hidden=hover.hidden=true;
 document.body.classList.toggle('viewing',view);
 d.documentElement.classList.toggle('previewing',view);
 $('#preview').innerHTML=icon(view?'edit':'eye')+'<span>'+(view?'Edit':'Preview')+'</span>';
 $('#preview').title=view?'Return to editor':'Preview';
 $('#preview').setAttribute('aria-label',$('#preview').title);
 if(!view)query('dialog[open]')?.close();
 const anchor=d.elementFromPoint(w.innerWidth/2,w.innerHeight*.4)?.closest('[data-studio]')?.dataset.studio;
 resize();position();
 if(anchor&&w.scrollY>40)jump(anchor);
 w.dispatchEvent(new w.Event(view?'portfolio-entry':'portfolio-stop'));
}
function keys(e){
 if(e.target.matches('input:not([type=range]),textarea,select,[contenteditable]')||dialog.open||query('dialog[open]'))return;
 if(inline||view&&e.key!=='Escape')return;
 if(sel&&!view&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'&&defs[sel].added){e.preventDefault();duplicate(sel);return}
 if(sel&&!view&&(e.key==='Backspace'||e.key==='Delete')){
  e.preventDefault();if(!e.repeat)removeItem(sel);return;
 }
 if(sel&&e.key==='Enter'&&!e.target.matches('button')){e.preventDefault();editText();return}
 if(sel&&e.key==='Escape'&&defs[sel].parent&&!view){choose(defs[sel].parent);return}
 if(e.key==='Escape'){
  if(view)setView();else choose('');
 }else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();undo(e.shiftKey);
 }else if(sel&&!view&&!current().locked&&e.key.startsWith('Arrow')&&!e.target.matches('input')){
  const k=['ArrowUp','ArrowDown'].includes(e.key)?'y':'x';
  const amount=(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)*(e.shiftKey?10:1);
  e.preventDefault();change(()=>{const p=state.items[sel]??={};p[k]=clamp((p[k]||0)+amount,...limits[k])},false);syncInputs();
 }
}
function section(title,body){return '<section>'+(title?'<h3>'+title+'</h3>':'')+body+'</section>'}
function btn(key,title,ico='',extra=''){return '<button data-do="'+key+'" '+extra+'>'+(ico?icon(ico,16):'')+title+'</button>'}
function range(k,name,fallback,unit='px',min=limits[k][0],max=limits[k][1]){
 const v=clamp(Math.round(current()[k]??fallback),min,max);
 const args=' min="'+min+'" max="'+max+'" data-key="'+k+'" aria-label="'+name+'" value="'+v+'"';
 return '<div class="range"><span>'+name+'</span><input type="range"'+args+'><label><input type="number"'+args+'>'+unit+'</label></div>';
}
function pigment(k,name,backup='#ffffff'){
 const val=current()[k]||backup;
 return '<div class="row"><span>'+name+'</span><div class="hex"><input aria-label="'+name+'" type="color" data-key="'+k+'" value="'+val+'"><input type="text" aria-label="'+name+' hex" data-key="'+k+'" maxlength="7" value="'+val+'"></div></div>';
}
function opts(k,list,def){
 return '<div class="options">'+list.map(x=>'<button data-key="'+k+'" data-value="'+x+'" aria-pressed="'+((current()[k]??def)===x)+'">'+x+'</button>').join('')+'</div>';
}
function font(f){
 return '<div class="row"><span>Font</span><select data-key="font" aria-label="Font">'+fonts.map(v=>'<option '+(v===(current().font??f)?'selected':'')+'>'+v+'</option>').join('')+'</select></div>';
}
function hex(v){
 const rgb=String(v).match(/\d+/g);
 return rgb&&rgb.length>=3&&rgb[3]!=='0'?'#'+rgb.slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join(''):'#ffffff';
}
function thumb(i){
 const x=[58,17,37][i],a=[7,34,19][i],b=i===2?31:14;
 return '<svg viewBox="0 0 74 60" role="presentation"><rect width="74" height="60" fill="'+['#eef2fc','#fcf2e7','#e7f5ee'][i]+'"/><rect x="6" y="5" width="16" height="2.4" rx="1" fill="#8086a1"/><circle cx="'+x+'" cy="'+(i===2?19:23)+'" r="'+(i===2?8:11)+'" fill="'+['#809ce1','#d99463','#67ac98'][i]+'"/><path stroke="#4b5472" stroke-width="3" d="M'+a+' '+b+'h28"/><path stroke="#a9aec3" stroke-width="2" d="M'+a+' '+(b+6)+'h34m-34 4h30"/><path stroke="#fff" stroke-width="9" d="M6 51h29m4 0h29"/></svg>';
}
function designPanel(){
 const t=state.theme;
 return section('Quick add',shortcuts())+section('Layout','<div class="presets">'+formats.map((x,i)=>'<button data-key="template" data-value="'+x+'" aria-pressed="'+(t.template===x)+'">'+thumb(i)+x+'</button>').join('')+'</div>')+
 section('Color palette','<div class="swatches">'+Object.entries(colors).map(([n,cs])=>'<button data-palette="'+n+'" aria-pressed="'+paletteKeys.every((k,i)=>t[k]===cs[i])+'">'+cs.slice(0,3).map(c=>'<i style="background:'+c+'"></i>').join('')+n+'</button>').join('')+'</div>'+
 ['Primary','Research green','Research yellow','Research background','Page','Headings','Body text'].map((name,i)=>pigment(paletteKeys[i],name)).join(''))+
 section('Typography',font('DM Sans')+range('scale','Text scale',100,'%'))+
 section('Page & project boxes',range('max','Max width',1140)+range('radius','Corners',t.template==='Original'?20:t.template==='Centered'?30:2,'px',0,55)+range('gap','Box gap',30))+
 section('',btn('load','Open design','load','class="secondary full"')+btn('reset','Reset entire design','reset','class="full"'));
}
function removeItem(id){
 if(!id||removed(id)||view)return;
 if(inline)endText(true);
 // A collapsed details block must disappear together with its summary.
 if(node(id).matches('summary'))id=defs[id].parent;
 const old=clone(state);
 (state.items[id]??={}).removed=true;
 const name=defs[id].name;
 sel='';if(tab==='edit')tab='layers';
 boxPick.hidden=hover.hidden=true;
 record(old);render();paint();toast(name+' removed');
 const back=document.createElement('button');back.textContent='Undo';back.onclick=()=>undo(false);$('#toast').append(back);
 clearTimeout(notice);notice=setTimeout(()=>$('#toast').hidden=true,5500);
}
function restoreItem(id){
 change(()=>{let k=id;while(k){if(state.items[k])delete state.items[k].removed;k=defs[k].parent}});
 choose(id,false,true);
}
function restoreAll(){
 change(()=>Object.values(state.items).forEach(p=>delete p.removed));
}
function centerItem(){
 if(floating(sel))return alignGraphic('middle');
 const el=node(sel),parent=el.parentElement,pr=parent.getBoundingClientRect(),r=el.getBoundingClientRect();
 const delta=(pr.left+pr.width/2-r.left-r.width/2)/zoomOf(el);
 change(()=>{const p=state.items[sel]??={};p.x=clamp(Math.round((p.x||0)+delta),...limits.x)});
}
function transferStyle(action){
 const keys=['bg','ink','font','size','weight','align','leading','opacity','accent','pad','radius','border','edge','shadow','tint'];
 if(action==='copy-style'){
  styleCopy=Object.fromEntries(Object.entries(current()).filter(([k])=>keys.includes(k)));
  const c=css(node(sel));
  if(defs[sel].kind==='text'){
   styleCopy.size??=Math.round(parseFloat(c.fontSize));styleCopy.ink??=hex(c.color);styleCopy.weight??=clamp(parseInt(c.fontWeight),200,900);
  }else{
   styleCopy.radius??=parseFloat(c.borderRadius)||0;
   styleCopy.bg??=hex(c.backgroundColor);
   styleCopy.border??=parseFloat(c.borderTopWidth)||0;
   styleCopy.edge??=hex(c.borderTopColor);
  }
  paint(false);toast('Style copied. Select another element and paste.');return;
 }
 if(styleCopy)change(()=>Object.assign(state.items[sel]??={},styleCopy));
}
const presets={Clean:{bg:'#ffffff',radius:2,border:0,shadow:'None'},Soft:{bg:'#f1f4fe',radius:22,border:0,shadow:'None'},Outline:{bg:'#ffffff',radius:14,border:2,edge:'#b9c7e0',shadow:'None'},Float:{bg:'#ffffff',radius:18,border:0,shadow:'Lifted'}};
function boxStyle(key){change(()=>Object.assign(state.items[sel]??={},presets[key]))}
function layerPanel(){
 const gone=Object.keys(state.items).filter(k=>state.items[k].removed);
 const restore=gone.length?section('Removed · '+gone.length,gone.map(id=>'<div class="line"><span class="gone">'+esc(defs[id].name)+' · '+esc((node(id).textContent||'').trim().slice(0,29))+'</span>'+btn('restore','Restore','restore','data-restore="'+id+'"')+'</div>').join('')+(gone.length>1?btn('restore-all','Restore all','','class="full"'):'') ):'';
 const additions=Object.keys(state.items).filter(id=>defs[id]?.added&&!removed(id));
 const added=additions.length?section('Added elements',additions.map(id=>'<div class="line" data-id="'+id+'">'+btn('jump','<span>'+esc(defs[id].name+' · '+node(id).textContent.slice(0,25))+'</span>','','class="pick"')+btn('remove','','trash','class="danger" title="Delete"')+'</div>').join('')):'';
 return restore+added+iconRows()+section('Layers','<p>Drag the dots to reorder. Click a layer to select it on the page.</p>')+Object.entries(groups).map(([k,g])=>section(g.name,state.order[k].map((id,i,a)=>'<div class="line '+(sel===id?'active':'')+(removed(id)?' gone-layer':'')+'" data-id="'+id+'" data-group="'+k+'"><button class="grip" title="Drag to reorder">'+icon('grip')+'</button>'+btn('jump','<span>'+esc(defs[id].name)+'</span>','','class="pick" title="'+esc(defs[id].name)+'"')+(removed(id)?btn('restore','Restore','restore','data-restore="'+id+'"'):btn('up','','up','title="Move up" '+(!i?'disabled':''))+btn('down','','down','title="Move down" '+(i===a.length-1?'disabled':''))+btn('remove','','trash','title="Delete" class="danger"'))+'</div>').join(''))).join('')+section('',btn('edit','Edit selection','edit','class="secondary full" '+(!sel?'disabled':'')));
}
function geo(key,label,min,max){
 return '<label><span>'+label+'</span><input type="number" aria-label="'+({w:'Width',h:'Height',x:'Horizontal',y:'Vertical'})[key]+'" data-geo="'+key+'" min="'+min+'" max="'+max+'"><small>px</small></label>';
}
function syncGeometry(except){
 if(!sel||tab!=='edit')return;
 const r=node(sel).getBoundingClientRect();
 const p=current();
 const values={w:Math.round(r.width),h:Math.round(r.height),x:p.x||0,y:p.y||0};
 panel.querySelectorAll('[data-geo]').forEach(i=>{if(i!==except)i.value=values[i.dataset.geo]});
}
function geometryChange(input,commit){
 if(!sel)return;
 const k=input.dataset.geo;
 if(input.value===''||!commit&&(+input.value<+input.min||+input.value>+input.max)){if(commit)syncGeometry();return}
 const v=clamp(+input.value,+input.min,+input.max);
 const m=input.measure??=startMeasure(sel);
 if(k==='w'||k==='h')setExtent(m,k==='w'?v:null,k==='h'?v:null,null,null);
 else{(state.items[sel]??={})[k]=v;render()}
 syncInputs(commit?null:input);
 if(commit){record(m.old);delete input.measure}
}
function swatches(key){
 return '<div class="color-strip">'+[state.theme.primary,state.theme.green,state.theme.yellow,'#f7b6ca','#dccff9','#c6eae1','#fff1b8','#ffffff','#122442'].map(v=>'<button data-prop="'+key+'" data-swatch="'+v+'" title="'+v+'" style="background:'+v+'" aria-pressed="'+(current()[key]===v)+'"></button>').join('')+'</div>';
}
function inspect(){
 if(!sel)return section('Select an element','<p>Click a heading, photo or box to edit it. Double-click text to type directly on the page.</p>'+btn('layers','Choose from layers','layers','class="secondary full"'));
 if(isVisual(sel))return graphicControls(sel);
 const {el,kind,name,original,parts,parent,group}=defs[sel],p=current(),c=css(el);
 const text=kind==='text',portrait=kind==='portrait',media=kind==='media';
 const ancestors=[];let id=parent;
 while(id){ancestors.unshift(id);id=defs[id].parent}
 let body='<div class="path">'+ancestors.map(k=>'<button data-select="'+k+'">'+esc(defs[k].name)+'</button><span>›</span>').join('')+'</div><div class="label"><h2>'+esc(name)+'</h2>'+btn('remove','Delete','trash','class="danger hot"')+'</div>';
 body+='<div class="tools">'+btn('center','Center','center')+btn('clear','Reset','reset')+'</div>';
 if(group){
  const arr=state.order[group];
  body+='<div class="tools">'+btn('up','Move up','up',arr[0]===sel?'disabled':'')+btn('down','Move down','down',arr.at(-1)===sel?'disabled':'')+'</div>';
 }
 body+=iconShortcut(sel);
 if(portrait)body+='<div class="tools">'+btn('photo','Replace photo','swap')+(p.photo?btn('restore-photo','Original','reset'):'')+'</div>';
 if(defs[sel].added)body+=btn('clone','Duplicate','copy','class="secondary full"');
 let html=section('',body);
 const geometry=section('Size & position','<div class="geometry">'+geo('w','W',24,3000)+geo('h','H',18,18000)+geo('x','X',...limits.x)+geo('y','Y',...limits.y)+'</div>'+btn('fit','Auto size','expand','class="full auto"'));
 if(kind==='custom')html+=geometry;
 if(text||kind==='custom'){
  if(original!=null)html+=section('Content','<textarea data-key="text" aria-label="Content" maxlength="10000">'+esc(p.text??original.trim().replace(/\s+/g,' '))+'</textarea>');
  else if(parts)html+=section('Content',parts.map(({value},i)=>'<textarea data-run="'+i+'" aria-label="Text part '+(i+1)+'" rows="2" maxlength="10000">'+esc(p.runs?.[i]??value.trim().replace(/\s+/g,' '))+'</textarea>').join(''));
  html+=section('Typography',font(c.fontFamily.includes('Georgia')?'Georgia':state.theme.font||'DM Sans')+range('size','Size',parseFloat(c.fontSize))+range('weight','Weight',+c.fontWeight,'')+range('leading','Line height',parseFloat(c.lineHeight)*100/parseFloat(c.fontSize),'%')+opts('align',choices.align,c.textAlign==='start'?'left':c.textAlign)+pigment('ink','Text color',hex(c.color))+swatches('ink'));
 }
 if(kind!=='custom')html+=geometry;
 if(!text&&!portrait&&!media){
  html+=section('Box style','<div class="samples">'+Object.keys(presets).map((n,i)=>'<button data-preset="'+n+'"><span class="sample s'+i+'"></span>'+n+'</button>').join('')+'</div>');
 }
 if(media||portrait||kind==='card'||['about','contact'].includes(sel)){
  const owner=media||portrait?parent:sel,obj=state.items[owner]||{};
  const def=owner==='about'?['Right','Left','Above'][formats.indexOf(state.theme.template)]:'Left';
  html+=section((owner==='contact'?'Cypress':'Image')+' position', '<div data-owner="'+owner+'"><div class="options">'+(owner==='contact'?['Left','Right']:choices.side).map(x=>'<button data-key="side" data-value="'+x+'" aria-pressed="'+((obj.side||def)===x)+'">'+x+'</button>').join('')+'</div>'+(owner!=='contact'&&obj.side!=='Above'&&!(def==='Above'&&!obj.side)?range('column','Image column',obj.column??(owner==='about'?35:37),'%'):'')+'</div>');
 }
 html+=section('Appearance',(portrait?pigment('tint','Portrait halo','#dae8fa'):'')+(['topic','card'].includes(kind)?pigment('accent','Project accent',c.getPropertyValue('--accent').trim()||'#17948c'):'')+pigment('bg','Background',hex(c.backgroundColor))+swatches('bg')+
 range('pad','Padding',parseFloat(c.paddingTop))+range('space','Top margin',parseFloat(c.marginTop)||0)+range('radius','Corners',portrait?50:parseFloat(c.borderTopLeftRadius)||0,portrait?'%':'px',0,portrait?50:100)+range('border','Border',parseFloat(c.borderTopWidth)||0)+pigment('edge','Border color',hex(c.borderTopColor))+range('opacity','Opacity',100,'%')+'<div class="over">Shadow</div>'+opts('shadow',choices.shadow,'None'));
 return html+section('Reuse appearance','<div class="tools">'+btn('copy-style','Copy style','copy')+btn('paste-style','Paste style','clip',styleCopy?'':'disabled')+'</div>')+section('',btn('layers','Arrange layers','layers','class="secondary full"'));
}

function paint(top=true){
 const scroll=panel.scrollTop;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 panel.innerHTML=tab==='design'?designPanel():tab==='layers'?layerPanel():inspect();
 panel.scrollTop=top?0:scroll;
 $('#hint').textContent=tab==='layers'?'Drag the dots to reorder · Click a name to locate':sel?'Drag edges to resize · Delete to remove · Esc for parent':'Click to select · Double-click text to edit · Drag to move';
 syncGeometry();
}
function switchTab(name){
 tab=name;if(tab==='design'){sel='';position()}paint();
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
function syncInputs(except){
 syncGeometry(except);
 panel.querySelectorAll('[data-key]').forEach(input=>{
  if(except===input||input.matches('button'))return;
  const owner=input.closest('[data-owner]')?.dataset.owner;
  const v=(owner?state.items[owner]||{}:current())[input.dataset.key];
  if(v!=null&&input.value!==String(v))input.value=v;
 });
 if(tab==='design')panel.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',paletteKeys.every((k,i)=>state.theme[k]===colors[b.dataset.palette][i])));
}
function update(e,commit=false){
 if(e.target.dataset.geo){geometryChange(e.target,commit);return}
 if(e.target.dataset.run!=null){
  const input=e.target;if(!input.beforeStudio)input.beforeStudio=clone(state);
  const obj=state.items[sel]??={};
  obj.runs??=defs[sel].parts.map(t=>t.value);
  obj.runs[+input.dataset.run]=input.value;
  render();
  if(commit){record(input.beforeStudio);delete input.beforeStudio}
  return;
 }
 const input=e.target,k=input.dataset.key;
 if(!k||input.matches('button'))return;
 let v=input.value;
 if(limits[k]){
  if(!commit&&(v===''||+v<+input.min||+v>+input.max))return;
  v=clamp(Math.round(+v),+input.min,+input.max);
 }else if(pigments.includes(k)){
  if(!v.startsWith('#'))v='#'+v;
  if(!/^#[a-f0-9]{6}$/i.test(v)){if(commit)paint(false);return}
  v=v.toLowerCase();
 }
 if(!input.beforeStudio)input.beforeStudio=clone(state);
 const id=input.closest('[data-owner]')?.dataset.owner||sel;
 const obj=id?(state.items[id]??={}):state.theme;
 obj[k]=v;
 if(k==='gw'&&nativeIcon(id))obj.gh=v;
 render();syncInputs(commit?null:input);
 if(commit){record(input.beforeStudio);delete input.beforeStudio}
}
panel.oninput=e=>update(e);panel.onchange=e=>update(e,true);
function reorder(group,id,index){
 change(()=>{const a=state.order[group];a.splice(a.indexOf(id),1);a.splice(index,0,id)});
 jump(id);
}
panel.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const id=b.closest('.line')?.dataset.id||sel;
 const {do:action,key,value,palette:color,select}=b.dataset;
 if(visualAction(b,id))return;
 if(select)return choose(select,true,false);
 if(action==='remove')return removeItem(id);
 if(action==='restore')return restoreItem(b.dataset.restore);
 if(action==='restore-all')return restoreAll();
 if(action==='fit')return change(()=>{if(state.items[id]){for(const key of ['height','width','x','y'])delete state.items[id][key]}});
 if(action==='center')return centerItem();
 if(action==='copy-style'||action==='paste-style')return transferStyle(action);
 if(action==='text')return editText();
 if(b.dataset.preset)return boxStyle(b.dataset.preset);
 if(b.dataset.swatch)return change(()=>{(state.items[id]??={})[b.dataset.prop]=b.dataset.swatch});
 if(color)return change(()=>Object.assign(state.theme,palette(color)));
 if(key){
  const owner=b.closest('[data-owner]')?.dataset.owner||sel;
  change(()=>{
   const obj=owner?(state.items[owner]??={}):state.theme;obj[key]=value;
   if(key==='ratio'&&value==='Keep'&&['Circle','Ring','Square'].includes(obj.graphic))obj.gh=obj.gw;
   if(key==='pattern'&&obj.graphic==='Dash'&&value!=='Dashed')obj.graphic='Line';
   if(key==='template'&&state.items.about)delete state.items.about.side;
  });
  if(key==='template')w.scrollTo(0,0);
  if(key==='side')jump(sel);
  return;
 }
 if(action==='up'||action==='down'){
  sel=id;const group=defs[id].group;
  reorder(group,id,state.order[group].indexOf(id)+(action==='up'?-1:1));
 }else if(action==='jump')choose(id,false,true);
 else if(action==='clear')change(()=>{
  if(defs[sel].added){
   const {host,type,text}=current();state.items[sel]={host,type,text};
  }else delete state.items[sel]
 });
 else if(action==='reset')change(()=>{state=clone(initial);toast('Original design restored. Undo is available.')});
 else if(action==='load')$('#file').click();
 else if(action==='layers'||action==='edit')switchTab(action);
};
panel.addEventListener('pointerdown',e=>{
 const grip=e.target.closest('.grip');
 if(!grip||e.button!==0)return;
 e.preventDefault();
 const row=grip.closest('.line'),{group,id}=row.dataset;
 layerDrag={row,id,group,idx:state.order[group].indexOf(id),grip};
 grip.setPointerCapture(e.pointerId);
});
panel.addEventListener('pointermove',e=>{
 const m=layerDrag;if(!m)return;
 if(!m.ghost){
  m.ghost=document.createElement('div');m.ghost.className='ghost';m.ghost.textContent=defs[m.id].name;document.body.append(m.ghost);
  m.row.classList.add('dragging');
 }
 m.ghost.style.left=Math.min(innerWidth-m.ghost.offsetWidth-5,e.clientX+12)+'px';m.ghost.style.top=e.clientY-14+'px';
 const list=[...panel.querySelectorAll('.line[data-group="'+m.group+'"]')];
 list.forEach(el=>el.classList.remove('before','after'));
 const box=panel.getBoundingClientRect();
 if(e.clientY>box.bottom-28)panel.scrollTop+=10;
 if(e.clientY<box.top+28)panel.scrollTop-=10;
 const others=list.filter(el=>el!==m.row);
 m.idx=others.filter(el=>e.clientY>el.getBoundingClientRect().top+el.offsetHeight/2).length;
 if(m.idx===others.length)others.at(-1).classList.add('after');else others[m.idx].classList.add('before');
});
function dropped(e){
 const m=layerDrag;if(!m)return;
 layerDrag=null;m.ghost?.remove();sel=m.id;
 if(e.type==='pointercancel')paint(false);
 else reorder(m.group,m.id,m.idx);
}
panel.addEventListener('pointerup',dropped);panel.addEventListener('pointercancel',dropped);

function show(html){
 $('#dialogBody').innerHTML=html;dialog.showModal();
}
document.addEventListener('pointerdown',()=>{if(inline)endText(true)},true);
$('#guide').onclick=()=>show('<h2>Design your portfolio</h2><p><b>Add</b> inserts shapes, icons, text or photos. Drag an image file onto the page to place it. Duplicate a new element with ⌘/Ctrl D.</p><p><b>Design</b> sets the layout, overall colors and type. Choose a palette, click a swatch or type a hex value.</p><p><b>Edit</b> opens when you click the page. Drag a selection or its purple label to move it. Resize boxes from any edge or corner. Double-click text to edit it. Use Box to select an entire project group. Delete removes an item. Find it again in Layers or press Undo.</p><p><b>Layers</b> lets you reorder sections, research groups and papers with the six dots. Use the arrows for smaller moves.</p><p><b>Preview</b> hides the tools. Check both screen sizes for overlap. Press Esc to return.</p><p><b>Export</b> saves a design file. Attach that file to your chat to share your exact choices. This editor never publishes changes.</p>');
$('#close').onclick=()=>dialog.close();
$('#save').onclick=()=>show('<h2>Save your design</h2><p>Download the design file and attach it to your chat. You can also reopen it here. Your public site stays unchanged.</p>'+btn('download','Download design (.json)','load','class="primary full"')+btn('copy','Copy design for chat','copy','class="secondary full"')+(window.portfolioSource?'':btn('offline','Download offline editor (.html)','load','class="full secondary"'))+btn('open','Open design file','export','class="full secondary"')+'<p class="sub">Changes are stored in this browser when available. Download a file to keep each version.</p>');
$('#dialogBody').onclick=async e=>{
 const op=e.target.closest('button')?.dataset.do;
 if(!op)return;
 if(op==='offline')return offline(e.target.closest('button'));
 const json=JSON.stringify(state,null,2);
 if(op==='open'){$('#file').click();return}
 if(op==='download'){
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  link.download='Shadi-design-'+new Date().toISOString().slice(0,19).replace(/[T:]/g,'-')+'.json';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),20000);dialog.close();toast('Attach the downloaded JSON file to your chat.');
 }
 if(op==='copy'){
  try{await navigator.clipboard.writeText(JSON.stringify(state));dialog.close();toast('Design copied. Paste it into your chat.')}
  catch{const area=document.createElement('textarea');area.value=JSON.stringify(state);area.readOnly=true;$('#dialogBody').append(area);area.select()}
 }
};
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 dialog.close();
 try{
  if(file.size>24000000)throw Error();
  const data=validate(JSON.parse(await file.text()));
  sel='';tab='design';change(()=>state=data);paint();toast('Design opened');
 }catch{toast('Choose a JSON design exported from this studio.')}
 e.target.value='';
};
$('#undo').onclick=()=>undo(false);$('#redo').onclick=()=>undo(true);
$('#preview').onclick=setView;
for(const key of ['desktop','phone'])$('#'+key).onclick=()=>{
 const anchor=sel||d.elementFromPoint(w.innerWidth/2,w.innerHeight*.35)?.closest('[data-studio]')?.dataset.studio;
 const nearTop=w.scrollY<30;
 phone=key==='phone';resize();
 if(anchor&&!nearTop)jump(anchor);
 if(tab==='edit')paint(false);
};
document.addEventListener('keydown',keys);
new ResizeObserver(resize).observe($('#stage'));
resize();
// Open this browser's draft as a full-size, read-only preview.
const showDraft=new URLSearchParams(location.search).get('show')==='design';
if(showDraft){
 document.title='Shadi Nourriz — HCI Researcher';
 document.body.classList.add('viewing');
 document.querySelector('header').style.display='none';
 phone=false;
 view=true;
 resize();
}
frame.onload=()=>{
 if(!frame.contentDocument?.querySelector('#about'))return;
 d=frame.contentDocument;w=frame.contentWindow;register();state=clone(initial);
 try{const saved=localStorage.getItem(storageKey);if(saved)state=validate(JSON.parse(saved));else if(window.portfolioSeed)state=validate(window.portfolioSeed.design)}catch{}
 if(showDraft){
  d.documentElement.classList.add('previewing');
  connect();
  render();resize();
  w.addEventListener('resize',()=>{clearTimeout(resizeQueue);resizeQueue=setTimeout(render,80)});
  w.dispatchEvent(new w.Event('portfolio-entry'));
  return;
 }
 connect();render();paint();persist();resize();focusInterestIcon();
};
if(window.portfolioSource)frame.srcdoc=window.portfolioSource;
else frame.src='../index.html?v=lace-1'+(showDraft?'&draft=1':'');

// Package the current draft with this editor, fonts and media for local use.
async function offline(button){
 const label=button.innerHTML;
 button.disabled=true;button.textContent='Preparing file…';
 try{
  const read=async path=>{
   const r=await fetch(path);if(!r.ok)throw Error(path);return r.text();
  };
  const asset=async path=>{
   const r=await fetch(path);if(!r.ok)throw Error(path);
   const blob=await r.blob();
   return new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);
   });
  };
  let [page,editor,fontCSS,siteCSS,demos,siteJS,editorCSS,editorJS,tree]=await Promise.all([
   read('../index.html'),read('index.html?v=lace-1'),read('../assets/fonts.css'),read('../style.css'),read('../demos.css'),read('../script.js'),read('studio.css?v=lace-1'),read('studio.js?v=lace-1'),asset('../assets/sarv.webp')
  ]);
  const files=[...new Set([...page.matchAll(/(?:href|src|srcset|poster)="(\.\.\/static\/[^"#]+)(?:#still)?"/g)].map(a=>a[1]))];
  const images=await Promise.all(files.map(file=>asset('../'+file)));
  siteCSS=siteCSS.replace('@import url("demos.css");',()=>demos).replace('assets/sarv.webp',tree);
  const script=body=>'<scr'+'ipt>'+body+'</scr'+'ipt>';
  page=page.replace(/<link href="assets\/fonts.css"[^>]*><link href="style.css[^>]*>/,()=>'<style>'+fontCSS+siteCSS+'</style>')
   .replace(/<script defer="" src="script.js[^>]*><\/script>/,'')
   .replace('</body>',()=>script(siteJS)+'</body>')
   .replace('img[src*=privacy]','#privacy img');
  files.forEach((file,i)=>page=page.replaceAll(file,images[i]));
  const seed={key:'.'+Date.now(),design:state};
  const elementsJS=await read('elements.js?v=lace-1');
  const data='window.portfolioSeed='+JSON.stringify(seed)+';window.portfolioSource='+JSON.stringify(page)+';';
  editor=editor.replace(/<link rel="stylesheet" href="\.\.\/assets\/fonts.css">/,'')
   .replace('<link rel="stylesheet" href="studio.css?v=lace-1">',()=>'<style>'+fontCSS+editorCSS+'</style>')
   .replace('<script src="elements.js?v=lace-1"></script>',()=>script(elementsJS))
   .replace('<script src="studio.js?v=lace-1"></script>',()=>script(data.replaceAll('<','\\u003c'))+script(editorJS.replaceAll('</script>','<\\/script>')));
  const link=document.createElement('a');
  link.download='Shadi-Portfolio-Studio.html';link.href=URL.createObjectURL(new Blob([editor],{type:'text/html;charset=utf-8'}));
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  dialog.close();toast('Open the HTML file in your browser to edit offline.');
 }catch(err){console.error(err);dialog.close();toast('Could not bundle the editor. Please download the JSON design instead.')}
 finally{button.innerHTML=label;button.disabled=false}
}
