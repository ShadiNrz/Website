'use strict';
const $=s=>document.querySelector(s), frame=$('#canvas'), panel=$('#panel'), dialog=$('#dialog');
const paths={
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
const limits={width:[15,135],size:[10,86],weight:[200,900],radius:[0,100],pad:[0,95],x:[-520,520],y:[-400,400],space:[-40,140],leading:[95,230],border:[0,8],column:[24,57],gap:[0,90],max:[780,1500],scale:[75,135]};
const choices={align:['left','center','right'],font:fonts,side:['Left','Right','Above'],shadow:['None','Soft','Lifted'],template:formats};
const pigments=[...paletteKeys,'bg','ink','edge','accent','tint'];
const storageKey='shadi.portfolio.studio.1'+(window.portfolioSeed?.key||'');
const defs={},groups={},historyBack=[],historyFwd=[];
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
 all('main h1,main h2,main h3,main h4,main p,main summary,.socials a,.contact-links a,.button,.text-link,.tags span,.award,.paper-link,.related,figcaption,.nav-links a,footer p').forEach(e=>{
  if(e.closest('.sr-only,.spark-movie,.reddit-film')||e.classList.contains('sr-only'))return;
  add(e,e.matches('h1,h2,h3,h4')?'Heading':e.matches('.tags span,.award')?'Label':e.matches('a,summary')?'Link':'Text','text');
 });
 all('h1 span,#interests-title span').forEach(e=>add(e,'Highlighted text','text'));
 for(const item of Object.values(defs)){
  item.parent=item.el.parentElement.closest('[data-studio]')?.dataset.studio;
  if(item.kind==='text'&&item.el.children.length===0)item.original=item.el.textContent;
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
   else if(k==='text'&&id&&defs[id].original!=null&&typeof v==='string')target.text=v.slice(0,10000);
   else throw Error();
  }
 }
 read(o.theme,out.theme);
 for(const [id,props] of Object.entries(o.items)){
  if(!Object.hasOwn(defs,id))throw Error();
  read(props,out.items[id]={},id);
 }
 return out;
}
function persist(){
 const status=$('#status');
 try{localStorage.setItem(storageKey,JSON.stringify(state));status.textContent='Saved locally';status.className='ok'}
 catch{status.textContent='Session only';status.className=''}
 $('#undo').disabled=!historyBack.length;$('#redo').disabled=!historyFwd.length;
}
function record(old){
 if(JSON.stringify(old)===JSON.stringify(state))return;
 historyBack.push(old);if(historyBack.length>100)historyBack.shift();
 historyFwd.length=0;persist();
}
function change(fn,rebuild=true){
 const old=clone(state);fn();record(old);render();if(rebuild)paint(false);
}
function undo(redo){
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
function render(){
 let rules=themeRules(state.theme);
 for(const [k,ids] of Object.entries(state.order)){
  const parent=node(ids[0]).parentNode;
  const prev=[...parent.children].filter(e=>ids.includes(e.dataset.studio));
  if(prev.some((e,i)=>e!==node(ids[i])))ids.forEach(id=>parent.append(node(id)));
 }
 for(const {el,id,kind,base,original} of Object.values(defs)){
  const p=state.items[id]||{},q='[data-studio="'+id+'"]';
  if(el.style.cssText||base)el.style.cssText=base;
  if(original!=null&&el.textContent!==(p.text??original))el.textContent=p.text??original;
  rules+=layout(id,p);
  if(!Object.keys(p).length)continue;
  const st=el.style;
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
   st.width=p.width+'%';st.maxWidth='none';st.marginInline='auto';
   if(p.width>100){st.marginInline=(100-p.width)/2+'%';st.justifySelf='start'}
   if(kind==='portrait')rules+='@media(max-width:800px){.headshot{max-width:280px}}';
   if(kind==='media')rules+=q+' .paper-image-link img{height:calc(clamp(176px,17vw,255px)*'+(p.width/100)+')}';
  }
  if(p.x||p.y){st.translate=(p.x||0)+'px '+(p.y||0)+'px';if(css(el).position==='static')st.position='relative';if(kind!=='header')st.zIndex='1'}
  if(kind==='text'&&el.matches('span,a,small')&&(p.x||p.y||p.width||p.pad)&&css(el).display==='inline')st.display='inline-block';
 }
 if(styles.textContent!==rules)styles.textContent=rules;
 if(w.studioSections)w.studioSections.sort((a,b)=>state.order.sections.indexOf(a.id)-state.order.sections.indexOf(b.id));
 if(w.updateNavigation)w.updateNavigation();
 position();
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
 if(!id)return;
 const el=node(id);
 if(el.closest('details')&&!el.matches('summary'))el.closest('details').open=true;
 if(el.hidden&&el.matches('.publication'))query('.filter[data-filter="all"]').click();
 el.scrollIntoView({block:el.offsetHeight>w.innerHeight*.64?'start':'center',behavior:'instant'});
 position();
}
function choose(id,show=true,scroll=false){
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
function position(){
 if(!overlay)return;
 overlay.hidden=!sel||view;
 if(overlay.hidden)return;
 const r=fit(overlay,node(sel));
 if(!r.height||r.bottom<0||r.top>w.innerHeight){overlay.hidden=true;return}
 const label=overlay.firstElementChild;
 label.textContent=defs[sel].name;
 label.style.top=r.top<30?'1px':'-25px';
 label.style.left=Math.min(0,w.innerWidth-r.left-190)+'px';
 overlay.dataset.type=defs[sel].kind;
 overlay.style.setProperty('--handle',Math.max(11,9/scale)+'px');
}
function maxWidth(id){return ['portrait','media'].includes(defs[id].kind)?135:100}
function widthNow(el){
 const p=el.parentElement,c=css(p);
 let basis=p.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);
 if(c.display==='grid'){
  const cols=c.gridTemplateColumns.split(' ').map(parseFloat);
  if(cols.length>1){
   const r=el.getBoundingClientRect(), b=p.getBoundingClientRect();
   let offset=r.left-b.left-parseFloat(c.paddingLeft)-(state.items[el.dataset.studio]?.x||0);
   for(const v of cols){if(offset<v){basis=v;break}offset-=v+(parseFloat(c.columnGap)||0)}
  }
 }
 return Math.round(clamp(100*el.offsetWidth/basis,15,100));
}
function begin(e){
 if(view||e.button!==0)return;
 const handle=e.target.closest('[data-handle]')?.dataset.handle;
 if(!handle&&e.target.closest('summary,.filter,.menu-toggle,.nav-links a[href^="#"],.brand'))return;
 const id=handle?sel:e.target.closest('[data-studio]')?.dataset.studio;
 if(!id)return;
 if(e.pointerType==='touch'&&!handle)return;
 e.preventDefault();hover.hidden=true;
 const el=node(id),r=el.getBoundingClientRect(),props=state.items[id]||{};
 const mode=handle||'move';
 motion={id,mode,sx:e.clientX,sy:e.clientY,old:clone(state),x:props.x||0,y:props.y||0,width:props.width||widthNow(el),size:parseFloat(css(el).fontSize),rect:r};
 e.target.setPointerCapture?.(e.pointerId);
}
function move(e){
 if(view)return;
 if(!motion){
  const hit=e.target.closest('[data-studio]');
  hover.hidden=!hit||hit.dataset.studio===sel||!!e.target.closest('summary,.filter,.nav-links a[href^="#"],.brand');
  if(!hover.hidden)fit(hover,hit);
  return;
 }
 const m=motion,dx=e.clientX-m.sx,dy=e.clientY-m.sy;
 if(!m.active&&Math.hypot(dx,dy)<3)return;
 if(!m.active){
  m.active=true;sel=m.id;tab='edit';
  query('body').classList.add('adjusting');
  paint();
 }
 const p=state.items[sel]??={},r=m.rect;
 if(m.mode==='move'){
  const x=clamp(Math.round(m.x+dx),Math.max(-520,Math.floor(m.x-r.left)),Math.min(520,Math.ceil(m.x+w.innerWidth-r.right)));
  p.x=Math.abs(x)<4?0:x;
  p.y=clamp(Math.round(m.y+dy),-400,400);if(Math.abs(p.y)<4)p.y=0;
 }else if(m.mode==='corner'&&defs[sel].kind==='text'){
  p.size=clamp(Math.round(m.size+Math.max(-70,(Math.abs(dx)>Math.abs(dy)?dx:dy)/3)),...limits.size);
 }else{
  const delta=m.mode==='left'?-dx:(m.mode==='corner'&&Math.abs(dy)>Math.abs(dx)?dy:dx);
  p.width=clamp(Math.round(m.width*(1+delta*(defs[sel].kind==='text'?1:2)/Math.max(1,r.width))),15,maxWidth(sel));
 }
 render();syncInputs();
}
function finish(e){
 if(!motion)return;
 const m=motion;motion=null;
 d.body.classList.remove('adjusting');
 if(m.active){record(m.old);paint(false);position()}
 else choose(m.id);
}
function connect(){
 styles=d.createElement('style');d.head.append(styles);
 const getSections=d.createElement('script');
 getSections.textContent="if(typeof sections!=='undefined')window.studioSections=sections";
 d.body.append(getSections);getSections.remove();
 const editor=d.createElement('style');
 editor.textContent=`
 html:not(.previewing){scroll-behavior:auto;overflow-x:clip}
 html:not(.previewing) [data-studio]{cursor:grab;user-select:none}
 html:not(.previewing) :is(.filter,summary,.nav-links a[href^="#"],.brand){cursor:pointer}
 .adjusting *{cursor:grabbing!important}
 #selection-box,#hover-box{position:fixed;outline:2px solid #6950ee;z-index:300;pointer-events:none;border-radius:2px}
 #hover-box{outline:1.5px dashed #795cff;background:#795cff06;z-index:200}
 #selection-box b{position:absolute;display:block;max-width:210px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;background:#6046df;color:white;pointer-events:auto;font:600 13px/24px "DM Sans";padding:0 9px;border-radius:5px 5px 0 0;cursor:grab;touch-action:none}
 #selection-box i{position:absolute;pointer-events:auto;border:2px solid #6046df;background:white;width:var(--handle);height:var(--handle);border-radius:3px;cursor:ew-resize;top:50%;right:0;translate:45% -50%;touch-action:none}
 #selection-box i[data-handle=left]{right:auto;left:0;translate:-45% -50%}
 #selection-box i[data-handle=corner]{top:100%;cursor:nwse-resize;width:calc(var(--handle) + 3px);height:calc(var(--handle) + 3px)}
 #selection-box[data-type=section] i,#selection-box[data-type=header] i{translate:0 -50%}
 html.previewing :is(#hover-box,#selection-box){display:none!important}
 `;
 d.head.append(editor);
 hover=d.createElement('div');hover.id='hover-box';hover.hidden=true;
 overlay=d.createElement('div');overlay.id='selection-box';overlay.hidden=true;
 overlay.innerHTML='<b data-handle="move"></b><i data-handle="left"></i><i data-handle="right"></i><i data-handle="corner"></i>';
 d.body.append(hover,overlay);
 d.addEventListener('pointerdown',begin,true);d.addEventListener('pointermove',move,true);
 d.addEventListener('pointerup',finish,true);d.addEventListener('pointercancel',finish,true);
 d.addEventListener('pointerleave',()=>hover.hidden=true);
 d.addEventListener('dragstart',e=>{if(!view)e.preventDefault()});
 d.addEventListener('click',e=>{
  const a=e.target.closest('a'),id=e.target.closest('[data-studio]')?.dataset.studio;
  if(e.target.closest('#selection-box')||e.target===d.body||e.target===d.documentElement)return;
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
 w.addEventListener('scroll',()=>{hover.hidden=true;position()},{passive:true});
 w.addEventListener('resize',position);
 new ResizeObserver(position).observe(d.body);
 d.addEventListener('keydown',keys);
}
function setView(){
 view=!view;
 document.body.classList.toggle('viewing',view);
 d.documentElement.classList.toggle('previewing',view);
 $('#preview').innerHTML=icon(view?'edit':'eye')+'<span>'+(view?'Edit':'Preview')+'</span>';
 $('#preview').title=view?'Return to editor':'Preview';
 $('#preview').setAttribute('aria-label',$('#preview').title);
 if(!view)query('dialog[open]')?.close();
 const anchor=d.elementFromPoint(w.innerWidth/2,w.innerHeight*.4)?.closest('[data-studio]')?.dataset.studio;
 resize();position();
 if(anchor&&w.scrollY>40)jump(anchor);
}
function keys(e){
 if(e.target.matches('input,textarea,select,[contenteditable]')||dialog.open||query('dialog[open]'))return;
 if(e.key==='Escape'){
  if(view)setView();else choose('');
 }else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();undo(e.shiftKey);
 }else if(sel&&!view&&e.key.startsWith('Arrow')){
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
 return section('Layout','<div class="presets">'+formats.map((x,i)=>'<button data-key="template" data-value="'+x+'" aria-pressed="'+(t.template===x)+'">'+thumb(i)+x+'</button>').join('')+'</div>')+
 section('Color palette','<div class="swatches">'+Object.entries(colors).map(([n,cs])=>'<button data-palette="'+n+'" aria-pressed="'+paletteKeys.every((k,i)=>t[k]===cs[i])+'">'+cs.slice(0,3).map(c=>'<i style="background:'+c+'"></i>').join('')+n+'</button>').join('')+'</div>'+
 ['Primary','Research green','Research yellow','Research background','Page','Headings','Body text'].map((name,i)=>pigment(paletteKeys[i],name)).join(''))+
 section('Typography',font('DM Sans')+range('scale','Text scale',100,'%'))+
 section('Page & project boxes',range('max','Max width',1140)+range('radius','Corners',t.template==='Original'?20:t.template==='Centered'?30:2,'px',0,55)+range('gap','Box gap',30))+
 section('',btn('load','Open design','load','class="secondary full"')+btn('reset','Reset entire design','reset','class="full"'));
}
function layerPanel(){
 return section('Arrange layers','<p>Drag the six dots to reorder within each list. Click a name to find it on the page.</p>')+Object.entries(groups).map(([k,g])=>section(g.name,state.order[k].map((id,i,a)=>'<div class="line '+(sel===id?'active':'')+'" data-id="'+id+'" data-group="'+k+'"><button class="grip" title="Drag to reorder">'+icon('grip')+'</button>'+btn('jump','<span>'+esc(defs[id].name)+'</span>','','class="pick" title="'+esc(defs[id].name)+'"')+btn('up','','up','title="Move up" '+(!i?'disabled':''))+btn('down','','down','title="Move down" '+(i===a.length-1?'disabled':''))+'</div>').join(''))).join('')+section('',btn('edit','Edit selection','edit','class="secondary full" '+(!sel?'disabled':'')));
}
function inspect(){
 if(!sel)return section('Select an element','<p>Click any heading, image or project box on your page. Drag it to move, or pull a handle to resize.</p>'+btn('layers','Choose from layers','layers','class="secondary full"'));
 const {el,kind,name,original,parent,group}=defs[sel],p=current(),c=css(el);
 const text=kind==='text',portrait=kind==='portrait',media=kind==='media';
 const ancestors=[];let id=parent;
 while(id){ancestors.unshift(id);id=defs[id].parent}
 let body='<div class="path">'+ancestors.map(k=>'<button data-select="'+k+'">'+esc(defs[k].name)+'</button><span>›</span>').join('')+'</div><h2>'+esc(name)+'</h2>';
 if(group){
  const arr=state.order[group];
  body+='<div class="tools">'+btn('up','Move up','up',arr[0]===sel?'disabled':'')+btn('down','Move down','down',arr.at(-1)===sel?'disabled':'')+'</div>';
 }
 body+=btn('clear','Reset this element','reset','class="full"');
 let html=section('',body);
 if(text){
  html+=section('Typography',font(c.fontFamily.includes('Georgia')?'Georgia':state.theme.font||'DM Sans')+range('size','Size',parseFloat(c.fontSize))+range('weight','Weight',+c.fontWeight,'')+range('leading','Line height',parseFloat(c.lineHeight)*100/parseFloat(c.fontSize),'%')+opts('align',choices.align,c.textAlign==='start'?'left':c.textAlign)+pigment('ink','Text color',hex(c.color)));
  if(original!=null)html+=section('Content','<textarea data-key="text" aria-label="Content" maxlength="10000">'+esc(p.text??original.trim().replace(/\s+/g,' '))+'</textarea>');
 }
 if(media||portrait||kind==='card'||['about','contact'].includes(sel)){
  const owner=media||portrait?parent:sel,obj=state.items[owner]||{};
  const def=owner==='about'?['Right','Left','Above'][formats.indexOf(state.theme.template)]:'Left';
  html+=section((owner==='contact'?'Cypress':'Image')+' position', '<div data-owner="'+owner+'"><div class="options">'+(owner==='contact'?['Left','Right']:choices.side).map(x=>'<button data-key="side" data-value="'+x+'" aria-pressed="'+((obj.side||def)===x)+'">'+x+'</button>').join('')+'</div>'+(owner!=='contact'&&obj.side!=='Above'&&!(def==='Above'&&!obj.side)?range('column','Image column',obj.column??(owner==='about'?35:37),'%'):'')+'</div><span class="sub">Side-by-side layouts apply on desktop.</span>');
 }
 html+=section('Size & position',range('width','Width',widthNow(el),'%',15,maxWidth(sel))+range('x','Horizontal',0)+range('y','Vertical',0)+range('space','Top margin',parseFloat(c.marginTop)||0)+'<span class="sub">Arrow keys move by 1 px. Hold Shift for 10 px.</span>');
 html+=section('Appearance',(portrait?pigment('tint','Portrait halo','#dae8fa'):'')+(['topic','card'].includes(kind)?pigment('accent','Project accent',c.getPropertyValue('--accent').trim()||'#17948c'):'')+pigment('bg','Background',hex(c.backgroundColor))+
 range('pad','Padding',parseFloat(c.paddingTop))+range('radius','Corners',portrait?50:parseFloat(c.borderTopLeftRadius)||0,portrait?'%':'px',0,portrait?50:100)+range('border','Border',parseFloat(c.borderTopWidth)||0)+pigment('edge','Border color',hex(c.borderTopColor))+'<div class="over">Shadow</div>'+opts('shadow',choices.shadow,'None'));
 return html+section('',btn('layers','Arrange layers','layers','class="secondary full"'));
}
function paint(top=true){
 const scroll=panel.scrollTop;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 panel.innerHTML=tab==='design'?designPanel():tab==='layers'?layerPanel():inspect();
 panel.scrollTop=top?0:scroll;
 $('#hint').textContent=tab==='layers'?'Drag the dots in Layers to change the order':sel?'Drag to move · Pull handles to resize · Esc to deselect':'Click to edit · Drag to move · Pull a corner to resize';
}
function switchTab(name){
 tab=name;if(tab==='design'){sel='';position()}paint();
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
function syncInputs(except){
 panel.querySelectorAll('[data-key]').forEach(input=>{
  if(except===input||input.matches('button'))return;
  const owner=input.closest('[data-owner]')?.dataset.owner;
  const v=(owner?state.items[owner]||{}:current())[input.dataset.key];
  if(v!=null&&input.value!==String(v))input.value=v;
 });
 if(tab==='design')panel.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',paletteKeys.every((k,i)=>state.theme[k]===colors[b.dataset.palette][i])));
}
function update(e,commit=false){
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
 if(select)return choose(select,true,true);
 if(color)return change(()=>Object.assign(state.theme,palette(color)));
 if(key){
  const owner=b.closest('[data-owner]')?.dataset.owner||sel;
  change(()=>{
   const obj=owner?(state.items[owner]??={}):state.theme;obj[key]=value;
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
 else if(action==='clear')change(()=>{delete state.items[sel]});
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
$('#guide').onclick=()=>show('<h2>Design your portfolio</h2><p><b>Design</b> sets the layout, overall colors and type. Choose a palette, click a swatch or type a hex value.</p><p><b>Edit</b> opens when you click the page. Drag a selection or its purple label to move it. The side handles adjust width. The corner changes font size for text. Click a parent name to style its whole box.</p><p><b>Layers</b> lets you reorder sections, research groups and papers with the six dots. Use the arrows for smaller moves.</p><p><b>Preview</b> hides the tools. Check both screen sizes for overlap. Press Esc to return.</p><p><b>Export</b> saves a design file. Attach that file to your chat to share your exact choices. This editor never publishes changes.</p>');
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
  if(file.size>2000000)throw Error();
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
frame.onload=()=>{
 if(!frame.contentDocument?.querySelector('#about'))return;
 d=frame.contentDocument;w=frame.contentWindow;register();state=clone(initial);
 try{const saved=localStorage.getItem(storageKey);if(saved)state=validate(JSON.parse(saved));else if(window.portfolioSeed)state=validate(window.portfolioSeed.design)}catch{}
 connect();render();paint();persist();resize();
};
if(window.portfolioSource)frame.srcdoc=window.portfolioSource;
else frame.src='../index.html?v=research-4';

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
   read('../index.html'),read('index.html'),read('../assets/fonts.css'),read('../style.css'),read('../demos.css'),read('../script.js'),read('studio.css'),read('studio.js'),asset('../assets/sarv.webp')
  ]);
  const files=[...new Set([...page.matchAll(/(?:href|src|srcset)="(\.\.\/static\/[^"#]+)(?:#still)?"/g)].map(a=>a[1]))];
  const images=await Promise.all(files.map(file=>asset('../'+file)));
  siteCSS=siteCSS.replace('@import url("demos.css");',()=>demos).replace('assets/sarv.webp',tree);
  const script=body=>'<scr'+'ipt>'+body+'</scr'+'ipt>';
  page=page.replace(/<link href="assets\/fonts.css"[^>]*><link href="style.css[^>]*>/,()=>'<style>'+fontCSS+siteCSS+'</style>')
   .replace(/<script defer="" src="script.js[^>]*><\/script>/,'')
   .replace('</body>',()=>script(siteJS)+'</body>')
   .replace('img[src*=privacy]','#privacy img');
  files.forEach((file,i)=>page=page.replaceAll(file,images[i]));
  const seed={key:'.'+Date.now(),design:state};
  const data='window.portfolioSeed='+JSON.stringify(seed)+';window.portfolioSource='+JSON.stringify(page)+';';
  editor=editor.replace(/<link rel="stylesheet" href="\.\.\/assets\/fonts.css">/,'')
   .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>'+fontCSS+editorCSS+'</style>')
   .replace('<script src="studio.js"></script>',()=>script(data.replaceAll('<','\\u003c'))+script(editorJS.replaceAll('</script>','<\\/script>')));
  const link=document.createElement('a');
  link.download='Shadi-Portfolio-Studio.html';link.href=URL.createObjectURL(new Blob([editor],{type:'text/html;charset=utf-8'}));
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  dialog.close();toast('Open the HTML file in your browser to edit offline.');
 }catch(err){console.error(err);dialog.close();toast('Could not bundle the editor. Please download the JSON design instead.')}
 finally{button.innerHTML=label;button.disabled=false}
}
