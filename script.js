"use strict";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#nav-links");
const navigationLinks = [...navigation.querySelectorAll('a[href^="#"]')];

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  navigation.classList.remove("open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("open", !isOpen);
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton.getAttribute("aria-expanded") === "true"
  ) {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav")) closeMenu();
});
window.matchMedia("(min-width: 801px)").addEventListener("change", closeMenu);

const sections = [...document.querySelectorAll("main > section[id]:not(#interests)")];
let scrollPending = false;
function updateNavigation() {
  let activeId = sections[0].id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 150) activeId = section.id;
  }
  if (
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 5
  ) {
    activeId = sections[sections.length - 1].id;
  }
  navigationLinks.forEach((link) => {
    const active = link.hash === `#${activeId}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  scrollPending = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(updateNavigation);
    }
  },
  { passive: true },
);
window.addEventListener("resize", updateNavigation);
updateNavigation();

const filters = [...document.querySelectorAll(".filter")];
const publications = [...document.querySelectorAll(".publication")];
filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    let visibleCount = 0;
    publications.forEach((publication) => {
      const visible =
        button.dataset.filter === "all" ||
        publication.dataset.year === button.dataset.filter;
      publication.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    document.querySelector("#publication-count").textContent =
      `${visibleCount} publications shown.`;
  });
});

document.querySelector("#year").textContent = String(new Date().getFullYear());

// Restart each short demo when it enters the viewport.
const previews = document.querySelectorAll("#reddit-preview, #spark-preview");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle("in-view", entry.intersectionRatio >= 0.2);
    }
  }, { threshold: 0.2 });
  previews.forEach(preview => observer.observe(preview));
} else {
  previews.forEach(preview => preview.classList.add("in-view"));
}


const viewer = document.getElementById("viewer");
const full = document.querySelector("#full-size");
// Keep this silent loop local to the survey card. A manual pause survives scrolling.
const surveyFilm = document.querySelector(".survey-film video");
const toggleSurvey = document.querySelector(".survey-toggle");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let inFrame = false;
let stopped = reduceMotion.matches;

function reflectPlayback() {
  const playing = !surveyFilm.paused;
  toggleSurvey.classList.toggle("playing", playing);
  toggleSurvey.setAttribute("aria-label", playing ? "Pause survey animation" : "Play survey animation");
}

function playSurvey() {
  if (inFrame && !document.hidden && !viewer.open && !stopped) {
    surveyFilm.play().catch(reflectPlayback);
  } else {
    surveyFilm.pause();
  }
}

toggleSurvey.hidden = false;
surveyFilm.muted = true;
surveyFilm.addEventListener("play", reflectPlayback);
surveyFilm.addEventListener("pause", reflectPlayback);
toggleSurvey.addEventListener("click", () => {
  stopped = !surveyFilm.paused;
  playSurvey();
});
reduceMotion.addEventListener("change", () => {
  stopped = reduceMotion.matches;
  playSurvey();
});
document.addEventListener("visibilitychange", playSurvey);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    inFrame = entry.intersectionRatio >= 0.2;
    playSurvey();
  }, {threshold: 0.2}).observe(surveyFilm);
} else {
  inFrame = true;
  playSurvey();
}

function expandSurvey() {
  const expanded = surveyFilm.cloneNode(false);
  expanded.controls = true;
  expanded.muted = true;
  expanded.currentTime = surveyFilm.currentTime;
  viewer.querySelector("#view-title").textContent = "GenAI Survey in Higher Education";
  viewer.append(expanded);
  surveyFilm.pause();
  viewer.showModal();
  expanded.play().catch(() => { /* The native controls are available. */ });
  viewer.addEventListener("close", () => {
    expanded.pause();
    if (!stopped && expanded.readyState) surveyFilm.currentTime = expanded.currentTime;
    expanded.remove();
    playSurvey();
  }, {once: true});
}

for (const link of document.querySelectorAll('[aria-haspopup="dialog"]')) {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.classList.contains("survey-film")) {
      expandSurvey();
      return;
    }
    const art = link.querySelector("img");
    const enlarged = viewer.querySelector("img");
    enlarged.src = art.currentSrc || art.src;
    enlarged.alt = art.alt;
    full.href = link.href;
    document.getElementById("view-title").textContent = link.closest("article").querySelector("h4").textContent;
    viewer.showModal();
  });
}
document.querySelector("#dismiss").onclick = () => viewer.close();
viewer.addEventListener("click", e => {

  if (e.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) viewer.close();
});


// A short, interruptible entrance. Motion is optional and never gates the page.
(() => {
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=document.querySelector('.hero');
  const photo=hero.querySelector('.headshot');
  const copy=hero.querySelector('.hero-copy');
  const mural=hero.querySelector('.door-mural');
  const stage=mural.querySelector('.door-scene');
  const room=stage.querySelector('.blue-room'), spark=stage.querySelector('.moving-light');
  const credit=mural.querySelector('.art-credit');
  let finish=()=>{};
  function alignArt(){
    const rect=hero.getBoundingClientRect(), portrait=photo.getBoundingClientRect();
    const intro=copy.getBoundingClientRect();
    const narrow=innerWidth<=800;
    const left=portrait.left+portrait.width/2<rect.left+rect.width*.43;
    const inset=Math.max(54,Math.min(110,rect.width*.062));
    const horizontal=narrow?Math.max(49,intro.left+intro.width*.085):
      (left?Math.min(rect.right-inset,intro.right+24):Math.max(rect.left+inset,intro.left-24));
    const vertical=narrow?intro.top+intro.height*.46:rect.top+rect.height/2;
    mural.style.setProperty('--room-x',horizontal-rect.left+'px');
    mural.style.setProperty('--room-y',vertical-rect.top+'px');
  }
  new ResizeObserver(alignArt).observe(hero);
  window.addEventListener('portfolio-layout',alignArt);
  window.addEventListener('resize',alignArt);
  alignArt();
  function enter(){
    finish();
    root.classList.remove('arriving');
    alignArt();
    if(reduced.matches || scrollY>50 || (location.hash && !['#about','#top'].includes(location.hash)) ||
       !hero.offsetWidth || !photo.offsetWidth || !copy.offsetWidth || hero.getBoundingClientRect().top>150)return;
    stage.classList.add('opening');
    const frame=stage.getBoundingClientRect(), portrait=photo.getBoundingClientRect();
    const narrow=innerWidth<=800;
    const x=portrait.left+portrait.width/2-frame.left-frame.width/2;
    const y=portrait.top+portrait.height/2-frame.top-frame.height/2;
    const base=narrow?y:0;
    const side=narrow?Math.min(frame.width*.25,155):frame.width*.265;
    const copyOffset=getComputedStyle(copy).translate;
    const photoOffset=getComputedStyle(photo).translate;
    const photoEnd=photoOffset==='none'?'0 0':photoOffset;
    const textEnd=copyOffset==='none'?'0 0':copyOffset;
    const shift=(dx,dy,s=1)=>'translate3d('+dx+'px,'+dy+'px,0) scale('+s+')';
    const timeline=[];
    function run(el,frames){
      timeline.push(el.animate(frames,{duration:2550,fill:'both'}));
    }
    const ease='cubic-bezier(.42,0,.25,1)';
    // The artwork settles at the same coordinates that it occupies at rest.
    const art=room.getBoundingClientRect();
    const dx=frame.left+frame.width/2-art.left-art.width/2;
    const dy=frame.top+frame.height/2-art.top-art.height/2;
    const size=narrow?Math.min(innerWidth*.54,260)/art.height:.91;
    const start=shift(dx,dy+base,size);
    const settled=shift(0,0,1);
    const restingOpacity=getComputedStyle(room).opacity;
    run(room,[
      {opacity:0,transform:shift(dx,dy+base,size*.94),easing:'ease-out'},
      {offset:.14,opacity:1,transform:start},
      {offset:.29,opacity:1,transform:start,easing:ease},
      {offset:narrow ? .60 : .64,opacity:1,transform:narrow?shift(dx-side,dy+base,size*.89):shift(0,0,.88),easing:'ease-in-out'},
      ...(narrow?[{offset:.7,opacity:.095,transform:shift(dx-side,dy+base,size*.89),easing:ease}]:[]),
      {offset:.81,opacity:narrow ? .1 : .32,transform:narrow?shift(0,0,.95):shift(0,0,.97),easing:'ease-out'},
      {offset:.96,opacity:restingOpacity,transform:settled},
      {opacity:restingOpacity,transform:settled}]);
    run(credit,[{opacity:0},{offset:.86,opacity:0},{opacity:1}]);
    run(stage.querySelector('.room-glow'),[{opacity:1},{offset:.32,opacity:1},{offset:.52,opacity:0},{offset:.74,opacity:0},{opacity:1}]);
    const origin=art.width*size*.372, rise=base-art.height*size*.069;
    run(spark,[
      {opacity:0,transform:shift(origin,rise,.08)},
      {offset:.27,opacity:0,transform:shift(origin,rise,.08),easing:'ease-out'},
      {offset:.4,opacity:1,transform:shift(origin+8,rise,.36),easing:ease},
      {offset:.65,opacity:1,transform:shift(narrow?side:x,base,1.13),easing:'ease-out'},
      {offset:.94,opacity:0,transform:shift(x,y,1.45)},
      {opacity:0,transform:shift(x,y,1.45)}]);
    run(photo,[
      {opacity:0,translate:narrow?side+'px 0':photoEnd,clipPath:'circle(0% at 36% 50%)'},
      {offset:.55,opacity:0,translate:narrow?side+'px 0':photoEnd,clipPath:'circle(0% at 36% 50%)',easing:ease},
      {offset:.72,opacity:.84,translate:narrow?side*.84+'px 0':photoEnd,clipPath:'circle(53% at 50% 50%)',easing:'ease-in-out'},
      {offset:narrow ? .97:.87,opacity:1,translate:photoEnd,clipPath:'circle(86% at 50% 50%)'},
      {opacity:1,translate:photoEnd,clipPath:'circle(100% at 50% 50%)'}]);
    run(copy,[{opacity:0,translate:copyOffset==='none'?'0 9px':textEnd},{offset:narrow ? .06:.78,opacity:0,translate:copyOffset==='none'?'0 9px':textEnd,easing:'ease-out'},{offset:narrow ? .52:1,opacity:1,translate:textEnd},{opacity:1,translate:textEnd}]);
    const cancel=new AbortController();
    finish=()=>{
      cancel.abort();
      timeline.forEach(a=>a.cancel());
      stage.classList.remove('opening');
      finish=()=>{};
    };
    timeline.at(-1).onfinish=finish;
    for(const type of ['wheel','pointerdown','focusin','keydown','resize','scroll','touchstart','pagehide'])
      window.addEventListener(type,finish,{passive:true,signal:cancel.signal});
    reduced.addEventListener('change',finish,{signal:cancel.signal});
  }
  if(window===window.top && root.classList.contains('arriving'))enter();
  window.addEventListener('portfolio-entry',()=>requestAnimationFrame(enter));
  window.addEventListener('portfolio-stop',()=>finish());
})();

// Each term has one seed. The same eleven elements travel to the embroidered cypress.
(() => {
  const map=document.querySelector('.network');
  const caption=document.querySelector('.sarv-caption');
  const tree=document.querySelector('.cypress');
  const fabric=map.querySelector('svg');
  const terms=[...map.querySelectorAll('li')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const colors=['#ef900a','#ffb000','#eb7610','#ed9700','#f68b00','#ff9900',
                '#ffa800','#f07b00','#ee9a05','#f6a300','#ec7208'];
  const layer=document.createElementNS(fabric.namespaceURI,'svg');
  layer.setAttribute('aria-hidden','true');
  layer.classList.add('seed-flight');
  document.body.append(layer);
  document.documentElement.classList.add('has-seeds');
  // Short, tapered sprigs grow from a fixed stem on the embroidered edge.
  layer.innerHTML='<defs><linearGradient id="leaf-green" x1="0" y1=".3" x2=".93" y2=".8">'+
    '<stop stop-color="#203d26"/><stop offset=".5" stop-color="#23643c"/><stop offset="1" stop-color="#57813e"/>'+
    '</linearGradient></defs>';
  const nodes=terms.map((term,i)=>{
    term.style.setProperty('--amber',colors[i]);
    const node=document.createElementNS(fabric.namespaceURI,'g');
    node.style.color=colors[i];
    node.innerHTML='<circle class="halo" r="9"/><circle class="kernel" fill="currentColor" r="5"/>'+
      '<g><path class="plume" d="M0 0Q6-7 22-3Q14 5 0 0Z"/>'+
      '<path d="M0 0Q7 3 22-3Q14 5 0 0" fill="#324e23"/>'+
      '<path class="vein" d="M-2 0Q6 1 20-2.7M5 0l3-2.8M8-.35l3.2-3.2M11-.86l3.6-2.8M14-1.46l2.9-2M6 .2l2 1.6M9-.25l2 1.5M12-.8l2 1.3"/>'+
      '<path d="M-2 0Q6 1 20-2.7" fill="none" stroke="#eed190" stroke-width=".57"/></g>';
    layer.append(node);
    const [halo,dot,leaf]=node.children;
    return {node,halo,dot,leaf};
  });
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  let seeds=[],request=0,dirty=true,arrival=0,previous=0;
  function measure(){
    dirty=false;
    const rect=map.getBoundingClientRect();
    if(!rect.width){seeds=[];return}
    const radius=parseFloat(getComputedStyle(map).getPropertyValue('--seed'))/2;
    seeds=terms.map((el,i)=>{
      const r=el.getBoundingClientRect(),style=getComputedStyle(el);
      const x=i<5?r.right-parseFloat(style.paddingRight)-radius:
        i===5?r.left+r.width/2:r.left+parseFloat(style.paddingLeft)+radius;
      return {x:x-rect.left,y:(i===5?r.bottom-radius:r.top+r.height/2)-rect.top,radius};
    });
    buildPrism(rect);
    map.classList.add('in-motion');
  }

  // A glass prism stands for co-evolution. Dots cross it in both directions and change color.
  const mote=(fill)=>'<circle class="mote" r="1.7" fill="'+fill+'"/>';
  let prism=null,motes=[];
  function buildPrism(rect){
    const left=seeds[0].x,right=seeds[6].x,cx=(left+right)/2,cy=(seeds[2].y+seeds[8].y)/2;
    const half=Math.min(112,(right-left)*(rect.width<500?.29:.235)),tall=half*1.66;
    const top=cy-tall*.56,base=top+tall;
    seeds[5].x=cx;seeds[5].y=cy;
    prism={left,right,cx,cy,top,base,half,tall};
    map.style.setProperty('--prism-base',base+'px');
    const ridge=cx+half*.24,foot=base+half*.13;
    const at=(...p)=>p.map(n=>n.toFixed(1)).join(' ');
    fabric.innerHTML='<defs>'+
      '<linearGradient id="glass-a" x1="0" y1="1" x2=".8" y2="0"><stop stop-color="#8fbde8" stop-opacity=".5"/><stop offset=".55" stop-color="#e3effa" stop-opacity=".42"/><stop offset="1" stop-color="#ffffff" stop-opacity=".7"/></linearGradient>'+
      '<linearGradient id="glass-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7fbff" stop-opacity=".8"/><stop offset="1" stop-color="#6d9fd6" stop-opacity=".5"/></linearGradient>'+
      '<linearGradient id="glass-warm" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#ffb52a" stop-opacity=".38"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#17948c" stop-opacity=".32"/></linearGradient>'+
      '</defs>'+
      '<ellipse cx="'+cx+'" cy="'+(foot+2)+'" rx="'+half*1.02+'" ry="'+half*.07+'" fill="#6d93bd" opacity=".13"/>'+
      '<g class="prism" stroke-linejoin="round">'+
      '<path d="M'+at(cx,top)+'L'+at(ridge,foot)+'L'+at(cx-half,base)+'Z" fill="url(#glass-a)"/>'+
      '<path d="M'+at(cx,top)+'L'+at(cx+half,base-half*.06)+'L'+at(ridge,foot)+'Z" fill="url(#glass-b)"/>'+
      '<path d="M'+at(cx,top)+'L'+at(cx+half,base-half*.06)+'L'+at(ridge,foot)+'L'+at(cx-half,base)+'Z" fill="url(#glass-warm)" stroke="#8db3dd" stroke-width="1"/>'+
      '<path d="M'+at(cx,top)+'L'+at(ridge,foot)+'" fill="none" stroke="#ffffff" stroke-width="1.8"/>'+
      '<path d="M'+at(cx,top)+'L'+at(ridge,foot)+'" fill="none" stroke="#9dbfe3" stroke-width=".6"/>'+
      '</g><g class="motes"></g>';
    const small=rect.width<500,each=small?3:5;
    const group=fabric.querySelector('.motes');
    group.innerHTML=Array(5*each).fill(mote('#ef900a')).join('');
    motes=[...group.children].map((el,n)=>({el,pair:n%5,offset:(n*.618)%1,pace:8.5+(n*2.3)%4.5,back:n%2===1}));
  }
  // Travel straight to the glass, bend at each face, then on to the paired word.
  function track(pair,u){
    const {left,right,cx,cy,top,half,tall}=prism;
    const enter=cy+(pair-2)*tall*.052,reach=half*(enter-top)/tall;
    const stops=[[left,seeds[pair].y],[cx-reach,enter-tall*.03],[cx+reach,enter+tall*.03],[right,seeds[pair+6].y]];
    const spans=[0,1,2].map(k=>Math.hypot(stops[k+1][0]-stops[k][0],stops[k+1][1]-stops[k][1]));
    let d=clamp(u)*(spans[0]+spans[1]+spans[2]),k=0;
    while(k<2&&d>spans[k])d-=spans[k++];
    const f=spans[k]?d/spans[k]:0;
    return [mix(stops[k][0],stops[k+1][0],f),mix(stops[k][1],stops[k+1][1],f)];
  }
  const warm=[239,144,10],light=[255,205,96],cool=[23,148,140];
  const tint=(x)=>{
    const f=smooth((x-prism.cx)/(prism.half*1.1)+.5);
    const [from,to,part]=f<.5?[warm,light,f*2]:[light,cool,f*2-1];
    return 'rgb('+from.map((v,k)=>Math.round(mix(v,to[k],part))).join()+')';
  };
  let clock=0;
  function wander(i){
    if(i===5)return [prism.cx+Math.sin(clock*.8)*prism.half*.1,prism.cy+Math.cos(clock*.62)*prism.half*.07];
    const pair=i<5?i:i-6;
    // Rest at a word, cross to its partner, rest, and return.
    const phase=(clock/11+pair*.17+(i<5?0:.04))%1;
    const swing=phase<.5?phase*2:2-phase*2;
    const u=smooth(swing*1.3-.15);
    return track(pair,i<5?u:1-u);
  }
  terms.forEach((term,i)=>{
    const pair=i<5?i:i-6;
    if(i===5)return;
    function highlight(active){
      terms[pair].classList.toggle('paired',active);
      terms[pair+6].classList.toggle('paired',active);
    }
    term.addEventListener('pointerenter',()=>highlight(true));
    term.addEventListener('pointerleave',()=>highlight(false));
  });
  // Positions are relative to the contained 260 x 780 artwork, from its crown down.
  const foliage=[
    [130,49,-88],[109,147,-111],[148,181,-61],[98,247,-119],
    [167,297,-57],[81,345,-124],[184,380,-56],[70,447,-126],
    [195,495,-52],[54,551,-123],[206,585,-45]
  ];
  function draw(time){
    request=0;
    if(dirty)measure();
    const r=map.getBoundingClientRect(),t=tree.getBoundingClientRect();
    const h=innerHeight,small=innerWidth<=650;
    if(!r.width||!t.width||!seeds.length||r.top>=t.top){
      layer.style.display='none';map.classList.remove('in-motion');caption.classList.add('bloom');return;
    }
    map.classList.add('in-motion');
    const scale=Math.min(t.width/260,t.height/780);
    const treeTop=t.top+(t.height-scale*780)/2;
    const treeX=t.left+(t.width-scale*260)/2;
    const bottom=document.documentElement.scrollHeight-scrollY-h;
    const approach=Math.min(h-treeTop,450);
    // Leave enough room for the full transition even on a very tall screen.
    const target=clamp(approach/Math.max(1,Math.min(240,approach+Math.max(0,bottom)-24)));
    const still=reduced.matches;
    const dt=Math.max(1,Math.min(70,time-previous));
    previous=time;
    if(still||t.top>h+90)arrival=target;
    else if(Math.abs(target-arrival)>.001){
      arrival+=Math.sign(target-arrival)*Math.min(Math.abs(target-arrival),dt/1190);
      schedule();
    }else arrival=target;
    caption.classList.toggle('bloom',still || arrival>=.999);
    const leaving=still?0:smooth((Math.min(h*.32,280)-r.top)/Math.min(162,h*.24));
    // The dots slow down as they leave, so each one departs from where it is.
    if(!still){
      clock+=dt/1000*(1-leaving);
      if(leaving<1&&r.top<h&&r.bottom>0)schedule();
    }
    for(const {el,pair,offset,pace,back} of motes){
      const u=(clock/pace+offset)%1,[x,y]=track(pair,back?1-u:u);
      el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('fill',tint(x));
      el.setAttribute('opacity',.62*Math.min(1,Math.sin(Math.PI*u)*2.2)*(1-leaving));
    }
    layer.style.display=(r.top>h||still&&r.bottom<0&&t.top>h)?'none':'';
    if(layer.style.display==='none')return;
    const documentGap=parseFloat(getComputedStyle(map.closest('#interests')).paddingBottom)||40;
    const margin=Math.min(42,Math.max(8,r.left*.5));
    const travel=clamp((h*.32-r.bottom)/Math.max(1,t.top-r.bottom-h*.53));
    const length=Math.min(224,h*.28);
    const mid=h*(.38+.24*travel);
    for(const [i,{node,halo,dot,leaf}] of nodes.entries()){
      const s=seeds[i];
      const [sx,sy]=still?[s.x,s.y]:wander(i);
      const order=i<5?2*i:i===5?10:2*(i-6)+1;
      const phase=order/10;
      const gather=smooth((leaving-phase*.16)/.84);
      const reach=still?(t.top<h&&r.bottom<0?1:0):smooth((arrival-phase*.62)/.38);
      const [tx,ty,angle]=foliage[order];
      // Collapse along the same afterglow, then travel below the terms to the empty gutter.
      const railX=margin,railY=mid+length*(phase-.5);
      const center=seeds[5];
      const fold=smooth(gather/.36);
      const lower=smooth((gather-.30)/.26);
      const across=smooth((gather-.52)/.32);
      const drop=smooth((gather-.82)/.18);
      const x0=mix(mix(r.left+sx,r.left+center.x,fold),railX,across);
      const junction=r.top+center.y;
      const baseline=r.bottom+Math.min(16,(documentGap*.42));
      const y0=mix(mix(mix(r.top+sy,junction,fold),baseline,lower),railY,drop);
      const sway=Math.sin(Math.PI*reach);
      const x=mix(x0,treeX+scale*tx,reach)+sway*(tx<130?-5:12);
      const y=mix(y0,treeTop+scale*ty,reach)-sway*(26+phase*35);
      const grow=smooth((reach-.6)/.4);
      const radius=mix(s.radius+(i===5?1.75:0),small?3.25:4.25,gather);
      node.setAttribute('transform','translate('+x+' '+y+')');
      node.style.color=gather>0?'color-mix(in srgb,'+tint(sx)+','+colors[i]+' '+Math.round(gather*100)+'%)':tint(sx);
      halo.setAttribute('r',radius*1.82);
      halo.style.opacity=.17*(1-grow)*(1-.38*gather);
      dot.setAttribute('r',radius*(1-grow));
      const side=tx<130?-1:1;
      const size=grow*scale*(2.3+(order%3)*.21);
      leaf.setAttribute('transform','rotate('+(angle+(1-grow)*12)+') scale('+size+' '+(side*size)+')');
    }
  }
  function schedule(){if(!request)request=requestAnimationFrame(draw)}
  function refresh(){dirty=true;schedule()}
  new ResizeObserver(refresh).observe(map);
  new ResizeObserver(schedule).observe(tree);
  new ResizeObserver(schedule).observe(document.body);
  document.fonts.ready.then(refresh);
  window.addEventListener('resize',refresh);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('portfolio-layout',refresh);
  new IntersectionObserver(([entry])=>{
    fabric.classList.toggle('offscreen',!entry.isIntersecting);
  }).observe(map);
  reduced.addEventListener('change',schedule);
  schedule();
})();
