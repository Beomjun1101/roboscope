"use strict";
const effects=(()=>{
  const button=document.getElementById('sound');
  const label=button.querySelector('span');
  const key=new Audio('sounds/switch.wav');
  const motor=new Audio('sounds/motor.wav?v=gear1');
  motor.loop=true;
  let enabled=false,visible=false,running=false,phase=0;
  function display(){
    button.setAttribute('aria-pressed',String(enabled));
    label.textContent=enabled?'효과음 켜짐':'효과음 켜기';
  }
  function failed(error){
    if(error.name==='AbortError'||!enabled)return;
    enabled=false;
    motor.pause();key.pause();display();
    label.textContent='소리 다시 켜기';
  }
  function sync(){
    if(!enabled||!running||!visible||document.hidden){motor.pause();return}
    motor.currentTime=phase;
    motor.play().catch(failed);
  }
  // The sound follows the arm's seven-second travel cycle, including rests.
  function position(ms){
    phase=(ms%7000)/1000;
    if(!motor.paused&&motor.readyState>=2&&!motor.seeking){
      const drift=Math.abs(motor.currentTime-phase);
      if(drift>.16&&drift<6.84)motor.currentTime=phase;
    }
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.1;
    sync();
  },{threshold:[0,.1]}).observe(document.querySelector('.drawing'));
  document.addEventListener('visibilitychange',sync);
  button.onclick=()=>{
    enabled=!enabled;
    if(!enabled)key.pause();
    display();sync();
  };
  document.addEventListener('click',event=>{
    if(!enabled||!event.target.closest('button'))return;
    key.currentTime=0;
    key.play().catch(failed);
  });
  display();
  return {position,setRunning(value){running=value;sync()}};
})();
