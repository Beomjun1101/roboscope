"use strict";
if(!data.every((row,i)=>row.length===3 && row.every(Number.isSafeInteger) && (!i||row[0]===data[i-1][0]+1)))throw Error('데이터 형식 오류');
const $=id=>document.getElementById(id), last=data.length-1, first=data[0], end=data[last];
const year=i=>data[i][0]+'년', delta=(i,k)=>data[i][k]-data[i-1][k];
const fmt=(v,k=1)=> (k===1?v/100:v).toLocaleString('ko-KR',{maximumFractionDigits:2});
const units=['','억 원','개'], labels=['','매출액','사업체 수'];
const amount=(v,k=1)=>fmt(v,k)+' '+units[k];
const peak=data.map((_,i)=>i).slice(1).reduce((a,b)=>delta(b,1)>delta(a,1)?b:a);
const gain=end[1]-first[1], period=first[0]+'–'+end[0];
$('period').textContent=period;
$('intro').textContent=year(0)+'부터 '+year(last)+'까지 국내 로봇산업의 변화를 살펴봅니다.';
$('finding').textContent='매출은 매년 늘었고, 사업체 수는 '+year(last)+'에 줄었습니다.';
$('result').textContent=year(0)+'부터 '+year(last)+'까지 총매출은 '+amount(gain)+' 늘었습니다. 증가율은 '+(gain/first[1]*100).toFixed(1)+'%입니다. 같은 기간 사업체 수는 '+fmt(first[2],2)+'개에서 '+fmt(end[2],2)+'개로 '+((end[2]/first[2]-1)*100).toFixed(1)+'% 늘었습니다.';
$('compare').textContent=year(last)+'에는 전년보다 매출이 '+amount(delta(last,1))+' 늘었지만 사업체는 '+fmt(-delta(last,2),2)+'개 줄었습니다. 매출과 사업체 수가 항상 같은 방향으로 움직이지는 않았습니다.';
const averageSales=row=>(row[1]/100/row[2]).toFixed(1);
$('observations').textContent=`이번 탐구를 통해 국내 로봇산업의 성장 추세를 구체적인 수치로 확인할 수 있었다. ${year(0)}부터 ${year(last)}까지 국내 로봇산업의 전체 매출액은 약 ${(gain/first[1]*100).toFixed(1)}% 증가했지만, 같은 기간 사업체 수는 약 ${((end[2]/first[2]-1)*100).toFixed(1)}% 증가하였다. 특히 ${year(last)}에는 전년보다 매출액이 약 ${Math.round(delta(last,1)/100).toLocaleString('ko-KR')}억 원 늘었는데도 사업체 수는 오히려 ${-delta(last,2)}개 줄었다.`;
$('averageSales').textContent=`사업체 한 곳당 매출은 어떻게 달라졌을까? 각 연도의 총매출액을 사업체 수로 나누어 보니, 사업체당 평균 매출액은 ${year(0)} 약 ${averageSales(first)}억 원에서 ${year(last)} 약 ${averageSales(end)}억 원으로 늘었다.`;
const icons=['M3 20V9h4v11zm7 0V4h4v16zm7 0V7h4v13z','M2 18l7-7 4 4 9-10m-7 0h7v7','M3 5h18v16H3zM7 2v6m10-6v6M3 11h18m-12 5 2 2 4-4'];
$('stats').innerHTML=[
 [year(last)+' 총매출',fmt(end[1]),units[1],year(0)+' 매출 '+amount(first[1])],
 [(end[0]-first[0])+'년간 매출 증가액','+'+fmt(gain),units[1],year(0)+' 대비 '+(gain/first[1]*100).toFixed(1)+'% 증가'],
 ['매출 증가액이 가장 큰 해',data[peak][0],'년','전년 대비 '+amount(delta(peak,1))+' 증가']
].map(([name,v,u,note],i)=>`<article><div class="label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${icons[i]}"/></svg>${name}</div><div class="value"><b>${v}</b> ${u}</div><p>${note}</p></article>`).join('');
$('sourceText').textContent='제공된 「로봇산업 매출 현황」 CSV의 전체 소계 행을 사용했습니다. ('+period+')';
$('table').innerHTML='<tr><th>연도</th><th>매출액(억 원)</th><th>사업체 수(개)</th></tr>'+data.map(([y,v,n])=>'<tr><td>'+y+'</td><td>'+fmt(v)+'</td><td>'+fmt(n,2)+'</td></tr>').join('');
const slider=$('slider'),buttons=document.querySelectorAll('.tabs button');
const modes=document.querySelectorAll('.modes button');
let mode='line';
modes.forEach(btn=>btn.onclick=()=>{if(mode===btn.dataset.mode)return;mode=btn.dataset.mode;draw()});
let k=1,source='codap';
const sources=document.querySelectorAll('.sources button');
sources.forEach(btn=>btn.onclick=()=>{source=btn.dataset.source;draw()});
const minimal=matchMedia('(prefers-reduced-motion: reduce)');
function animateOnce(target,frames,duration,delay=0){
 if(!target||minimal.matches||!target.animate)return;
 target.getAnimations().forEach(effect=>effect.cancel());
 target.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.65,.35,1)'});
}
const ticks=data.map(([y])=>{
 const tick=document.createElement('span');tick.textContent=y;$('ticks').append(tick);return tick;
});
let current='';
slider.max=last;slider.value=last;
function select(i){
 slider.value=i;slider.setAttribute('aria-valuetext',year(i));
 $('selected').textContent=year(i);$('type').textContent=labels[k];$('amount').textContent=amount(data[i][k],k);
 $('change').textContent=i?(delta(i,k)>0?'+':'')+amount(delta(i,k),k):'전년 자료 없음';
 ticks.forEach((t,j)=>t.classList.toggle('chosen',i===j));
 if(current!==k+'-'+i){
   if(current)for(const id of ['amount','change','selected'])animateOnce($(id),[{opacity:.6,transform:'translateY(3px)'},{opacity:1,transform:'none'}],160);
   current=k+'-'+i;
 }
}
function draw(){
 const colab=source==='colab';
 const metric=k===1?'sales':'firms';
 const file='charts/'+source+'-'+metric+(colab?'-'+mode:'')+'.png';
 const name=colab?'Google Colab':'CODAP';
 const type=colab&&mode==='bar'?'막대':'꺾은선';
 sources.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.source===source));
 buttons.forEach((btn,i)=>{btn.classList.toggle('active',k===i+1);btn.setAttribute('aria-pressed',k===i+1)});
 modes.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.mode===mode));
 document.querySelector('.modes').hidden=!colab;
 $('heading').textContent='연도별 '+labels[k]+' 추이';
 $('sourceCaption').textContent=name+'에서 내보낸 '+type+'그래프 · '+units[k];
 $('originalChart').alt=name+' '+type+'그래프. '+data.map((row,i)=>year(i)+' '+amount(row[k],k)).join(', ');
 $('originalChart').src=file;
 $('originalChart').classList.toggle('codapPlot',!colab);
 $('openChart').href=$('fullChart').href=$('savePlot').href=file;
 $('codap').hidden=colab;
 $('savePlot').hidden=!colab;
 select(+slider.value);
}
buttons.forEach((btn,i)=>btn.onclick=()=>{k=i+1;draw()});
slider.oninput=()=>select(+slider.value);
draw();
const links=[...document.querySelectorAll('nav a')];
function highlight(){
 const link=links.find(a=>a.hash===location.hash)||(location.hash==='#explore'?links[1]:links[0]);
 links.forEach(a=>a.classList.toggle('current',link===a));
}
highlight();window.addEventListener('hashchange',highlight);
if('IntersectionObserver' in window&&!minimal.matches){
 const reveal=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
     if(!entry.isIntersecting)return;
     reveal.unobserve(entry.target);
     animateOnce(entry.target,[{opacity:.45,transform:'translateY(10px)'},{opacity:1,transform:'none'}],410);
   });
 },{threshold:.12});
 document.querySelectorAll('#stats article,#conclusion,.reflection,#source').forEach(el=>reveal.observe(el));
}
