"use strict";
(()=>{
 const byId=id=>document.getElementById(id);
 const button=byId('motion'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const transform=(name,value)=>byId(name).setAttribute('transform',value);
 const degrees=180/Math.PI, a=Math.hypot(49,120), b=Math.hypot(213,47);
 const baseAngle=Math.atan2(-120,49), linkAngle=Math.atan2(-47,-213);
 // Inverse kinematics for two fixed-length links. Keep the gripper vertical at contact.
 function pose(x,y,tilt,gap){
   const dx=x-384,dy=y-232,d=Math.hypot(dx,dy);
   const shoulder=Math.atan2(dy,dx)+Math.acos((d*d+a*a-b*b)/(2*a*d));
   const elbow=Math.atan2(dy-a*Math.sin(shoulder),dx-a*Math.cos(shoulder));
   const s=(shoulder-baseAngle)*degrees,e=(elbow-linkAngle)*degrees;
   transform('shoulder',`rotate(${s} 384 232)`);
   transform('elbow',`rotate(${e-s} 433 112)`);
   transform('wrist',`translate(220 65) rotate(${tilt-e})`);
   transform('jawL',`translate(${-gap} 0)`);
   transform('jawR',`translate(${gap} 0)`);
 }
 function render(ms){
   const reverse=ms%14000>=7000,t=ms%7000;
   const start=reverse?240:112,finish=reverse?112:240;
   function ease(offset,duration){
     const u=Math.max(0,Math.min(1,(t-offset)/duration));
     return u*u*u*(10+u*(-15+6*u));
   }
   const approach=ease(0,1550),lift=ease(2030,1000),transfer=ease(2580,1450);
   const lower=ease(3650,1000),home=ease(5150,1730);
   const x=215+(start-215)*approach+(finish-start)*transfer+(215-finish)*home;
   const y=68+84*ease(550,1100)-75*lift+75*lower-84*ease(5150,1150);
   const tilt=30*(1-ease(0,1150)+ease(5740,1140));
   pose(x,y,tilt,6*(1-ease(1650,350)+ease(4690,350)));
   transform('part',`translate(${start+(finish-start)*transfer} ${304-75*lift+75*lower})`);
 }
 let running=false,elapsed=0,previous,frame;
 const cues=[[50,'reach'],[1970,'grip'],[2070,'lift'],[2680,'travel'],[4640,'place'],[4820,'release'],[5190,'return']];
 function tick(now){
   const before=elapsed;
   if(previous!==undefined)elapsed+=Math.min(64,now-previous);
   for(const [time,event] of cues){
     const boundary=Math.floor(elapsed/7000)*7000+time;
     if(before<boundary&&elapsed>=boundary)effects.play(event);
   }
   previous=now;render(elapsed);frame=requestAnimationFrame(tick);
 }
 function setRunning(enabled){
   if(!enabled)effects.stop('arm');
   running=enabled;cancelAnimationFrame(frame);previous=undefined;
   button.textContent=running?'Ⅱ 일시정지':'▶ 재생';
   button.setAttribute('aria-label','로봇 팔 '+(running?'일시정지':'재생'));
   if(running)frame=requestAnimationFrame(tick);
 }
 render(0);setRunning(!reduce.matches);
 button.onclick=()=>{setRunning(!running);effects.play(running?'resume':'pause')};
 reduce.addEventListener('change',()=>setRunning(!reduce.matches));
})();
