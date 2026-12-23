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

// Human and AI each send ripples across the same water. When a ripple arrives,
// that side takes on some of its color and answers with both colors.
(() => {
  const pool=document.querySelector('.water'),canvas=pool.querySelector('canvas');
  const sides=[...pool.querySelectorAll('.source')];
  const gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!gl)return;
  const CROSSING=3.5,CYCLE=3.9,LAG=.16;
  const code=`precision highp float;
    uniform vec2 size,human,ai;uniform float time,speed;
    float ring(float back){return sin(back*WAVE)*exp(-pow((back-SPAN)/(SPAN*.62),2.));}
    // x: height, y: amber, z: teal
    vec3 pulse(vec2 p,vec2 from,float age,float own){
      if(age<0.)return vec3(0.);
      vec2 d=(p-from)*vec2(1.,2.05);
      float front=age*speed,back=front-length(d);
      if(back<-4.||back>SPAN*3.)return vec3(0.);
      float fade=mix(1.,.5,smoothstep(0.,1.,age/CROSSING))*(1.-smoothstep(CROSSING*.98,CROSSING*1.4,age))*smoothstep(0.,.35,age);
      float h=ring(back)*fade,carried=.62*smoothstep(SPAN*.75,SPAN*1.5,back);
      float body=max(h,0.);
      return vec3(h,body*mix(own,1.-own,carried),body*mix(1.-own,own,carried));
    }
    vec3 water(vec2 p){
      float t=mod(time,CYCLE),l=mod(time-LAG,CYCLE);
      return pulse(p,human,t,1.)+pulse(p,human,t+CYCLE,1.)+pulse(p,ai,l,0.)+pulse(p,ai,l+CYCLE,0.);
    }
    void main(){
      vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
      vec2 q=(p/size-.5)*2.;
      float body=smoothstep(1.,.35,pow(abs(q.x),3.)+pow(abs(q.y),2.2));
      vec3 w=water(p);
      float swell=sin(p.x*.021+time*.5+sin(p.y*.05))*sin(p.y*.075-time*.37)*.05;
      vec2 e=vec2(1.2,0.);
      float slope=(water(p+e).x-w.x)*.8+(water(p+e.yx).x-w.x)*1.2+swell*.5;
      float sum=w.y+w.z,ink=1.-exp(-sum*2.1);
      vec3 tint=mix(vec3(.965,.655,.205),vec3(.16,.655,.625),w.z/max(sum,.0001));
      vec3 color=mix(vec3(.875,.935,.982)+swell*.5,tint,ink*.82);
      color=mix(color,vec3(1.),clamp(-slope*2.6,0.,.8));
      color*=1.-clamp(slope*.75,0.,.2);
      float alpha=body*mix(.72,1.,ink);
      gl_FragColor=vec4(color*alpha,alpha);
    }`;
  let program,at={},ratio=1,ready=false,visible=false,request=0,previous=0,clock=5.5;
  function build(span){
    const shader=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);return s};
    const number=x=>x.toFixed(4);
    const text=code.replaceAll('WAVE',number(2.6*Math.PI/span)).replaceAll('SPAN',number(span))
      .replaceAll('CROSSING',number(CROSSING)).replaceAll('CYCLE',number(CYCLE)).replaceAll('LAG',number(LAG));
    program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,text));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const name of ['size','human','ai','time','speed'])at[name]=gl.getUniformLocation(program,name);
    return true;
  }
  function measure(){
    const box=pool.getBoundingClientRect();
    if(!box.width)return;
    ratio=Math.min(1.5,devicePixelRatio||1);
    canvas.width=Math.round(box.width*ratio);canvas.height=Math.round(box.height*ratio);
    const [h,m]=sides.map(el=>(el.offsetLeft)*ratio),middle=canvas.height/2;
    ready=build(Math.max(24,Math.min(44,box.width*.042))*ratio);
    if(!ready)return;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(at.size,canvas.width,canvas.height);
    gl.uniform2f(at.human,h,middle);gl.uniform2f(at.ai,m,middle);
    gl.uniform1f(at.speed,(m-h)/CROSSING);
  }
  // Seconds since the latest ripple from the other side arrived.
  const since=from=>((clock-from-CROSSING)%CYCLE+CYCLE)%CYCLE;
  function paint(){
    if(!ready)return;
    gl.uniform1f(at.time,clock);
    gl.drawArrays(gl.TRIANGLES,0,3);
    sides.forEach((el,i)=>{
      const t=since(i?0:LAG),rise=Math.min(1,t/.45);
      el.style.setProperty('--mix',(.22+.68*rise*Math.exp(-Math.max(0,t-.6)*.75)).toFixed(3));
      el.style.scale=(1+.075*Math.sin(Math.PI*Math.min(1,t/.75))).toFixed(4);
    });
  }
  function frame(time){
    request=0;
    if(!reduced.matches)clock+=Math.min(60,Math.max(0,time-previous))/1000;
    previous=time;paint();
    if(visible&&!reduced.matches)schedule();
  }
  function schedule(){if(!request)request=requestAnimationFrame(frame)}
  new ResizeObserver(()=>{measure();schedule()}).observe(pool);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(pool);
  reduced.addEventListener('change',schedule);
})();

// The cypress stands on its own. Its leaves open in place when it comes into view.
(() => {
  const tree=document.querySelector('.cypress'),caption=document.querySelector('.sarv-caption');
  const foliage=[
    [130,49,-88],[109,147,-111],[148,181,-61],[98,247,-119],
    [167,297,-57],[81,345,-124],[184,380,-56],[70,447,-126],
    [195,495,-52],[54,551,-123],[206,585,-45]
  ];
  document.documentElement.classList.add('has-seeds');
  tree.innerHTML='<svg class="foliage" viewBox="0 0 260 780" aria-hidden="true"><defs>'+
    '<linearGradient id="leaf-green" x1="0" y1=".3" x2=".93" y2=".8"><stop stop-color="#203d26"/><stop offset=".5" stop-color="#23643c"/><stop offset="1" stop-color="#57813e"/></linearGradient></defs>'+
    foliage.map(([x,y,angle],i)=>{
      const size=2.3+(i%3)*.21;
      return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+size+' '+(x<130?-size:size)+')"><g class="leaf" style="--order:'+i+'">'+
        '<path class="plume" d="M0 0Q6-7 22-3Q14 5 0 0Z"/><path d="M0 0Q7 3 22-3Q14 5 0 0" fill="#324e23"/>'+
        '<path class="vein" d="M-2 0Q6 1 20-2.7M5 0l3-2.8M8-.35l3.2-3.2M11-.86l3.6-2.8M14-1.46l2.9-2M6 .2l2 1.6M9-.25l2 1.5M12-.8l2 1.3"/>'+
        '<path d="M-2 0Q6 1 20-2.7" fill="none" stroke="#eed190" stroke-width=".57"/></g></g>';
    }).join('')+'</svg>';
  new IntersectionObserver(([entry],watch)=>{
    if(!entry.isIntersecting)return;
    tree.classList.add('grown');caption.classList.add('bloom');watch.disconnect();
  },{threshold:.55}).observe(tree);
})();
