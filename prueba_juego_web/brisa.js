'use strict';
const $=id=>document.getElementById(id),canvas=$('sky'),c=canvas.getContext('2d'),pi=Math.PI,tau=2*pi;
let W,H,S,x,y,v,mode='menu',held=false,t=0,d=0,hp=3,power=0,boost=0,inv=0,shake=0,wait=0,next=0,record=0;
let items=[],trail=[],sparks=[],course=.5,columns=0,paused=false,muted=false,audio;
function tone(freq,end,duration,volume=.05,type='sine',delay=0){
 if(!audio||muted)return;
 const at=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+duration);
}
function pause(){
 if(mode!=='play')return;
 paused=!paused;held=false;$('pause').hidden=!paused;
}
const rand=(a,b)=>a+Math.random()*(b-a);
function resize(){
 let oldH=H||1,oldX=x||0,oldS=S||1;
 W=innerWidth;H=innerHeight;S=Math.min(H/680,W/520);x=W*.22;
 y=y?y*H/oldH:H*.5;
 for(let o of items){
   let center=o.gold?o.y:o.center;
   o.x=x+(o.x-oldX)*S/oldS;
   o.y=center*H/oldH+(o.y-center)*S/oldS;
   o.center=center*H/oldH;
 }
 trail=[];
 if(oldX&&mode==='play'&&!paused)pause();
 let r=Math.min(devicePixelRatio||1,2);
 canvas.width=W*r;canvas.height=H*r;c.setTransform(r,0,0,r,0,0);
}
resize();onresize=()=>{resize();draw()};
try{record=Number(localStorage.brisa)||0}catch{}
function best(){$('best').textContent=record?'Récord · '+record+' m':''}best();
function start(){
 if(mode==='end'){y=H*.5;trail=[];sparks=[]}
 course=y/H;columns=0;
 tone(330,660,.34);
 mode='play';d=0;hp=3;power=boost=inv=shake=0;v=0;items=[];next=Math.min(0,510-(W-x)/S);
 $('panel').hidden=true;$('hud').hidden=false;$('help').hidden=false;
}
function end(){
 mode='end';wait=.55;held=false;items=[];tone(300,65,1,.09,'triangle');
 let isBest=Math.floor(d)>record;
 if(isBest){record=Math.floor(d);try{localStorage.brisa=record}catch{}}
 best();$('sub').textContent=isBest?'✦  Nuevo récord  ✦':'✦  Fin del vuelo  ✦';document.querySelector('h1').textContent=Math.floor(d)+' m';
 document.querySelector('h1').style.fontSize='min(18vw,17vh)';
 $('play').textContent='OTRO VUELO  ↻';$('panel').hidden=false;$('hud').hidden=true;$('help').hidden=true;
}
function press(){
 if(wait>0)return;
 try{if(!audio&&window.AudioContext)audio=new AudioContext();if(audio&&audio.state==='suspended')audio.resume()}catch{}
 if(paused)pause();
 if(mode!=='play')start();
 held=true
}
$('hold').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pause()});
onpointerdown=press;onpointerup=onpointercancel=()=>held=false;
onkeydown=e=>{
 if(!e.repeat&&['KeyP','Escape'].includes(e.code))pause();
 if(!e.repeat&&e.code==='KeyM'){muted=!muted;$('sound').textContent=muted?'SONIDO OFF':'SONIDO ON';$('sound').hidden=false;clearTimeout(soundTimer);soundTimer=setTimeout(()=>$('sound').hidden=true,1100)}
 if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)press()}};
onkeyup=e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))held=false};
let soundTimer;
onblur=()=>{held=false;if(!paused)pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause()});
function circle(a,b,r,color){c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,tau);c.fill()}
function poly(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function grad(a,b,...stops){let g=c.createLinearGradient(0,a,0,b);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function world(){
 let night=(1-Math.cos(d*.0075))/2;
 function mix(a,b){
 let color='#';
 for(let i=1;i<7;i+=2)color+=Math.round((1-night)*parseInt(a.slice(i,i+2),16)+night*parseInt(b.slice(i,i+2),16)).toString(16).padStart(2,'0');
 return color
 }
 let h=H*.75,sx=W*.74,sy=H*.54,R=Math.min(H*.23,W*.24);
 c.fillStyle=grad(0,h,mix('#201449','#080d30'),mix('#663279','#20235a'),mix('#dc5277','#304599'),mix('#ff925f','#599bc0'),mix('#ffcf80','#92ffdd'));c.fillRect(0,0,W,H);
 for(let i=0;i<120;i++)circle((i*3791%1267)/1267*W,H*.48*(i*913%389)/389,1+.5*Math.sin(i+t),'#fff7da88');
 let g=c.createRadialGradient(sx,sy,0,sx,sy,R*1.65);g.addColorStop(0,mix('#ffec85','#a8fefa'));g.addColorStop(1,mix('#ffaf48','#98edff')+'00');
 c.fillStyle=g;c.fillRect(0,0,W,H);circle(sx,sy,R,grad(sy-R,sy+R,mix('#fffac9','#ffffff'),mix('#ffb04e','#8af1ff')));
 c.fillStyle=mix('#ff9560','#62b2cd');for(let i=0;i<7;i++){c.fillRect(sx-R,sy+R*(.08+i*.13),2*R,1+i*.7)}
 // High cirrus and a flock over the lake
 for(let i=0;i<17;i++){
 let a=W+170-((i*311+t*13)%(W+340)),b=H*(.24+(i*19%31)/100),w=(60+(i*47)%150)*S;
 poly('#fff8d81c',a-w,b,a-w*.23,b-4*S,a+w*.17,b-4*S,a+w*.8,b,a,b+S);
 }
 for(let i=0;i<9;i++){
 let a=W+160-((W*.28+160+t*21+i*37*S)%(W+320)),b=H*.49+(Math.sin(i*8)*19+Math.sin(i+t*.8)*7)*S;
 let w=(7+i%4*2)*S,flap=Math.sin(t*4+i*3)*w*.48;
 poly('#4c214dc9',a-w,b-flap,a-w*.38,b-flap*.7,a,b,a+w*.45,b-flap*.9,a+w,b-flap,a,b+3*S);
 }
 let ridges=[mix('#bd4a70','#354a85'),mix('#893770','#2e3464'),mix('#52265e','#1c2255'),mix('#2a1b4a','#141935')];
 for(let j=0;j<4;j++){
 c.beginPath();c.moveTo(0,h);
 for(let a=0;a<W+6;a+=5){
 let u=a/S/95+t*(j+1)*.07+j*17;
 let z=.52+.22*Math.sin(u)+.14*Math.sin(u*2.7)+.07*Math.sin(u*6.2)+.025*Math.cos(u*19);
 c.lineTo(a,h-H*(.34-.066*j)*z*(1-.64*Math.exp(-(((a-sx)/(.21*W))**2))));
 }
 c.lineTo(W,h);c.fillStyle=ridges[j];c.fill();
 }
 c.fillStyle=grad(h,H,mix('#cc5079','#447cb0'),mix('#50255e','#24366d'),'#171532');c.fillRect(0,h,W,H-h);
 for(let i=0;i<125;i++){
 let k=((i*i*31+17*i)%131)/131;
 c.fillStyle=i%2?'#ffebda2b':'#26183139';
 c.fillRect((W+100)-((i*251.6+i*i*56+t*(10+k*40))%(W+180)),h+k*k*(H-h),(11+70*k)*S,1+k*S)
 }
 let glint=mix('#ffcd83','#76edfb')+'99',shine=mix('#ffe6ae','#eefcff');
 for(let i=0;i<180;i++){
 let k=(i/180)**2;
 c.fillStyle=i%3?glint:shine;c.fillRect(sx+R*(.36+k)*Math.sin(i*53+t*2)-R*.12,h+k*(H-h),R*(.14+.15*Math.sin(i*7)),1+k*2)
 }
 // Forested islets on the near shore
 for(let side of [-1,1]){
 c.save();c.translate(side===1?0:W,H*.88);c.scale(side*S,S);
 let width=Math.min(W*.32/S,370);
 poly('#161332',0,-76,width*.54,-38,width,0,width*.7,6,0,8);
 for(let i=0;i<30;i++){
 let f=i/30,a=f*width,b=-65*(1-f),z=(44+60*(.5+.5*Math.cos(i*13.8+t*.08+side)))*(1-f);
 for(let j=0;j<3;j++){
 let l=b-z+j*z*.27,m=z*(.12+j*.035);
 poly('#161332',a,l,a-m,l+.55*z,a+m,l+.55*z)
 }
 c.fillStyle='#15122e77';c.fillRect(a,12+i%4*3,width*.07,2);
 }
 c.restore()
 }
 for(let i=0;i<42;i++){
 let a=W+30-((i*329+i*i*28+t*58+d*3)%(W+70)),b=((i*173)%307)/307*H+Math.sin(t*2+i)*13;
 let w=(1.5+Math.sin(t*3+i))*S;
 poly(i%2?'#fffbd591':'#ffaf99ac',a-w*2,b+w,a,b-w,a+w*2,b-w,a,b+w);
 }
}
function burst(a,b,color,n){
 for(let i=0;i<n;i++)sparks.push({x:a,y:b,vx:rand(-230,180),vy:rand(-200,200),life:rand(.25,.7),color})
}
function update(dt){
 t+=dt;wait-=dt;shake=Math.max(0,shake-dt);
 const speed=260+Math.min(190,d*.46)+(boost>0?140:0);
 if(mode!=='play'){y=H*(.51+.035*Math.sin(t*2));v=60*Math.cos(t*2)}
 if(mode==='play'){
 d+=dt*speed/9;inv-=dt;boost-=dt;next-=dt*speed;
 v+=(held?-1150:980)*dt;v=Math.max(-340,Math.min(340,v));y+=v*dt*S;
 if(y<25*S||y>H-25*S){y=Math.max(25*S,Math.min(y,H-25*S));v=0}
 // Limit the vertical shift so each opening stays reachable at full speed.
 while(next<=0){
 const gold=columns<2||Math.random()<.30;
 let reach=(columns===0?36:columns<3?86:135)*S/H;
 course+=rand(-reach,reach);
 if(course<.2)course=.2+(.2-course);
 if(course>.8)course=.8-(course-.8);
 let b=course*H,at=W+(52+next)*S;
 if(!gold){
 let gap=Math.max(172,262-d*.16)*S;
 for(let dir of [-1,1])items.push({x:at,y:b+dir*gap/2,center:b,dir});
 }
 items.push({x:at,y:b,gold:true});
 columns++;next+=gold?205:355;
 }
 for(let o of items){
 o.x-=speed*S*dt;
 let dy=o.gold?o.y-y:Math.max(0,(o.y-y)*o.dir);
 if(Math.hypot(o.x-x,dy)<(o.gold?45:39)*S){
 if(o.gold){
 let note=[523,659,784,988,1047][power];tone(note,note,.48,.08);tone(note*2,note*2,.22,.025);
 o.dead=true;burst(o.x,o.y,'#fff38d',18);if(boost>0){d+=10}else if(++power===5){boost=4;power=0;tone(220,1760,.85,.10,'triangle');burst(x,y,'#fffddf',48)}}
 else if(boost>0){o.dead=true;tone(175,50,.18,.07,'triangle');burst(o.x,y,'#ff7498',18)}
 else if(inv<=0){tone(150,35,.44,.10,'triangle');inv=1.6;shake=.28;burst(x,y,'#ff8088',36);if(--hp===0){end();break}}
 }
 }
 items=items.filter(o=>!o.dead&&o.x>-60*S);
 $('score').textContent=Math.floor(d)+' m';$('lives').textContent='♥ '.repeat(hp)+'♡ '.repeat(3-hp);
 $('stars').textContent=boost>0?'⚡ '+boost.toFixed(1)+' s':'✦ '+power+'/5';
 $('meter').textContent=boost>0?'TURBO · +10 m / ✦':'TURBO';
 $('help').hidden=d>115||mode!=='play';
 }
 trail.unshift({x,y});while(trail.length>2&&trail[trail.length-1].x<Math.max(-12,x-335*S))trail.pop();
 if(boost>0&&mode==='play')sparks.push({x,y,vx:rand(-450,-250),vy:rand(-95,95),life:.55,color:'#ffed86'});
 for(let p of trail)p.x-=speed*S*dt;
 for(let p of sparks){p.x+=p.vx*S*dt;p.y+=p.vy*S*dt;p.life-=dt}
 sparks=sparks.filter(p=>p.life>0);
}
function draw(){
 c.save();if(shake>0)c.translate(rand(-18,18)*shake,rand(-18,18)*shake);
 world();
 for(let o of items){
 c.save();c.translate(o.x,o.y);c.scale(S,S);
 if(o.gold){
 let pulse=1+.09*Math.sin(t*6+o.y);c.scale(pulse,pulse);
 c.shadowBlur=22;c.shadowColor='#ffdf38';circle(0,0,22,'#f99319dc');
 c.strokeStyle='#ffef94';c.lineWidth=2;c.stroke();
 c.rotate(.28*Math.sin(t*3));poly('#fffbe5',0,-19,5,-5,17,0,5,5,0,19,-5,5,-17,0,-5,-5);
 }else{
 c.scale(1,o.dir);
 let len=(o.dir===1?H-o.y:o.y)/S+50;
 // Thorny ink columns
 poly('#190f33',-24,0,-30,len,30,len,24,0);
 for(let j=12;j<len;j+=48){
 for(let sign of [-1,1]){
 let tip=sign*(34+5*Math.sin(j+o.y+t*2));
 poly('#190f33',sign*20,j-9,tip,j+6,sign*22,j+38)
 }
 poly('#362047',-19,j+6,0,j+21,19,j+6,0,j+30)
 }
 c.rotate(Math.sin(t*2+o.y)*.14);
 for(let j=0;j<10;j++){c.rotate(tau/10);poly('#190f33',-13,-21,2,-38,11,-20)}
 circle(0,0,29,'#190f33');
 c.shadowColor='#ff225f';c.shadowBlur=14;
 circle(0,0,14,'#ff406b');circle(-3,0,8,'#240e34');circle(-6,-3,3,'white')
 }
 c.restore()
 }
 let turbo=boost>0&&mode==='play';
 if(turbo){
 c.fillStyle='#ffcc2715';c.fillRect(0,0,W,H);
 for(let i=0;i<55;i++){
 c.fillStyle='#fff9c344';c.fillRect(W-((i*376+t*920)%(W+160)),H*((i*211)%311)/311,rand(45,155)*S,2*S)
 }
 }
 let points=trail;
 if(mode!=='play'){
 points=[];
 for(let i=0;i<=100;i++){
 let u=i/100;
 points.push({x:x*(1-u),y:y+S*(Math.sin(u*6-t*2)-Math.sin(-t*2))*19+48*S*u})
 }
 }
 for(let j=-1;j<=1;j++){
 c.beginPath();
 for(let i=0;i<points.length;i++){
 let p=points[i],f=i/points.length;
 c.lineTo(p.x,p.y+j*S*(9+14*f+4*Math.sin(f*7+t*4)))
 }
 for(let i=points.length-1;i>=0;i--){
 let p=points[i],f=i/points.length;
 c.lineTo(p.x,p.y+j*S*(9+14*f+4*Math.sin(f*7+t*4))+(1-f)*S*(j===0?6:2))
 }
 c.fillStyle=turbo?['#ffb239','#fffabc','#ff7d46'][j+1]:j===0?'#fffddfbd':'#ffefd888';
 c.fill()
 }
 for(let p of sparks){circle(p.x,p.y,5*p.life*S,p.color)}
 c.translate(x,y);let scale=mode==='play'?S:1.55*S;
 c.scale(scale,scale);c.rotate(v*.0015);
 c.shadowColor='#43224599';c.shadowBlur=9;
 if(mode!=='play')c.rotate(-.08);
 if(mode==='play'&&inv>0&&Math.sin(t*30)<0)c.globalAlpha=.35;
 if(turbo){c.shadowColor='gold';c.shadowBlur=24;circle(0,0,42,'#ffef8555')}
 poly('#b6a1e1',-32,-6,39,-6,-18,19);
 c.shadowBlur=0;poly('#615087',-18,19,-14,5,39,-6);
 poly('#fff5d8',-42,-22,39,-6,-25,-2);
 poly('#fffefa',-14,6,39,-6,-33,17);
 poly('#ff7258',-31,-16,-25,-14,-13,-7);
 poly('#fc705f',-16,9,-7,7,-13,10,-23,13);
 c.restore()
}
let last=0;
function frame(now){let dt=Math.min(.034,(now-last)/1000);last=now;if(!paused){update(dt);draw()}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
