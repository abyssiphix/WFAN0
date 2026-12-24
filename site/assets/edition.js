(()=>{
'use strict';
const one=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const zh=document.documentElement.lang.startsWith('zh'), t=(a,b)=>zh?a:b;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const state={order:0};
function choose(key,index){
 state.order=index;
 all('[data-group="order"] button').forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)));
 drawBenchmark();
}
all('#robospa-study [data-group]').forEach(widget=>all('button',widget).forEach((button,i)=>button.onclick=()=>choose(widget.dataset.group,i)));
const taskScores=[["五碗摆放", "Stack five bowls", 74, 27, 61, 22], ["瓶杯摆放", "Arrange bottles and cups", 96, 56, 69, 30], ["按铃、开微波炉、放物", "Ring bell, open microwave, place item", 56, 20, 37, 11], ["按罐与物品归位", "Press can and return objects", 79, 23, 47, 18], ["摆放汉堡薯条、按铃与归位", "Burger, fries and bell", 77, 35, 57, 34], ["顺时针依次按铃", "Ring bells clockwise", 69, 46, 45, 28], ["双臂抬锅再放回", "Repeated two-arm pot lifts", 93, 97, 63, 63], ["积木颜色分区", "Separate blocks by color", 62, 25, 24, 18], ["重复按订书机", "Press the stapler repeatedly", 56, 51, 42, 45], ["顺序盖章", "Stamp seals in order", 52, 63, 30, 35], ["双臂抬起风扇再放回", "Lift and replace a fan", 90, 72, 73, 62], ["重复按铃", "Ring the bell repeatedly", 97, 95, 87, 90], ["积木按颜色排列", "Arrange blocks by color", 61, 16, 46, 11]];
const expandScores=one('.expandScores'), rows=one('.scoreRows');
let expanded=true;
function signed(value,digits=0){return (value>0?'+':value<0?'−':'')+Math.abs(value).toFixed(digits)}
function gap(i,col){
 const [, ,w3,w5,p3,p5]=taskScores[i];
 return [(w3-p3+w5-p5)/2,w3-p3,w5-p5][col];
}
function grade(x,y,label){
 const v=x-y;
 return '<div role="cell" class="grade"><small>'+label+'</small><div class="twoRuns">'+
 [[x,'WFAN0'],[y,'π₀.₅']].map(pair=>'<span><i><em style="--extent:'+pair[0]/100+'"></em></i><b><span class="sr">'+pair[1]+' </span>'+pair[0]+'%</b></span>').join('')+
 '</div><strong class="'+(v<0?'minus':'plus')+'">'+signed(v)+'</strong></div>';
}
function drawBenchmark(){
 const set=taskScores.map((_,i)=>i).sort((a,b)=>gap(b,state.order)-gap(a,state.order)||a-b);

 one('.graph').dataset.sorted=state.order;
 rows.innerHTML=set.map((id,j)=>{
  const row=taskScores[id], avg=gap(id,0);
  return '<div class="scoreLine item" role="row" style="--lag:'+Math.min(j,7)*45+'ms"'+(j>=5&&!expanded?' hidden':'')+'>'+
   '<span class="taskTitle" role="rowheader">'+row[zh?0:1]+'</span>'+grade(row[2],row[4],'L3')+grade(row[3],row[5],'L5')+
   '<div role="cell" class="meanGap"><small>'+t('平均','Mean')+'</small><strong class="'+(avg<0?'minus':'plus')+'">'+signed(avg,1)+'</strong></div></div>'
 }).join('');
 syncScores();
}
function syncScores(){
 const count=taskScores.length;
 expandScores.textContent=expanded?t('收起明细 ↑','Show fewer ↑'):t('展开全部 '+count+' 项 ↓','Show all '+count+' tasks ↓');
 expandScores.setAttribute('aria-expanded',String(expanded));
}
expandScores.onclick=()=>{
 expanded=!expanded;
 all('.item',rows).forEach((r,i)=>{
  if(i>=5){r.style.setProperty('--lag',Math.min(7,i-5)*45+'ms');r.hidden=!expanded}
 });
 syncScores();
 if(!expanded)one('.graphHead').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
};

drawBenchmark();
const map=one('#framework'), toggle=one('#motion-toggle');
function motion(enable){
 map.classList.toggle('freeze',!enable);
 toggle.setAttribute('aria-pressed',String(enable));
 toggle.title=enable?t('暂停路径动画','Pause path animation'):t('播放路径动画','Play path animation');
}
motion(!reduce.matches);
toggle.onclick=()=>motion(map.classList.contains('freeze'));
reduce.addEventListener('change',()=>motion(!reduce.matches));
const visibility=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('in-scene',e.isIntersecting)));
visibility.observe(map);
})();
