// An original pixel companion. The browser cursor remains untouched.
(() => {
 const pet = document.querySelector('#dino');
 const button = document.querySelector('#pet-setting');
 const icon = button.querySelector('canvas');
 const perch = document.querySelector('#perch');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const pointer = matchMedia('(any-pointer: fine)');
 const key = 'shadi-v3-dinosaur';
 let on = true;
 try {on = localStorage.getItem(key) !== 'off'} catch {}
 // One square per pixel. Right-facing, feet at y=19.
 const pixels = [
 '            #######',
 '          ##lllllll##',
 '        ###lgggggggg#',
 '        #o#lggg##ggg##',
 '         ##lggg#wgggg#',
 '       ###lgggg##gg#g#',
 '       #o#lggggggrrgg#',
 '        ##lgggggg#####',
 '      ###lgggggwwww#',
 '      #o#lggggw####',
 ' ##    ##lggggww#',
 ' #l# ###lggg#ggg##',
 ' #gl##lggggg####g#',
 ' #sggggggggggwww##',
 '  #ssgggggggwww#',
 '   ##ssggggwww#',
 '     ##ssgggg#',
 '       ######'
 ];
 const palette={'#':'#103553',g:'#41bc91',l:'#89e4af',s:'#208a76',o:'#ffb52d',r:'#fb9382',w:'#fff5cc'};
 const ctx=pet.getContext('2d');
 const mini=icon.getContext('2d');
 pet.width=icon.width=28; pet.height=icon.height=24;
 const sprite=document.createElement('canvas');
 sprite.width=28;sprite.height=24;
 const base=sprite.getContext('2d');
 pixels.forEach((line,y)=>[...line].forEach((c,x)=>{
   if(c===' ')return;
   base.fillStyle=palette[c];base.fillRect(x+1,y+3,1,1);
 }));
 function paint(g,mode,step,blink,back) {
   g.clearRect(0,0,28,24);
   g.save();
   if(back){g.translate(28,0);g.scale(-1,1)}
   const box=(c,x,y,w=1,h=1)=>{g.fillStyle=palette[c]||c;g.fillRect(x,y,w,h)};
   for(const [leg,x] of [9,14].entries()){
     let y=19-(step===leg+1?1:0);
     box('#',x,y,4,4);box('#',x+3,y+2,2,2);
     box('s',x+1,y,2,3);box('g',x+2,y,1,3);box('g',x+3,y+2);
   }
   if(step)g.translate(0,-1);
   g.drawImage(sprite,0,0);
   if(blink){box('g',16,6,2,3);box('#',16,8,2)}
   if(mode==='research'){
     // Field hat
     box('#',11,2,9,4);box('o',12,3,7,2);box('#',9,5,14);box('w',11,4,9);
     box('#',19,14,2,4);box('#',20,10,5,5);box('#',19,11,7,3);
     box('#9de4fc',21,11,3,3);box('white',21,11);
   } else if(mode==='publications'){
     // Glasses and an open book
     box('#',11,6,12);box('#',14,6,5,5);box('#',20,6,4,5);
     box('#d0f8ff',15,7,3,3);box('#',16,7,2,2);box('white',16,7);box('#d0f8ff',21,7,2,3);box('#',22,8);
     box('#',16,15,10,5);box('#',15,14,5,5);box('#',22,14,5,5);
     box('#628edf',16,15,4,3);box('#628edf',22,15,4,3);box('w',16,14,4);box('w',22,14,4);
   } else if(mode==='contact'){
     box('#',16,12,11,8);box('white',17,13,9,6);
     for(let i=0;i<5;i++){box('#547acc',17+i,13+i);box('#547acc',25-i,13+i)}
   } else if(mode==='candle'){
     box('#ae3864',17,13,3,4);box('#ae3864',21,13,3,4);box('#ae3864',16,14,9,2);
     box('#ae3864',18,15,5,3);box('#ae3864',19,17,3,2);box('#ae3864',20,19);
     box('white',18,14);
   }
   g.restore();
 }
 let x=0,y=0,px=0,py=0,back=false,target=false,started=false;
 let frame=0,last=0,lastMove=0,hop=-1000,mode='about',lastPose='',stay=false;
 const following=()=>pointer.matches&&!motion.matches;
 const sections=[...document.querySelectorAll('#about,#research,#candle,#genai,#publications,#contact')];
 function place() {
   const rect=perch.getBoundingClientRect();
   const home=rect.bottom>110 && rect.bottom<innerHeight+60;
   const compact=!following() || innerWidth<1080;
   pet.style.visibility=!home && compact && !(following() && target && performance.now()-lastMove<2400)?'hidden':'visible';
   const xx=home?rect.left-30:innerWidth-68;
   const yy=home?rect.bottom-48:innerHeight-66;
   return [xx,yy];
 }
 function zone(){
   const at=target && py>76 ? py : Math.min(innerHeight*.5,400);
   let next='about';
   for(const section of sections){
     const b=section.getBoundingClientRect();
     if(b.top<=at)next=section.id==='genai'?'research':section.id;
     if(next==='candle' && section.id==='candle' && b.bottom<at)next='research';
   }
   if(innerHeight+scrollY>=document.documentElement.scrollHeight-4 && (!target || py<76))next='contact';
   if(next!==mode){
     mode=next;paint(mini,mode,0,false,false);
     if(!motion.matches)hop=performance.now();
   }
 }
 function request(){if(!frame&&on)frame=requestAnimationFrame(tick)}
 function tick(now) {
   frame=0;
   if(!on)return;
   const dt=Math.min(50,now-last);last=now;
   if(target && now-lastMove>=2400){target=false;zone()}
   const active=target&&following()&&now-lastMove<2400;
   let [tx,ty]=place();
   if(active){
     tx=px>innerWidth-95?px-68:px+17;
     ty=py>innerHeight-92?py-62:py+15;
   }
   if(!started||!following()||(!target&&!stay)){x=tx;y=ty;started=true}
   const dx=tx-x,dy=ty-y;
   const walking=Math.hypot(dx,dy)>3;
   if(Math.abs(dx)>3)back=dx<0;
   if(!active&&!walking){back=tx>innerWidth*.5;stay=false}
   const ease=1-Math.exp(-dt/(active?75:170));
   x+=dx*ease;y+=dy*ease;
   const lift=motion.matches?0:Math.max(0,Math.sin(Math.min(1,(now-hop)/370)*Math.PI))*13;
   pet.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y-lift)+'px,0)';
   const step=walking&&following()?1+Math.floor(now/110)%2:0;
   const blink=active&&now%3400<135;
   const pose=mode+step+blink+back;
   if(pose!==lastPose){paint(ctx,mode,step,blink,back);lastPose=pose}
   if(walking||active||lift>0)request();
 }
 function sync(){
   button.setAttribute('aria-pressed',on);
   button.title=on?'Hide dinosaur':'Show dinosaur';
   pet.hidden=!on;
   started=false;target=false;stay=false;
   zone();request();
 }
 button.onclick=()=>{
   on=!on;
   try{localStorage.setItem(key,on?'on':'off')}catch{}
   sync();
 };
 document.addEventListener('pointermove',e=>{
   if(!on||e.pointerType!=='mouse'||!following())return;
   px=e.clientX;py=e.clientY;
   lastMove=performance.now();target=true;stay=true;zone();request();
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{target=false;zone();request()});
 document.addEventListener('pointerdown',e=>{
   if(!on||motion.matches||button.contains(e.target))return;
   hop=performance.now();request();
 });
 function moved(){if(on){if(performance.now()-lastMove>2400)target=false;zone();request()}}
 addEventListener('scroll',moved,{passive:true});
 addEventListener('resize',moved);
 motion.addEventListener('change',sync);
 pointer.addEventListener('change',sync);
 new ResizeObserver(moved).observe(document.querySelector('#about'));
 paint(mini,mode,0,false,false);
 sync();
})();
