(()=>{
 const track=document.querySelector('#films'), clips=[...track.children], [prev,next]=document.querySelectorAll('.turn72 button'), label=prev.nextElementSibling;
 const measure=()=>{
   const step=clips[1].offsetLeft-clips[0].offsetLeft;
   const count=Math.round((track.clientWidth+16)/step);
   const index=Math.min(clips.length-count,Math.round(track.scrollLeft/step));
   return {index,count,step};
 };
 const show=()=>{
   const {index,count}=measure();
   prev.disabled=index<=0;next.disabled=index+count>=clips.length;
   label.textContent=(index+1)+(count>1?'–'+(index+count):'')+' / '+clips.length;
 };
 const move=dir=>{
   const {index,count,step}=measure();
   const dest=Math.max(0,Math.min(clips.length-count,index+dir));
   track.scrollTo({left:dest*step,behavior:'instant'});
   show();
 };
 next.onclick=()=>move(1);prev.onclick=()=>move(-1);
 track.addEventListener('scroll',show,{passive:true});
 new ResizeObserver(show).observe(track);show();
 document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||document.fullscreenElement)return;
   if(!e.target.closest('.gallery72')){
     const rect=track.getBoundingClientRect();
     if(e.target!==document.body||rect.top<0||rect.bottom>innerHeight)return;
   }
   if(e.target.matches('input')||e.metaKey||e.ctrlKey||e.altKey)return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();move(e.key==='ArrowRight'?1:-1)
   }
 });
 // Only the three crops of the same recording share a clock.
 const forecasts=[...track.querySelectorAll('[id^=film-t].extra-film')];
 for(const film of forecasts){
   film.addEventListener('play',()=>{
     const running=forecasts.find(v=>v!==film&&!v.paused&&v.readyState>=2);
     if(running&&Math.abs(film.currentTime-running.currentTime)>.08)film.currentTime=running.currentTime;
   });
   const seek=film.closest('.clip-view').querySelector('input');
   seek.addEventListener('input',()=>forecasts.forEach(v=>{
     if(v!==film)v.currentTime=Number(seek.value)
   }));
 }
 document.querySelectorAll('[data-jump-lens]').forEach(a=>a.addEventListener('click',()=>{
   document.querySelector('[data-lens="'+a.dataset.jumpLens+'"]').click();
   const heat=document.querySelector('#heat-video');
   if(heat.preload==='none')heat.preload='metadata';
   heat.currentTime=forecasts[Number(a.dataset.jumpLens)].currentTime;
 }));
})();
