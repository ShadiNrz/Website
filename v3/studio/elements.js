'use strict';
// Library entries are local, named vectors. Imported designs only reference these names.
const shapes={
 Circle:'M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2Z',
 Square:'M2 2H98V98H2Z',
 Rectangle:'M10 2H90Q98 2 98 10V90Q98 98 90 98H10Q2 98 2 90V10Q2 2 10 2Z',
 Oval:'M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2Z',
 Triangle:'M50 2 98 98H2Z',
 Diamond:'M50 2 98 50 50 98 2 50Z',
 Hexagon:'M26 4H74L98 50 74 96H26L2 50Z',
 Star:'M50 2 64 34 98 38 72 61 80 96 50 77 20 96 28 61 2 38 36 34Z',
 Heart:'M50 94C33 78 2 60 2 31C2 4 33-6 50 18C67-6 98 4 98 31C98 60 67 78 50 94Z',
 Sparkle:'M50 1Q56 44 99 50Q56 56 50 99Q44 56 1 50Q44 44 50 1Z',
 Arch:'M2 98V50A48 48 0 0 1 98 50V98Z',
 Bubble:'M18 4H82Q98 4 98 20V64Q98 80 82 80H44L18 98V80Q2 80 2 64V20Q2 4 18 4Z',
 Ring:'M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2Z M50 14A36 36 0 1 1 50 86A36 36 0 1 1 50 14Z',
 Plus:'M39 2H61V39H98V61H61V98H39V61H2V39H39Z',
 Line:'M1 50H99',
 Arrow:'M1 50H98M86 10 98 50 86 90',
 Wave:'M1 50Q13 2 25 50T49 50T73 50T99 50',
 Dash:'M1 50H99'
};
const symbols={
 Search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
 Research:'M9 3h6M10 3v6L3 20q0 1 2 1h14q2 0 2-1L14 9V3M7 14h10',
 Book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
 Graduate:'M2 9 12 4l10 5-10 5L2 9ZM6 11v6q6 5 12 0v-6M22 9v7',
 Work:'M3 7h18v14H3zM8 7V3h8v4M3 12q9 4 18 0M12 12v3',
 Document:'M6 2h8l5 5v15H5V2zM14 2v6h5M8 12h8M8 16h6',
 Chart:'M3 3v18h18M7 16l5-7 4 3 5-7M17 5h4v4',
 People:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-2q0-5 8-5t8 5v2M17 5a4 4 0 0 1 0 7M19 15q3 1 3 5',
 Chat:'M6 4h12q4 0 4 4v6q0 4-4 4H9l-5 4v-5Q2 16 2 14V8q0-4 4-4ZM7 10h10M7 14h6',
 Mail:'M2 5h20v14H2zM2 6l10 8L22 6',
 Link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
 Globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20',
 Pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 Award:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM8 15l-1 7 5-3 5 3-1-7',
 Calendar:'M3 5h18v16H3zM3 10h18M8 2v6M16 2v6M8 14h2M14 14h2M8 17h2',
 Camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 Idea:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 21h4M12 17v-6M9 9l3 2 3-2',
 Pencil:'M3 21l1-5L17 3l4 4L8 20ZM14 6l4 4',
 Code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
 Bot:'M3 8h18v12H3zM12 8V3M10 3h4M8 12v2M16 12v2M9 17h6M1 11v6M23 11v6',
 Leaf:'M20 3Q19 19 8 19C0 18 1 8 9 7Q17 6 20 3ZM3 22l12-11',
 Care:'M12 21C5 16 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-3 8-10 13ZM6 12h4l2-3 2 5 1-2h3',
 Sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
 Check:'M4 12l5 5L20 6',
 External:'M9 4H4v16h16v-5M10 14 21 3M13 3h8v8',
 Download:'M12 2v14m-5-5 5 5 5-5M3 16v5h18v-5',
 Music:'M9 17V6l12-3v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 Bookmark:'M6 3h12v18l-6-5-6 5z',
 Shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
 Clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2'
};
const shapeNames=Object.keys(shapes),symbolNames=Object.keys(symbols),lines=['Line','Arrow','Wave','Dash'];
const isArtwork=type=>['Shape','Icon','Image'].includes(type);
const isVisual=id=>['graphic','nativeIcon'].includes(defs[id]?.kind);
const floating=id=>defs[id]?.kind==='graphic';
const nativeIcon=id=>defs[id]?.kind==='nativeIcon';
function glyph(name,size=24){
 if(shapes[name]){
  const stroke=lines.includes(name);
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100" aria-hidden="true"><path d="'+shapes[name]+'" fill-rule="evenodd" '+(stroke?'fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" '+(name==='Dash'?'stroke-dasharray="11 11"':''):'fill="currentColor"')+'/></svg>';
 }
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[name]+'"/></svg>';
}
function nextExtra(){
 let i=1;while(state.items['extra'+i])i++;
 return 'extra'+i;
}
function libraryTiles(names,type){
 return names.map(n=>'<button data-art="'+type+'" data-name="'+n+'" title="'+n+'">'+glyph(n,26)+'<span>'+n+'</span></button>').join('');
}
function shortcuts(){
 return '<div class="shortcut-grid">'+libraryTiles(['Circle'],'Shape')+
 '<button data-menu="Shapes">'+glyph('Triangle')+'Shapes</button><button data-menu="Icons">'+glyph('Leaf')+'Icons</button><button data-pick="new">'+glyph('Camera')+'Image</button></div>';
}
function library(tab='All',replace=''){
 const editing=!!replace, only=editing?(nativeIcon(replace)?'Icons':current().type+'s'):'';
 const group=(title,items)=>'<div class="bucket" data-section="'+title+'"><h3>'+title+'</h3><div class="tile-grid">'+items+'</div></div>';
 const insert=['Heading','Text','Box'].map((t,i)=>'<button data-insert="'+t+'">'+icon(['text','edit','box'][i],23)+t+'</button>').join('');
 show('<div class="library"><h2>'+(editing?'Replace '+(only==='Icons'?'icon':'shape'):'Add an element')+'</h2>'+
  '<input type="search" placeholder="Search elements" aria-label="Search elements">'+
  (editing?'':'<div class="library-tabs">'+['All','Shapes','Icons','Content'].map(t=>'<button data-cat="'+t+'">'+t+'</button>').join('')+'</div>')+
  '<div class="library-items">'+(!editing?group('Content',insert+'<button data-pick="new">'+glyph('Camera')+'Image</button>'):'')+
  (only!=='Icons'?group('Shapes',libraryTiles(shapeNames,'Shape')):'')+
  (only!=='Shapes'?group('Icons',libraryTiles(symbolNames,'Icon')):'')+
  '<p id="empty-art" hidden>No matches. Try another name.</p></div></div>');
 const root=$('.library'),search=root.querySelector('input');
 function filter(){
  const term=search.value.toLowerCase().trim();
  root.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===tab));
  let matches=0;
  root.querySelectorAll('.bucket').forEach(group=>{
   let count=0;
   group.querySelectorAll('button').forEach(b=>{
    b.hidden=!(b.textContent.toLowerCase().includes(term)||group.dataset.section.toLowerCase().includes(term));
    if(!b.hidden)count++;
   });
   group.hidden=!count||(!term&&tab!=='All'&&tab!==group.dataset.section);
   if(!group.hidden)matches+=count;
  });
  root.querySelector('.library-items').scrollTop=0;
  $('#empty-art').hidden=matches>0;
 }
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.cat){tab=b.dataset.cat;search.value='';filter();return}
  dialog.close();
  if(b.dataset.insert)addElement(b.dataset.insert);
  else if(b.dataset.pick)pickPhoto();
  else if(editing)swapGraphic(replace,b.dataset.name);
  else createGraphic(b.dataset.art,b.dataset.name);
 };
 search.oninput=filter;filter();
}
function registerIcons(){
 const list=all('.eyebrow svg,.socials svg,.contact-links svg,main a svg,.nav-links a svg,footer a svg').filter(el=>!el.closest('.spark-movie,.reddit-film'));
 list.forEach((el,i)=>{
  const eyebrow=el.closest('.eyebrow');
  const label=eyebrow?.textContent.trim()||el.closest('a')?.textContent.trim().replace(/\s+/g,' ').slice(0,32)||'Link';
  const key=el.closest('#interests')?'interests-icon':eyebrow?'work-icon':'icon-'+i;
  add(el,label+' icon','nativeIcon',key);
  const item=defs[key];
  item.label=label;
  item.originalSVG=el.innerHTML;
  item.viewBox=el.getAttribute('viewBox');
  item.defaultSize=el.getBoundingClientRect().width||18;
  el.classList.add('studio-native-icon');
 });
}
function graphicHost(point){
 const sections=all('main>section').filter(e=>!removed(e.id));
 const under=sections.find(e=>{const r=e.getBoundingClientRect();return point.y>=r.top&&point.y<=r.bottom});
 const selected=sel&&node(sel).closest('main>section');
 if(selected&&!point.dropped){
  const r=selected.getBoundingClientRect();
  if(r.top<w.innerHeight-50&&r.bottom>120)return selected;
 }
 return under||sections.find(e=>e.getBoundingClientRect().bottom>100)||sections.at(-1);
}
function createGraphic(type,name,photo=null,point=null){
 const spot=point||{x:w.innerWidth*.5,y:w.innerHeight*.46},host=graphicHost(spot);
 if(!host){toast('Restore a section in Layers first.');return}
 const r=host.getBoundingClientRect(),z=zoomOf(host),line=lines.includes(name);
 const gw=photo?Math.min(300,Math.round(r.width*.67)):type==='Icon'?48:line?185:['Oval','Rectangle','Bubble'].includes(name)?164:108;
 const gh=photo?Math.max(12,Math.round(gw*photo.ratio)):line?(name==='Arrow'||name==='Wave'?48:18):type==='Icon'?48:108;
 const size=photo?Math.min(1,310/gh):1;
 const p={host:host.id,type,gw:Math.round(gw*size),gh:Math.round(gh*size),basis:Math.round(r.width/z),x:0,y:0,level:2,
  ink:state.theme.primary,weightLine:line?4:type==='Icon'?1.8:0,ratio:type==='Image'||type==='Icon'||['Circle','Ring','Square'].includes(name)?'Keep':'Free'};
 if(photo){p.photo=photo.src;p.radius=12;p.crop='Cover'}
 else p.graphic=name;
 const span=Math.max(1,r.height/z);
 const middle=clamp(spot.y,Math.max(r.top,78)+p.gh/2,Math.max(r.top+p.gh/2,Math.min(r.bottom,w.innerHeight)-p.gh/2));
 p.x=Math.round(clamp((spot.x-r.left)/z-p.gw/2,0,Math.max(0,r.width/z-p.gw)));
 p.y=Math.round(clamp((middle-r.top)/z-p.gh/2,0,Math.max(0,span-p.gh)));
 const id=nextExtra();
 change(()=>state.items[id]=p,false);
 choose(id);
}
function mountGraphic(id,p){
 const el=d.createElement('div');
 el.className='studio-art';el.setAttribute('aria-hidden','true');
 node(p.host).append(el);
 add(el,p.graphic||p.type,'graphic',id);
 Object.assign(defs[id],{added:true,host:p.host,artType:p.type,parent:p.host});
}
function swapGraphic(id,key){
 change(()=>{
  const p=state.items[id]??={};
  if(floating(id)&&p.type==='Shape'){
   const line=lines.includes(key);
   if(line!==lines.includes(p.graphic)){p.weightLine=line?4:0;p.gh=line?32:p.gw}
   if(['Circle','Ring','Square'].includes(key)){p.gh=p.gw;p.ratio='Keep'}
   else p.ratio='Free';
  }
  p.graphic=key;
 });
}
function graphicScale(id){
 if(!floating(id))return 1;
 const p=state.items[id];
 return Math.min(1,(node(p.host).clientWidth||p.basis)/p.basis);
}
function drawGraphic(item,p){
 const {el,id}=item,st=el.style;
 if(p.removed){st.setProperty('display','none','important');return}
 st.opacity=(p.opacity??100)/100;
 const turn='rotate('+(p.angle||0)+'deg) scale('+(p.flipH?-1:1)+','+(p.flipV?-1:1)+')';
 if(nativeIcon(id)){
  if(item.lastGlyph!==p.graphic){
   el.innerHTML=p.graphic?'<path d="'+symbols[p.graphic]+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>':item.originalSVG;
   el.setAttribute('viewBox',p.graphic?'0 0 24 24':item.viewBox);item.lastGlyph=p.graphic;
  }
  if(p.ink)st.setProperty('color',p.ink,'important');
  if(p.gw)st.width=p.gw+'px';
  if(p.gh||p.gw)st.height=(p.gh||p.gw)+'px';
  if(p.x||p.y)st.translate=(p.x||0)+'px '+(p.y||0)+'px';
  st.transform=turn;return;
 }
 const factor=graphicScale(id);
 st.width=p.gw*factor+'px';st.height=p.gh*factor+'px';
 st.left=(p.x||0)*factor+'px';st.top=(p.y||0)+'px';
 st.zIndex=String(p.level??2);
 if(p.locked)st.pointerEvents='none';
 if(p.shadow==='Soft'||p.shadow==='Lifted')st.filter='drop-shadow('+(p.shadow==='Soft'?'0 3px 6px #15214233':'0 9px 13px #15214245')+')';
 if(p.type==='Image'){
  if(!el.firstChild){const img=d.createElement('img');img.alt='';img.draggable=false;el.append(img)}
  const img=el.firstChild;
  if(img.getAttribute('src')!==p.photo)img.src=p.photo;
  img.style.cssText='width:100%;height:100%;object-fit:'+(p.crop==='Fit'?'contain':'cover')+';border-radius:'+(p.radius||0)+'px;border:'+(p.border||0)+'px solid '+(p.edge||'#172446')+';transform:'+turn;
  return;
 }
 const name=p.graphic;
 item.name=name;
 const stamp=[name,p.gw,p.gh,p.ink,p.edge,p.weightLine,p.paint,p.tint,p.flipH,p.flipV,p.angle,p.pattern].join(':');
 if(item.stamp===stamp)return;
 item.stamp=stamp;
 const line=lines.includes(name)||p.type==='Icon',stroke=p.weightLine||0;
 const fill=p.paint==='Outline'||line?'none':p.paint==='Gradient'?'url(#blend-'+id+')':p.ink;
 const ink=line||p.paint==='Outline'?p.ink:(p.edge||'#132a50');
 const thickness=p.type==='Icon'?stroke:Math.max(stroke,p.paint==='Outline'?1:0);
 const dash=name==='Dash'||p.pattern==='Dashed'?'stroke-dasharray="9 7"':p.pattern==='Dotted'?'stroke-dasharray="1 7"':'';
 const pad=p.type==='Icon'?0:Math.min(35,thickness*45/Math.max(8,Math.min(p.gw,p.gh)));
 el.innerHTML='<svg viewBox="'+(p.type==='Icon'?'0 0 24 24':'0 0 100 100')+'" width="100%" height="100%" preserveAspectRatio="none" style="overflow:visible;transform:'+turn+'"><defs><linearGradient id="blend-'+id+'" x2="1" y2="1"><stop stop-color="'+p.ink+'"/><stop offset="1" stop-color="'+(p.tint||'#b7ddf8')+'"/></linearGradient></defs><path transform="translate('+pad+' '+pad+') scale('+(1-pad/50)+')" d="'+(symbols[name]||shapes[name])+'" fill="'+fill+'" fill-rule="evenodd" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+thickness+'" '+dash+(p.type==='Icon'?'':' vector-effect="non-scaling-stroke"')+'/></svg>';
}
function checkArt(p){
 if(!p.gw||!p.gh||!p.basis||!p.ink||!state.order.sections.includes(p.host))throw Error('Invalid dimensions');
 if(p.type==='Image'&&!p.photo||p.type==='Shape'&&!shapeNames.includes(p.graphic)||p.type==='Icon'&&!symbolNames.includes(p.graphic))throw Error('Invalid element');
}
function graphicResize(m,width,height,anchorX,anchorY){
 const id=m.id,p=state.items[id]??={},r=m.rect;
 const scale=graphicScale(id)*m.zoom,hold=nativeIcon(id)||p.ratio==='Keep';
 let a=width??r.width,b=height??r.height;
 if(hold){
  if(height==null||width!=null&&Math.abs(width-r.width)>=Math.abs(height-r.height))b=a*r.height/r.width;
  else a=b*r.width/r.height;
 }
 const max=nativeIcon(id)?180:2600;
 p.gw=clamp(Math.round(a/scale),8,max);
 p.gh=clamp(Math.round(b/scale),8,max);
 if(anchorX!=null)p.x=clamp(Math.round(m.x+anchorX*(r.width/scale-p.gw)),...limits.x);
 if(anchorY!=null)p.y=clamp(Math.round(m.y+anchorY*(r.height-scale*p.gh)/m.zoom),...limits.y);
 render();
}
function duplicate(id){
 if(!defs[id]?.added)return;
 const p=clone(state.items[id]);
 if(floating(id)){
  p.x=Math.min(p.x+20,p.basis-p.gw);p.y+=20;p.level=Math.min(15,(p.level||2)+1);delete p.locked;
 }else if(p.x||p.y){p.x=(p.x||0)+12;p.y=(p.y||0)+12}
 const key=nextExtra();
 change(()=>state.items[key]=p,false);
 choose(key,true,!floating(key));
}
function alignGraphic(edge){
 change(()=>{
  const p=current(),factor=graphicScale(sel),parent=node(p.host);
  const center=['left','middle','right'].indexOf(edge);
  if(center>=0)p.x=Math.round((parent.clientWidth/factor-p.gw)*center/2);
  else p.y=Math.round((parent.clientHeight-p.gh*factor)*['top','mid','bottom'].indexOf(edge)/2);
 });
}
function graphicControls(id){
 const item=defs[id],p=current(),original=nativeIcon(id),img=p.type==='Image';
 const name=original?item.label+' icon':item.name,shape=p.type==='Shape',line=lines.includes(p.graphic);
 const tools=original?btn('clear','Original','reset'):btn('clone','Duplicate','copy');
 let controls=section('', '<div class="path"><button data-select="'+item.parent+'">'+esc(defs[item.parent]?.name||'Parent')+'</button><span>›</span></div>'+
  '<div class="label"><h2>'+esc(name)+'</h2>'+btn('remove','Delete','trash','class="danger hot"')+'</div><div class="tools">'+btn(img?'photo':'swap-art',img?'Replace image':'Replace','swap')+tools+'</div>');
 if(!img){
  const shapeOpts=shape&&!line;
  const color=p.ink||hex(css(item.el).color);
  controls+=section(shapeOpts?'Fill':'Color',(shapeOpts?opts('paint',['Solid','Gradient','Outline'],'Solid'):'')+
   pigment('ink',shapeOpts&&p.paint==='Gradient'?'Start color':'Color',color)+swatches('ink')+
   (shapeOpts&&p.paint==='Gradient'?pigment('tint','End color','#b7ddf8'):'')+
   (shape||!original?range('weightLine',shape?'Stroke':'Line weight',p.weightLine??2,'px',shape?0:1,shape?18:5):'')+
   (shapeOpts&&p.paint!=='Outline'?pigment('edge','Stroke color','#132a50'):'')+
   (line?opts('pattern',['Solid','Dashed','Dotted'],p.graphic==='Dash'?'Dashed':'Solid'):''));
 }else controls+=section('Image',opts('crop',['Cover','Fit'],'Cover')+range('radius','Corners',0)+range('border','Border',0)+pigment('edge','Border color','#172446'));
 controls+=section('Size & position','<div class="geometry">'+geo('w','W',8,2600)+geo('h','H',8,2600)+geo('x','X',...limits.x)+geo('y','Y',...limits.y)+'</div>'+
  (original?range('gw','Icon size',Math.round(item.defaultSize),'px',8,128):'<div class="over">Aspect ratio</div>'+opts('ratio',['Keep','Free'],p.ratio))+
  range('angle','Rotation',0,'°')+range('opacity','Opacity',100,'%')+
  '<div class="tools">'+btn('flipH','Flip X','','aria-pressed="'+!!p.flipH+'"')+btn('flipV','Flip Y','','aria-pressed="'+!!p.flipV+'"')+'</div>');
 if(!original){
  const buttons=['left','middle','right','top','mid','bottom'].map((x,i)=>btn('align',['Left','Center','Right','Top','Middle','Bottom'][i],'','data-align="'+x+'"')).join('');
  controls+=section('Align to section','<div class="tools align-six">'+buttons+'</div>')+
   section('Stacking','<div class="tools">'+btn('behind','To back','down')+btn('forward','To front','up')+'</div>'+range('level','Layer',2,'')+
    '<div class="over">Shadow</div>'+opts('shadow',['None','Soft','Lifted'],'None')+
    btn('lock',p.locked?'Unlock on canvas':'Lock on canvas','','class="full secondary"'));
 }
 return controls;
}
function iconRows(){
 const ids=Object.keys(defs).filter(nativeIcon).sort((a,b)=>+!['interests-icon','work-icon'].includes(a)- +!['interests-icon','work-icon'].includes(b));
 return section('Site icons',ids.map((id,i)=>{
  const name=esc(defs[id].label);
  const pick=btn('jump','<span>'+name+'</span>','','class="pick" title="'+name+'"');
  return (i===2?'<details><summary>Links & social icons</summary>':'')+
   '<div class="line" data-id="'+id+'">'+(removed(id)?'<span class="gone">'+name+'</span>'+btn('restore','Restore','restore','data-restore="'+id+'"'):pick+btn('remove','','trash','class="danger" title="Delete '+name+' icon"'))+'</div>';
 }).join('')+'</details>');
}
function iconShortcut(id){
 const iconID=Object.keys(defs).find(key=>nativeIcon(key)&&defs[key].parent===id);
 if(!iconID)return '';
 if(removed(iconID))return btn('restore','Restore icon','restore','data-restore="'+iconID+'" class="secondary full"');
 return '<div class="tools"><button data-select="'+iconID+'">Edit icon</button>'+btn('remove-icon','Remove icon','trash','class="danger" data-icon-id="'+iconID+'"')+'</div>';
}
function pickPhoto(replace=null){
 const file=document.createElement('input');
 file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';
 file.onchange=()=>readPhoto(file.files[0],replace);
 file.click();
}
async function readPhoto(file,replace,spot){
 if(!file)return;
 try{
  if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||file.size>18000000)throw Error();
  const img=new Image(),url=URL.createObjectURL(file);
  try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
  const ratio=img.naturalHeight/img.naturalWidth;
  const canvas=document.createElement('canvas'),shrink=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  canvas.width=Math.max(1,Math.round(img.naturalWidth*shrink));canvas.height=Math.max(1,Math.round(img.naturalHeight*shrink));
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  const src=canvas.toDataURL('image/webp',.88);
  if(src.length>3400000){toast('Choose a smaller image.');return}
  if(replace&&defs[replace])change(()=>{(state.items[replace]??={}).photo=src});
  else createGraphic('Image','Image',{src,ratio},spot);
 }catch{toast('Choose a JPEG, PNG, GIF or WebP up to 18 MB.')}
}
function installUploads(){
 d.addEventListener('dragover',e=>{if(!view&&e.dataTransfer.types.includes('Files')){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 d.addEventListener('drop',e=>{
  if(view||!e.dataTransfer.files.length)return;
  e.preventDefault();readPhoto(e.dataTransfer.files[0],null,{x:e.clientX,y:e.clientY,dropped:true});
 });
 const paste=e=>{
  if(view||dialog.open||inline||e.target.closest('input,textarea')||!e.clipboardData?.files.length)return;
  e.preventDefault();readPhoto(e.clipboardData.files[0]);
 };
 document.addEventListener('paste',paste);d.addEventListener('paste',paste);
}
function visualAction(b,id){
 const action=b.dataset.do;
 if(b.dataset.menu){library(b.dataset.menu);return true}
 if(b.dataset.art){createGraphic(b.dataset.art,b.dataset.name);return true}
 if(b.dataset.pick){pickPhoto();return true}
 if(action==='clone')duplicate(id);
 else if(action==='swap-art')library('All',id);
 else if(action==='remove-icon')removeItem(b.dataset.iconId);
 else if(action==='photo')pickPhoto(id);
 else if(action==='restore-photo')change(()=>delete state.items[id].photo);
 else if(action==='align')alignGraphic(b.dataset.align);
 else if(action==='forward'||action==='behind')change(()=>current().level=action==='forward'?15:-1);
 else if(['flipH','flipV','lock'].includes(action))change(()=>{
  const p=state.items[id]??={},key=action==='lock'?'locked':action;
  if(p[key])delete p[key];else p[key]=true;
 });
 else return false;
 return true;
}

// Preserve the graphic's screen position when a drag ends in a different section.
function dropInSection(m){
 if(!floating(m.id)||m.mode!=='move'||!m.active)return;
 const p=state.items[m.id],r=node(m.id).getBoundingClientRect();
 const host=graphicHost({x:r.left+r.width/2,y:r.top+r.height/2,dropped:true});
 if(!host||host.id===p.host)return;
 const bounds=host.getBoundingClientRect(),z=zoomOf(host);
 Object.assign(p,{host:host.id,basis:Math.round(host.clientWidth),
  x:Math.round((r.x-bounds.x)/z),y:Math.round((r.y-bounds.y)/z),
  gw:clamp(Math.round(r.width/z),8,2600),gh:clamp(Math.round(r.height/z),8,2600)});
 render();
}
function focusInterestIcon(){
 if(location.hash!=='#interests-icon')return;
 requestAnimationFrame(()=>{
  if(removed('interests-icon')){
   switchTab('layers');toast('The Research Interests icon is already removed.');
  }else choose('interests-icon',true,true);
 });
}
