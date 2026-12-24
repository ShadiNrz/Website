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

const sections = [...document.querySelectorAll("main > section[id]")];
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



// Restart each short demo when it enters the viewport.
const previews = document.querySelectorAll("#care-preview, #reddit-preview, #spark-preview, .clip");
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


// Each part of a scene enters at one time and leaves at another. The loop pauses off screen.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const entrances = {
    pop: { opacity: 0, transform: "scale(.55)" },
    up: { opacity: 0, transform: "translateY(24px)" },
    fade: { opacity: 0, transform: "none" },
    zoom: { opacity: 0, transform: "scale(.8)" },
    shrinkless: { opacity: 0, transform: "none" },
  };
  for (const clip of document.querySelectorAll(".clip")) {
    const total = Number(clip.dataset.seconds), at = seconds => Math.min(1, seconds / total);
    const parts = [...clip.querySelectorAll("[data-show]")].map(el => {
      const [start, end] = el.dataset.show.split(" ").map(Number), kind = el.dataset.from;
      const hidden = entrances[kind], shown = { opacity: 1, transform: "none" };
      const away = { opacity: 0, transform: "none" };
      return el.animate([
        hidden,
        { ...hidden, offset: at(start), easing: "cubic-bezier(.2,1.3,.4,1)" },
        { ...shown, offset: at(start + 0.5) },
        { ...shown, offset: at(end - 0.3), easing: "ease-in" },
        { ...away, offset: at(end) },
        away,
      ], { duration: total * 1000, iterations: Infinity });
    });
    // Outlines draw themselves as their part begins.
    for (const group of clip.querySelectorAll(".draw")) {
      const start = parseFloat(group.style.getPropertyValue("--at"));
      for (const path of group.querySelectorAll(".ink")) parts.push(path.animate([
        { strokeDashoffset: 1 },
        { strokeDashoffset: 1, offset: at(start), easing: "ease-in-out" },
        { strokeDashoffset: 0, offset: at(start + 1.3) },
        { strokeDashoffset: 0 },
      ], { duration: total * 1000, iterations: Infinity }));
    }
    parts.forEach(part => part.pause());
    new IntersectionObserver(([entry]) => {
      parts.forEach(part => entry.isIntersecting ? part.play() : part.pause());
    }, { threshold: 0.2 }).observe(clip);
  }
})();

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
    // Leave the scrollbar out of the page width, so the room lines up with the logo.
    root.style.setProperty('--page',root.clientWidth+'px');
    const rect=hero.getBoundingClientRect(), portrait=photo.getBoundingClientRect();
    const intro=copy.getBoundingClientRect();
    const narrow=innerWidth<=800;
    const horizontal=narrow?Math.max(49,Math.min(74,intro.left+intro.width*.085)):
      rect.left+parseFloat(getComputedStyle(hero.querySelector('.art-credit')).left)+parseFloat(getComputedStyle(room).height)*125/470;
    const vertical=narrow?intro.top+intro.height*.46:portrait.top+portrait.height/2;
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
      timeline.push(el.animate(frames,{duration:3000,fill:'both'}));
    }
    const ease='cubic-bezier(.42,0,.25,1)';
    // The artwork settles at the same coordinates that it occupies at rest.
    const art=room.getBoundingClientRect();
    const dx=frame.left+frame.width/2-art.left-art.width/2;
    const dy=frame.top+frame.height/2-art.top-art.height/2;
    const size=(narrow?Math.min(innerWidth*.54,260):Math.min(frame.height*.95,innerHeight*.74))/art.height;
    const start=shift(dx,dy+base,size);
    const settled=shift(0,0,1);
    const restingOpacity=getComputedStyle(room).opacity;
    run(room,[
      {opacity:0,transform:shift(dx,dy+base,size*.94),easing:'ease-out'},
      {offset:.14,opacity:1,transform:start},
      {offset:.29,opacity:1,transform:start,easing:ease},
      {offset:narrow ? .60 : .64,opacity:1,transform:narrow?shift(dx-side,dy+base,size*.89):shift(0,0,.88),easing:'ease-in-out'},
      ...(narrow?[{offset:.7,opacity:.095,transform:shift(dx-side,dy+base,size*.89),easing:ease}]:[]),
      {offset:.81,opacity:narrow ? .1 : .66,transform:narrow?shift(0,0,.95):shift(0,0,.97),easing:'ease-out'},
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
  if(root.classList.contains('arriving'))enter();
  window.addEventListener('portfolio-entry',()=>requestAnimationFrame(enter));
  window.addEventListener('portfolio-stop',()=>finish());
})();

// Two clouds of fine grains, Human and AI. Grains keep crossing over, staying a while
// and returning, so each cloud always carries some of the other's color.
(() => {
  const field=document.querySelector('.drift'),canvas=field.querySelector('canvas'),pen=canvas.getContext('2d');
  const sides=[...field.querySelectorAll('.source')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  let seed=7;
  const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const palette=[['232,146,20','244,176,58','214,112,34'],['18,146,138','66,140,200','72,172,152']];
  const sprites=palette.map(set=>set.map(rgb=>{
    const s=document.createElement('canvas');s.width=s.height=48;
    const c=s.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.26,'rgba('+rgb+',.95)');
    g.addColorStop(.38,'rgba('+rgb+',.24)');g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;c.fillRect(0,0,48,48);return s;
  }));
  let grains=[],width=0,height=0,radius=0,centers=[],middle=0,visible=false,request=0,previous=0,clock=40;

  function grain(n){
    // Most grains lie near the surface of a sphere; a few float loose around it.
    const z=random()*2-1,turn=random()*Math.PI*2,loose=random()<.1;
    const bright=random()<.03;
    return {home:n%2,z,turn,far:loose?mix(1.05,1.36,random()):mix(.86,1.03,Math.sqrt(random())),
      spin:mix(.05,.13,random()),cycle:mix(17,34,random()),start:random(),lane:random()+random()-1,
      sway:random()*6.28,size:bright?mix(1.4,2.1,random()):mix(.45,1.05,random()**1.5),
      alpha:bright?.9:mix(.5,.95,random()),tone:Math.floor(random()*3),bright};
  }
  function measure(){
    const box=field.getBoundingClientRect();
    if(!box.width)return;
    const ratio=Math.min(2,devicePixelRatio||1);
    width=box.width;height=box.height;
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    pen.setTransform(ratio,0,0,ratio,0,0);
    middle=height/2;centers=sides.map(el=>el.offsetLeft);
    radius=Math.min(height*.385,width*.145);
    const count=width<500?1500:width<800?2400:3600;
    if(grains.length!==count){seed=7;grains=Array.from({length:count},(_,n)=>grain(n))}
  }
  function inCloud(g,side){
    const angle=g.turn+clock*g.spin*(side?-1:1),flat=Math.sqrt(1-g.z*g.z);
    const x=flat*Math.cos(angle),depth=flat*Math.sin(angle);
    // Tilt the axis a little, and let the whole cloud breathe.
    const r=radius*g.far*(1+.018*Math.sin(clock*.6+side*2+g.sway));
    return [centers[side]+r*(x*.95+g.z*.3),middle+r*(g.z*.95-x*.3),depth];
  }
  function paint(){
    pen.clearRect(0,0,width,height);
    for(const g of grains){
      const t=(clock/g.cycle+g.start)%1;
      // At home, crossing, visiting, returning.
      const p=t<.5?0:t<.68?(t-.5)/.18:t<.82?1:1-(t-.82)/.18;
      const from=inCloud(g,g.home);
      let x=from[0],y=from[1],depth=from[2],away=0;
      if(p>0){
        const to=inCloud(g,1-g.home),e=mix(p,smooth(p),.65);
        away=Math.sin(Math.PI*e);
        x=mix(from[0],to[0],e);
        y=middle+(from[1]-middle)*(1-smooth(e/.52))+(to[1]-middle)*smooth((e-.48)/.52)
          +away*(g.lane*radius*.075+Math.sin(clock*.7+g.sway+e*5)*radius*.028);
        depth=mix(from[2],to[2],e);
      }
      const light=mix(mix(.42,1,(depth+1)/2),.95,away);
      const r=g.size*mix(mix(.8,1.12,(depth+1)/2),1,away)*(width<500?2.7:3.4);
      pen.globalAlpha=g.alpha*light;
      pen.drawImage(sprites[g.home][g.tone],x-r,y-r,r*2,r*2);
    }
    pen.globalAlpha=1;
  }
  function frame(time){
    request=0;
    if(!width)measure();
    if(!width)return;
    if(!reduced.matches)clock+=Math.min(60,Math.max(0,time-previous))/1000;
    previous=time;paint();
    if(visible&&!reduced.matches)schedule();
  }
  function schedule(){if(!request)request=requestAnimationFrame(frame)}
  new ResizeObserver(()=>{measure();schedule()}).observe(field);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(field);
  reduced.addEventListener('change',schedule);
})();

// Four leaves leave the portrait, follow the reader down the page and settle on the
// cypress. Each brings a word that stays a few seconds beside the caption; the leaves remain.
(() => {
  const tree=document.querySelector('.cypress'),caption=document.querySelector('.sarv-caption');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Position and angle on the 260 x 780 artwork, and the word a leaf carries.
  const foliage=[
    [130,49,-88],[109,147,-111,'Courageous'],[148,181,-61],[98,247,-119],
    [167,297,-57,'Resilient'],[81,345,-124,'Authentic'],[184,380,-56],[70,447,-126],
    [195,495,-52,'Ambitious'],[54,551,-123],[206,585,-45]
  ];
  const drawing='<path class="plume" d="M0 0Q6-7 22-3Q14 5 0 0Z"/><path d="M0 0Q7 3 22-3Q14 5 0 0" fill="#324e23"/>'+
    '<path class="vein" d="M-2 0Q6 1 20-2.7M5 0l3-2.8M8-.35l3.2-3.2M11-.86l3.6-2.8M14-1.46l2.9-2M6 .2l2 1.6M9-.25l2 1.5M12-.8l2 1.3"/>'+
    '<path d="M-2 0Q6 1 20-2.7" fill="none" stroke="#eed190" stroke-width=".57"/>';
  const sizeOf=i=>2.3+(i%3)*.21;
  tree.innerHTML='<svg class="foliage" viewBox="0 0 260 780" aria-hidden="true"><defs>'+
    '<linearGradient id="leaf-green" x1="0" y1=".3" x2=".93" y2=".8"><stop stop-color="#203d26"/><stop offset=".5" stop-color="#23643c"/><stop offset="1" stop-color="#57813e"/></linearGradient></defs>'+
    foliage.map(([x,y,angle,word],i)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+sizeOf(i)+' '+(x<130?-1:1)*sizeOf(i)+')"><g class="leaf waiting'+(word?' carried':'')+'">'+drawing+'</g></g>').join('')+'</svg>'+
    foliage.map(([x,,,word])=>word?'<span class="virtue'+(x<130?' left':'')+'">'+word+'</span>':'').join('');
  document.documentElement.classList.add('has-seeds');
  const settled=[...tree.querySelectorAll('.leaf')],words=[...tree.querySelectorAll('.virtue')];
  const sky=document.createElementNS('http://www.w3.org/2000/svg','svg');
  sky.classList.add('leaf-flight');sky.setAttribute('aria-hidden','true');
  document.body.append(sky);
  const flying=foliage.map((f,i)=>({f,i})).filter(({f})=>f[3]).map(({f,i},order)=>{
    const node=document.createElementNS(sky.namespaceURI,'g');
    node.innerHTML=drawing;sky.append(node);
    return {node,f,i,order,word:words[order],home:settled[i]};
  });
  const last=flying.length-1;
  // Where each leaf waits in the portrait, as a share of its size, with its angle.
  const portrait=document.querySelector('.headshot'),perch=[[0.054,0.273,-129,0.88],[0.017,0.338,178.5,1.22],[0.005,0.444,-142.5,1.02],[-0.012,0.496,153.5,0.74]];
  const art=document.createElementNS(sky.namespaceURI,'svg');
  art.setAttribute('viewBox','0 0 342 342');art.setAttribute('aria-hidden','true');art.classList.add('photo-leaves');
  art.innerHTML=perch.map(([x,y,angle,size],k)=>'<g transform="translate('+x*342+' '+y*342+')"><g transform="rotate('+angle+') scale('+size+')"><g class="sway" style="animation-delay:-'+k*.9+'s">'+drawing+'</g></g></g>').join('');
  portrait.append(art);
  for(const item of flying){
    item.tag=document.createElementNS(sky.namespaceURI,'text');
    item.tag.textContent=item.word.textContent;sky.append(item.tag);
  }
  const perched=[...art.children];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  // Seconds: gap between landings, one flight, and how long all the words stay.
  const GAP=.2,FLIGHT=1.25,HOLD=4.5,SPEAK=GAP+FLIGHT*.8,LANDED=last*GAP+FLIGHT,END=LANDED+HOLD;
  let played=0,clock=0,previous=0,request=0,busy=false,wind=0,lastY=scrollY;
  // Each leaf has its own weight, reach and rhythm.
  const nature=[{x:-.5,y:-.12,lag:1,pace:1.1},{x:.7,y:.2,lag:1.7,pace:.74},{x:-.15,y:-.28,lag:.7,pace:1.32},{x:.45,y:.1,lag:2.1,pace:.9}];

  function layout(){
    const scale=Math.min(tree.clientWidth/260,tree.clientHeight/780),mid=tree.clientWidth/2,top=(tree.clientHeight-scale*780)/2;
    for(const {f:[x,y,angle],i,word} of flying){
      const reach=22*sizeOf(i),turn=angle*Math.PI/180,side=x<130?-1:1;
      word.style.left=mid+(x-130+reach*Math.cos(turn))*scale+side*6+'px';
      word.style.top=top+(y+reach*Math.sin(turn)*.72)*scale+'px';
    }
    schedule();
  }
  function finish(){
    settled.forEach(el=>el.classList.remove('waiting'));words.forEach(el=>el.classList.remove('shown'));
    caption.classList.add('bloom');sky.style.display='none';
  }
  function draw(time){
    request=0;
    if(reduced.matches){finish();return}
    const dt=Math.min(60,Math.max(0,time-previous))/1000;previous=time;clock+=dt;
    const t=tree.getBoundingClientRect(),h=innerHeight,small=innerWidth<=650;
    const seen=(Math.min(t.bottom,h)-Math.max(t.top,0))/t.height;
    // Play once the tree is in view. Scrolling well away lifts the leaves off again.
    if(seen>.4||t.bottom<h*.6)played=Math.min(END,played+dt);
    else if(t.top>h+40)played=Math.max(0,Math.min(played,LANDED)-dt*3);
    const scale=Math.min(t.width/260,t.height/780);
    const treeX=t.left+t.width/2-130*scale,treeY=t.top+(t.height-780*scale)/2;
    const page=scrollY/Math.max(1,document.documentElement.scrollHeight-h);
    const gutter=Math.max(small?7:13,Math.min(44,(innerWidth-Math.min(1140,innerWidth*.9))*.25));
    const p=portrait.getBoundingClientRect(),unit=p.width/342;
    // Words travel beside the leaves wherever the margin has room for them.
    const side=document.querySelector('#research .shell')?.getBoundingClientRect().left||0,roomy=side>=74;
    wind+=((scrollY-lastY)-wind)*Math.min(1,dt*5);lastY=scrollY;
    let moving=false;
    for(const {node,tag,f:[x,y,angle],i,order,word,home} of flying){
      const enter=smooth((scrollY-24-order*70)/430),fly=smooth((played-order*GAP)/FLIGHT);
      const landed=fly>=1;
      home.classList.toggle('waiting',!landed);
      word.classList.toggle('shown',landed&&played<END);
      node.style.display=tag.style.display=landed||enter<=0?'none':'';
      perched[order].classList.toggle('gone',enter>0);
      if(landed||enter<=0)continue;
      moving=true;
      const self=nature[order],beat=clock*self.pace+order*2.1;
      const flutter=Math.sin(beat)+.45*Math.sin(beat*2.3+1),drift=Math.sin(scrollY*.0045*self.pace+order*1.9);
      const push=Math.max(-46,Math.min(46,wind*1.1))*self.lag;
      const span=roomy?Math.min(20,side*.16):small?2:6,pitch=roomy?Math.min(78,h*.105):Math.min(58,h*.078);
      const railX=(roomy?side*.5:gutter)+self.x*span+flutter*(small?1.5:4)+drift*(small?1.5:6);
      const railY=h*mix(.36,.6,page)+(order-last/2+self.y)*pitch+Math.cos(beat*.8)*6-push;
      const [sx,sy,rest,grow]=perch[order];
      const x0=mix(p.left+sx*p.width,railX,enter),y0=mix(p.top+sy*p.height,railY,enter)-Math.sin(Math.PI*enter)*26;
      const arc=Math.sin(Math.PI*fly),lift=Math.min(150,h*.17);
      const px=mix(x0,treeX+x*scale,fly)+arc*(x<130?-12:46),py=mix(y0,treeY+y*scale,fly)-arc*(lift+order*8);
      const size=mix(mix(unit*grow,small?.72:1.05,enter),sizeOf(i)*scale,fly);
      const spin=mix(mix(rest,100+order*23+flutter*24+drift*34+push*.7,enter)+Math.sin(Math.PI*enter)*60,angle,fly)+arc*70*(order%2?1:-1);
      // Turning in the air shows the leaf edge-on for a moment.
      const roll=mix(1,.42+.58*Math.abs(Math.cos(beat*.62+drift)),enter*(1-fly));
      node.setAttribute('transform','translate('+px+' '+py+') rotate('+spin+') scale('+size+' '+(x<130&&fly>.5?-size:size)*roll+')');
      const goal=word.getBoundingClientRect(),words=innerWidth>800?1:0;
      const beside=px+mix(-14*unit,-2,enter),held=roomy?mix(beside,Math.max(37,Math.min(side-41,beside)),smooth((enter-.8)/.2)):beside;
      tag.setAttribute('x',mix(held,goal.left+goal.width/2,fly));
      tag.setAttribute('y',mix(py+mix((order<2?16:30)*unit,30,enter),goal.top+goal.height/2+4,fly));
      tag.style.opacity=roomy?words*smooth((enter-.35)/.5):Math.max(0,fly*2-1);
      node.style.opacity=mix(1,small?.8:.94,enter*(1-fly));
    }
    // The leaves that carry no word open quietly once the others arrive.
    settled.forEach((el,i)=>{if(!foliage[i][3])el.classList.toggle('waiting',played<LANDED*.55)});
    caption.classList.toggle('bloom',played>=SPEAK);
    busy=moving||played>0&&played<END;
    if(busy)schedule();
  }
  function schedule(){if(!request)request=requestAnimationFrame(draw)}
  new ResizeObserver(layout).observe(tree);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  layout();
})();

// Three questions take turns beside the interests, each with its shape. They wait while
// off screen, and stop when someone pauses them.
(() => {
  const ask=document.querySelector('.ask'),items=[...ask.querySelectorAll('li')],steps=[...ask.querySelectorAll('.ask-steps button:not(.hold)')],hold=ask.querySelector('.hold');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ask.classList.add('still');return}
  // Words arrive one after another.
  for(const text of ask.querySelectorAll('.question')){
    let count=0;const wrap=(word,key)=>{const span=document.createElement('span');span.style.setProperty('--w',count++);span.textContent=word;if(key)span.className='key';return span};
    const pieces=[...text.childNodes].flatMap(node=>node.nodeName==='BR'?[node]:node.textContent.split(/(\s+)/).filter(Boolean).map(word=>/^\s+$/.test(word)?document.createTextNode(' '):wrap(word,node.nodeType===1)));
    text.replaceChildren(...pieces);
  }
  const STAY=5000;
  let now=0,left=STAY,last=0,seen=false,held=false,request=0;
  const film=i=>items[i].querySelector('video');
  function show(next){
    if(next!==now){items[now].classList.remove('now');items[now].classList.add('gone');const old=now;setTimeout(()=>{items[old].classList.remove('gone');film(old).pause()},750)}
    now=next;left=STAY;items[now].classList.remove('gone');items[now].classList.add('now');
    steps.forEach((step,i)=>i===now?step.setAttribute('aria-current','true'):step.removeAttribute('aria-current'));
    const video=film(now);try{video.currentTime=0}catch{}
    // The whole movement fits inside the question's five seconds.
    video.playbackRate=1.15;
    if(seen)video.play().catch(()=>{});
    film((now+1)%items.length).preload='auto';
  }
  function tick(time){
    request=0;const past=Math.min(100,time-last);last=time;
    if(!seen||held||document.hidden)return;
    left-=past;if(left<=0)show((now+1)%items.length);
    request=requestAnimationFrame(tick);
  }
  function run(){if(!request&&seen&&!held){last=performance.now();request=requestAnimationFrame(tick)}}
  steps.forEach((step,i)=>step.addEventListener('click',()=>{show(i);run()}));
  hold.addEventListener('click',()=>{held=!held;hold.classList.toggle('held',held);hold.setAttribute('aria-label',held?'Play the questions':'Pause the questions');const video=film(now);if(held)video.pause();else{if(!video.ended)video.play().catch(()=>{});run()}});
  document.addEventListener('visibilitychange',run);
  new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;const video=film(now);if(!seen)video.pause();else if(!held&&!video.ended)video.play().catch(()=>{});run()},{threshold:.25}).observe(ask);
})();

/* Open and close "More about this research" smoothly, without moving the picture beside it. */
(() => {
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".research-card details").forEach(details => {
    const card=details.closest(".research-card"),more=details.querySelector(".more"),summary=details.querySelector("summary");
    if(!more) return;
    details.classList.add("glide");
    /* The card centers its two sides; hold them where they are while the text grows. */
    const hold=() => {
      if(card.dataset.held || getComputedStyle(card).display!=="grid") return;
      const top=card.getBoundingClientRect().top+parseFloat(getComputedStyle(card).paddingTop)+parseFloat(getComputedStyle(card).borderTopWidth);
      const gaps=[...card.children].map(side => side.getBoundingClientRect().top-top);
      [...card.children].forEach((side,n) => { side.style.alignSelf="start"; side.style.marginTop=`${gaps[n]}px`; });
      card.dataset.held="1";
    };
    const release=() => { [...card.children].forEach(side => { side.style.alignSelf=side.style.marginTop=""; }); delete card.dataset.held; };
    const finish=() => { if(!details.classList.contains("is-open")){ details.open=false; release(); } };
    summary.addEventListener("click",event => {
      event.preventDefault();
      if(details.classList.contains("is-open")){
        details.classList.remove("is-open");
        if(calm.matches) finish();
      }else{
        hold(); details.open=true; more.offsetHeight; details.classList.add("is-open");
      }
    });
    more.addEventListener("transitionend",event => { if(event.target===more && event.propertyName==="grid-template-rows") finish(); });
    /* Opened by the browser itself, for example by find-in-page. */
    details.addEventListener("toggle",() => { if(details.open && !details.classList.contains("is-open") && !card.dataset.held) details.classList.add("is-open"); });
    let width=innerWidth;
    addEventListener("resize",() => { if(innerWidth!==width){ width=innerWidth; release(); } });
  });
})();

/* The Reddit films scroll to their own posts and replies, whatever the screen size. */
(() => {
  const place=() => document.querySelectorAll(".rd").forEach(film => {
    const view=film.querySelector(".two"),page=view.querySelector(".rd-page"),end=Math.max(0,page.scrollHeight-view.clientHeight);
    const stop=el => -Math.min(end,Math.max(0,el.offsetTop-4));
    const [one,two,three]=film.matches(".rd-care")
      ? [page.querySelector(".rd-post"),null,null]
      : [page.querySelector(".rd-reply"),page.querySelector(".rd-paper"),null];
    page.style.setProperty("--s1",`${stop(one)}px`);
    page.style.setProperty("--s2",two ? `${-Math.min(end,two.getBoundingClientRect().top-page.getBoundingClientRect().top-6)}px` : `${-end}px`);
    page.style.setProperty("--s3",`${-end}px`);
  });
  place(); document.fonts?.ready.then(place); addEventListener("resize",place);
})();
