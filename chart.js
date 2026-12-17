"use strict";
if(!data.every((row,i)=>row.length===3 && row.every(Number.isSafeInteger) && (!i||row[0]===data[i-1][0]+1)))throw Error('데이터 형식 오류');
const model=Object.values(codap.content.sharedModelMap).find(m=>m.sharedModel.dataSet).sharedModel.dataSet;
const plot=Object.values(codap.content.tileMap).find(m=>m.content.type==='Graph').content;
const config=plot.layers[0].dataConfiguration;
Object.values(model.attributesMap).forEach((attr,i)=>attr.values=data.map(r=>String(i===1?r[i]/100:r[i])));
const codapX=model.attributesMap[config._attributeDescriptions.x.attributeID].values.map(Number);
const codapY=model.attributesMap[config._yAttributeDescriptions[0].attributeID].values.map(Number);
document.getElementById('codap').href=URL.createObjectURL(new Blob([JSON.stringify(codap)],{type:'application/octet-stream'}));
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
const slider=$('slider'), graph=$('graph'),tip=$('tip'),buttons=document.querySelectorAll('.tabs button');
const modes=document.querySelectorAll('.modes button');
let mode='line';
modes.forEach(btn=>btn.onclick=()=>{if(mode===btn.dataset.mode)return;mode=btn.dataset.mode;draw()});
let k=1,coords=[];
const minimal=matchMedia('(prefers-reduced-motion: reduce)');
function animateOnce(target,frames,duration,delay=0){
 if(!target||minimal.matches||!target.animate)return;
 target.getAnimations().forEach(effect=>effect.cancel());
 target.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.65,.35,1)'});
}
const ticks=data.map(([y])=>{
 const tick=document.createElement('span');tick.textContent=y;$('ticks').append(tick);return tick;
});
let current='',lastMode='';
slider.max=last;slider.value=last;
function select(i,show=true){
 slider.value=i;slider.setAttribute('aria-valuetext',year(i));
 $('selected').textContent=year(i);$('type').textContent=labels[k];$('amount').textContent=amount(data[i][k],k);
 $('change').textContent=i?(delta(i,k)>0?'+':'')+amount(delta(i,k),k):'전년 자료 없음';
 graph.querySelectorAll('.dot').forEach((p,j)=>{p.setAttribute('fill',i===j?'#ff571e':'white');p.setAttribute('r',i===j?7:5)});
 graph.querySelectorAll('.column').forEach((p,j)=>p.setAttribute('fill',i===j?'#ff571e':'#ffad8f'));
 ticks.forEach((t,j)=>t.classList.toggle('chosen',i===j));
 const guide=graph.querySelector('.guide');
 guide.setAttribute('x1',coords[i][0]);guide.setAttribute('x2',coords[i][0]);
 guide.setAttribute('y1',coords[i][1]);
 if(current!==k+'-'+i){
   if(current)for(const id of ['amount','change','selected'])animateOnce($(id),[{opacity:.6,transform:'translateY(3px)'},{opacity:1,transform:'none'}],160);
   current=k+'-'+i;
 }
 tip.hidden=!show;
 if(show){tip.textContent=year(i)+' · '+amount(data[i][k],k);const [x,y]=coords[i],half=tip.offsetWidth/2;tip.style.left=Math.max(half,Math.min(graph.clientWidth-half,x))+'px';tip.style.top=y+'px'}
}
let zoomBars=true;
$('scaleSwitch').onclick=()=>{zoomBars=!zoomBars;draw()};
function draw(){
 const bars=mode==='bar',broken=bars&&zoomBars,full=bars&&!broken;
 modes.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.mode===mode));
 const w=graph.clientWidth,h=(w<520?272:310)+(broken?62:0),l=k===1?66:52,r=w-24,b=h-48;
 graph.setAttribute('viewBox',`0 0 ${w} ${h}`);
 $('heading').textContent='연도별 '+labels[k]+' 추이';
 buttons.forEach((el,i)=>{el.classList.toggle('active',i+1===k);el.setAttribute('aria-pressed',i+1===k)});
 const values=k===1?codapY:data.map(row=>row[k]/(k===1?100:1)),step=Math.ceil((Math.max(...values)-Math.min(...values))/4/(k===1?1000:10))*(k===1?1000:10);
 const low=full?0:k===1?plot.axes.left.min:Math.floor(Math.min(...values)/step)*step,high=full?(k===1?120000:5000):k===1?plot.axes.left.max:Math.ceil(Math.max(...values)/step)*step;
 const base=broken?b-62:b;
 const Y=v=>base-(v-low)/(high-low)*(base-39);
 const lowerTick=k===1?5000:100;
 $('scaleBox').hidden=!bars;
 $('scaleNote').textContent=!bars?'':broken?
   '물결선 구간 생략 · '+lowerTick.toLocaleString('ko-KR')+'~'+low.toLocaleString('ko-KR')+units[k]:
   '세로축 전체 표시 · 0부터 시작';
 $('scaleSwitch').textContent=broken?'전체 보기':'차이 확대';
 coords=values.map((v,i)=>[l+(r-l)*(bars?(i+.5)/values.length:(codapX[i]-first[0])/(end[0]-first[0])),Y(v)]);
 let html='<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#ff571e" stop-opacity=".18"/><stop offset="1" stop-color="#ff571e" stop-opacity=".015"/></linearGradient></defs><g fill="#59636d" font-size="12"><text x="0" y="17">'+labels[k]+' ('+units[k]+')</text>';
 for(let v=low;v<=high;v+=full?high/5:k===1?step*0.75:step)html+=`<path stroke="#dfe3e6" stroke-dasharray="4 4" d="M${l} ${Y(v)}H${r}"/><text text-anchor="end" x="${l-10}" y="${Y(v)+4}">${v.toLocaleString('ko-KR')}</text>`;
 html+=`<line class="guide" stroke="#ff885b" stroke-dasharray="3 4" y2="${b}"/>`;
 const path='M'+coords.join(plot.adornmentsStore.showConnectingLines?' L':' M');
 if(mode==="line")html+=`<path class="wash" fill="url(#area)" d="${path}V${b}H${l}Z"/><path class="trace" fill="none" stroke="#ff571e" stroke-width="3.5" stroke-linejoin="round" d="${path}"/>`;
 html+=`<text x="${(l+r)/2}" y="${h-3}" text-anchor="middle">연도 (년)</text>`;
 const width=Math.min(78,(r-l)/values.length*.62);
 coords.forEach(([x,y],i)=>{
  const mark=bars
   ? `<rect class="column" x="${x-width/2}" y="${y}" width="${width}" height="${b-y}" rx="4"/>`
   : `<circle class="dot" cx="${x}" cy="${y}" stroke="#ff571e" stroke-width="3"/><circle cx="${x}" cy="${y}" r="21" fill="transparent"/>`;
  html+=`<text x="${x}" y="${b+21}" text-anchor="middle">${data[i][0]}</text><g tabindex="0" role="button" aria-label="${year(i)} ${amount(data[i][k],k)}">${mark}</g>`;
 });
 if(broken){
   // Mask the same omitted interval across every column and the vertical axis.
   const start=l-6,cycles=Math.max(4,Math.round((r-start)/36)),dx=(r-start)/cycles;
   let curve='';
   for(let i=0;i<cycles;i++)curve+=`q${dx/4} -6 ${dx/2} 0 t${dx/2} 0 `;
   html+=`<g pointer-events="none">
     <path stroke="#acb5ba" fill="none" d="M${l} 39V${b}H${r}"/>
     <path stroke="#808b91" stroke-width="7" fill="none" d="M${start} ${base+20} ${curve}"/>
     <path stroke="white" stroke-width="5.4" fill="none" d="M${start} ${base+20} ${curve}"/>
     <text text-anchor="end" x="${l-10}" y="${base+44}">${lowerTick.toLocaleString('ko-KR')}</text>
     <path stroke="#acb5ba" d="M${l-4} ${base+40}h8"/>
     <text text-anchor="end" x="${l-10}" y="${b+4}">0</text>
   </g>`;
 }
 graph.innerHTML=html+'</g>';
 graph.querySelectorAll('[role=button]').forEach((p,i)=>{p.onpointerenter=p.onclick=p.onfocus=()=>select(i);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i)}}});
 select(+slider.value,false);
 if(lastMode!==mode+k){
   lastMode=mode+k;
   const trace=graph.querySelector('.trace');
   if(trace){
     const length=trace.getTotalLength();
     trace.setAttribute('stroke-dasharray',length);
     animateOnce(trace,[{strokeDashoffset:length},{strokeDashoffset:0}],540);
     animateOnce(graph.querySelector('.wash'),[{opacity:0},{opacity:1}],420,110);
   }
   graph.querySelectorAll('.column,.dot').forEach((mark,i)=>{
     const from=bars?'scaleY(.01)':'scale(.4)';
     animateOnce(mark,[{transform:from,opacity:.3},{transform:'none',opacity:1}],300,i*43);
   });
 }
}
buttons.forEach((btn,i)=>btn.onclick=()=>{if(k===i+1)return;k=i+1;draw()});
slider.oninput=()=>select(+slider.value);graph.onpointerleave=e=>{if(e.pointerType==='mouse')tip.hidden=true};
let measured=0;
new ResizeObserver(()=>{if(measured!==graph.clientWidth){measured=graph.clientWidth;draw()}}).observe(graph.parentElement);
measured=graph.clientWidth;draw();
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
