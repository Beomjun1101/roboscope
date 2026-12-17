"use strict";
const effects=(()=>{
  const toggle=document.getElementById('sound');
  const Engine=window.AudioContext||window.webkitAudioContext;
  let ctx,enabled=false,visible=false,lastTick=-1;
  const notes=new Map();
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible)stop('arm');
  },{threshold:0.1});
  observer.observe(document.querySelector('.drawing'));
  function stop(group){
    for(const [voice,category] of notes){
      if(!group||category===group)voice.stop();
    }
  }
  function tone(group,start,end,duration,level,delay=0,shape='sine'){
    const voice=ctx.createOscillator(),volume=ctx.createGain();
    const t=ctx.currentTime+delay;
    voice.type=shape;
    voice.frequency.setValueAtTime(start,t);
    voice.frequency.exponentialRampToValueAtTime(end,t+duration);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(level,t+Math.min(.035,duration*.18));
    volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
    voice.connect(volume).connect(ctx.destination);
    notes.set(voice,group);
    voice.onended=()=>{notes.delete(voice);voice.disconnect();volume.disconnect()};
    voice.start(t);voice.stop(t+duration+.01);
  }
  function play(event,index=0){
    if(!enabled||document.hidden||ctx.state!=='running')return;
    const ui=(...args)=>tone('ui',...args);
    switch(event){
      case 'on': ui(520,660,.12,.043);ui(780,880,.15,.032,.075);break;
      case 'pause':ui(480,260,.11,.044);break;
      case 'resume':ui(300,510,.12,.044);break;
      case 'line':ui(340,790,.29,.046);break;
      case 'bar':[330,440,550].forEach((f,i)=>ui(f,f,.11,.033,i*.065,'triangle'));break;
      case 'scatter':[700,1030,840].forEach((f,i)=>ui(f,f*.87,.065,.025,i*.075));break;
      case 'year':{
        if(ctx.currentTime-lastTick<.045)return;
        lastTick=ctx.currentTime;
        const pitch=392*2**(index/6);
        ui(pitch,pitch,.095,.033);break;
      }
      case 'metric':ui(index===1?600:420,index===1?820:320,.14,.035);break;
      case 'details':ui(395,index?580:245,.12,.032);break;
      case 'nav':ui(550,460,.075,.023);break;
      default:{
        if(!visible)return;
        const motor=(from,to,len)=>{
          tone('arm',from,to,len,.024,0,'triangle');
          tone('arm',from*2.04,to*2.04,len,.011);
        };
        if(event==='reach')motor(355,155,.84);
        if(event==='lift')motor(180,485,.65);
        if(event==='travel')motor(310,210,.64);
        if(event==='return')motor(175,320,.72);
        if(event==='grip'||event==='release'){
          tone('arm',event==='grip'?1100:750,240,.052,.037,0,'triangle');
          tone('arm',490,180,.064,.034,.043);
        }
        if(event==='place')tone('arm',215,76,.14,.065);
      }
    }
  }
  function display(){
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.querySelector('span').textContent=enabled?'효과음 켜짐':'효과음 꺼짐';
  }
  if(!Engine)toggle.hidden=true;
  toggle.onclick=async()=>{
    if(enabled){enabled=false;stop();display();return}
    try{
      ctx??=new Engine();
      await ctx.resume();
      enabled=true;display();play('on');
    }catch{
      enabled=false;toggle.querySelector('span').textContent='소리 사용 불가';
    }
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.querySelectorAll('nav a,header a').forEach(a=>a.addEventListener('click',()=>play('nav')));
  document.querySelector('details').addEventListener('toggle',e=>play('details',e.target.open));
  return {play,stop};
})();
