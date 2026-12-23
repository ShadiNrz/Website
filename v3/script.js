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
  let finish=()=>{};
  function enter(){
    finish();
    root.classList.remove('arriving');
    if(reduced.matches || scrollY>50 || (location.hash && !['#about','#top'].includes(location.hash)) ||
       !hero.offsetWidth || !photo.offsetWidth || !copy.offsetWidth || hero.getBoundingClientRect().top>150)return;
    const stage=document.querySelector('#doorway').content.firstElementChild.cloneNode(true);
    hero.append(stage);
    const room=stage.querySelector('.blue-room'), spark=stage.querySelector('.moving-light');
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
    run(room,[
      {opacity:0,transform:shift(0,base,.94),easing:'ease-out'},
      {offset:.14,opacity:1,transform:shift(0,base)},
      {offset:.29,opacity:1,transform:shift(0,base),easing:ease},
      {offset:.65,opacity:1,transform:shift(-side,base,.91),easing:narrow?'ease-out':'ease-in'},
      {offset:narrow ? .8:.91,opacity:0,transform:shift(-side-(narrow?65:25),base,.91)},
      {opacity:0,transform:shift(-side-(narrow?65:25),base,.91)}]);
    run(stage.querySelector('.room-glow'),[{opacity:1},{offset:.32,opacity:1},{offset:.52,opacity:0},{opacity:0}]);
    const origin=room.clientWidth*.372, rise=base-room.clientHeight*.069;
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
      stage.remove();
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
  const map=document.querySelector('.thoughts');
  const tree=document.querySelector('.cypress');
  const fabric=map.querySelector('svg');
  const terms=[...map.querySelectorAll('li')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const colors=['#efa016','#ffbd26','#f68522','#f4ad10','#ffa824','#ff941a',
                '#ffbf29','#f88a18','#e99d11','#ffb91e','#f68122'];
  const layer=document.createElementNS(fabric.namespaceURI,'svg');
  layer.setAttribute('aria-hidden','true');
  layer.classList.add('seed-flight');
  document.body.append(layer);
  layer.innerHTML='<path fill="none" stroke="#f3b449" stroke-width="1" opacity=".5"/>';
  const thread=layer.firstElementChild;
  const nodes=terms.map((term,i)=>{
    term.style.setProperty('--amber',colors[i]);
    const node=document.createElementNS(fabric.namespaceURI,'g');
    node.style.color=colors[i];
    node.innerHTML='<circle class="halo" r="9"/><circle class="kernel" fill="currentColor" r="5"/>'+
      '<g><path class="plume" d="M-11 0Q-5-10 12 0Q-3 10-11 0Z"/><path class="vein" d="M-10 0Q-2-1 6 0"/></g>';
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
      return {x:x-rect.left,y:(i===5?r.top+radius:r.top+r.height/2)-rect.top,radius};
    });
    const center=seeds[5];
    const lines=[];
    // Fan a bundle of filaments out from the central junction to each row.
    for(const first of [0,6]){
      const steps=rect.width<500?3:7;
      for(let i=0;i<=4*steps;i++){
        const k=Math.floor(i/steps),a=seeds[first+k],b=seeds[first+Math.min(k+1,4)];
        const y=mix(a.y,b.y,(i%steps)/steps);
        const dx=center.x-a.x,primary=i%steps===0;
        const d='M'+a.x+' '+y+' C'+(a.x+dx*.4)+' '+y+' '+(center.x-dx*.33)+' '+center.y+' '+center.x+' '+center.y;
        lines.push('<path d="'+d+'" stroke="url(#threads)" stroke-width="'+(primary?1.25:.86)+'" opacity="'+(primary ? .92:.52)+'"/>');
        if(primary)lines.push('<path class="glimmer" pathLength="100" d="'+d+'" stroke="#ffa115" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 99" style="animation-delay:-'+((first+k)*.71)+'s"/>');
      }
    }
    fabric.innerHTML='<defs><linearGradient id="threads" gradientUnits="userSpaceOnUse" x1="'+seeds[0].x+'" x2="'+seeds[6].x+'">'+
      '<stop stop-color="#cfa565"/><stop offset=".5" stop-color="#ff981c"/><stop offset="1" stop-color="#cfa565"/></linearGradient></defs>'+
      '<g fill="none">'+lines.join('')+'</g>';
    map.classList.add('in-motion');
  }
  // Positions are relative to the contained 260 x 780 artwork, from its crown down.
  const foliage=[
    [130,10,-85],[103,116,-126],[161,171,-49],[83,227,-142],
    [184,280,-41],[65,334,-147],[201,382,-34],[49,430,-146],
    [218,481,-33],[31,534,-143],[232,582,-33]
  ];
  function draw(time){
    request=0;
    if(dirty)measure();
    const r=map.getBoundingClientRect(),t=tree.getBoundingClientRect();
    const h=innerHeight,small=innerWidth<=650;
    if(!r.width||!t.width||!seeds.length||r.top>=t.top){
      layer.style.display='none';map.classList.remove('in-motion');return;
    }
    map.classList.add('in-motion');
    const scale=Math.min(t.width/260,t.height/780);
    const treeTop=t.top+(t.height-scale*780)/2;
    const treeX=t.left+(t.width-scale*260)/2;
    const bottom=document.documentElement.scrollHeight-scrollY-h;
    const approach=Math.min(h-treeTop,450);
    // Leave enough room for the full transition even on a very tall screen.
    const target=clamp(approach/Math.max(1,Math.min(350,approach+Math.max(0,bottom)-15)));
    const still=reduced.matches;
    const dt=Math.max(1,Math.min(70,time-previous));
    previous=time;
    if(still||t.top>h+90)arrival=target;
    else if(Math.abs(target-arrival)>.001){
      arrival+=Math.sign(target-arrival)*Math.min(Math.abs(target-arrival),dt/1190);
      schedule();
    }else arrival=target;
    const leaving=still?0:smooth((Math.min(h*.38,330)-r.top)/Math.min(325,h*.42));
    layer.style.display=(r.top>h||still&&r.bottom<0&&t.top>h)?'none':'';
    if(layer.style.display==='none')return;
    const margin=Math.min(42,Math.max(8,r.left*.5));
    const travel=clamp((h*.32-r.bottom)/Math.max(1,t.top-r.bottom-h*.53));
    const length=Math.min(250,h*.31);
    const mid=h*(.38+.24*travel);
    const path=[];
    for(const [i,{node,halo,dot,leaf}] of nodes.entries()){
      const s=seeds[i];
      const order=i<5?2*i:i===5?10:2*(i-6)+1;
      const phase=order/10;
      const gather=smooth((leaving-phase*.16)/.84);
      const reach=still?(t.top<h&&r.bottom<0?1:0):smooth((arrival-phase*.62)/.38);
      const [tx,ty,angle]=foliage[order];
      const railX=margin+Math.sin(phase*5+travel*8)*Math.min(7,margin*.28);
      const railY=mid+length*(phase-.5);
      path[order]=(order===0?'M':'L')+railX+' '+railY;
      const x0=mix(r.left+s.x,railX,gather);
      const y0=mix(r.top+s.y,railY,gather);
      const sway=Math.sin(Math.PI*reach);
      const x=mix(x0,treeX+scale*tx,reach)+sway*(tx<130?-5:12);
      const y=mix(y0,treeTop+scale*ty,reach)-sway*(26+phase*35);
      const grow=smooth((reach-.38)/.62);
      const radius=mix(s.radius+(i===5?2:0),small?2.25:3.1,gather);
      node.setAttribute('transform','translate('+x+' '+y+')');
      halo.setAttribute('r',radius*1.92);
      halo.style.opacity=.18*(1-grow)*(1-.55*gather);
      dot.setAttribute('r',radius*(1-grow));
      leaf.setAttribute('transform','rotate('+angle+') scale('+grow*Math.min(1.25,Math.max(.64,scale*3.5))+')');
    }
    thread.setAttribute('d',path.join(' '));
    thread.style.opacity=smooth((leaving-.8)/.2)*.5*(1-smooth(arrival*4));
  }
  function schedule(){if(!request)request=requestAnimationFrame(draw)}
  function refresh(){dirty=true;schedule()}
  new ResizeObserver(refresh).observe(map);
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
