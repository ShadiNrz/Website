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
    '</linearGradient></defs><path fill="none" stroke="#e8a128" stroke-width="1.15" opacity=".6"/>';
  const thread=layer.lastElementChild;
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
    const center=seeds[5],left=seeds[0].x,right=seeds[6].x;
    const lines=[],lights=[];
    const steps=rect.width<500?5:10;
    function edge(index,k,t){
      const point=seeds[index+k],next=seeds[index+Math.min(k+1,4)];
      return mix(point.y,next.y,t);
    }
    // Fine strands converge at a common tangent. The lights cross it in both directions.
    const step=(right-left)/2;
    for(let i=0;i<=4*steps;i++){
      const k=Math.floor(i/steps),u=i%steps/steps;
      const y1=edge(0,k,u),y2=edge(6,k,u);
      const track='M'+left+' '+y1+' C'+(left+step*.36)+' '+y1+' '+(center.x-step*.26)+' '+center.y+' '+center.x+' '+center.y+
        ' S'+(right-step*.36)+' '+y2+' '+right+' '+y2;
      const major=u===0;
      lines.push('<path class="strand" data-pair="'+(major?k:'')+'" d="'+track+'" stroke="url(#threads)" stroke-width="'+(major?1.1:.72)+'" opacity="'+(major ? .86 : .52)+'"/>');
      if(major || (i+2)%steps===0){
        const index=lights.length, speed=6.5+(index*2.7)%5, reverse=index%2===1;
        const hue=['#ee901a','#039995','#ffb11c','#d97911','#149b96'][index%5];
        const r=major?2.45:1.6, style='--duration:'+speed+'s;--delay:-'+(index*1.28+.83)+'s;--way:'+(reverse?'alternate-reverse':'alternate');
        const light=(width,opacity)=>'<path d="'+track+'" pathLength="100" stroke="currentColor" stroke-width="'+width+'" opacity="'+opacity+'" stroke-dasharray=".01 101" stroke-linecap="round"/>';
        lights.push('<g class="glimmer" style="'+style+'" color="'+hue+'">'+light(r*5,.12)+light(r*3,.21)+light(r*1.52,1)+'</g>');
      }
    }
    const guide=[-.32,0,.32].map(f=>{
      const x=center.x+step*f;
      return '<path d="M'+x+' '+(center.y-rect.height*.29)+'v'+rect.height*.58+'" stroke="url(#axis)" stroke-width=".8"/>';
    });
    fabric.innerHTML='<defs><linearGradient id="threads" gradientUnits="userSpaceOnUse" x1="'+left+'" x2="'+right+'">'+
      '<stop stop-color="#699ebd"/><stop offset=".4" stop-color="#e69b3e"/><stop offset=".5" stop-color="#ff9a04"/><stop offset=".6" stop-color="#e69b3e"/><stop offset="1" stop-color="#439e97"/></linearGradient>'+
      '<linearGradient id="axis" x2="0" y2="1"><stop stop-color="#44868a" stop-opacity=".05"/><stop offset=".5" stop-color="#44868a" stop-opacity=".45"/><stop offset="1" stop-color="#44868a" stop-opacity=".05"/></linearGradient></defs>'+
      '<g fill="none">'+guide.join('')+lines.join('')+lights.join('')+'</g>';
    map.classList.add('in-motion');
  }
  terms.forEach((term,i)=>{
    const pair=i<5?i:i-6;
    if(i===5)return;
    function highlight(active){
      terms[pair].classList.toggle('paired',active);
      terms[pair+6].classList.toggle('paired',active);
      fabric.querySelector('[data-pair="'+pair+'"]')?.classList.toggle('paired',active);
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
    layer.style.display=(r.top>h||still&&r.bottom<0&&t.top>h)?'none':'';
    if(layer.style.display==='none')return;
    const documentGap=parseFloat(getComputedStyle(map.closest('#interests')).paddingBottom)||40;
    const margin=Math.min(42,Math.max(8,r.left*.5));
    const travel=clamp((h*.32-r.bottom)/Math.max(1,t.top-r.bottom-h*.53));
    const length=Math.min(224,h*.28);
    const mid=h*(.38+.24*travel);
    const path=[];
    for(const [i,{node,halo,dot,leaf}] of nodes.entries()){
      const s=seeds[i];
      const order=i<5?2*i:i===5?10:2*(i-6)+1;
      const phase=order/10;
      const gather=smooth((leaving-phase*.16)/.84);
      const reach=still?(t.top<h&&r.bottom<0?1:0):smooth((arrival-phase*.62)/.38);
      const [tx,ty,angle]=foliage[order];
      // Collapse along the same afterglow, then travel below the terms to the empty gutter.
      const railX=margin,railY=mid+length*(phase-.5);
      path[order]=(order===0?'M':'L')+railX+' '+railY;
      const center=seeds[5];
      const fold=smooth(gather/.36);
      const lower=smooth((gather-.30)/.26);
      const across=smooth((gather-.52)/.32);
      const drop=smooth((gather-.82)/.18);
      const x0=mix(mix(r.left+s.x,r.left+center.x,fold),railX,across);
      const junction=r.top+center.y;
      const baseline=r.bottom+Math.min(16,(documentGap*.42));
      const y0=mix(mix(mix(r.top+s.y,junction,fold),baseline,lower),railY,drop);
      const sway=Math.sin(Math.PI*reach);
      const x=mix(x0,treeX+scale*tx,reach)+sway*(tx<130?-5:12);
      const y=mix(y0,treeTop+scale*ty,reach)-sway*(26+phase*35);
      const grow=smooth((reach-.6)/.4);
      const radius=mix(s.radius+(i===5?1.75:0),small?3.25:4.25,gather);
      node.setAttribute('transform','translate('+x+' '+y+')');
      halo.setAttribute('r',radius*1.82);
      halo.style.opacity=.17*(1-grow)*(1-.38*gather);
      dot.setAttribute('r',radius*(1-grow));
      const side=tx<130?-1:1;
      const size=grow*scale*(2.3+(order%3)*.21);
      leaf.setAttribute('transform','rotate('+(angle+(1-grow)*12)+') scale('+size+' '+(side*size)+')');
    }
    thread.setAttribute('d',path.join(' '));
    thread.style.opacity=smooth((leaving-.8)/.2)*.72*(1-smooth(arrival*4));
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
