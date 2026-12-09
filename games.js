/* Science playground: twelve small teaching games for dante-c-dagandanan.github.io.
   Every model here is simplified for learning. None of the numbers are measured data. */
(()=>{
'use strict';
const D=document,$=(s,r)=>(r||D).querySelector(s),$$=(s,r)=>[...(r||D).querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const C={bg:'#0a0e0c',s1:'#141a16',s2:'#1a221d',line:'#26302a',grid:'#1c2620',ink:'#eef3ea',txt:'#c7d0c3',mute:'#9aa596',acc:'#a6d75b',gold:'#e9c75a',tom:'#ff6b4a',blue:'#60a5fa',vio:'#8b5cf6'};
const F=(px,w)=>(w||500)+' '+px+'px "DM Sans",system-ui,sans-serif';
const rng=seed=>{let s=Math.floor(seed)%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647,(s-1)/2147483646)};
const gauss=r=>{let u=0;while(u<1e-9)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*r())};
const newSeed=()=>Math.floor(Math.random()*2e9)+1;
const rr=(c,x,y,w,h,r)=>{c.beginPath();if(w<=0||h<=0)return;r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const tx=(c,s,x,y,o)=>{o=o||{};c.font=F(o.px||13,o.w);c.textAlign=o.align||'left';c.textBaseline=o.base||'alphabetic';if(o.halo){c.lineWidth=4;c.lineJoin='round';c.strokeStyle=o.halo;c.strokeText(s,x,y)}c.fillStyle=o.fill||C.txt;c.fillText(s,x,y)};
const mix3=(a,b,t)=>{t=clamp(t,0,1);return'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')+')'};
const ramp=(stops,v)=>{if(v<=stops[0][0])return'rgb('+stops[0][1].join(',')+')';for(let i=1;i<stops.length;i++)if(v<=stops[i][0])return mix3(stops[i-1][1],stops[i][1],(v-stops[i-1][0])/(stops[i][0]-stops[i-1][0]));return'rgb('+stops[stops.length-1][1].join(',')+')'};
const wl=n=>{let r=0,g=0,b=0;if(n<440){r=(440-n)/60;b=1}else if(n<490){g=(n-440)/50;b=1}else if(n<510){g=1;b=(510-n)/20}else if(n<580){r=(n-510)/70;g=1}else if(n<645){r=1;g=(645-n)/65}else r=1;const f=n<420?.3+.7*(n-380)/40:n>700?.3+.7*(780-n)/80:1;return[r,g,b].map(v=>Math.round(255*Math.pow(clamp(v*f,0,1),.8)))};
const mem={};
const store={get(k,d){try{const v=localStorage.getItem('dd-lab:'+k);if(v!=null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d},set(k,v){mem[k]=v;try{localStorage.setItem('dd-lab:'+k,JSON.stringify(v))}catch(e){}}};
const star=on=>'<svg class="st'+(on?' on':'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>';
/* slider markup, slider binding, mission list */
const sld=(id,label,min,max,val,step,lo,hi)=>'<label class="g-ctl" for="'+id+'"><span>'+label+'</span><output id="'+id+'-o" for="'+id+'"></output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+(step||1)+'" value="'+val+'">'+(lo?'<small><span>'+lo+'</span><span>'+hi+'</span></small>':'')+'</label>';
const bind=(ui,id,fmt,fn)=>{const el=ui.$('#'+id),o=ui.$('#'+id+'-o');const up=()=>{const v=+el.value;o.textContent=fmt(v);if(fn)fn(v)};ui.on(el,'input',up);up();return{get v(){return+el.value},set(v){el.value=v;up()},el}};
const miss=(el,list)=>{el.innerHTML=list.map(t=>'<li><span class="ck"></span><span>'+t+'</span></li>').join('');const li=[...el.children],has=i=>li[i].classList.contains('ok');return{ok(i){if(has(i))return false;li[i].classList.add('ok');return true},has,all:()=>li.every((l,i)=>has(i)),n:()=>li.filter((l,i)=>has(i)).length}};
const GAMES=[],add=g=>GAMES.push(g);

/* 1. Spectroscopy */
add({id:'oil',tag:'Spectroscopy',title:'Spot the fake oil',
how:'One of these five samples was mixed with cheap oil. Tap a sample to shine light through it, compare its bars with the white marks for pure oil, then call out the fake.',
sci:'Every liquid lets some colors of light through and holds others back, and that pattern works like a fingerprint. Mixing in another oil shifts the pattern, even when the two oils look the same to the eye.',
work:'My thesis device does this for real with virgin avocado oil. It reads 18 color channels, from violet to invisible near-infrared, and a data model estimates how much cheap oil was added.',
build(ui){
const WL=[410,435,460,485,510,535,560,585,610,645,680,705,730,760,810,860,900,940];
const PURE=[.10,.12,.16,.24,.42,.58,.70,.76,.73,.55,.28,.60,.80,.86,.90,.92,.90,.86];
const CHEAP=[.55,.62,.70,.78,.84,.87,.89,.90,.90,.90,.89,.90,.91,.91,.92,.92,.91,.90];
const LV=[.4,.25,.15],AB='ABCDE',N=18,rnd=rng(newSeed());
let lv=0,fake=0,sel=-1,locked=false,score=0,sp=[],col=[];
const shown=new Array(N).fill(0);
ui.root.innerHTML='<div class="oil"><p class="g-lvl" id="g-lvl"></p>'+
'<div class="oil-rack" role="group" aria-label="Oil samples">'+[0,1,2,3,4].map(i=>'<button class="vial" type="button" data-i="'+i+'" aria-pressed="false" aria-label="Sample '+AB[i]+'"><span class="v-g"><span class="v-o"></span></span><span class="v-n">'+AB[i]+'</span><span class="v-r"></span></button>').join('')+'</div>'+
'<div class="g-cv oil-cv"><canvas role="img" aria-label="Bar chart of the light that passes through the selected sample, with white marks for pure avocado oil"></canvas></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-call" type="button" disabled>Pick a sample first</button><button class="g-btn" id="g-next" type="button" hidden>Next round</button></div></div>';
const vials=ui.$$('.vial'),call=ui.$('#g-call'),next=ui.$('#g-next'),lvl=ui.$('#g-lvl');
const spec=x=>PURE.map((p,i)=>clamp(Math.pow(p,1-x)*Math.pow(CHEAP[i],x)+gauss(rnd)*.007,.02,.98));
const oilCol=(x,j)=>'hsl('+(lerp(70,54,x*1.5)+j*2).toFixed(1)+' '+lerp(62,78,x).toFixed(0)+'% '+(lerp(40,54,x*1.2)+j*1.5).toFixed(1)+'%)';
function draw(c,W,H){
 c.clearRect(0,0,W,H);
 const bench=W>=600?150:0,L=bench+14,R=W-14,top=34,bot=H-48,bh=bot-top,gap=W<480?3:5,bw=(R-L-gap*(N-1))/N;
 c.strokeStyle=C.grid;c.lineWidth=1;
 for(let k=0;k<=4;k++){const y=Math.round(top+bh*k/4)+.5;c.beginPath();c.moveTo(L,y);c.lineTo(R,y);c.stroke()}
 for(let i=0;i<N;i++){const x=L+i*(bw+gap),h=shown[i]*bh;
  if(WL[i]>=730){c.fillStyle='rgba(238,243,234,.14)';rr(c,x,bot-h,bw,h,3);c.fill();c.strokeStyle='rgba(238,243,234,.5)';c.lineWidth=1;c.stroke()}
  else{c.fillStyle='rgb('+wl(WL[i]).join(',')+')';rr(c,x,bot-h,bw,h,3);c.fill()}
  if(locked&&shown[i]>PURE[i]+.012){c.fillStyle='rgba(255,107,74,.75)';c.fillRect(x,bot-h,bw,(shown[i]-PURE[i])*bh)}
  const ry=bot-PURE[i]*bh;c.lineCap='butt';
  c.strokeStyle='rgba(0,0,0,.75)';c.lineWidth=5;c.beginPath();c.moveTo(x-1.5,ry);c.lineTo(x+bw+1.5,ry);c.stroke();
  c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(x-1.5,ry);c.lineTo(x+bw+1.5,ry);c.stroke();
 }
 const step=Math.max(1,Math.ceil(40/(bw+gap)));
 for(let i=0;i<N;i+=step)tx(c,WL[i],L+i*(bw+gap)+bw/2,bot+17,{px:13,fill:C.mute,align:'center'});
 const vEnd=L+12*(bw+gap)-gap;
 c.strokeStyle='rgba(238,243,234,.4)';c.lineWidth=1;c.beginPath();c.moveTo(L,bot+23);c.lineTo(L,bot+27);c.lineTo(vEnd,bot+27);c.lineTo(vEnd,bot+23);c.moveTo(vEnd+gap,bot+23);c.lineTo(vEnd+gap,bot+27);c.lineTo(R,bot+27);c.lineTo(R,bot+23);c.stroke();
 tx(c,W<420?'Visible':'Visible light',(L+vEnd)/2,bot+43,{px:13,fill:C.ink,align:'center'});
 tx(c,W<420?'Infrared':'Near-infrared',(vEnd+R)/2,bot+43,{px:13,fill:C.ink,align:'center'});
 c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(L,17);c.lineTo(L+18,17);c.stroke();
 tx(c,'Pure avocado oil',L+25,22,{px:13,fill:C.ink});
 if(sel>=0)tx(c,'Sample '+AB[sel],R,22,{px:14,w:700,fill:C.acc,align:'right'});
 else tx(c,'Tap a sample to read its light',(L+R)/2,top+bh*.3,{px:15,w:600,fill:C.ink,align:'center',halo:'rgba(10,14,12,.9)'});
 if(bench){const y=top+bh*.5,vx=bench/2-4;
  c.fillStyle='rgba(255,248,220,.16)';c.beginPath();c.arc(22,y,14,0,TAU);c.fill();c.fillStyle='#fff8dc';c.beginPath();c.arc(22,y,6,0,TAU);c.fill();
  if(sel>=0){const g=c.createLinearGradient(28,0,bench-28,0);g.addColorStop(0,'rgba(255,248,220,.9)');g.addColorStop(1,'rgba(255,248,220,.25)');c.strokeStyle=g;c.lineWidth=4;c.beginPath();c.moveTo(28,y);c.lineTo(bench-30,y);c.stroke()}
  c.fillStyle='rgba(255,255,255,.05)';rr(c,vx-16,y-52,32,96,10);c.fill();
  if(sel>=0){c.fillStyle=col[sel];rr(c,vx-12,y-26,24,66,7);c.fill()}
  c.strokeStyle='rgba(238,243,234,.8)';c.lineWidth=1.5;rr(c,vx-16,y-52,32,96,10);c.stroke();
  c.fillStyle='#34492a';rr(c,bench-30,y-16,24,32,5);c.fill();c.strokeStyle='rgba(238,243,234,.8)';c.stroke();c.fillStyle='#0b1008';c.fillRect(bench-24,y-6,12,12);
  tx(c,'Light',22,y+36,{px:13,fill:C.mute,align:'center'});tx(c,'Sensor',bench-18,y+40,{px:13,fill:C.mute,align:'center'});
 }
}
const cv=ui.canvas('canvas',draw);
function round(){
 fake=Math.floor(rnd()*5);sel=-1;locked=false;sp=[];col=[];
 for(let i=0;i<5;i++){const x=i===fake?LV[lv]:0;sp.push(spec(x));col.push(oilCol(x,rnd()*2-1))}
 vials.forEach((v,i)=>{v.style.setProperty('--c',col[i]);v.setAttribute('aria-pressed','false');v.className='vial';v.querySelector('.v-r').textContent=''});
 call.disabled=true;call.textContent='Pick a sample first';call.hidden=false;next.hidden=true;
 lvl.innerHTML='<b>Round '+(lv+1)+' of 3</b> The fake holds '+Math.round(LV[lv]*100)+'% cheap oil'+(lv===2?', too little to see by eye.':'.');
 ui.say('Tap each sample and compare its bars with the white marks.');cv.draw();
}
vials.forEach((v,i)=>ui.on(v,'click',()=>{if(locked)return;sel=i;vials.forEach((o,j)=>o.setAttribute('aria-pressed',j===i?'true':'false'));call.disabled=false;call.textContent='Sample '+AB[i]+' is the fake';cv.draw()}));
ui.on(call,'click',()=>{if(sel<0||locked)return;locked=true;const ok=sel===fake,pct=Math.round(LV[lv]*100);if(ok)score++;
 vials.forEach((v,i)=>{v.classList.add(i===fake?'is-fake':'is-pure');v.querySelector('.v-r').textContent=i===fake?'Fake':'Pure';v.setAttribute('aria-pressed',i===fake?'true':'false')});
 ui.say(ok?'Correct. Sample '+AB[fake]+' held '+pct+'% cheap oil. The red patches show where its bars rise above pure oil.':'Not that one. The fake was sample '+AB[fake]+', with '+pct+'% cheap oil. The red patches show where it differs from pure oil.',ok?'ok':'bad');
 sel=fake;call.hidden=true;next.hidden=false;next.textContent=lv<2?'Next round':'See my result';cv.draw()});
ui.on(next,'click',()=>{if(lv<2){lv++;round()}else{next.hidden=true;ui.win(score,score===3?'You caught all three fakes, even the one your eyes could not see.':'You caught '+score+' of 3. Watch the violet and deep red bars next time: they move the most.')}});
ui.loop(dt=>{const t=sel<0?null:sp[sel];let moved=false;for(let i=0;i<N;i++){const d=(t?t[i]:0)-shown[i];if(Math.abs(d)>.0005){shown[i]+=d*(calm?1:Math.min(1,dt*9));moved=true}}if(moved)cv.draw()});
round();
}});

/* 2. Machine learning */
add({id:'ml',tag:'Machine learning',title:'Train the machine',
how:'Each mark is an oil sample measured with two colors of light. Drag the two white handles so your line splits pure from mixed. Then let the machine learn its own line, and test both on samples neither has seen.',
sci:'Machine learning is pattern finding. The computer starts with a bad guess, counts its mistakes, and nudges its line again and again until the mistakes stop shrinking. The honest score is the one on new samples.',
work:'I trained and compared many models like this on my sensor readings, and always judged them on samples that were kept out of training.',
build(ui){
const rnd=rng(newSeed()),S=Math.SQRT1_2;
const mk=n=>{const a=[];for(let i=0;i<n;i++){const pure=i%2===0,u=gauss(rnd)*.17,v=(pure?-.1:.1)+gauss(rnd)*.07;a.push({x:clamp(.5+(u+v)*S,.04,.96),y:clamp(.5+(u-v)*S,.04,.96),pure})}return a};
const train=mk(40),test=mk(40),A={x:.12,y:.5},B={x:.88,y:.5},w=[.3,.3,0],M={l:34,r:12,t:12,b:34};
let fitting=0,fitted=false,tested=false,flip=false;
const side=p=>(B.x-A.x)*(p.y-A.y)-(B.y-A.y)*(p.x-A.x);
const score=(pts,f)=>{let c=0;for(const p of pts)if((side(p)>0)===p.pure)c++;const s=c/pts.length;if(f===undefined)return s<.5?{s:1-s,f:true}:{s,f:false};return{s:f?1-s:s,f}};
const mAcc=pts=>{let c=0;for(const p of pts)if(((w[0]*(p.x-.5)+w[1]*(p.y-.5))*4+w[2]>0)===p.pure)c++;return c/pts.length};
const gd=n=>{while(n--){let g0=0,g1=0,g2=0;for(const p of train){const X=(p.x-.5)*4,Y=(p.y-.5)*4,e=1/(1+Math.exp(-(w[0]*X+w[1]*Y+w[2])))-(p.pure?1:0);g0+=e*X;g1+=e*Y;g2+=e}w[0]-=.8*g0/train.length;w[1]-=.8*g1/train.length;w[2]-=.8*g2/train.length}};
flip=score(train).f;
ui.root.innerHTML='<div class="g2"><div class="g-cv ml-cv"><canvas role="img" aria-label="Scatter plot of oil samples with your dividing line"></canvas><button class="hd" id="g-ha" type="button" aria-label="First line handle. Drag it, or use the arrow keys"></button><button class="hd" id="g-hb" type="button" aria-label="Second line handle. Drag it, or use the arrow keys"></button></div>'+
'<div class="g-side"><div class="g-stats c2"><div class="g-stat"><span>Your line, practice</span><b id="g-ya">–</b></div><div class="g-stat"><span>Machine, practice</span><b id="g-ma">–</b></div><div class="g-stat"><span>Your line, new samples</span><b id="g-yb">–</b></div><div class="g-stat"><span>Machine, new samples</span><b id="g-mb">–</b></div></div>'+
'<div class="g-box"><h4>Missions</h4><ol class="g-miss" id="g-miss"></ol></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-fit" type="button">Let the machine learn</button><button class="g-btn" id="g-test" type="button" disabled>Test on new samples</button></div></div></div>';
const wrap=ui.$('.g-cv'),ha=ui.$('#g-ha'),hb=ui.$('#g-hb'),fit=ui.$('#g-fit'),tst=ui.$('#g-test'),ya=ui.$('#g-ya'),ma=ui.$('#g-ma'),yb=ui.$('#g-yb'),mb=ui.$('#g-mb');
const ms=miss(ui.$('#g-miss'),['Drag the white handles until your line sorts at least 90% correctly','Let the machine learn its own line','Test both lines on 40 samples that neither has seen']);
function draw(c,W,H){
 c.clearRect(0,0,W,H);
 const x0=M.l,x1=W-M.r,y0=M.t,y1=H-M.b,mx=v=>x0+v*(x1-x0),my=v=>y0+(1-v)*(y1-y0);
 const ax=mx(A.x),ay=my(A.y),bx=mx(B.x),by=my(B.y),len=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/len,uy=(by-ay)/len,nx=-uy,ny=ux,K=2400,sg=flip?1:-1;
 c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
 const half=(s,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(ax-ux*K,ay-uy*K);c.lineTo(ax+ux*K,ay+uy*K);c.lineTo(ax+ux*K+nx*K*s,ay+uy*K+ny*K*s);c.lineTo(ax-ux*K+nx*K*s,ay-uy*K+ny*K*s);c.closePath();c.fill()};
 half(sg,'rgba(166,215,91,.08)');half(-sg,'rgba(255,159,67,.08)');
 c.strokeStyle=C.grid;c.lineWidth=1;
 for(let k=1;k<4;k++){const gx=Math.round(x0+(x1-x0)*k/4)+.5,gy=Math.round(y0+(y1-y0)*k/4)+.5;c.beginPath();c.moveTo(gx,y0);c.lineTo(gx,y1);c.moveTo(x0,gy);c.lineTo(x1,gy);c.stroke()}
 const dot=(p,ring,a)=>{const px=mx(p.x),py=my(p.y);c.globalAlpha=a;c.beginPath();if(p.pure){c.fillStyle=C.acc;c.arc(px,py,5.5,0,TAU)}else{c.fillStyle='#ff9f43';c.moveTo(px,py-7);c.lineTo(px+6.5,py+5);c.lineTo(px-6.5,py+5);c.closePath()}c.fill();if(ring){c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()}c.globalAlpha=1};
 train.forEach(p=>dot(p,false,tested?.2:1));if(tested)test.forEach(p=>dot(p,true,1));
 if(fitting||fitted){const n2=w[0]*w[0]+w[1]*w[1]||1e-6,q=Math.sqrt(n2),px=.5-w[2]*w[0]/(4*n2),py=.5-w[2]*w[1]/(4*n2),dx=-w[1]/q,dy=w[0]/q;
  c.strokeStyle=C.blue;c.lineWidth=3;c.setLineDash([9,7]);c.beginPath();c.moveTo(mx(px-dx*2),my(py-dy*2));c.lineTo(mx(px+dx*2),my(py+dy*2));c.stroke();c.setLineDash([])}
 c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(ax-ux*K,ay-uy*K);c.lineTo(ax+ux*K,ay+uy*K);c.stroke();
 const cx=(ax+bx)/2,cy=(ay+by)/2;
 tx(c,'pure side',cx+nx*20*sg,cy+ny*20*sg+4,{px:13,w:600,fill:C.acc,align:'center',halo:'rgba(10,14,12,.85)'});
 tx(c,'mixed side',cx-nx*20*sg,cy-ny*20*sg+4,{px:13,w:600,fill:'#ffb46b',align:'center',halo:'rgba(10,14,12,.85)'});
 c.restore();
 c.strokeStyle=C.line;c.lineWidth=1;c.strokeRect(x0+.5,y0+.5,x1-x0-1,y1-y0-1);
 tx(c,'Red light let through →',(x0+x1)/2,H-11,{px:13,fill:C.mute,align:'center'});
 c.save();c.translate(15,(y0+y1)/2);c.rotate(-Math.PI/2);tx(c,'Green light let through →',0,0,{px:13,fill:C.mute,align:'center'});c.restore();
 let lx=x0+12;const ly=y0+18;
 c.fillStyle=C.acc;c.beginPath();c.arc(lx,ly-4,5,0,TAU);c.fill();tx(c,'pure',lx+10,ly,{px:13,fill:C.ink,halo:'rgba(10,14,12,.85)'});lx+=52;
 c.fillStyle='#ff9f43';c.beginPath();c.moveTo(lx,ly-10);c.lineTo(lx+6,ly+1);c.lineTo(lx-6,ly+1);c.closePath();c.fill();tx(c,'mixed',lx+10,ly,{px:13,fill:C.ink,halo:'rgba(10,14,12,.85)'});lx+=62;
 if(fitting||fitted){c.strokeStyle=C.blue;c.lineWidth=3;c.setLineDash([6,4]);c.beginPath();c.moveTo(lx-4,ly-4);c.lineTo(lx+18,ly-4);c.stroke();c.setLineDash([]);tx(c,'machine',lx+24,ly,{px:13,fill:C.ink,halo:'rgba(10,14,12,.85)'})}
 ha.style.left=ax+'px';ha.style.top=ay+'px';hb.style.left=bx+'px';hb.style.top=by+'px';
}
const cv=ui.canvas('canvas',draw);
const pct=v=>Math.round(v*100)+'%';
function upd(){const r=score(train);flip=r.f;ya.textContent=pct(r.s);if(tested)yb.textContent=pct(score(test,flip).s);if(r.s>=.9&&ms.ok(0))ui.say('Your line now sorts 9 of every 10 samples. Let the machine try next.','ok');cv.draw()}
[[ha,A],[hb,B]].forEach(([el,p])=>{
 ui.on(el,'pointerdown',e=>{el.setPointerCapture(e.pointerId);e.preventDefault();el.focus()});
 ui.on(el,'pointermove',e=>{if(!el.hasPointerCapture(e.pointerId))return;const r=wrap.getBoundingClientRect();p.x=clamp((e.clientX-r.left-M.l)/(r.width-M.l-M.r),0,1);p.y=clamp(1-(e.clientY-r.top-M.t)/(r.height-M.t-M.b),0,1);upd()});
 ui.on(el,'keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!k)return;e.preventDefault();p.x=clamp(p.x+k[0]*.02,0,1);p.y=clamp(p.y+k[1]*.02,0,1);upd()});
});
function fitDone(){fitted=true;fitting=0;ma.textContent=pct(mAcc(train));ms.ok(1);tst.disabled=false;ui.say('The machine made hundreds of small corrections and settled on the dashed blue line. Now the real exam: new samples.','ok')}
ui.on(fit,'click',()=>{if(fitted||fitting)return;fit.disabled=true;if(calm){gd(400);fitDone();cv.draw()}else{fitting=100;ui.say('Learning: each step the machine checks its mistakes and nudges the line.')}});
ui.on(tst,'click',()=>{if(tested)return;tested=true;tst.disabled=true;const u=score(test,flip).s,k=mAcc(test);yb.textContent=pct(u);mb.textContent=pct(k);ms.ok(2);cv.draw();ui.say('The ringed marks are the 40 new samples. Neither line was fitted to them.');
 ui.win(ms.has(0)&&u>=.85?3:u>=.75?2:1,'On new samples your line scored '+pct(u)+' and the machine '+pct(k)+'. '+(u>=k?'You matched the machine.':'The machine won this round.')+' Scores on new samples are the ones that count.')});
ui.loop(()=>{if(!fitting)return;gd(4);fitting--;ma.textContent=pct(mAcc(train));if(!fitting)fitDone();cv.draw()});
upd();ui.say('Drag the two white handles to tilt and move your line.');
}});

/* 3. Computer vision */
add({id:'vision',tag:'Computer vision',title:'Ripe or not?',
how:'A camera does not see fruit. It sees numbers. Build a rule from those numbers that sorts ripe jackfruit from unripe, then send in a batch from the shaded side of the farm.',
sci:'A camera turns every picture into a grid of numbers for brightness and color. A rule that works in good light can fail in shade, so engineers pick measurements that change with the fruit and not with the lighting.',
work:'In the jackfruit project we collected camera images, laser scans and light readings out in the field, where the lighting never stays the same, and linked them to measured fruit quality.',
build(ui){
const rnd=rng(newSeed()),GW=9,GH=11,mask=[];
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const dx=(x-4)/4.5,dy=(y-5)/5.5;if(dx*dx+dy*dy<=1)mask.push([x,y])}
const batch=shade=>{const fr=[];for(let i=0;i<12;i++){const r=i<6?.08+rnd()*.32:.6+rnd()*.35;fr.push({r,ripe:i>=6,sh:false})}
 if(shade){[6,7,8,0,1].forEach(i=>fr[i].sh=true)}
 for(let i=fr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[fr[i],fr[j]]=[fr[j],fr[i]]}
 fr.forEach(f=>{f.yel=clamp(Math.round(f.r*100+gauss(rnd)*2.5),0,100);f.bri=clamp(Math.round((30+44*f.r+gauss(rnd)*1.2)*(f.sh?.6:1)),0,100);f.j=mask.map(()=>rnd()*2-1)});return fr};
let fr=batch(false),phase='train',feat='bright',T=30,sel=0,shown=12,tries=0;
const val=f=>feat==='bright'?f.bri:f.yel,pred=f=>val(f)>=T,right=()=>fr.filter(f=>pred(f)===f.ripe).length;
ui.root.innerHTML='<div class="g2"><div><div class="g-cv vis-cv"><canvas tabindex="0" role="img" aria-label="Twelve jackfruit as the camera sees them. Use the arrow keys to inspect one."></canvas></div><p class="g-note">Gold frame: your rule calls it ripe. Tick or cross: whether the rule was right.</p></div>'+
'<div class="g-side"><div class="g-box"><h4>What the camera sees</h4><div class="vis-ins"><span class="sw" id="g-sw"></span><div><b id="g-i1"></b><b id="g-i2"></b><span id="g-i3"></span></div></div><p class="g-note">Tap any fruit to read its numbers.</p></div>'+
'<div class="g-box"><h4>Your sorting rule</h4><div class="g-chips" role="group" aria-label="What the rule measures"><button type="button" data-f="bright" aria-pressed="true">Brightness</button><button type="button" data-f="yellow" aria-pressed="false">Color (yellowness)</button></div>'+sld('g-th','Call it ripe at or above',0,100,30,1)+'<p class="g-big" id="g-sc"></p></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-go" type="button" disabled>Send a shaded batch</button></div></div></div>';
const cnv=ui.$('canvas'),sw=ui.$('#g-sw'),i1=ui.$('#g-i1'),i2=ui.$('#g-i2'),i3=ui.$('#g-i3'),sc=ui.$('#g-sc'),go=ui.$('#g-go'),chips=ui.$$('[data-f]');
function draw(c,W,H){
 c.clearRect(0,0,W,H);const cw=W/4,ch=H/3,s=Math.max(3,Math.floor(Math.min(cw*.72/GW,(ch-34)*.94/GH)));
 fr.forEach((f,i)=>{const x=(i%4)*cw,y=Math.floor(i/4)*ch,ox=Math.round(x+(cw-GW*s)/2),oy=Math.round(y+10+(ch-36-GH*s)/2),p=pred(f);
  c.fillStyle=f.sh?'rgba(0,0,0,.55)':'rgba(255,255,255,.03)';rr(c,x+4,y+4,cw-8,ch-8,10);c.fill();
  const hH=lerp(104,47,f.r).toFixed(0),hS=lerp(52,78,f.r).toFixed(0);
  mask.forEach((m,k)=>{const L=clamp(f.bri*(1+f.j[k]*.08)+((m[0]+m[1])%2?1.6:-1.6),4,92);c.fillStyle='hsl('+hH+' '+hS+'% '+L.toFixed(1)+'%)';c.fillRect(ox+m[0]*s,oy+m[1]*s,s-.6,s-.6)});
  c.fillStyle=f.sh?'#3b2a17':'#6b4a24';c.fillRect(ox+4*s,oy-s,s-.6,s-.6);
  c.strokeStyle=p?C.gold:'#3a463d';c.lineWidth=p?2.5:1.5;rr(c,x+4,y+4,cw-8,ch-8,10);c.stroke();
  if(phase==='train'||i<shown){const ok=p===f.ripe,bx=x+cw-20,by=y+20;c.fillStyle=ok?C.acc:C.tom;c.beginPath();c.arc(bx,by,10,0,TAU);c.fill();
   c.strokeStyle='#0d110f';c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';c.beginPath();if(ok){c.moveTo(bx-4.5,by+.5);c.lineTo(bx-1,by+4);c.lineTo(bx+5,by-3.5)}else{c.moveTo(bx-4,by-4);c.lineTo(bx+4,by+4);c.moveTo(bx+4,by-4);c.lineTo(bx-4,by+4)}c.stroke();
   tx(c,f.ripe?'ripe':'unripe',x+cw/2,y+ch-13,{px:13,w:600,fill:f.ripe?C.gold:C.txt,align:'center'})}
  else if(f.sh)tx(c,'in shade',x+cw/2,y+ch-13,{px:13,fill:C.mute,align:'center'});
  if(i===sel){c.strokeStyle='#fff';c.lineWidth=2;c.lineCap='round';const q=12,a=x+9,b=y+9,e=x+cw-9,g=y+ch-9;c.beginPath();c.moveTo(a,b+q);c.lineTo(a,b);c.lineTo(a+q,b);c.moveTo(e-q,b);c.lineTo(e,b);c.lineTo(e,b+q);c.moveTo(e,g-q);c.lineTo(e,g);c.lineTo(e-q,g);c.moveTo(a+q,g);c.lineTo(a,g);c.lineTo(a,g-q);c.stroke()}
 });
}
const cv=ui.canvas(cnv,draw);
function ins(){const f=fr[sel];sw.style.background='hsl('+lerp(104,47,f.r).toFixed(0)+' '+lerp(52,78,f.r).toFixed(0)+'% '+f.bri+'%)';i1.textContent='Brightness '+f.bri;i2.textContent='Yellowness '+f.yel+'%';i3.textContent='Your rule says: '+(pred(f)?'ripe':'not ripe yet')}
function upd(){ins();if(phase==='train'){const n=right();sc.textContent=n+' of 12 sorted correctly';go.disabled=n<11}cv.draw()}
const th=bind(ui,'g-th',v=>String(v),v=>{T=v;upd()});
const lock=b=>{th.el.disabled=b;chips.forEach(c=>c.disabled=b)};
chips.forEach(b=>ui.on(b,'click',()=>{feat=b.dataset.f==='yellow'?'yellow':'bright';chips.forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));upd()}));
ui.on(cnv,'click',e=>{const r=cnv.getBoundingClientRect(),i=Math.floor((e.clientX-r.left)/(r.width/4))+4*Math.floor((e.clientY-r.top)/(r.height/3));if(i>=0&&i<12){sel=i;upd()}});
ui.on(cnv,'keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];if(!d)return;e.preventDefault();sel=clamp(sel+d,0,11);upd()});
function end(){const n=right();sc.textContent=n+' of 12 sorted correctly';
 if(n>=11){ui.say('The rule held up in the shade: '+n+' of 12.','ok');ui.win(tries===1?3:tries===2?2:1,'Your rule sorted '+n+' of 12 fruit in bad light. Color barely changes in shade, so it makes a sturdier measurement than brightness.')}
 else{ui.say(feat==='bright'?'Only '+n+' of 12. Shade made ripe fruit look dark, so a rule built on brightness missed them. Go back and build the rule on color.':'Close: '+n+' of 12. Your cut-off sits too near one group. Put it midway between the unripe and the ripe numbers.','bad');go.textContent='Back to practice';go.disabled=false;phase='fail'}}
ui.on(go,'click',()=>{
 if(phase==='train'){tries++;phase='test';fr=batch(true);sel=0;shown=0;go.disabled=true;lock(true);sc.textContent='Sorting the shaded batch…';ui.say('A new batch arrives. Five of these fruit sit in shade.');ins();cv.draw();
  const step=()=>{shown++;cv.draw();if(shown<12)ui.later(step,calm?0:170);else end()};ui.later(step,calm?0:600)}
 else if(phase==='fail'){phase='train';fr=batch(false);sel=0;shown=12;lock(false);go.textContent='Send a shaded batch';ui.say('Practice batch, in good light. The label under each fruit is the truth from cutting it open.');upd()}});
ui.say('Practice batch, in good light. The label under each fruit is the truth from cutting it open. Move the slider until the rule gets them all.');
}});

/* 4. Thermodynamics */
add({id:'boil',tag:'Thermodynamics',title:'Boil it cooler',
how:'Water does not always boil at 100 °C. Use the heater and the vacuum pump to complete the three missions, and watch the blue air dots thin out as the pressure drops.',
sci:'Water boils when its push to become steam matches the air pressure above it. Take air away and that happens at a much lower temperature. Once it boils it cannot get hotter: extra heat only makes more steam.',
work:'Vacuum drying and evaporation use this to remove water from food gently, at temperatures low enough to keep color, flavor and vitamins.',
build(ui){
const Tb=P=>1730.63/(8.07131-Math.log10(P*7.50062))-233.426,rnd=rng(newSeed());
let Pset=101,P=101,Ts=20,T=22,boil=0,isBoil=false,clock=0,won=false,bubAcc=0,stAcc=0;
const hold=[0,0,0],air=[],bub=[],stm=[];
for(let i=0;i<46;i++)air.push({x:rnd(),y:rnd(),vx:(rnd()-.5)*.5,vy:(rnd()-.5)*.5});
ui.root.innerHTML='<div class="g2"><div class="g-cv boil-cv"><canvas role="img" aria-label="A sealed chamber with a beaker of water on a heater, a pressure gauge and a vacuum pump"></canvas></div>'+
'<div class="g-side"><div class="g-box">'+sld('g-h','Heater',20,120,20,1)+sld('g-p','Air pressure',3,101,101,1,'near vacuum','normal air')+'<div class="g-chips" id="g-pre"><button type="button" data-p="101">Sea level</button><button type="button" data-p="34">Mount Everest</button><button type="button" data-p="7">Vacuum dryer</button></div></div>'+
'<div class="g-stats"><div class="g-stat"><span>Water</span><b id="g-t"></b></div><div class="g-stat"><span>Boils at</span><b id="g-b"></b></div><div class="g-stat"><span>Right now</span><b id="g-s"></b></div></div>'+
'<div class="g-cv sm"><canvas id="g-ph" role="img" aria-label="Chart of the boiling temperature of water at each pressure, with a dot for the water now"></canvas></div>'+
'<div class="g-box"><h4>Missions</h4><ol class="g-miss" id="g-miss"></ol></div></div></div>';
const eT=ui.$('#g-t'),eB=ui.$('#g-b'),eS=ui.$('#g-s');
const ms=miss(ui.$('#g-miss'),['Boil water at normal air pressure','Boil it on Mount Everest, where the air pressure is about 34 kPa','Vacuum dryer: make it boil while the water stays under 45 °C']);
function draw(c,W,H){
 c.clearRect(0,0,W,H);
 const cw=Math.min(W*.58,340),ch=H-56,cx=W*.35,x0=cx-cw/2,y0=22;
 c.fillStyle='rgba(96,165,250,.05)';rr(c,x0,y0,cw,ch,26);c.fill();c.strokeStyle='rgba(238,243,234,.55)';c.lineWidth=2;c.stroke();
 c.fillStyle='#232b26';rr(c,x0-10,y0+ch-6,cw+20,16,6);c.fill();
 const n=Math.max(1,Math.round(air.length*P/101));c.fillStyle='rgba(96,165,250,.8)';
 for(let i=0;i<n;i++){const a=air[i];c.beginPath();c.arc(x0+14+a.x*(cw-28),y0+14+a.y*(ch-44),2.3,0,TAU);c.fill()}
 const bw=cw*.46,bh=ch*.42,bx=cx-bw/2,by=y0+ch-24-bh,hot=clamp((Ts-20)/100,0,1);
 if(hot>.12){c.fillStyle='rgba(255,107,74,'+(hot*.28).toFixed(2)+')';rr(c,bx-18,y0+ch-30,bw+36,22,9);c.fill()}
 c.fillStyle=mix3([42,47,43],[255,107,74],hot);rr(c,bx-10,y0+ch-24,bw+20,10,4);c.fill();
 const ws=by+bh*.3,wb=by+bh-3;
 c.fillStyle='#0c1512';c.fillRect(bx+2,by,bw-4,bh-2);c.fillStyle='rgba(96,165,250,.34)';c.fillRect(bx+2,ws,bw-4,wb-ws);
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.2;for(const b of bub){c.beginPath();c.arc(bx+8+b.x*(bw-16),ws+b.y*(wb-ws-4),b.r,0,TAU);c.stroke()}
 for(const s of stm){c.fillStyle='rgba(238,243,234,'+(s.a*.26).toFixed(2)+')';c.beginPath();c.arc(bx+8+s.x*(bw-16),ws-s.y*(ws-y0-18),6+s.y*11,0,TAU);c.fill()}
 c.strokeStyle='rgba(238,243,234,.88)';c.lineWidth=2;c.lineJoin='round';c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by+bh-6);c.quadraticCurveTo(bx,by+bh,bx+6,by+bh);c.lineTo(bx+bw-6,by+bh);c.quadraticCurveTo(bx+bw,by+bh,bx+bw,by+bh-6);c.lineTo(bx+bw,by);c.stroke();
 const tX=bx+bw*.82,tY=by-30,tl=bh+12,f=clamp((T-10)/110,0,1);
 c.fillStyle='#0c1512';rr(c,tX-4,tY,8,tl,4);c.fill();c.strokeStyle='rgba(238,243,234,.8)';c.lineWidth=1.5;c.stroke();
 c.fillStyle=C.tom;rr(c,tX-2,tY+tl-6-f*(tl-12),4,f*(tl-12)+4,2);c.fill();c.beginPath();c.arc(tX,tY+tl,6,0,TAU);c.fill();
 tx(c,Math.round(T)+' °C',bx+bw*.4,ws+(wb-ws)*.62,{px:W<420?16:19,w:700,fill:'#fff',align:'center',halo:'rgba(8,16,24,.7)'});
 const gx=W*.82,gr=Math.min(56,W*.135),gy=y0+gr+12,an=Math.PI*(.75+1.5*clamp(P/110,0,1));
 c.lineCap='round';c.strokeStyle='#3a463d';c.lineWidth=8;c.beginPath();c.arc(gx,gy,gr,Math.PI*.75,Math.PI*2.25);c.stroke();
 c.strokeStyle=C.acc;c.beginPath();c.arc(gx,gy,gr,Math.PI*.75,an);c.stroke();
 c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+Math.cos(an)*(gr-13),gy+Math.sin(an)*(gr-13));c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(gx,gy,4,0,TAU);c.fill();
 tx(c,Math.round(P)+' kPa',gx,gy+gr+6,{px:15,w:700,fill:C.ink,align:'center'});tx(c,'Air pressure',gx,gy+gr+24,{px:13,fill:C.mute,align:'center'});
 const pw=Math.min(96,W*.24),py=y0+ch-62,pl=gx-pw/2;
 c.strokeStyle='#4a5a4e';c.lineWidth=6;c.lineCap='butt';c.beginPath();c.moveTo(x0+cw,py+23);c.lineTo(pl,py+23);c.stroke();
 if(P<100){c.strokeStyle=C.blue;c.lineWidth=2;c.setLineDash([4,8]);c.lineDashOffset=-clock*34;c.beginPath();c.moveTo(x0+cw,py+23);c.lineTo(pl,py+23);c.stroke();c.setLineDash([]);c.lineDashOffset=0}
 c.fillStyle='#1a221d';rr(c,pl,py,pw,46,10);c.fill();c.strokeStyle='#3a463d';c.lineWidth=1.5;c.stroke();tx(c,'Pump',gx,py+28,{px:14,w:600,fill:C.ink,align:'center'});
}
function drawPh(c,W,H){
 c.clearRect(0,0,W,H);const l=46,r=14,t=12,b=34,X=v=>l+v/120*(W-l-r),Y=v=>t+(1-v/110)*(H-t-b),vp=q=>Math.pow(10,8.07131-1730.63/(233.426+q))/7.50062;
 c.fillStyle='rgba(96,165,250,.1)';c.fillRect(l,t,W-l-r,H-t-b);
 c.beginPath();c.moveTo(X(0),Y(0));for(let q=0;q<=120;q+=2)c.lineTo(X(q),Y(Math.min(110,vp(q))));c.lineTo(X(120),Y(0));c.closePath();c.fillStyle='#10160f';c.fill();c.fillStyle='rgba(238,243,234,.1)';c.fill();
 c.strokeStyle=C.acc;c.lineWidth=2.5;c.beginPath();for(let q=0;q<=103;q+=1){const y=Y(Math.min(110,vp(q)));q?c.lineTo(X(q),y):c.moveTo(X(q),y)}c.stroke();
 c.strokeStyle=C.line;c.lineWidth=1;c.strokeRect(l+.5,t+.5,W-l-r-1,H-t-b-1);
 [0,40,80,120].forEach(q=>tx(c,q,X(q),H-b+16,{px:13,fill:C.mute,align:q===120?'right':q?'center':'left'}));
 [0,50,100].forEach(p=>tx(c,p,l-7,Y(p)+4,{px:13,fill:C.mute,align:'right'}));
 tx(c,'Water temperature, °C',(l+W-r)/2,H-4,{px:13,fill:C.mute,align:'center'});tx(c,'Air pressure, kPa',l+8,t+17,{px:13,fill:C.mute});
 tx(c,'Liquid water',X(30),Y(52),{px:13,w:600,fill:C.blue,align:'center'});tx(c,'Steam',X(96),Y(22),{px:13,w:600,fill:C.ink,align:'center'});
 c.fillStyle=isBoil?C.tom:'#fff';c.beginPath();c.arc(X(clamp(T,0,120)),Y(clamp(P,0,110)),6,0,TAU);c.fill();c.strokeStyle='#0d110f';c.lineWidth=2;c.stroke();
}
const cv=ui.canvas('canvas',draw),ph=ui.canvas('#g-ph',drawPh);
bind(ui,'g-h',v=>v+' °C',v=>{Ts=v});
const ps=bind(ui,'g-p',v=>v+' kPa',v=>{Pset=v});
ui.$$('#g-pre button').forEach(b=>ui.on(b,'click',()=>ps.set(+b.dataset.p)));
ui.loop(dt=>{
 clock+=dt;P+=(Pset-P)*Math.min(1,dt*2.2);const tb=Tb(P);let nT=T+(Ts-T)*Math.min(1,dt*.55);
 if(nT>tb)nT=T>tb+.4?Math.max(tb,T-Math.max(8,(T-tb)*5)*dt):tb;
 T=nT;isBoil=T>=tb-.3&&(T>tb+.05||Ts>=tb-.3);
 boil+=((isBoil?clamp(.3+(Math.max(Ts,T)-tb)/30,.25,1):0)-boil)*Math.min(1,dt*4);
 for(const a of air){a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.x<0||a.x>1){a.vx*=-1;a.x=clamp(a.x,0,1)}if(a.y<0||a.y>1){a.vy*=-1;a.y=clamp(a.y,0,1)}}
 bubAcc+=boil*dt*(calm?9:34);while(bubAcc>=1){bubAcc--;bub.push({x:rnd(),y:1,r:1.4+rnd()*3.4,v:.6+rnd()*.8})}
 for(let i=bub.length-1;i>=0;i--){bub[i].y-=bub[i].v*dt;if(bub[i].y<0)bub.splice(i,1)}
 stAcc+=boil*dt*(calm?3:11);while(stAcc>=1){stAcc--;stm.push({x:rnd(),y:0,a:1})}
 for(let i=stm.length-1;i>=0;i--){stm[i].y+=dt*.55;stm[i].a=1-stm[i].y;if(stm[i].y>=1)stm.splice(i,1)}
 eT.textContent=Math.round(T)+' °C';eB.textContent=Math.round(tb)+' °C';eS.textContent=isBoil?'Boiling':'Not boiling';eS.style.color=isBoil?C.tom:'';
 const cond=[isBoil&&P>=97,isBoil&&P>=30&&P<=38,isBoil&&T<45];
 cond.forEach((ok,i)=>{hold[i]=ok?hold[i]+dt:0;if(hold[i]>=1&&ms.ok(i))ui.say(['Boiling at '+Math.round(T)+' °C. At sea level water has to reach about 100 °C.','On Everest water boils near '+Math.round(tb)+' °C. That is why food cooks slowly up there.','Boiling at only '+Math.round(T)+' °C. This is how vacuum dryers remove water without cooking the food.'][i],'ok')});
 if(!won&&ms.all()){won=true;ui.win(3,'Same water, three boiling points. Pressure decides when water boils, not just heat.')}
 cv.draw();ph.draw();
});
ui.say('Start with mission 1: turn up the heater and watch the thermometer.');
}});

/* 5. Statistics */
add({id:'stats',tag:'Statistics',title:'Lucky sample?',
how:'This batch has 400 bottles, and testing every one would cost too much. Test as few as you can, then lock in your estimate of the batch average. You win if you land within 2 points of the truth.',
sci:'A handful of samples can mislead you by luck alone. The average steadies as you test more, but each extra bottle helps a little less: to halve the uncertainty you need about four times as many samples.',
work:'Every result in my thesis rests on a limited number of measured samples, so I report how far each number can be trusted, not only the number.',
build(ui){
const rnd=rng(newSeed()),mu=62+rnd()*22,pop=[],order=[],taken=[],means=[],half=[];
for(let i=0;i<400;i++){pop.push(clamp(mu+gauss(rnd)*9,30,100));order.push(i)}
for(let i=399;i>0;i--){const j=Math.floor(rnd()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
const truth=pop.reduce((a,b)=>a+b,0)/400,when=new Array(400).fill(-1);
let n=0,sum=0,sq=0,locked=false,clock=0;
const colv=v=>ramp([[48,[255,107,74]],[72,[233,199,90]],[92,[166,215,91]]],v);
ui.root.innerHTML='<div class="g2"><div class="g-side"><div class="g-cv st-cv"><canvas role="img" aria-label="A crate of 400 bottles. Tested bottles light up in a color that shows their quality score."></canvas></div>'+
'<div class="g-row"><button class="g-btn" type="button" data-k="1">Test 1 bottle</button><button class="g-btn" type="button" data-k="5">Test 5</button><button class="g-btn" type="button" data-k="25">Test 25</button></div></div>'+
'<div class="g-side"><div class="g-stats"><div class="g-stat"><span>Bottles tested</span><b id="g-n">0</b></div><div class="g-stat"><span>Average so far</span><b id="g-m">–</b></div><div class="g-stat"><span>Likely within</span><b id="g-e">–</b></div></div>'+
'<div class="g-cv sm tall"><canvas id="g-ch" role="img" aria-label="Chart of the running average and its uncertainty band as more bottles are tested"></canvas></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-lock" type="button" disabled>Lock in my answer</button></div></div></div>';
const eN=ui.$('#g-n'),eM=ui.$('#g-m'),eE=ui.$('#g-e'),lockB=ui.$('#g-lock'),btns=ui.$$('[data-k]');
function draw(c,W,H){
 c.clearRect(0,0,W,H);const cols=25,rows=16,cell=Math.min((W-20)/cols,(H-20)/rows),ox=(W-cell*cols)/2,oy=(H-cell*rows)/2;
 for(let i=0;i<400;i++){const x=ox+(i%cols+.5)*cell,y=oy+(Math.floor(i/cols)+.5)*cell;
  if(when[i]<0){c.fillStyle='#334038';c.beginPath();c.arc(x,y,cell*.24,0,TAU);c.fill()}
  else{const a=clamp((clock-when[i])/.4,0,1),r=cell*(.42+.3*Math.sin(a*Math.PI)*(calm?0:1));c.fillStyle=colv(pop[i]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}
}
function drawCh(c,W,H){
 c.clearRect(0,0,W,H);const l=38,r=14,t=14,b=34,xm=Math.max(30,n),X=v=>l+v/xm*(W-l-r),Y=v=>t+(1-(v-40)/60)*(H-t-b);
 c.strokeStyle=C.grid;c.lineWidth=1;[40,60,80,100].forEach(v=>{const y=Math.round(Y(v))+.5;c.beginPath();c.moveTo(l,y);c.lineTo(W-r,y);c.stroke();tx(c,v,l-7,y+4,{px:13,fill:C.mute,align:'right'})});
 const xt=xm<=40?10:xm<=120?25:xm<=260?50:100;for(let v=0;v<=xm;v+=xt)tx(c,v,X(v),H-b+16,{px:13,fill:C.mute,align:v?'center':'left'});
 tx(c,'Bottles tested',(l+W-r)/2,H-4,{px:13,fill:C.mute,align:'center'});
 c.save();c.beginPath();c.rect(l,t,W-l-r,H-t-b);c.clip();
 if(locked){c.fillStyle='rgba(166,215,91,.16)';c.fillRect(l,Y(truth+2),W-l-r,Y(truth-2)-Y(truth+2));c.strokeStyle='#fff';c.setLineDash([6,5]);c.lineWidth=1.5;c.beginPath();c.moveTo(l,Y(truth));c.lineTo(W-r,Y(truth));c.stroke();c.setLineDash([])}
 if(n>=2){c.fillStyle='rgba(96,165,250,.22)';c.beginPath();for(let i=2;i<=n;i++){const y=Y(means[i-1]+half[i-1]);i===2?c.moveTo(X(i),y):c.lineTo(X(i),y)}for(let i=n;i>=2;i--)c.lineTo(X(i),Y(means[i-1]-half[i-1]));c.closePath();c.fill()}
 if(n){c.strokeStyle=C.acc;c.lineWidth=2.5;c.lineJoin='round';c.beginPath();for(let i=1;i<=n;i++){const y=Y(means[i-1]);i===1?c.moveTo(X(i),y):c.lineTo(X(i),y)}c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(X(n),Y(means[n-1]),5,0,TAU);c.fill()}
 c.restore();
 if(!n)tx(c,'Your running average will appear here',(l+W-r)/2,t+(H-t-b)/2,{px:14,fill:C.mute,align:'center'});
 if(locked)tx(c,'True average '+truth.toFixed(1),W-r-6,Y(truth)-8,{px:13,w:600,fill:'#fff',align:'right',halo:'rgba(10,14,12,.9)'});
}
const cv=ui.canvas('canvas',draw),ch=ui.canvas('#g-ch',drawCh);
function take(k){if(locked)return;for(let i=0;i<k&&n<400;i++){const id=order[n],v=pop[id];when[id]=clock+i*.02;n++;sum+=v;sq+=v*v;const m=sum/n,sd=n>1?Math.sqrt(Math.max(0,(sq-n*m*m)/(n-1))):0;means.push(m);half.push(n>1?1.96*sd/Math.sqrt(n):0)}
 eN.textContent=n;eM.textContent=means[n-1].toFixed(1);eE.textContent=n>1?'± '+half[n-1].toFixed(1):'–';lockB.disabled=n<2;
 ui.say(n<2?'One bottle tells you very little. Test a few more.':'With '+n+' bottles the batch average is probably within '+half[n-1].toFixed(1)+' points of '+means[n-1].toFixed(1)+'. Test more, or lock it in.');ch.draw()}
btns.forEach(b=>ui.on(b,'click',()=>take(+b.dataset.k)));
ui.on(lockB,'click',()=>{if(locked||n<2)return;locked=true;lockB.disabled=true;btns.forEach(b=>b.disabled=true);const est=means[n-1],err=Math.abs(est-truth);ch.draw();ui.say('Locked in. The dashed line shows the true average of all 400 bottles.');
 if(err<=2)ui.win(n<=60?3:n<=150?2:1,'You said '+est.toFixed(1)+' and the true average was '+truth.toFixed(1)+', off by only '+err.toFixed(1)+' after '+n+' tests.'+(n>150?' Accurate, but costly: far fewer tests would have done.':''));
 else ui.win(0,'You said '+est.toFixed(1)+' but the true average was '+truth.toFixed(1)+', off by '+err.toFixed(1)+'. With '+n+' tests the average could only be trusted to about ± '+half[n-1].toFixed(1)+'.')});
ui.loop(dt=>{clock+=dt;cv.draw()});
ui.say('Tap a button to pull bottles from the crate and test them.');
}});

/* 6. Food 3D printing */
add({id:'print',tag:'Food 3D printing',title:'Print the snack',
how:'Print six neat layers of mashed potato. Press Start, then steer with the two sliders while the nozzle moves and keep the marker in the green zone. Watch out: the paste changes twice.',
sci:'A printed line is neat only when the paste comes out as fast as the nozzle travels. Too little flow leaves gaps and too much leaves blobs. Thicker paste needs a harder push for the same flow.',
work:'At NSTDA’s MTEC lab I set up and ran a food 3D printer, prepared the food samples and analyzed the data for the research team.',
build(ui){
const FL=[1,1,.62,.62,1.5,1.5],NM=['medium','medium','thick','thick','runny','runny'],SEG=48,NL=6,segs=[],done=[];
let sp=1,pr=1,layer=0,u=0,state='idle',wait=0;
const fl=()=>FL[Math.min(layer,NL-1)],ratio=()=>pr*fl()/sp,neat=r=>r>=.82&&r<=1.2;
ui.root.innerHTML='<div class="g2"><div class="g-cv pr-cv"><canvas role="img" aria-label="A food 3D printer laying down layers of paste"></canvas></div>'+
'<div class="g-side"><div class="g-box">'+sld('g-sp','Nozzle speed',50,150,100,5,'slow','fast')+sld('g-pr','Push on the paste',30,180,100,5,'gentle','hard')+
'<div class="pr-g" aria-hidden="true"><span class="z1"></span><span class="z2"></span><span class="z3"></span><i id="g-pin"></i></div><div class="pr-l" aria-hidden="true"><span>Gaps</span><span>Neat</span><span>Blobs</span></div><p class="g-big" id="g-gt" role="status"></p></div>'+
'<div class="g-box"><h4>Layers</h4><div class="pr-p" id="g-pips">'+FL.map((f,i)=>'<span title="Layer '+(i+1)+'">'+(i+1)+'</span>').join('')+'</div><p class="g-note" id="g-ps">Paste now: medium</p></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-go" type="button">Start printing</button></div></div></div>';
const pin=ui.$('#g-pin'),gt=ui.$('#g-gt'),pips=ui.$$('#g-pips span'),ps=ui.$('#g-ps'),go=ui.$('#g-go');
function draw(c,W,H){
 c.clearRect(0,0,W,H);const x0=W*.14,x1=W*.86,bed=H-40,lh=Math.min(24,(H-156)/NL),sw=(x1-x0)/SEG;
 c.strokeStyle='#3a463d';c.lineWidth=3;c.beginPath();c.moveTo(x0-24,22);c.lineTo(x0-24,bed+8);c.moveTo(x1+24,22);c.lineTo(x1+24,bed+8);c.stroke();
 c.fillStyle='#232b26';rr(c,x0-36,14,x1-x0+72,12,6);c.fill();
 c.fillStyle='#2a332d';rr(c,x0-32,bed,x1-x0+64,10,5);c.fill();
 for(let i=0;i<segs.length;i++){const y=bed-(i+.5)*lh,a=segs[i];
  for(let j=0;j<a.length;j++){const r=a[j],k=i%2===0?j:SEG-1-j,x=x0+k*sw;if(r<.72&&k%3===0)continue;
   const th=lh*clamp(r,.3,1.6)*.86;c.fillStyle=neat(r)?'#ecd27a':r<.82?'#b79b55':'#d98a3a';c.fillRect(x-.3,y-th/2,sw+.6,th);
   if(r>1.32&&k%4===1){c.beginPath();c.arc(x+sw/2,y,th*.66,0,TAU);c.fill()}}}
 const L=Math.min(layer,NL-1),uu=state==='print'?u:0,nx=x0+(L%2===0?uu:1-uu)*(x1-x0),ny=bed-(L+1)*lh-3;
 c.strokeStyle='#4a5a4e';c.lineWidth=3;c.beginPath();c.moveTo(nx,30);c.lineTo(nx,ny-78);c.stroke();
 c.fillStyle=C.acc;rr(c,nx-18,9,36,22,6);c.fill();
 c.fillStyle='#1a221d';rr(c,nx-13,ny-78,26,58,6);c.fill();c.strokeStyle='rgba(238,243,234,.8)';c.lineWidth=1.5;c.stroke();
 c.fillStyle='#ecd27a';rr(c,nx-9,ny-54,18,31,3);c.fill();
 c.fillStyle=C.acc;c.beginPath();c.moveTo(nx-8,ny-20);c.lineTo(nx+8,ny-20);c.lineTo(nx+3,ny);c.lineTo(nx-3,ny);c.closePath();c.fill();
 tx(c,state==='done'?'Finished':'Layer '+(L+1)+' of '+NL,x0-32,H-10,{px:14,w:600,fill:C.ink});
 tx(c,NM[L]+' paste',x1+32,H-10,{px:14,fill:C.mute,align:'right'});
 if(state==='ready'&&wait>.2)tx(c,'Get ready…',W/2,58,{px:16,w:700,fill:C.gold,align:'center',halo:'rgba(10,14,12,.9)'});
}
const cv=ui.canvas('canvas',draw);
bind(ui,'g-sp',v=>v+'%',v=>{sp=v/100});bind(ui,'g-pr',v=>v+'%',v=>{pr=v/100});
function gauge(){const r=ratio();pin.style.left=(clamp((r-.4)/1.4,0,1)*100).toFixed(1)+'%';const t=r<.82?'Too little paste: gaps':r>1.2?'Too much paste: blobs':'Neat line';if(gt.textContent!==t){gt.textContent=t;gt.style.color=neat(r)?C.acc:C.tom}}
function finish(){const n=done.filter(Boolean).length;go.textContent='Done';ui.say('Print finished.','ok');ui.win(n>=5?3:n>=3?2:1,n+' of 6 layers came out neat. '+(n>=5?'You kept the flow matched to the nozzle through both paste changes.':'When the paste turns thick, push harder or slow the nozzle. When it turns runny, ease off.'))}
ui.on(go,'click',()=>{if(state!=='idle')return;state='ready';wait=1.2;go.disabled=true;go.textContent='Printing…';ui.say('Layer 1: medium paste. Keep the marker in the green zone.')});
ui.loop(dt=>{gauge();
 if(state==='ready'){wait-=dt;if(wait<=0){state='print';u=0;segs[layer]=[]}}
 else if(state==='print'){u=Math.min(1,u+dt*sp/2.9);const upto=Math.min(SEG,Math.floor(u*SEG+1e-6)),a=segs[layer];while(a.length<upto)a.push(ratio());
  if(u>=1){const ok=a.filter(neat).length/SEG>=.8;done.push(ok);pips[layer].className=ok?'ok':'bad';layer++;
   if(layer>=NL){state='done';finish()}else{const ch=FL[layer]!==FL[layer-1];state='ready';wait=ch?2.8:.9;ps.textContent='Paste now: '+NM[layer];
    ui.say(ch?(FL[layer]<1?'New batch: the paste is thicker and flows less. Push harder or slow the nozzle before the next layer starts.':'New batch: the paste is runnier and flows too easily. Ease off the push or speed up the nozzle.'):'Layer '+(layer+1)+': same paste. Hold it steady.',ch?'bad':'')}}}
 cv.draw()});
ui.say('Set the sliders so the marker sits in the green zone, then press Start.');
}});

/* 7. IoT and sensors */
add({id:'farm',tag:'IoT and sensors',title:'Smart farm',
how:'Grow the lettuce to harvest size in three days on solar power alone. Run the pump and the grow lights by hand, or switch on automatic mode and set the rules that the sensors follow.',
sci:'A sensor turns something physical, like soil moisture or sunlight, into a number. Simple rules built on those numbers can run pumps and lights around the clock, more steadily than a person can.',
work:'My thesis device and my undergraduate vertical farm are both built on low-cost sensors and microcontrollers like these.',
build(ui){
let t=6,m=60,b=55,g=0,hp=100,pump=false,lamp=false,auto=false,X=25,Yb=90,fast=false,over=false,dead=false,clock=0,acc=0,sun=0,pOn=false,lOn=false;
const hist=[];
ui.root.innerHTML='<div class="g2"><div class="g-cv farm-cv"><canvas role="img" aria-label="A three-shelf lettuce farm with a solar panel, a water pump and grow lights, and a chart of moisture and battery over time"></canvas></div>'+
'<div class="g-side"><div class="g-box"><h4>Growth: <span id="g-gp">0%</span></h4><div class="g-meter"><i id="g-gm"></i></div></div>'+
'<div class="g-stats"><div class="g-stat"><span>Day and time</span><b id="g-tm"></b></div><div class="g-stat"><span>Soil moisture</span><b id="g-mo"></b></div><div class="g-stat"><span>Battery</span><b id="g-ba"></b></div></div>'+
'<div class="g-chips"><button type="button" id="g-pu" aria-pressed="false">Pump</button><button type="button" id="g-la" aria-pressed="false">Grow lights</button><button type="button" id="g-ff" aria-pressed="false">Fast forward</button></div>'+
'<div class="g-box"><div class="g-chips"><button type="button" id="g-au" aria-pressed="false">Automatic mode</button></div>'+sld('g-x','Water when soil is drier than',15,70,25,1)+sld('g-y','Lights on at low sun, if battery is above',5,95,90,5)+'</div></div></div>';
const E=id=>ui.$('#'+id),eG=E('g-gp'),eGm=E('g-gm'),eT=E('g-tm'),eM=E('g-mo'),eB=E('g-ba'),bP=E('g-pu'),bL=E('g-la'),bF=E('g-ff'),bA=E('g-au');
function draw(c,W,H){
 c.clearRect(0,0,W,H);const ch=62,sh=H-ch,h=t%24,day=h>=6&&h<18;
 const sky=c.createLinearGradient(0,0,0,sh);sky.addColorStop(0,mix3([9,14,26],[22,62,84],sun));sky.addColorStop(1,mix3([12,18,16],[30,70,60],sun));c.fillStyle=sky;c.fillRect(0,0,W,sh);
 const ph=day?(h-6)/12:((h+6)%24)/12,ox=W*(.08+.84*ph),oy=sh*(.62-.5*Math.sin(Math.PI*ph));
 if(day){c.fillStyle='rgba(233,199,90,.25)';c.beginPath();c.arc(ox,oy,22,0,TAU);c.fill();c.fillStyle=C.gold;c.beginPath();c.arc(ox,oy,12,0,TAU);c.fill()}
 else{c.fillStyle='#cfd8e6';c.beginPath();c.arc(ox,oy,10,0,TAU);c.fill();c.fillStyle=mix3([9,14,26],[22,62,84],sun);c.beginPath();c.arc(ox+5,oy-3,9,0,TAU);c.fill()}
 c.fillStyle='#101a13';c.fillRect(0,sh-14,W,14);
 const rx=W*.24,rw=W*.46,ry=sh*.2,rh=sh-14-ry,sv=rh/3;
 c.fillStyle='rgba(10,14,12,.55)';rr(c,rx,ry,rw,rh,8);c.fill();
 for(let s=0;s<3;s++){const y=ry+(s+1)*sv;
  if(lOn){const gl=c.createLinearGradient(0,y-sv+6,0,y);gl.addColorStop(0,'rgba(255,122,168,.42)');gl.addColorStop(1,'rgba(255,122,168,0)');c.fillStyle=gl;c.fillRect(rx+4,y-sv+6,rw-8,sv-8)}
  c.fillStyle=lOn?'#ff7aa8':'#3a2a33';rr(c,rx+8,y-sv+4,rw-16,4,2);c.fill();
  for(let k=0;k<4;k++){const lx=rx+rw*(k+.5)/4,sc=(.32+.68*g/100)*Math.min(sv*.42,rw/9),droop=1-hp/100;
   c.fillStyle=mix3([122,178,60],[150,120,50],droop);c.beginPath();c.ellipse(lx,y-3,sc,sc*(.82-.4*droop),0,Math.PI,0);c.fill();
   c.fillStyle=mix3([166,215,91],[176,150,70],droop);c.beginPath();c.ellipse(lx,y-3,sc*.58,sc*(.6-.3*droop),0,Math.PI,0);c.fill()}
  c.fillStyle='#4a3a28';c.fillRect(rx+4,y-3,rw-8,5);
 }
 c.strokeStyle='rgba(238,243,234,.8)';c.lineWidth=2;rr(c,rx,ry,rw,rh,8);c.stroke();
 const px=rx-16;c.strokeStyle=pOn?C.blue:'#2c4258';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(px,ry+6);c.lineTo(px,sh-18);c.stroke();
 if(pOn){c.fillStyle='#dbeafe';for(let k=0;k<4;k++){const yy=ry+8+((clock*.9+k/4)%1)*(sh-30-ry);c.beginPath();c.arc(px,yy,2.4,0,TAU);c.fill()}}
 tx(c,'Pump',px,ry-6,{px:13,fill:pOn?C.blue:C.mute,align:'center'});
 const sx=rx+rw+W*.07,sw=Math.min(72,W*.16);c.strokeStyle='#4a5a4e';c.lineWidth=3;c.beginPath();c.moveTo(sx+sw/2,sh-14);c.lineTo(sx+sw/2,sh*.52);c.stroke();
 c.fillStyle='#1d3b66';c.strokeStyle=C.blue;c.lineWidth=2;c.beginPath();c.moveTo(sx,sh*.5);c.lineTo(sx+sw,sh*.38);c.lineTo(sx+sw,sh*.5);c.lineTo(sx,sh*.62);c.closePath();c.fill();c.stroke();
 const bx=sx+4,bw=sw-8,byy=sh*.68,bhh=20;c.strokeStyle='rgba(238,243,234,.8)';c.lineWidth=1.5;rr(c,bx,byy,bw,bhh,5);c.stroke();c.fillStyle=dead?C.tom:b<25?C.gold:C.acc;rr(c,bx+3,byy+3,(bw-6)*b/100,bhh-6,3);c.fill();
 tx(c,dead?'Battery empty':'Battery',sx+sw/2,byy+bhh+16,{px:13,fill:dead?C.tom:C.mute,align:'center'});
 const cy=sh+6,cH=ch-24,l=40,r=12,X2=v=>l+v/66*(W-l-r),Y2=v=>cy+(1-v/100)*cH;
 c.fillStyle='#0c110e';c.fillRect(0,sh,W,ch);
 for(let d=0;d<3;d++){const a=X2(Math.max(0,12+d*24)),e=X2(Math.min(66,24+d*24));c.fillStyle='rgba(96,120,200,.12)';c.fillRect(a,cy,e-a,cH)}
 const line=(i,col)=>{c.strokeStyle=col;c.lineWidth=2;c.beginPath();hist.forEach((p,k)=>{const x=X2(p[0]),y=Y2(p[i]);k?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()};
 line(1,C.blue);line(2,C.gold);
 tx(c,'100',l-6,cy+9,{px:13,fill:C.mute,align:'right'});tx(c,'0',l-6,cy+cH,{px:13,fill:C.mute,align:'right'});
 c.fillStyle=C.blue;c.fillRect(l,H-11,12,3);tx(c,'Soil moisture',l+17,H-5,{px:13,fill:C.ink});
 c.fillStyle=C.gold;c.fillRect(l+112,H-11,12,3);tx(c,'Battery',l+129,H-5,{px:13,fill:C.ink});
 if(W>=430)tx(c,'Shaded: night',W-r,H-5,{px:13,fill:C.mute,align:'right'});
}
const cv=ui.canvas('canvas',draw);
const sx=bind(ui,'g-x',v=>v+'%',v=>{X=v}),sy=bind(ui,'g-y',v=>v+'%',v=>{Yb=v});
const tog=(btn,get,set)=>ui.on(btn,'click',()=>{set(!get());paint()});
function paint(){bP.setAttribute('aria-pressed',pump);bL.setAttribute('aria-pressed',lamp);bF.setAttribute('aria-pressed',fast);bA.setAttribute('aria-pressed',auto);bP.disabled=bL.disabled=auto;sx.el.disabled=sy.el.disabled=!auto}
tog(bP,()=>pump,v=>pump=v);tog(bL,()=>lamp,v=>lamp=v);tog(bF,()=>fast,v=>fast=v);
tog(bA,()=>auto,v=>{auto=v;ui.say(v?'Automatic mode: the sensors now run the pump and lights by your two rules. Tune the sliders.':'Manual mode: you run the pump and the lights yourself.')});
function end(stars,msg){over=true;ui.say(stars>1?'Harvest time.':'This run has ended.',stars>1?'ok':'bad');ui.win(stars,msg)}
function step(dh){
 const h=t%24;sun=Math.max(0,Math.sin(Math.PI*(h-6)/12));
 if(b<=0)dead=true;else if(b>12)dead=false;
 if(auto){if(m<X)pump=true;else if(m>Math.min(92,X+22))pump=false;lamp=sun<.35&&b>Yb}
 pOn=pump&&!dead;lOn=lamp&&!dead;
 m=clamp(m+(-(1.2+2.5*sun)+(pOn?18:0))*dh,0,100);b=clamp(b+(9*sun-(pOn?4:0)-(lOn?6:0))*dh,0,100);
 const L=sun+(lOn?.7:0),mf=m<25?m/25*.3:m<40?lerp(.3,1,(m-25)/15):m<=80?1:m<95?lerp(1,.4,(m-80)/15):.2;
 g=Math.min(100,g+2.4*Math.min(1,L/.6)*mf*dh);hp=clamp(hp+((m<15||m>97)?-9:2)*dh,0,100);t+=dh;
 acc+=dh;if(acc>=.25){acc=0;hist.push([t-6,m,b])}
 if(g>=100)end(t-6<=48?3:2,'Harvest after '+Math.round(t-6)+' hours. '+(t-6<=48?'Light at night plus steady watering got you there in two days.':'To finish sooner, let the lights run longer at night while the battery can afford it.'));
 else if(hp<=0)end(0,'The lettuce wilted. The soil stayed too '+(m>50?'wet':'dry')+' for too long. Keep moisture between 40% and 80%.');
 else if(t>=72)end(g>=70?1:0,'Day 3 ended with the lettuce '+Math.round(g)+'% grown. Sunlight alone is not enough: use the grow lights at night, and keep the soil between 40% and 80%.');
}
ui.loop(dt=>{clock+=dt;if(!over){let dh=dt*(fast?4:1.2);while(dh>0){const s=Math.min(dh,.05);step(s);dh-=s;if(over)break}if(auto)paint()}
 const hh=Math.floor(t%24),mm=Math.floor((t%1)*60/10)*10;
 eG.textContent=Math.round(g)+'%';eGm.style.width=g+'%';eT.textContent=Math.min(3,Math.floor(t/24)+1)+' · '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
 eM.textContent=Math.round(m)+'%';eM.style.color=m<40||m>80?C.tom:'';eB.textContent=Math.round(b)+'%';eB.style.color=b<15?C.tom:'';cv.draw()});
paint();ui.say('The clock is running. Lettuce grows fastest with light and with soil moisture between 40% and 80%.');
}});

/* 8. Light and color */
add({id:'light',tag:'Science for everyone',title:'Mix the light',
how:'Three lamps shine red, green and blue onto a dark wall. Slide them until the middle patch matches the target color. Five colors to match, and the clock is running.',
sci:'Light adds up. Red and green light together look yellow, and all three together look white. Your eye has only three kinds of color sensor, which is why every screen can get away with three colors of pixel.',
work:'My sensor works the same way in reverse: instead of mixing three colors, it splits light into 18 and measures how much of each one comes through the oil.',
build(ui){
const TG=[['yellow',255,255,0,'Red and green light together make yellow.'],['cyan',0,255,255,'Green and blue make cyan.'],['magenta',255,0,255,'Red and blue make magenta, a color with no single wavelength of its own.'],['orange',255,128,0,'Orange is full red with about half as much green.'],['white',255,255,255,'All three at full power make white.']];
const rgb=[0,0,0];let i=0,lock=false,t0=0,started=false;
ui.root.innerHTML='<div class="g2"><div class="g-cv"><canvas role="img" aria-label="Three overlapping pools of red, green and blue light on a dark wall"></canvas></div>'+
'<div class="g-side"><div class="lt-sw"><div><span class="sw" id="g-tg"></span><b>Target <span id="g-tn"></span></b></div><div><span class="sw" id="g-mx"></span><b>Your mix</b></div></div>'+
'<div class="g-box"><h4>Match: <span id="g-ma">0%</span></h4><div class="g-meter"><i id="g-mm"></i></div><p class="g-note" id="g-rd"></p></div>'+
'<div class="g-box lt-s">'+sld('g-r','Red lamp',0,100,0,1)+sld('g-g','Green lamp',0,100,0,1)+sld('g-b','Blue lamp',0,100,0,1)+'</div></div></div>';
const eTg=ui.$('#g-tg'),eTn=ui.$('#g-tn'),eMx=ui.$('#g-mx'),eMa=ui.$('#g-ma'),eMm=ui.$('#g-mm'),eRd=ui.$('#g-rd');
function draw(c,W,H){
 c.clearRect(0,0,W,H);c.fillStyle='#070908';c.fillRect(0,0,W,H);
 const R=Math.min(W,H)*.3,cx=W/2,cy=H/2+R*.08,off=R*.6,ps=[[-90,0,'Red'],[150,1,'Green'],[30,2,'Blue']];
 c.globalCompositeOperation='lighter';
 ps.forEach(p=>{const a=p[0]*Math.PI/180,x=cx+Math.cos(a)*off,y=cy+Math.sin(a)*off,v=rgb[p[1]],k=[0,0,0];k[p[1]]=v;
  const g=c.createRadialGradient(x,y,R*.82,x,y,R);g.addColorStop(0,'rgb('+k.join(',')+')');g.addColorStop(1,'rgba('+k.join(',')+',0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill()});
 c.globalCompositeOperation='source-over';
 ps.forEach(p=>{const a=p[0]*Math.PI/180,x=cx+Math.cos(a)*(off+R*.62),y=cy+Math.sin(a)*(off+R*.62);tx(c,p[2],x,y+4,{px:13,w:600,fill:'#fff',align:'center',halo:'rgba(0,0,0,.75)'})});
}
const cv=ui.canvas('canvas',draw);
function target(){const t=TG[i];eTg.style.background='rgb('+t[1]+','+t[2]+','+t[3]+')';eTn.textContent=(i+1)+' of '+TG.length+': '+t[0];eRd.textContent='Round '+(i+1)+' of '+TG.length}
function upd(){
 eMx.style.background='rgb('+rgb.join(',')+')';const t=TG[i],d=Math.sqrt(((rgb[0]-t[1])**2+(rgb[1]-t[2])**2+(rgb[2]-t[3])**2)/3)/255,pct=Math.round((1-d)*100);
 eMa.textContent=pct+'%';eMm.style.width=pct+'%';eMm.style.background=pct>=95?C.acc:C.gold;cv.draw();
 if(!lock&&started&&pct>=95){lock=true;ui.say('Matched. '+t[4],'ok');
  ui.later(()=>{if(i<TG.length-1){i++;lock=false;target();upd();ui.say('Next target: '+TG[i][0]+'.')}else{const s=(performance.now()-t0)/1000;ui.win(s<=60?3:s<=120?2:1,'All five colors matched in '+Math.round(s)+' seconds, using only red, green and blue.')}},calm?600:1500)}
}
['g-r','g-g','g-b'].forEach((id,k)=>bind(ui,id,v=>v+'%',v=>{rgb[k]=Math.round(v*2.55);if(!started&&v>0){started=true;t0=performance.now()}upd()}));
target();upd();ui.say('First target: yellow. Which lamps make yellow?');
}});

/* 9. Heat transfer */
add({id:'heat',tag:'Heat transfer',title:'Cook it through',
how:'This is a can of thick food seen from above, sitting in hot water. Pick a can size, press Start, and steer the water temperature while it cooks. Make the center safe before the outside overcooks.',
sci:'Heat moves through thick food slowly, layer by layer, so the outside is always ahead of the center. A hotter bath is faster but punishes the outer layers, and a can twice as wide needs about four times as long.',
work:'Heat transfer is core food engineering. The same balance between safety at the center and quality at the surface decides how canned, dried and pasteurized foods are processed.',
build(ui){
const N=30,dr=1/N,SP={small:{k:1,par:19,ov:40},large:{k:1.5,par:42,ov:56}},rnd=rng(newSeed());
const PAL=[[20,[30,64,175]],[45,[34,170,220]],[62,[120,210,120]],[78,[253,224,71]],[100,[249,115,22]],[125,[220,38,38]]];
let size='small',T=[],Cc=[],S=0,t=0,Ts=100,run=false,fin=false,ov=0,clock=0,nag=false;const log=[],bub=[];
function reset(){T=new Array(N).fill(25);Cc=new Array(N).fill(0);S=0;t=0;ov=0;run=false;fin=false;nag=false;log.length=0}
function step(dt){const al=.017/(SP[size].k*SP[size].k);let n=Math.ceil(dt/.003);const h=dt/n;
 while(n--){const p=T.slice();for(let i=0;i<N;i++){const fp=i<N-1?(i+1)*(p[i+1]-p[i]):(i+1)*2*(Ts-p[i]),fm=i?i*(p[i]-p[i-1]):0;T[i]=p[i]+al*h*(fp-fm)/((i+.5)*dr*dr)}
  S+=Math.pow(10,(T[0]-75)/10)*h;for(let i=0;i<N;i++)Cc[i]+=Math.pow(10,(T[i]-100)/30)*h;t+=h}
 ov=0;for(let i=0;i<N;i++)ov+=((i+1)*(i+1)-i*i)/(N*N)*Math.min(1,Cc[i]/14);ov*=100}
reset();
ui.root.innerHTML='<div class="g2"><div class="g-cv heat-cv"><canvas role="img" aria-label="Thermal view of a can of food in hot water, colder in the center and hotter at the edge, with a chart of temperatures over time"></canvas></div>'+
'<div class="g-side"><div class="g-box"><div class="g-chips" role="group" aria-label="Can size"><button type="button" data-s="small" aria-pressed="true">Small can</button><button type="button" data-s="large" aria-pressed="false">Large can</button></div>'+sld('g-ts','Water temperature',60,130,100,1,'gentle','pressure cooker')+'</div>'+
'<div class="g-box"><h4>Safety at the center: <span id="g-sp">0%</span></h4><div class="g-meter"><i id="g-sm"></i></div><h4 class="mt">Overcooked food: <span id="g-op">0%</span></h4><div class="g-meter"><i id="g-om" class="warn"></i></div></div>'+
'<div class="g-stats"><div class="g-stat"><span>Center</span><b id="g-c"></b></div><div class="g-stat"><span>Edge</span><b id="g-e"></b></div><div class="g-stat"><span>Process time</span><b id="g-t"></b></div></div>'+
'<div class="g-box"><h4>Goals</h4><ol class="g-miss" id="g-miss"></ol></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-go" type="button">Start cooking</button></div></div></div>';
const E=id=>ui.$('#'+id),eSp=E('g-sp'),eSm=E('g-sm'),eOp=E('g-op'),eOm=E('g-om'),eC=E('g-c'),eE=E('g-e'),eT=E('g-t'),go=E('g-go'),chips=ui.$$('[data-s]');
let ms;const goals=()=>{const p=SP[size];ms=miss(E('g-miss'),['Make the center safe to eat','Keep overcooked food under '+p.ov+'%','Finish within '+p.par*4+' minutes of process time'])};goals();
function draw(c,W,H){
 c.clearRect(0,0,W,H);const wide=W>=470,aw=wide?W*.5:W,cx=aw/2,cy=H/2,R=Math.min(aw*.36,H*.38)*(size==='large'?1:.72);
 c.fillStyle=mix3([16,34,52],[120,44,30],(Ts-60)/70);c.fillRect(0,0,aw,H);
 c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.2;for(const b of bub){c.beginPath();c.arc(b.x*aw,b.y*H,b.r,0,TAU);c.stroke()}
 const g=c.createRadialGradient(cx,cy,0,cx,cy,R);for(let i=0;i<N;i++)g.addColorStop((i+.5)/N,ramp(PAL,T[i]));
 c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
 let io=N;while(io>0&&Cc[io-1]>=14)io--;
 if(io<N){c.fillStyle='rgba(38,18,6,.5)';c.beginPath();c.arc(cx,cy,R,0,TAU);c.arc(cx,cy,R*io/N,0,TAU,true);c.fill();c.strokeStyle='rgba(255,255,255,.75)';c.setLineDash([4,4]);c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R*io/N,0,TAU);c.stroke();c.setLineDash([])}
 c.strokeStyle='#cfd8cb';c.lineWidth=5;c.beginPath();c.arc(cx,cy,R+3,0,TAU);c.stroke();
 c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(cx-7,cy);c.lineTo(cx+7,cy);c.moveTo(cx,cy-7);c.lineTo(cx,cy+7);c.stroke();
 tx(c,Math.round(T[0])+' °C',cx,cy-14,{px:17,w:700,fill:'#fff',align:'center',halo:'rgba(0,0,0,.7)'});
 tx(c,'Water '+Ts+' °C',12,22,{px:14,w:600,fill:'#fff',halo:'rgba(0,0,0,.6)'});
 if(io<N)tx(c,'overcooked ring',cx,cy+R+24>H-6?H-8:cy+R+24,{px:13,fill:'#fff',align:'center',halo:'rgba(0,0,0,.7)'});
 if(wide){const l=aw+46,r=W-14,tp=20,bt=H-36,xm=Math.max(SP[size].par*1.25,t),X=v=>l+v/xm*(r-l),Y=v=>tp+(1-(v-20)/115)*(bt-tp);
  c.fillStyle=C.bg;c.fillRect(aw,0,W-aw,H);c.strokeStyle=C.grid;c.lineWidth=1;
  [25,50,75,100,125].forEach(v=>{const y=Math.round(Y(v))+.5;c.beginPath();c.moveTo(l,y);c.lineTo(r,y);c.stroke();tx(c,v,l-7,y+4,{px:13,fill:C.mute,align:'right'})});
  c.strokeStyle=C.acc;c.setLineDash([5,5]);c.beginPath();c.moveTo(l,Y(75));c.lineTo(r,Y(75));c.stroke();c.setLineDash([]);tx(c,'safe zone above 75 °C',r,Y(75)-6,{px:13,fill:C.acc,align:'right'});
  const px=X(SP[size].par);c.strokeStyle='rgba(238,243,234,.35)';c.beginPath();c.moveTo(px,tp);c.lineTo(px,bt);c.stroke();tx(c,'time goal',px-5,bt-6,{px:13,fill:C.mute,align:'right'});
  const ln=(k,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();log.forEach((p,j)=>{const x=X(p[0]),y=Y(p[k]);j?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()};
  ln(2,C.tom,2);ln(1,'#fff',2.5);
  c.fillStyle=C.tom;c.fillRect(l,H-14,12,3);tx(c,'Water',l+17,H-8,{px:13,fill:C.ink});c.fillStyle='#fff';c.fillRect(l+70,H-14,12,3);tx(c,'Center of the can',l+87,H-8,{px:13,fill:C.ink});
 }
}
const cv=ui.canvas('canvas',draw);
bind(ui,'g-ts',v=>v+' °C',v=>{Ts=v});
function hud(){const s=Math.min(100,S/3*100);eSp.textContent=Math.round(s)+'%';eSm.style.width=s+'%';eOp.textContent=Math.round(ov)+'%';eOm.style.width=Math.min(100,ov)+'%';
 eC.textContent=Math.round(T[0])+' °C';eE.textContent=Math.round(T[N-1])+' °C';eT.textContent=Math.round(t*4)+' min'}
chips.forEach(b=>ui.on(b,'click',()=>{if(run)return;size=b.dataset.s==='large'?'large':'small';chips.forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));reset();goals();go.textContent='Start cooking';go.disabled=false;hud();cv.draw()}));
ui.on(go,'click',()=>{if(run)return;if(fin){reset();goals();hud()}run=true;go.disabled=true;go.textContent='Cooking…';chips.forEach(c=>c.disabled=true);ui.say('Cooking. Watch the heat creep inward, and change the water temperature any time.')});
function finish(){run=false;fin=true;const p=SP[size];ms.ok(0);if(ov<p.ov)ms.ok(1);if(t<=p.par)ms.ok(2);go.disabled=false;go.textContent='Cook another can';ui.say('The center is safe. Check your three goals.','ok');chips.forEach(c=>c.disabled=false);
 ui.win(ms.n(),'Safe after '+Math.round(t*4)+' minutes with '+Math.round(ov)+'% of the food overcooked. '+(ms.n()===3?'A steady, moderate bath did it.':ov>=p.ov?'Next time lower the water temperature: fierce heat overcooks the outside long before the center catches up.':'Next time use a slightly hotter bath to finish on time.'))}
ui.loop(dt=>{clock+=dt;
 if(run){step(dt*1.4);if(!log.length||t-log[log.length-1][0]>=.25)log.push([t,T[0],Ts]);if(S>=3)finish();else if(!nag&&t>70){nag=true;ui.say('The center is still too cool to become safe. Turn the water up.','bad')}}
 if(run&&Ts>=95&&!calm&&Math.random()<dt*14)bub.push({x:rnd(),y:1.02,r:1.5+rnd()*3,v:.25+rnd()*.3});
 for(let i=bub.length-1;i>=0;i--){bub[i].y-=bub[i].v*dt;if(bub[i].y<-.03)bub.splice(i,1)}
 hud();cv.draw()});
ui.say('Pick a can size and a starting water temperature, then press Start.');
}});

/* 10. Differential equations */
add({id:'coffee',tag:'Differential equations',title:'Cool the coffee',
how:'A 90 °C coffee sits in a 25 °C room. Drag the four white dots to guess its temperature over the next 40 minutes, then run the experiment and see how one simple rule draws the real curve.',
sci:'A differential equation is a rule about change. Here the rule is: the hotter the drink is compared with the room, the faster it cools. Follow that rule from moment to moment and the whole curve appears. The small green dashes show the rule at every point.',
work:'Drying, heating, cooling and fermentation all follow rules of change like this one. Solving them tells an engineer how long a process will take before anything is built.',
build(ui){
const T0=90,TS=[5,10,20,30],guess=[82,74,58,41],M={l:44,r:14,t:16,b:38};
let phase=0,run=0,k=.08,tr=25,err=0,won=false;
const real=q=>tr+(T0-tr)*Math.exp(-k*q);
ui.root.innerHTML='<div class="g2"><div class="g-cv cf-cv"><canvas role="img" aria-label="Chart of drink temperature against time, with your guess and the real cooling curve"></canvas>'+TS.map((q,i)=>'<button class="hd" type="button" data-i="'+i+'" aria-label="Your guess at '+q+' minutes. Drag up or down, or use the arrow keys"></button>').join('')+'</div>'+
'<div class="g-side"><div class="g-box"><h4>The rule</h4><p class="cf-eq">cooling speed = k × (drink − room)</p><p class="g-note" id="g-eq"></p></div>'+
'<div class="g-box" id="g-p2" hidden>'+sld('g-k','Cup',20,160,80,5,'vacuum flask','wide thin bowl')+sld('g-tr','Room temperature',0,35,25,1,'ice bath','warm kitchen')+'<h4 class="mt">Missions</h4><ol class="g-miss" id="g-miss"></ol></div>'+
'<div class="g-row"><button class="g-btn pri" id="g-go" type="button">Run the experiment</button></div></div></div>';
const wrap=ui.$('.g-cv'),hds=ui.$$('.hd'),go=ui.$('#g-go'),p2=ui.$('#g-p2'),eq=ui.$('#g-eq');
const ms=miss(ui.$('#g-miss'),['Hot drink: keep it above 60 °C at the 20 minute mark','Food safety: cool hot soup below 30 °C within 30 minutes']);
function draw(c,W,H){
 c.clearRect(0,0,W,H);const x0=M.l,x1=W-M.r,y0=M.t,y1=H-M.b,X=q=>x0+q/40*(x1-x0),Y=v=>y0+(1-(v-0)/100)*(y1-y0);
 c.strokeStyle=C.grid;c.lineWidth=1;
 [0,20,40,60,80,100].forEach(v=>{const y=Math.round(Y(v))+.5;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();tx(c,v,x0-7,y+4,{px:13,fill:C.mute,align:'right'})});
 [0,10,20,30,40].forEach(q=>{const x=Math.round(X(q))+.5;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y1);c.stroke();tx(c,q,x,y1+17,{px:13,fill:C.mute,align:q===40?'right':q?'center':'left'})});
 tx(c,'Minutes',(x0+x1)/2,H-5,{px:13,fill:C.mute,align:'center'});tx(c,'°C',x0+7,y0+16,{px:13,fill:C.mute});
 c.strokeStyle=C.blue;c.setLineDash([6,5]);c.lineWidth=1.5;c.beginPath();c.moveTo(x0,Y(tr));c.lineTo(x1,Y(tr));c.stroke();c.setLineDash([]);
 tx(c,'Room '+tr+' °C',x1-4,Y(tr)+(tr<12?-7:16),{px:13,fill:C.blue,align:'right'});
 if(phase>=1){c.strokeStyle='rgba(166,215,91,.4)';c.lineWidth=1.5;c.lineCap='round';const sx=(x1-x0)/40,sy=(y1-y0)/100;
  for(let q=2;q<40;q+=4)for(let v=5;v<100;v+=9){const dx=sx,dy=sy*k*(v-tr),n=Math.hypot(dx,dy)||1,px=X(q),py=Y(v);c.beginPath();c.moveTo(px-dx/n*6,py-dy/n*6);c.lineTo(px+dx/n*6,py+dy/n*6);c.stroke()}}
 c.strokeStyle=phase?'rgba(255,255,255,.55)':'#fff';c.lineWidth=2;if(phase)c.setLineDash([5,5]);c.beginPath();c.moveTo(X(0),Y(T0));TS.forEach((q,i)=>c.lineTo(X(q),Y(guess[i])));c.stroke();c.setLineDash([]);
 if(phase>=1){const end=phase===1?run*40:40;c.strokeStyle=C.gold;c.lineWidth=3.5;c.lineJoin='round';c.beginPath();for(let q=0;q<=end+.001;q+=.5){const y=Y(real(q));q?c.lineTo(X(q),y):c.moveTo(X(q),y)}c.stroke();
  const hx=X(end),hy=Y(real(end));c.fillStyle=C.gold;c.beginPath();c.arc(hx,hy,6,0,TAU);c.fill();tx(c,Math.round(real(end))+' °C',Math.min(hx+10,x1-46),hy-10,{px:14,w:700,fill:C.gold,halo:'rgba(10,14,12,.9)'});
  if(phase===1&&run>=1){c.strokeStyle=C.tom;c.lineWidth=3;TS.forEach((q,i)=>{c.beginPath();c.moveTo(X(q),Y(guess[i]));c.lineTo(X(q),Y(real(q)));c.stroke()})}}
 if(phase===2){const mk=(q,v,up,ok,label)=>{const x=X(q),y=Y(v);c.fillStyle=ok?C.acc:C.tom;c.beginPath();if(up){c.moveTo(x,y);c.lineTo(x-8,y+13);c.lineTo(x+8,y+13)}else{c.moveTo(x,y);c.lineTo(x-8,y-13);c.lineTo(x+8,y-13)}c.closePath();c.fill();tx(c,label,x,y+(up?29:-19),{px:13,w:600,fill:ok?C.acc:C.tom,align:'center',halo:'rgba(10,14,12,.9)'})};
  mk(20,60,true,real(20)>=60,'stay above');mk(30,30,false,real(30)<=30,'get below')}
 c.fillStyle=C.gold;c.beginPath();c.arc(X(0),Y(T0),5,0,TAU);c.fill();
 hds.forEach((h,i)=>{h.style.left=X(TS[i])+'px';h.style.top=Y(guess[i])+'px'});
}
const cv=ui.canvas('canvas',draw);
const eqText=()=>{eq.textContent='At the start: '+k.toFixed(2)+' × ('+T0+' − '+tr+') = '+(k*(T0-tr)).toFixed(1)+' °C lost per minute. As the gap shrinks, so does the speed.'};
hds.forEach((el,i)=>{
 ui.on(el,'pointerdown',e=>{if(phase)return;el.setPointerCapture(e.pointerId);e.preventDefault();el.focus()});
 ui.on(el,'pointermove',e=>{if(phase||!el.hasPointerCapture(e.pointerId))return;const r=wrap.getBoundingClientRect();guess[i]=clamp(Math.round((1-(e.clientY-r.top-M.t)/(r.height-M.t-M.b))*100),5,98);cv.draw()});
 ui.on(el,'keydown',e=>{if(phase)return;const d={ArrowUp:1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();guess[i]=clamp(guess[i]+d,5,98);cv.draw()});
});
function check(){if(phase!==2)return;if(real(20)>=60&&ms.ok(0))ui.say('Mission 1 done. Better insulation means a smaller k, so the drink loses heat slowly.','ok');
 if(real(30)<=30&&ms.ok(1))ui.say('Mission 2 done. A wide, thin container or a cold bath pulls heat out fast. Kitchens cool cooked food this way to keep it safe.','ok');
 if(!won&&ms.all()){won=true;ui.win(err<=5?3:err<=10?2:1,'Your first guess was off by '+err.toFixed(0)+' °C on average, and you bent the curve both ways. One rule, two knobs, every cooling curve.')}}
bind(ui,'g-k',v=>(v/1000).toFixed(2)+(v<=35?' · flask':v<=60?' · ceramic mug':v<=110?' · paper cup':' · thin bowl'),v=>{k=phase===2?v/1000:k;eqText();cv.draw();check()});
bind(ui,'g-tr',v=>v+' °C',v=>{tr=phase===2?v:tr;eqText();cv.draw();check()});
ui.on(go,'click',()=>{
 if(phase===0){phase=1;run=calm?1:0;go.disabled=true;hds.forEach(h=>h.disabled=true);ui.say('Running. The gold curve follows the green dashes: steep while the coffee is hot, flatter as it nears room temperature.');if(calm)shown()}
 else if(phase===1&&run>=1){phase=2;p2.hidden=false;go.hidden=true;hds.forEach(h=>h.hidden=true);ui.say('Now change the cup and the room to finish both missions. Each one needs a different setting.');cv.draw()}});
function shown(){err=TS.reduce((s,q,i)=>s+Math.abs(guess[i]-real(q)),0)/TS.length;go.disabled=false;go.textContent='Next: bend the curve';
 ui.say('Your guess was off by '+err.toFixed(0)+' °C on average (the red bars). '+(err>8?'Most people draw a straight line, but real cooling is fast at first and then slows down.':'Good eye: fast at first, then slower.'),err>8?'bad':'ok');cv.draw()}
ui.loop(dt=>{if(phase===1&&run<1){run=Math.min(1,run+dt/2.6);if(run>=1)shown();else cv.draw()}});
eqText();ui.say('Drag the four white dots to draw your guess, then run the experiment.');
}});

/* 11. Mechanical engineering */
add({id:'gears',tag:'Mechanical engineering',title:'Gear up',
how:'The motor always spins at 600 turns a minute. Pick the number of teeth on each gear so the food mixer turns at the speed each job needs.',
sci:'When a small gear drives a big one, the big one turns slower but with more force, in the exact proportion of their teeth. Each pair of gears also reverses the direction. Chain two pairs and their effects multiply.',
work:'Agricultural and food machines, from mixers to conveyors and dryers, depend on drives like this to match a fast motor to a slow, heavy job.',
build(ui){
const OPT=[8,12,16,24,32,48],N={A:16,B:16,C:16,D:16},COL={A:'#a6d75b',B:'#cfd8cb',C:'#e9c75a',D:'#60a5fa'},TG=[1200,150,50];
let four=false,th=0,won=false,hinted=false;
const ratio=()=>N.A/N.B*(four?N.C/N.D:1);
const row=(g,label,hid)=>'<div class="gr-r"'+(hid?' hidden data-x':'')+'><span><i style="background:'+COL[g]+'"></i>'+label+'</span><div class="g-chips" data-g="'+g+'" role="group" aria-label="Teeth on gear '+g+'">'+OPT.map(n=>'<button type="button" data-n="'+n+'" aria-pressed="'+(n===16)+'">'+n+'</button>').join('')+'</div></div>';
ui.root.innerHTML='<div class="g2"><div class="g-cv gr-cv"><canvas role="img" aria-label="Animated gears turning between a motor and a food mixer"></canvas></div>'+
'<div class="g-side"><div class="g-stats"><div class="g-stat"><span>Mixer speed</span><b id="g-rpm"></b></div><div class="g-stat"><span>Turning force</span><b id="g-tq"></b></div><div class="g-stat"><span>Direction</span><b id="g-dir"></b></div></div>'+
'<div class="g-box">'+row('A','Gear A, on the motor')+row('B','Gear B, driven by A')+row('C','Gear C, on the same shaft as B',1)+row('D','Gear D, on the mixer',1)+'<div class="g-chips mt"><button type="button" id="g-four" aria-pressed="false">Add a second pair of gears</button></div></div>'+
'<div class="g-box"><h4>Missions</h4><ol class="g-miss" id="g-miss"></ol></div></div></div>';
const eR=ui.$('#g-rpm'),eQ=ui.$('#g-tq'),eD=ui.$('#g-dir'),b4=ui.$('#g-four');
const ms=miss(ui.$('#g-miss'),['Whip cream: spin the mixer at 1200 rpm','Knead dough: slow it to 150 rpm for four times the force','Heavy dough: bring it down to 50 rpm']);
function gear(c,x,y,n,m,a,col){
 const r=n*m/2,ro=r+m*.85,ri=r-m*1.05,p=TAU/n,sh=[[ri,-.5],[ri,-.29],[ro,-.16],[ro,.16],[ri,.29]];
 c.beginPath();for(let k=0;k<n;k++)for(let j=0;j<5;j++){const an=a+(k+sh[j][1])*p,q=sh[j][0];if(k+j)c.lineTo(x+Math.cos(an)*q,y+Math.sin(an)*q);else c.moveTo(x+Math.cos(an)*q,y+Math.sin(an)*q)}
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.stroke();
 if(n>=16){c.fillStyle='rgba(10,14,12,.55)';const nh=n>=32?6:4;for(let k=0;k<nh;k++){const an=a+k*TAU/nh+.5;c.beginPath();c.arc(x+Math.cos(an)*ri*.58,y+Math.sin(an)*ri*.58,ri*.18,0,TAU);c.fill()}}
 c.fillStyle='#0d110f';c.beginPath();c.arc(x,y,Math.max(3,ri*.16),0,TAU);c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(x+Math.cos(a)*ri*.82,y+Math.sin(a)*ri*.82,Math.max(1.8,m*.45),0,TAU);c.fill();
}
function draw(c,W,H){
 c.clearRect(0,0,W,H);const xB=(N.A+N.B)/2,xD=xB+(N.C+N.D)/2,left=-N.A/2-1.2,right=Math.max(xB+N.B/2,four?xD+N.D/2:0)+1.2,tall=Math.max(N.A,N.B,four?N.D:0)+2.4;
 const m=Math.min((W-28)/(right-left),(H-64)/tall,9),ox=(W-(right-left)*m)/2-left*m,oy=(H-26)/2+4;
 const aB=Math.PI-Math.PI/N.B-th*N.A/N.B,aD=Math.PI-Math.PI/N.D-aB*N.C/N.D;
 gear(c,ox,oy,N.A,m,th,COL.A);gear(c,ox+xB*m,oy,N.B,m,aB,COL.B);
 if(four){gear(c,ox+xD*m,oy,N.D,m,aD,COL.D);gear(c,ox+xB*m,oy,N.C,m,aB,COL.C)}
 const lab=(s,x,col)=>tx(c,s,clamp(x,34,W-34),H-9,{px:13,w:600,fill:col,align:'center',halo:'rgba(10,14,12,.9)'});
 lab('Motor · A',ox,COL.A);if(four){lab('B + C',ox+xB*m,COL.C);lab('D · Mixer',ox+xD*m,COL.D)}else lab('B · Mixer',ox+xB*m,COL.B);
}
const cv=ui.canvas('canvas',draw);
function upd(){
 const r=600*ratio(),f=1/ratio();eR.textContent=(Math.round(r*10)/10)+' rpm';eQ.textContent='× '+(Math.round(f*100)/100);eD.textContent=four?'Same as motor':'Reversed';
 TG.forEach((g,i)=>{if(Math.abs(r-g)<.6&&ms.ok(i))ui.say(['1200 rpm: a big gear driving a small one doubles the speed, but halves the force.','150 rpm: four times slower, so four times the turning force for stiff dough.','50 rpm: two pairs of gears multiply their effect, giving twelve times the force of the motor.'][i],'ok')});
 if(!hinted&&!four&&ms.has(0)&&ms.has(1)){hinted=true;ui.say('Two gears here cannot go below 100 rpm. Add a second pair of gears for the last mission.')}
 if(!won&&ms.all()){won=true;ui.win(3,'Three jobs, one motor. Gears trade speed for force, and that trade is how machines match a motor to the work.')}
 cv.draw();
}
ui.$$('[data-g]').forEach(grp=>{const g=grp.dataset.g,bs=[...grp.children];bs.forEach(b=>ui.on(b,'click',()=>{if(!(g in N))return;N[g]=+b.dataset.n;bs.forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));upd()}))});
ui.on(b4,'click',()=>{four=!four;b4.setAttribute('aria-pressed',four);b4.textContent=four?'Remove the second pair':'Add a second pair of gears';ui.$$('[data-x]').forEach(e=>e.hidden=!four);upd()});
ui.loop(dt=>{if(calm)return;th+=dt*1.5;cv.draw()});
upd();ui.say('Both gears have 16 teeth now, so the mixer matches the motor at 600 rpm. Start with mission 1.');
}});

/* 12. Food processing */
add({id:'dry',tag:'Food processing',title:'Dry the mango',
how:'Fresh mango slices ride a belt through a hot-air dryer. Set the air temperature, the air speed and the time inside so they come out perfectly dried. Pack 12 perfect slices with as few rejects as you can.',
sci:'Drying is a race between heat going in and water coming out. Hotter, faster air dries quicker, but too much heat browns the surface once it is dry. Slices already inside keep their history, so changes take a while to show at the exit.',
work:'Food process engineering is this kind of balancing: quality, safety, speed and energy all pull on the same few settings.',
build(ui){
let Ta=50,va=.5,tau=6,clock=0,spawn=0,over=false,last=null;const sl=[],bins={ok:0,wet:0,dry:0,brn:0},rnd=rng(newSeed());
ui.root.innerHTML='<div class="g2"><div class="g-cv dry-cv"><canvas role="img" aria-label="Mango slices moving on a belt through a hot-air drying tunnel"></canvas></div>'+
'<div class="g-side"><div class="g-box">'+sld('g-ta','Air temperature',40,90,50,1,'gentle','very hot')+sld('g-va','Air speed',0,100,50,5,'still air','strong fan')+sld('g-tu','Time in the dryer',4,14,6,.5,'short','long')+'</div>'+
'<div class="g-stats c2"><div class="g-stat"><span>Perfect</span><b id="g-ok" style="color:#a6d75b">0 of 12</b></div><div class="g-stat"><span>Too wet</span><b id="g-wet">0</b></div><div class="g-stat"><span>Too dry</span><b id="g-dryb">0</b></div><div class="g-stat"><span>Browned</span><b id="g-brn">0</b></div></div>'+
'<p class="g-big" id="g-last">Waiting for the first slice to come out…</p></div></div>';
const E=id=>ui.$('#'+id),eOk=E('g-ok'),eWet=E('g-wet'),eDry=E('g-dryb'),eBrn=E('g-brn'),eL=E('g-last');
const colS=s=>{const w=clamp((s.M-8)/72,0,1),b=clamp(s.B,0,1)*.85;return'rgb('+[lerp(lerp(214,255,w),92,b),lerp(lerp(138,201,w),52,b),lerp(lerp(40,64,w),20,b)].map(Math.round).join(',')+')'};
function draw(c,W,H){
 c.clearRect(0,0,W,H);const x0=W*.1,x1=W*.9,y0=H*.12,y1=H*.78,by=y1-24,hot=clamp((Ta-40)/50,0,1);
 c.fillStyle=mix3([22,30,26],[70,30,18],hot);rr(c,x0,y0,x1-x0,y1-y0,18);c.fill();c.strokeStyle='rgba(238,243,234,.6)';c.lineWidth=2;c.stroke();
 c.save();rr(c,x0,y0,x1-x0,y1-y0,18);c.clip();
 c.strokeStyle='rgba(255,170,120,'+(.2+hot*.45).toFixed(2)+')';c.lineWidth=2;c.lineCap='round';
 for(let k=0;k<9;k++){const yy=y0+14+k*((by-y0-30)/8),ph=(clock*(.15+va*1.1)+k*.37)%1,xx=x0+ph*(x1-x0),len=14+va*30;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+len/2,yy-5,xx+len,yy);c.stroke()}
 c.restore();
 c.strokeStyle=mix3([90,60,50],[255,107,74],hot);c.lineWidth=4;c.beginPath();for(let k=0;k<5;k++){const yy=y0+16+k*((by-y0-30)/4);c.moveTo(x0+10,yy);c.lineTo(x0+24,yy)}c.stroke();
 c.strokeStyle='#4a5a4e';c.lineWidth=5;c.lineCap='butt';c.beginPath();c.moveTo(x0-W*.07,by);c.lineTo(x1+W*.07,by);c.stroke();
 c.strokeStyle='#26302a';c.lineWidth=2;c.setLineDash([6,10]);c.lineDashOffset=-clock*(x1-x0)/tau;c.beginPath();c.moveTo(x0-W*.07,by);c.lineTo(x1+W*.07,by);c.stroke();c.setLineDash([]);c.lineDashOffset=0;
 for(const s of sl){const x=x0+s.a*(x1-x0),sc=lerp(.7,1,clamp((s.M-8)/72,0,1)),rw=Math.min(23,W*.047)*sc;c.fillStyle=colS(s);c.beginPath();c.ellipse(x,by-5-rw*.42,rw,rw*.46,0,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.stroke()}
 tx(c,Ta+' °C',(x0+x1)/2,y0+24,{px:17,w:700,fill:'#fff',align:'center',halo:'rgba(0,0,0,.55)'});
 tx(c,'Fresh slices in',x0-W*.07,y1+22,{px:13,fill:C.mute});tx(c,'Dried slices out',x1+W*.07,y1+22,{px:13,fill:C.mute,align:'right'});
 const fx=x1-26,fy=y0+30,fr=13;c.save();c.translate(fx,fy);c.rotate(clock*(1+va*12));c.fillStyle='rgba(238,243,234,.75)';for(let k=0;k<3;k++){c.rotate(TAU/3);c.beginPath();c.ellipse(fr*.5,0,fr*.5,fr*.2,0,0,TAU);c.fill()}c.restore();
 if(last){const col=last.g==='ok'?C.acc:C.tom;c.fillStyle=col;c.beginPath();c.arc(x1+W*.035,by-26,5,0,TAU);c.fill()}
}
const cv=ui.canvas('canvas',draw);
bind(ui,'g-ta',v=>v+' °C',v=>{Ta=v});bind(ui,'g-va',v=>v+'%',v=>{va=v/100});bind(ui,'g-tu',v=>v+' hours',v=>{tau=v});
function grade(s){const g=s.B>=1?'brn':s.M>18?'wet':s.M<12?'dry':'ok';bins[g]++;last={g,M:s.M};
 eOk.textContent=bins.ok+' of 12';eWet.textContent=bins.wet;eDry.textContent=bins.dry;eBrn.textContent=bins.brn;
 const txt={ok:'perfect',wet:'too wet, it would spoil',dry:'too dry and tough',brn:'browned by too much heat'}[g];eL.textContent='Last slice out: '+Math.round(s.M)+'% water, '+txt+'.';eL.style.color=g==='ok'?C.acc:C.tom;
 if(bins.ok>=12&&!over){over=true;ui.say('Order packed: 12 perfect slices.','ok');const rej=bins.wet+bins.dry+bins.brn;ui.win(rej<=3?3:rej<=8?2:1,'12 perfect slices packed with '+rej+' reject'+(rej===1?'':'s')+'. '+(rej<=3?'You found the sweet spot quickly.':'Small steps and patience waste less: a change takes a few seconds to reach the exit.'))}}
ui.loop(dt=>{clock+=dt;
 if(!over){spawn-=dt;if(spawn<=0){sl.push({a:0,M:80,B:0});spawn=tau/7}
  const k=.316*Math.exp(.035*(Ta-60))*(.55+.45*va);
  for(const s of sl){s.a+=dt/tau;s.M+=-k*(s.M-8)*dt;s.B+=Math.max(0,Ta-63)*.022*(1-(s.M-8)/72)*dt}
  while(sl.length&&sl[0].a>=1)grade(sl.shift())}
 cv.draw()});
ui.say('Target: slices that leave with 12% to 18% water. Juicy yellow means wet, deep orange means dry, brown means burnt.');
}});

/* Playground shell: game window, progress, history */
const lab=$('#lab');
if(lab){
const stage=$('#lab-stage'),sayEl=$('#lab-say'),winEl=$('#lab-win'),inner=$('.lab-in',lab);
let cur=-1,unmount=null,pushed=false;
const idx=id=>GAMES.findIndex(g=>g.id===id);
function paint(){const done=store.get('done',{});let n=0;
 $$('.gc').forEach(c=>{const id=c.dataset.id,s=$('.gc-s',c);if(!(id in done))return;n++;c.classList.add('won');if(s){s.innerHTML=[1,2,3].map(i=>star(i<=done[id])).join('');s.setAttribute('aria-label',done[id]+' of 3 stars')}});
 const pc=$('#pg-count');if(pc)pc.textContent=n?'You have played '+n+' of '+GAMES.length+' games.':''}
function mount(g){
 const kill=[];let alive=true;stage.innerHTML='';winEl.hidden=true;winEl.innerHTML='';sayEl.textContent='';sayEl.className='lab-say';
 const ui={root:stage,calm,$:s=>$(s,stage),$$:s=>$$(s,stage),
  on(el,ev,fn,o){el.addEventListener(ev,fn,o);kill.push(()=>el.removeEventListener(ev,fn,o))},
  canvas(sel,draw){const cv=typeof sel==='string'?$(sel,stage):sel,ctx=cv.getContext('2d'),o={ctx,W:1,H:1,draw(){if(alive)draw(ctx,o.W,o.H)}};
   const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);o.W=Math.max(1,Math.round(r.width));o.H=Math.max(1,Math.round(r.height));cv.width=Math.round(o.W*d);cv.height=Math.round(o.H*d);ctx.setTransform(d,0,0,d,0,0);o.draw()};
   const ro=new ResizeObserver(size);ro.observe(cv);kill.push(()=>ro.disconnect());size();return o},
  loop(fn){let last=0,id=0;const tick=t=>{if(!alive)return;id=requestAnimationFrame(tick);const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!D.hidden)fn(dt,t/1000)};id=requestAnimationFrame(tick);kill.push(()=>cancelAnimationFrame(id))},
  later(fn,ms){const id=setTimeout(()=>{if(alive)fn()},ms);kill.push(()=>clearTimeout(id));return id},
  say(t,kind){sayEl.className='lab-say'+(kind?' '+kind:'');sayEl.textContent=t},
  win(stars,msg){const done=store.get('done',{});if(!(done[g.id]>=stars)){done[g.id]=stars;store.set('done',done)}paint();
   winEl.innerHTML='<div class="lw-s" role="img" aria-label="'+stars+' of 3 stars">'+[1,2,3].map(i=>star(i<=stars)).join('')+'</div><p></p><div class="g-row"><button class="g-btn" type="button" data-a="again">Play again</button><button class="g-btn pri" type="button" data-a="next">Next game</button></div>';
   $('p',winEl).textContent=msg;winEl.hidden=false;winEl.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}};
 try{g.build(ui)}catch(e){stage.innerHTML='<p class="g-note">This game could not start in your browser.</p>';if(window.console)console.error(e)}
 return()=>{alive=false;kill.splice(0).forEach(f=>f());stage.innerHTML=''};
}
function show(i){cur=i;const g=GAMES[i];if(unmount)unmount();
 $('#lab-tag').textContent=g.tag;$('#lab-t').textContent=g.title;$('#lab-how').textContent=g.how;$('#lab-sci').textContent=g.sci;$('#lab-work').textContent=g.work;$('#lab-n').textContent='Game '+(i+1)+' of '+GAMES.length;
 if(!lab.open){if(lab.showModal)lab.showModal();else lab.setAttribute('open','')}
 D.documentElement.classList.add('lab-open');inner.scrollTop=0;unmount=mount(g)}
function hide(){if(unmount){unmount();unmount=null}cur=-1;if(lab.open){if(lab.close)lab.close();else lab.removeAttribute('open')}D.documentElement.classList.remove('lab-open')}
function openGame(i){const was=cur>=0,h='#game-'+GAMES[i].id;show(i);
 try{if(was||location.hash===h)history.replaceState(history.state,'',h);else{history.pushState({lab:1},'',h);pushed=true}}catch(e){}}
function closeGame(){const was=cur;
 if(pushed){pushed=false;try{history.back()}catch(e){}setTimeout(()=>{if(cur>=0&&cur===was){hide();try{history.replaceState(null,'','#games')}catch(e){}}},400);return}
 hide();try{if(/^#game-/.test(location.hash))history.replaceState(null,'','#games')}catch(e){}}
function sync(){const m=/^#game-([a-z0-9-]+)$/.exec(location.hash),i=m?idx(m[1]):-1;if(i>=0){if(i!==cur)show(i)}else if(cur>=0){pushed=false;hide()}}
addEventListener('popstate',sync);addEventListener('hashchange',sync);
D.addEventListener('click',e=>{
 const b=e.target.closest('[data-game]');if(b){const i=idx(b.dataset.game);if(i>=0){e.preventDefault();openGame(i)}return}
 const a=e.target.closest('[data-a]');if(!a||cur<0)return;const k=a.dataset.a,n=GAMES.length;
 if(k==='close')closeGame();else if(k==='again')show(cur);else if(k==='next')openGame((cur+1)%n);else if(k==='prev')openGame((cur-1+n)%n)});
lab.addEventListener('cancel',e=>{e.preventDefault();closeGame()});
lab.addEventListener('click',e=>{if(e.target===lab)closeGame()});
/* the small slider demo on the page itself */
const dm=$('#demo-mix');
if(dm){const P=[.12,.16,.3,.5,.7,.74,.3,.62,.84,.9],Q=[.6,.7,.8,.86,.89,.9,.89,.9,.91,.91],bars=$$('#demo-bars i'),out=$('#demo-out'),dv=$('#demo-v');
 const up=()=>{const v=+dm.value,x=v/100;bars.forEach((b,i)=>{b.style.height=Math.round(100*Math.pow(P[i],1-x)*Math.pow(Q[i],x))+'%'});dv.textContent=v+'%';
  out.textContent=v===0?'Sensor says: pure avocado oil. Notice the deep dip in red light.':v<10?'Sensor says: a small change. Hard to see by eye, but the red dip is filling in.':'Sensor says: mixed oil. About '+v+'% is not avocado oil.'};
 dm.addEventListener('input',up);up()}
paint();sync();
}
})();
