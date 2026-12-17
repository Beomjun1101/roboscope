"use strict";
const effects=(()=>{
  const toggle=document.getElementById('sound');
  const label=toggle.querySelector('span');
  const clips=new Map();
  const arm=new Set(['reach','lift','travel','return','grip','release','place']);
  let enabled=false,visible=false,lastTick=-Infinity;
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.1;
    if(!visible)stop('arm');
  },{threshold:[0,.1]});
  observer.observe(document.querySelector('.drawing'));
  function clip(name){
    if(!clips.has(name)){
      const audio=new Audio('sounds/'+name+'.wav');
      audio.preload='auto';
      clips.set(name,audio);
    }
    return clips.get(name);
  }
  clip('on');
  function stop(group){
    for(const [name,audio] of clips){
      if(!group||group==='arm'&&arm.has(name))audio.pause();
    }
  }
  function display(message){
    toggle.setAttribute('aria-pressed',String(enabled));
    label.textContent=message||(enabled?'효과음 켜짐':'효과음 켜기');
  }
  function play(event,index=0){
    if(!enabled||document.hidden||arm.has(event)&&!visible)return;
    if(event==='year'){
      const now=performance.now();
      if(now-lastTick<45)return;
      lastTick=now;
      event+=''+index;
    }
    const audio=clip(event);
    audio.currentTime=0;
    audio.play().catch(error=>{
      if(!enabled||error.name==='AbortError')return;
      enabled=false;stop();display('소리 다시 켜기');
    });
  }
  toggle.onclick=()=>{
    enabled=!enabled;
    display();
    if(!enabled){stop();return}
    play('on');
    for(const name of [...arm,'nav','pause','resume','line','bar','scatter','metric','details'])clip(name);
    data.forEach((_,i)=>clip('year'+i));
  };
  display();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.querySelectorAll('header a').forEach(a=>a.addEventListener('click',()=>play('nav')));
  document.querySelector('details').addEventListener('toggle',()=>play('details'));
  return {play,stop};
})();
