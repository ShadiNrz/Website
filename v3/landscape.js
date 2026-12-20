// A small alpine panorama, drawn once per size at a consistent pixel scale.
(() => {
 const canvas = document.querySelector('#landscape');
 const ctx = canvas.getContext('2d');
 const perch = document.querySelector('#perch');
 function draw() {
  let seed=649;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const w=canvas.width=Math.round(canvas.clientWidth/2);
  const h=canvas.height=Math.round(canvas.clientHeight/2);

  function rect(c,x,y,ww=1,hh=1) {
   ctx.fillStyle=c;
   ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(ww),Math.ceil(hh));
  }
  function disk(c,x,y,r) {
   for(let i=-r;i<=r;i++) {
    let l=Math.round(Math.sqrt(r*r-i*i));
    rect(c,x-l,y+i,2*l+1);
   }
  }
  function noise(x){return Math.sin(.35*x)*.74+Math.sin(x*.09)*1.4+Math.sin(x*1.23)*.49+Math.cos(.56*x)*.58}
  // Sun, wispy clouds and distant birds
  let sx=Math.round(w*.635),sy=Math.floor(h*.52),r=Math.round(h*.117);
  disk('#ffeabb',sx,sy,r+2);
  disk('#ffcd61',sx,sy,r);
  for(let i=0;i<3;i++) rect('#fff4d3',sx-r-5+i*4,sy+3+3*i,r+3+i*6);
  function cloud(x,y,s){
   let a=w*x,b=y*h;
   for(let i=0;i<5;i++) {
    const height=(i==2?5:1+rand()*3)*s;
    rect('#fff',a+i*4*s,b-height,8*s,height);
   }
   rect('#fff',a-4*s,b,30*s);rect('#fff',a+20*s,b+3,10*s);
  }
  cloud(.01,.39,1.45);cloud(.91,.24,1.6);cloud(.53,.49,.7);cloud(.35,.67,1);cloud(.66,.45,.7);
  for(const [a,b] of [[.49,.62],[.52,.59],[.505,.65]]) {
   const x=w*a,y=h*b;
   rect('#6996c9',x,y,2);rect('#6996c9',x+2,y+1,1);rect('#6996c9',x+3,y,2);
  }
  function path(points,rough=1) {
   let j=1;
   return Array.from({length:w},(_,i)=>{
    const x=i/w;
    while(x>points[j][0])j++;
    const [a,b]=points[j-1],[c,d]=points[j];
    return Math.floor(h*(b+(d-b)*(x-a)/(c-a))+rough*noise(i));
   });
  }
  function fill(line,c){line.forEach((y,x)=>rect(c,x,y,1,h-y))}
  fill(path([[0,.29],[.055,.46],[.095,.58],[.13,.51],[.18,.64],[.23,.54],[.3,.69],[.41,.65],[.5,.76],[.63,.575],[.69,.66],[.78,.41],[.83,.54],[.94,.28],[1,.49]],.75),'#d3e7fa');
  // Faceted snowfields, with the light falling toward the lake
  function range(points,palette) {
   const line=path(points,.94);
   let j=1;
   for(let x=0;x<w;x++){
    while(x/w>points[j][0])j++;
    const left=points[j][1]<points[j-1][1],top=line[x];
    const peak=points[left?j:j-1][1]*h;
    const lit=left===(x>w*.57);
    const snow=peak<h*.6?Math.max(0,Math.min(15,(h*.61-peak)*.45)-(top-peak)*.44+noise(x*.82)*1.45):0;
    rect(lit?palette[0]:palette[1],x,top,1,h-top);
    if(snow>0)rect(lit?'#f9fcff':'#deedff',x,top,1,snow);
    for(let k=1;k<4;k++) {
     const len=(.5+.35*Math.sin(x*.47+k*2)+rand()*.25)*9;
     for(let z=0;z<len;z++)if(rand()>.18)rect(lit?palette[2]:palette[3],x+(left?-1:1)*Math.floor(.8*z),top+snow+k*4+z);
    }
   }
  }
  range([[0,.55],[.044,.395],[.082,.57],[.097,.53],[.16,.708],[.218,.595],[.256,.68],[.29,.62],[.347,.719],[.373,.675],[.45,.78],[.6,.72],[.66,.62],[.7,.69],[.76,.48],[.795,.535],[.838,.35],[.86,.405],[.899,.30],[.925,.415],[.967,.255],[1,.4]],['#bfd9f7','#97bee7','#d3e6fc','#82adde']);
  range([[0,.53],[.038,.65],[.063,.583],[.13,.79],[.22,.73],[.3,.76],[.36,.70],[.42,.77],[.45,.74],[.52,.805],[.69,.7],[.746,.63],[.786,.71],[.855,.515],[.893,.612],[.96,.44],[1,.56]],['#92bce7','#759fd2','#a2c8e9','#6c98cc']);
  const lake=Math.floor(h*.811);
  const treeline=path([[0,.58],[.09,.71],[.24,.755],[.28,.78],[.43,.81],[.53,.83],[.63,.78],[.71,.80],[.77,.696],[.89,.63],[.97,.57],[1,.48]],.34);
  treeline.forEach((y,x)=>rect('#6492c0',x,y-rand()*4,1,h));
  rect('#a2d3ef',0,lake,w,h-lake);
  for(let i=0;i<.6*w;i++)rect(rand()<.5?'#bde5f9':'#81b4dd',rand()*w,lake+rand()*h*.18,2+rand()*10);
  for(let i=0;i<35;i++)rect(i%3?'#fff8cd':'#ffdb86',sx+(rand()-.5)*r*2,lake+rand()*h*.19,2+rand()*9);
  function pine(x,y,size,c,shade) {
   y=Math.round(y);size=Math.round(size);
   rect(c,x,y-size,1,size);
   for(let i=3;i<size*.91;i++) {
    const radius=Math.floor((i*.19+.5)*(.42+.62*((i%Math.ceil(size/5))/(size/5)))+rand());
    rect(c,x-radius,y-size+i,radius*2+1);
    if(i%3&&shade)rect(shade,x-radius,y-size+i,radius);
   }
  }
  for (const [start,end,base,height,color] of [[0,.46,.843,.18,'#4f8ab3'],[.675,1,.862,.19,'#4985ad'],[0,.295,.919,.22,'#356c9b'],[.758,1,.94,.16,'#366f95']]){
   for(let x=Math.floor(w*start);x<w*end;x++){
    let f=start?(x/w-start)/(end-start):(end-x/w)/(end-start);
    let y=Math.min(h*base,h*(base-height*f*f)+noise(x)*.42);
    rect(color,x,y,1,Math.floor(h*base)-Math.floor(y)+1);
    if(rand()<.39)pine(x,Math.min(h*base,y+3),4+rand()*h*.15*f,color);
    if(rand()>.67)rect('#d4efff',x,h*base+2,rand()*9);
   }
  }
  const bank=path([[0,.77],[.09,.89],[.17,.895],[.24,.943],[.32,.968],[.42,1.01],[.69,1.04],[.81,.938],[.89,.899],[1,.768]],.47);
  fill(bank,'#24587a');
  for(const [x,y] of [[.006,.41],[.023,.3],[.042,.23],[.066,.18],[.108,.115],[.205,.07],[.832,.08],[.876,.186],[.903,.155],[.928,.307],[.955,.245],[.983,.397],[1,.52]]){
   let k=Math.floor((w-1)*x);
   pine(k,bank[k]+5,h*y,'#214d70','#2c6482');
  }
  for(let x=0;x<w;x++){
    const y=bank[x];
    rect('#3a8585',x,y,1,rand()*4+2);
    rect('#77b098',x,y-1,1,rand()*3);
    if(rand()<.23)rect('#bfd384',x,y-2,2);
    if(rand()<.081)rect(rand()>.6?'white':'#ffc354',x,y-3,1.5,1.5);
  }
  const spot=Math.floor(w*.15);
  perch.style.bottom=(h-bank[spot]+.5)*canvas.clientHeight/h+'px';
 }
 new ResizeObserver(draw).observe(canvas);
 draw();
})();
