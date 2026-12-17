/* Classic script: no imports, fetch, fonts, or runtime network dependencies. */
(() => {
  'use strict';
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => [...root.querySelectorAll(s)];
  const zh = document.documentElement.lang.startsWith('zh');
  const say = (z,e) => zh ? z : e;
  const text = value => value && typeof value === 'object' ? (value[zh?'zh':'en'] || value.en || value.zh || '') : (value ?? '');
  const esc = value => String(text(value)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const math = value => esc(value).replace(/([PDz])τ/g,'<span class="math-symbol">$1<sub>τ</sub></span>');
  const D = window.WFAN_REPORT_DATA;
  if (!D) return;
  const M = D.model;
  const base = new URL('../',document.currentScript.src);
  const asset = path => typeof path === 'string' && path.trim() ? new URL(path,base).href : null;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const statusName = s => ({verified:say('已核对','Verified'),running:say('进行中','In Progress'),planned:say('待执行','Planned')})[s] || say('待执行','Planned');
  const badge = s => `<span class="status-badge ${['verified','running','planned'].includes(s)?s:'planned'}">${statusName(s)}</span>`;
  const fmt = (value,options={}) => {
    if(!Number.isFinite(value))return '—';
    const errorMetric=/MSE|RMSE|MAE|error/i.test(options.unit||'');
    const decimals=Number.isInteger(options.decimals)?options.decimals:errorMetric&&Math.abs(value)<1?4:null;
    return new Intl.NumberFormat(zh?'zh-CN':'en-US',{minimumFractionDigits:decimals??(options.unit==='%'?1:0),maximumFractionDigits:decimals??2}).format(Object.is(value,-0)?0:value);
  };
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));

  // Shared navigation and reading progress; no localStorage permission is required.
  $$('[data-language]').forEach(link => { link.dataset.baseHref=link.getAttribute('href'); });
  const languageLinks = () => $$('[data-language]').forEach(link=>link.setAttribute('href',link.dataset.baseHref+location.search+location.hash));
  languageLinks();window.addEventListener('hashchange',languageLinks);
  let progressFrame=0;
  const header=$('.site-header');
  const chaptersInNav=$$('.site-header nav a').map(link=>({link,section:document.getElementById(link.hash.slice(1))}));
  const updateHeader=()=>{
    if(!header?.getBoundingClientRect)return;
    const edge=header.getBoundingClientRect().bottom;
    const paper=$$('.paper, .notes-article, .method-appendix').some(el=>{const r=el.getBoundingClientRect();return r.top<=edge && r.bottom>edge;});
    header.classList.toggle('is-on-paper',paper);
    const readingLine=Math.max(edge+60,innerHeight*.23);
    chaptersInNav.forEach(({link,section})=>{
      const box=section?.getBoundingClientRect();
      link.classList.toggle('active',!!box&&box.top<=readingLine&&box.bottom>readingLine);
    });
  };
  const progress=()=>{progressFrame=0;updateHeader();const el=$('#reading-progress');if(!el)return;const full=document.documentElement.scrollHeight-innerHeight;el.style.width=`${full>0?clamp(scrollY/full*100,0,100):0}%`;};
  window.addEventListener('scroll',()=>{if(!progressFrame)progressFrame=requestAnimationFrame(progress);},{passive:true});window.addEventListener('resize',progress);progress();
  const sectionsToReveal=$$('.reveal');
  let reveal;
  function showAnchor(event){
    const target=document.getElementById(location.hash.slice(1));
    if (location.hash && !target) return;
    if (target?.matches('details')) target.open=true;
    for(let parent=target?.parentElement;parent;parent=parent.parentElement){
      if(parent.matches('details'))parent.open=true;
    }
    // The hash can change before a smooth scroll reaches the destination.
    // Reveal the route and both viewports in one pass, including tall siblings.
    const top=target?.getBoundingClientRect().top||0;
    const limit=innerHeight+Math.max(0,top);
    const ready=sectionsToReveal.filter(el=>el===target||el.contains(target)||el.getBoundingClientRect().top<=limit);
    ready.forEach(el=>{
      el.classList.add('visible','reveal-now');
      reveal?.unobserve(el);
    });
    // Avoid scrolling past entire chapters when following a distant reference.
    if(event?.type==='hashchange' && Math.abs(top)>2*innerHeight){
      target.scrollIntoView({behavior:'instant',block:'start'});
    }
  }
  showAnchor();
  window.addEventListener('hashchange',showAnchor);
  window.addEventListener('pageshow',()=>{
    showAnchor();
    document.documentElement.classList.add('anchors-ready');
  });
  if ('IntersectionObserver' in window && !motion.matches) {
    reveal=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add('visible');
        reveal.unobserve(entry.target);
      }
    },{threshold:0,rootMargin:'0px 0px -24px 0px'});
    sectionsToReveal.forEach(el=>{if(!el.classList.contains('visible'))reveal.observe(el);});
    document.documentElement.classList.add('reveal-ready');
  }
  document.addEventListener('keydown',event=>{
    const list=event.target.closest('[role="tablist"]');if(!list || !['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
    const tabs=$$('[role="tab"]',list),i=tabs.indexOf(event.target);if(i<0)return;
    event.preventDefault();const n=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    tabs[n].focus();tabs[n].click();
  });
  $$('[data-export]').forEach(button=>button.addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify(D,null,2)+'\n'],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='WFAN0-report-data.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }));
  $$('[data-campaign-note]').forEach(el=>{el.innerHTML=`${badge(D.research_status.real_robot)}<p>${esc(D.research_status.scope)} <a href="index.html#bowl-completion">${say('查看五碗现场估计','Five-bowl field estimates')}</a></p>`;});

  const metricStrip=$('#core-metrics');
  $$('[data-real-status]').forEach(el=>{el.innerHTML=`${badge(D.research_status.real_robot)} <span class="technical-caption">SO-101 · ${esc(D.research_status.hardware)}</span>`;});
  if(metricStrip){
    // Latent size is a Bridge property, independent of the control container width.
    const rows=[
      [M.horizons.length,say('未来特征图','Future feature maps'),M.horizons.join(' · ')+' s'],
      [M.tokens.reduce((a,b)=>a+b,0),say('共享动态 token','Shared dynamic tokens'),M.tokens.join(' + ')],
      [2,say('未来信息注入路径','Conditioning paths'),say('目标池 · 联合注意力','Goal pool · Joint attention')],
      [32,say('动作位置','Action positions'),say('每步一个目标向量','One goal per action')]
    ];
    metricStrip.innerHTML=rows.map(([value,label,detail])=>`<div><strong>${esc(value)}</strong><p>${esc(label)}</p><small>${esc(detail)}</small></div>`).join('');
  }

  // Preserve all tasks in the research plan. Only playable views belong in the player.
  const realTasks=D.realRobot?.tasks || [];
  const hasSource=src=>typeof src==='string' && src.trim().length>0;
  const taskViews=task=>['wfan','pi05'].filter(key=>hasSource(task[key]?.videoSrc));
  const replayTasks=realTasks.filter(task=>taskViews(task).length);
  const replayVideos=D.videos.filter(v=>v.enabled && v.placement!=='cover' && hasSource(v.src));
  const fallbackVideo=replayVideos.find(v=>v.id==='latent_five_bowls') || replayVideos[0];
  const stage=$('#video-stage');
  let activeTask=null,activeVideo=null,viewMode='compare',speed=1,muted=true,playing=false,playEpoch=0,videoVisible=true,timeline=0;
  const clock=t=>`${String(Math.floor((Number.isFinite(t)?t:0)/60)).padStart(2,'0')}:${String(Math.floor((Number.isFinite(t)?t:0)%60)).padStart(2,'0')}`;
  const allPlayers=()=>stage?$$('video',stage):[];
  const players=()=>allPlayers().filter(v=>!v.dataset.failed && (!activeTask || viewMode==='compare' || v.dataset.model===viewMode));
  const readyPlayers=()=>players().filter(v=>Number.isFinite(v.duration) && v.duration>0);
  const duration=()=>Math.max(0,...readyPlayers().map(v=>v.duration));
  const leader=()=>readyPlayers().find(v=>!v.ended) || readyPlayers().sort((a,b)=>b.currentTime-a.currentTime)[0];
  const now=()=>{const lead=leader();if(lead)timeline=lead.currentTime;return timeline;};
  const chapters=()=>(activeTask?.chapters || activeVideo?.chapters || []).filter(c=>Number.isFinite(c.time)&&c.time>=0).sort((a,b)=>a.time-b.time);
  const validPercent=v=>typeof v==='number' && Number.isFinite(v) && v>=0 && v<=100;
  // The operators estimated whole episodes. Never derive counts from launches or
  // let those estimates populate the verified paired-trial slots.
  const field = realTasks.find(t=>t.id==='five_bowls')?.fieldEstimate;
  if(field?.status==='field_estimate' && ['wfan','pi05'].every(k=>validPercent(field[k]?.estimated_percent))){
    const gap=field.wfan.estimated_percent-field.pi05.estimated_percent;
    const bind=(name,value)=>$$('[data-field="'+name+'"]').forEach(el=>{el.textContent=text(value);});
    for (const name of ['wfan','pi05']){
      const row=field[name];
      bind(name,'≈'+fmt(row.estimated_percent)+'%');
      bind(name+'-step',fmt(row.checkpoint_step)+say(' 步',' steps'));
      $$('[data-field-bar="'+name+'"]').forEach(el=>{el.style.width=row.estimated_percent+'%';});
    }
    bind('gap','≈'+fmt(Math.abs(gap)));
    bind('leader',gap===0?say('两组持平','Even'):gap>0?say('WFAN0 高出','WFAN0 leads by'):say('π₀.₅ 高出','π₀.₅ leads by'));
    for(const name of ['observation','scope','evidence'])bind(name,field[name]);
  }
  function renderRobotMetric(label,wfanValue,pi05Value){
    return `<div class="robot-metric"><h5>${esc(label)}</h5>${[['ours','WFAN0',wfanValue],['baseline','π₀.₅',pi05Value]].map(([kind,name,value])=>`<div class="robot-metric-row ${kind}"><span class="metric-model">${name}</span><div class="robot-metric-track${validPercent(value)?'':' is-pending'}" aria-hidden="true">${validPercent(value)?`<i style="--value:${value}%"></i>`:''}</div><span class="metric-value">${validPercent(value)?fmt(value)+'%':say('待核验','Pending')}</span></div>`).join('')}</div>`;
  }
  function renderRealRobotBoard(tasks){
    const state=tasks.length && tasks.every(t=>t.status==='verified')?'verified':tasks.some(t=>t.status==='running')?'running':'planned';
    return `<div class="real-board-heading"><div><span class="eyebrow">SO-101 / ${say('五碗叠放','FIVE-BOWL STACKING')}</span><h3>${say('SO-101 自主执行评测','SO-101 autonomous evaluation')}</h3></div><div>${badge(state)}<div class="model-legend"><span class="ours">WFAN0 (Ours)</span><span class="baseline">${say('π₀.₅ 基线','π₀.₅')}</span></div></div></div><div class="real-task-grid">${tasks.map((task,i)=>`<article class="real-task-card"><header><span class="eyebrow">0${i+1} / SO-101</span><h4>${esc(task.title)}</h4><span class="challenge-tag">${esc(task.challengeTag)}</span><small>${Number.isInteger(task.episodes)&&task.episodes>0?say(`每模型 ${task.episodes} 个评测回合`,`${task.episodes} evaluation episodes per model`):say('评测回合数待核验','Evaluation episode count pending')}</small></header>${renderRobotMetric(say('整回合成功率','Episode success rate'),task.wfan.successRate,task.pi05.successRate)}${renderRobotMetric(say('平均阶段完成率','Stage completion'),task.wfan.stageProgress,task.pi05.stageProgress)}<button type="button" class="quiet-button" data-watch-task="${esc(task.id)}">${say('查看任务视频 ↑','Watch footage ↑')}</button></article>`).join('')}</div><p class="technical-caption">${say('五碗训练前 2k 步的数据覆盖不同。自主执行单独评测，空缺表示尚无核验数据。','Training coverage for five bowls differs over the first 2k steps. Autonomous metrics require separate trials. Missing results are unmeasured.')}</p>`;
  }
  function pauseDemo(){playing=false;playEpoch++;stage?.setAttribute('aria-busy','false');allPlayers().forEach(v=>v.pause());updateTransport();}
  function seekDemo(time){if(!Number.isFinite(time))return;timeline=Math.max(0,time);readyPlayers().forEach(v=>{v.currentTime=clamp(time,0,v.duration);});updateTransport();}
  async function playDemo(){
    const list=readyPlayers();if(!list.length)return;
    if(list.every(v=>v.ended))seekDemo(0);
    playing=true;
    if(list.length!==players().length||list.some(v=>!v.ended&&v.readyState<3)){stage.setAttribute('aria-busy','true');updateTransport();return;}
    stage.setAttribute('aria-busy','false');
    const start=now();list.forEach(v=>{v.playbackRate=speed;v.muted=muted;if(Math.abs(v.currentTime-start)>.08)v.currentTime=Math.min(start,v.duration);});
    $('#foresight-video')?.pause();playing=true;const epoch=++playEpoch;
    const results=await Promise.allSettled(list.filter(v=>v.currentTime<v.duration).map(v=>v.play()));
    if(epoch!==playEpoch)return;
    if(results.some(r=>r.status==='rejected')){pauseDemo();$('#video-chapter-note').textContent=say('自动播放未获允许，请点击播放。','Playback was blocked. Select Play to continue.');}
    updateTransport();
  }
  function updateTransport(){
    if(!stage)return;
    const list=readyPlayers(),total=duration(),time=now(),available=list.length>0;
    $('#video-play').textContent=playing?say('暂停','Pause'):say('播放','Play');
    $('#video-play').disabled=!available;$('#video-replay').disabled=!available;
    $('#video-clock').textContent=`${clock(time)} / ${clock(total)}`;
    $('#video-seek').disabled=!available;$('#video-seek').value=total?Math.round(time/total*1000):0;
    $('#video-seek').setAttribute('aria-valuetext',`${clock(time)} / ${clock(total)}`);
    const audio=!available || (activeTask?list.some(v=>activeTask[v.dataset.model]?.audio!==false):activeVideo?.audio!==false);
    $('#video-mute').disabled=!available||!audio;$('#video-mute').textContent=!audio?say('无音轨','No audio'):muted?say('开启声音','Unmute'):say('静音','Mute');
    const fps=activeTask?list.map(v=>activeTask[v.dataset.model]?.fps):[activeVideo?.fps];
    const canFrame=available&&fps.every(v=>Number.isFinite(v)&&v>0)&&fps.every(v=>v===fps[0]);
    $('#video-prev-frame').disabled=!canFrame;$('#video-next-frame').disabled=!canFrame;
    $$('[data-speed]').forEach(b=>{b.disabled=!available||(activeVideo?.lockSpeed&&Number(b.dataset.speed)!==1);b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===speed));});
    let index=-1;chapters().forEach((c,i)=>{if(time>=c.time-.06)index=i;});
    $$('[data-chapter]').forEach(b=>{b.disabled=!available;b.setAttribute('aria-pressed',String(Number(b.dataset.chapter)===index));});
  }
  function pane(task,key){
    const model=task[key],ours=key==='wfan',name=ours?'WFAN0 (Ours)':'π₀.₅';
    return `<article class="model-panel ${ours?'ours':'baseline'}" data-model-panel="${key}"><div class="model-panel-heading"><div><strong>${name}</strong><small>${esc(model.config || (ours?'SO-101 · 32-D · H32':say('匹配数据与训练预算','Matched Data & Budget')))}</small></div><span class="model-summary">${esc(model.summary)}</span></div><div class="model-media"><video data-model="${key}" ${ours?'id="demo-video"':''} muted playsinline preload="metadata" aria-label="${esc(task.title)} · ${name}"${model.poster?` poster="${esc(asset(model.poster))}"`:''} src="${esc(asset(model.videoSrc))}"></video></div></article>`;
  }
  function bindMedia(){
    allPlayers().forEach(v=>{
      v.muted=muted;v.playbackRate=speed;
      ['loadedmetadata','durationchange','pause','play','volumechange','seeked'].forEach(event=>v.addEventListener(event,updateTransport));
      v.addEventListener('waiting',()=>{if(playing&&players().includes(v)){stage.setAttribute('aria-busy','true');readyPlayers().forEach(p=>p.pause());}});
      v.addEventListener('canplay',()=>{if(playing&&stage.getAttribute('aria-busy')==='true'&&readyPlayers().length===players().length&&readyPlayers().every(p=>p.ended||p.readyState>=3))playDemo();});
      v.addEventListener('timeupdate',()=>{
        if(playing&&v===leader())readyPlayers().forEach(other=>{if(other!==v&&!other.ended&&!other.seeking&&Math.abs(other.currentTime-v.currentTime)>.15)other.currentTime=Math.min(v.currentTime,other.duration);});
        updateTransport();
      });
      v.addEventListener('ended',()=>{if(readyPlayers().every(p=>p.ended))pauseDemo();});
      v.addEventListener('error',()=>{
        if(!stage.contains(v))return;
        pauseDemo();v.dataset.failed='true';v.hidden=true;
        $('#video-view').hidden=true;
        const remaining=allPlayers().find(item=>!item.dataset.failed);
        if(remaining)return applyView(remaining.dataset.model);
        $('#video-tabs [aria-selected="true"]')?.remove();
        const next=$('#video-tabs [data-video]');
        if(next)showTask(next.dataset.video);
        else hideReplay();
      },{once:true});
    });
  }
  function applyView(mode){
    const time=now();pauseDemo();viewMode=mode;
    const grid=$('.comparison-grid',stage);if(grid)grid.dataset.view=mode;
    $$('[data-model-panel]',stage).forEach(p=>{p.hidden=mode!=='compare'&&p.dataset.modelPanel!==mode;});
    $$('#video-view [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
    seekDemo(time);updateTransport();
  }
  function showTask(id,{autoplay=false}={}){
    if(!stage)return;
    const task=replayTasks.find(t=>t.id===id),sim=!task?replayVideos.find(v=>v.id===id):null;
    if(!task&&!sim)return;
    pauseDemo();allPlayers().forEach(v=>{v.removeAttribute('src');v.load();});
    activeTask=task||null;activeVideo=sim;viewMode='compare';timeline=0;if(sim?.lockSpeed)speed=1;
    stage.classList.toggle('is-comparison',Boolean(task));stage.classList.toggle('is-heldout',sim?.id==='step12000_heldout');
    stage.setAttribute('aria-labelledby','video-tab-'+id);
    $$('[data-video]').forEach(b=>{const selected=b.dataset.video===id;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});
    const views=task?taskViews(task):[];
    $('#video-view').hidden=views.length!==2;
    if(task){
      stage.innerHTML=`<div class="comparison-grid">${views.map(key=>pane(task,key)).join('')}</div>`;
      $('#video-hud').innerHTML=`<span>SO-101 / ${say('真机回放','ROBOT REPLAY')}</span>${badge(task.status)}`;
      $('#video-caption-title').textContent=text(task.title);$('#video-caption').textContent=text(task.challenge||task.challengeTag);
      $('#video-protocol').textContent=text(task.protocolNote);
      $('#video-chapter-note').textContent=say('自主执行评测 · 按任务核验','Autonomous evaluation · verified per task');
    }else{
      stage.innerHTML=`<div class="sim-media"><video id="demo-video" muted playsinline preload="metadata" aria-label="${esc(sim.title)}" src="${esc(asset(sim.src))}"${sim.poster?` poster="${esc(asset(sim.poster))}"`:''}></video></div>`;
      $('#video-hud').innerHTML=`<span>${esc(sim.setting)}</span>${badge(sim.status)}`;
      $('#video-caption-title').textContent=text(sim.setting);$('#video-caption').textContent=text(sim.caption);
      $('#video-protocol').textContent=text(sim.protocol_note||sim.caption);$('#video-chapter-note').textContent=text(sim.chapter_note||'');
    }
    $('#video-chapters').innerHTML=chapters().map((c,i)=>`<button type="button" data-chapter="${i}" aria-pressed="false">${esc(c.label)} <span class="mono">${clock(c.time)}</span></button>`).join('');
    $$('[data-chapter]').forEach(b=>b.addEventListener('click',()=>seekDemo(chapters()[Number(b.dataset.chapter)].time)));
    bindMedia();applyView(views.length===1?views[0]:'compare');
    if(autoplay&&!motion.matches){const start=()=>{if(videoVisible&&readyPlayers().length===players().length)playDemo();};allPlayers().forEach(v=>v.addEventListener('loadedmetadata',start,{once:true}));}
  }
  function hideReplay(){
    $('#demonstration').hidden=true;
    $$('a[href="#demonstration"]').forEach(link=>{link.hidden=true;});
  }
  if(stage){
    const tabs=[...replayTasks,...replayVideos].map(t=>({id:t.id,label:t.short||t.title,status:t.status}));
    $('#video-tabs').innerHTML=tabs.map(t=>`<button type="button" role="tab" id="video-tab-${esc(t.id)}" data-video="${esc(t.id)}" aria-controls="video-stage" aria-selected="false"><span>${esc(t.label)}</span>${badge(t.status)}</button>`).join('');
    $$('[data-video]').forEach(b=>b.addEventListener('click',()=>showTask(b.dataset.video)));
    $$('#video-view [data-view]').forEach(b=>b.addEventListener('click',()=>applyView(b.dataset.view)));
    $('#video-play').addEventListener('click',()=>playing?pauseDemo():playDemo());
    $('#video-replay').addEventListener('click',()=>{pauseDemo();seekDemo(0);playDemo();});
    $('#video-mute').addEventListener('click',()=>{muted=!muted;allPlayers().forEach(v=>v.muted=muted);updateTransport();});
    $('#video-seek').addEventListener('input',event=>seekDemo(Number(event.target.value)/1000*duration()));
    $$('[data-speed]').forEach(b=>b.addEventListener('click',()=>{speed=Number(b.dataset.speed);allPlayers().forEach(v=>v.playbackRate=speed);updateTransport();}));
    const frame=direction=>{const fps=activeTask?activeTask[leader()?.dataset.model]?.fps:activeVideo?.fps;if(!Number.isFinite(fps)||fps<=0)return;pauseDemo();seekDemo(now()+direction/fps);};
    $('#video-prev-frame').addEventListener('click',()=>frame(-1));$('#video-next-frame').addEventListener('click',()=>frame(1));
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{videoVisible=entries[0].isIntersecting;if(!videoVisible)pauseDemo();},{threshold:.1}).observe(stage);
    if(tabs.length)showTask(fallbackVideo?.id||tabs[0].id,{autoplay:true});
    else hideReplay();
  }
  const realBoard=$('#real-robot-board');
  const scoredTasks=realTasks.filter(t=>t.status==='verified' && t.episodes>0 &&
    ['wfan','pi05'].every(key=>validPercent(t[key]?.successRate)));
  if(realBoard && scoredTasks.length){
    realBoard.closest('details')?.removeAttribute('hidden');
    realBoard.innerHTML=renderRealRobotBoard(scoredTasks);
    $$('[data-watch-task]',realBoard).forEach(b=>{
      const tab=$('#video-tab-'+b.dataset.watchTask);
      if(!tab){ b.hidden=true;return; }
      b.addEventListener('click',()=>{
        showTask(b.dataset.watchTask);
        $('#demonstration').scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});
        tab.focus({preventScroll:true});
      });
    });
  }


  const ARCH={
    dual:{
      shape:'D · 384 × 1024',
      title:say('同一个动作，两种查询','Two queries for one action'),
      copy:say('以第 1 步为例，目标池按预定的 0.05 秒查询全部预测，得到 g₁。去噪过程中，g₁ 保持不变。每层门控把它加入去噪条件，调制第 1 步的动作特征。联合注意力再用更新后的特征发起查询，因此每轮可以读出不同的内容。','For the first action, the goal pool uses its scheduled time of 0.05 s to query all three forecasts. The resulting g₁ stays fixed. Each layer gates g₁ into the denoising condition, modulating the action features. Joint attention can then retrieve different content as those features change.'),
      formula:'Pool(D | S, H, tᵢ) → gᵢ   ·   Q(Aᵤ | cℓ,ᵢ) → [S, D, H, Aᵤ]',
      note:say('tᵢ 标记动作在序列中的计划时刻，u 标记流匹配的去噪进度。两条路径在动作专家内相互作用。','tᵢ locates the action in the plan. The flow variable u tracks denoising progress. Both paths interact inside the expert.'),
      link:'#time-lab',label:say('对照两条路径的实测权重','Compare the measured weights')
    },
    goal:{
      shape:'01 · 4 heads × 32 → 32 × 1024',
      title:say('未来目标池与逐层门控','FutureGoalPool and layer gates'),
      copy:say('任务语义和历史的掩码均值与动作时刻编码组成查询。4 个注意力头各自在 384 个位置上分配权重，汇聚后投影成每步 1024 维的目标。每层都有一个从零初始化的可学习标量门控，决定目标如何调制该层的动作特征。','Masked task and history means combine with a time encoding. Each of four heads assigns weights over 384 locations. The pooled result projects to a 1024-dimensional goal per action. Each layer has its own learned scalar gate initialized to zero.'),
      formula:'gᵢ = O(Attn(qᵢ, K(D), V(D)))   ·   cℓ,ᵢ = c + tanh(γℓ) · gᵢ',
      note:say('32 个目标可以并行计算。一次规划内，目标与去噪进度 u 和含噪动作无关。','All 32 goals can be computed together. Within a plan they are independent of noisy actions and flow time u.'),
      link:'#attention',label:say('查看目标池的逐步权重','Inspect goal-pool weights')
    },
    joint:{
      shape:'02 · 18 layers × 8 heads × 10 updates',
      title:say('联合注意力与条件缓存','Joint attention and cached conditions'),
      copy:say('动作查询在语义、动态记忆、历史与动作的全部有效位置上统一分配权重。S、D、H 可以互读，且不读取含噪动作，因此每层的条件键和值在一次规划中只需计算一次。动作端的查询、键和值随去噪更新。','An action query distributes attention across all valid semantic, dynamic, history and action positions with one softmax. S, D and H attend to each other independently of noisy actions. Their per-layer keys and values stay fixed within a plan. Action queries, keys and values update during denoising.'),
      formula:'Attn(Q(Aᵤ), [Kcond, K(Aᵤ)], [Vcond, V(Aᵤ)])',
      note:say('条件缓存保留了跨流交互后的信息。图中的时距份额按键所在的分区统计。','The cache carries information mixed across streams. The horizon plots group keys by their original positions.'),
      link:'#joint-attention',label:say('查看逐层联合注意力','Inspect joint attention by layer')
    },
    c:{
      shape:'16 × 16 × 768',
      title:say('保留空间位置的视觉特征','Spatial visual features'),
      copy:say('冻结的 DINOv3 将主相机的 256 × 256 图像划为 16 × 16 个图块，每个图块用 768 维特征表示。当前特征 C 同时提供解码起点和比较未来变化的空间参照。','Frozen DINOv3 encodes the 256 × 256 main view into a 16 × 16 grid of 768-dimensional patch features. C supplies both the decoder input and the spatial reference for predicted changes.'),
      formula:'C = DINOv3(image)   ·   256 patches × 768',
      note:say('解码器直接预测视觉特征，保留网格结构。','The decoder predicts future visual features on this grid.'),
      link:'#foresight',label:say('查看视觉预测','Explore visual forecasts')
    },
    s:{shape:'Nₛ × 1024 · VLM 2048 → 1024',title:say('任务条件下的语义上下文。','Task-conditioned semantic context.'),copy:say('主相机与左右腕相机、语言和离散状态进入 π0.5 初始化的 VLM。提取从 0 编号的第 4、10、17 层，分别归一化与投影后，以可学习 softmax 权重混合。','Base/wrist views, language, and discrete state enter the π0.5-initialized VLM. Zero-based layers 4, 10, and 17 are normalized and projected, then mixed with learned softmax weights.'),formula:'S = Σ softmax(α)ₗ · Wₗ · RMSNorm(hₗ)',note:say('语义流同时参与时间桥和两条动作路径。VLM 的更新由训练配方决定。','S feeds the bridge and both action paths. The training recipe controls VLM updates.')},
    d:{shape:'64 + 64 + 256 = 384 tokens × 1024',title:say('当前、未来与显式变化。','The present, the future, and the change.'),copy:say('同位置拼接 C、Pτ、Pτ−C：2304 维输入经 LayerNorm、投影和 SiLU，加入二维空间与时间编码。0.4/0.8 秒在读取前池化到 8×8，1.6 秒保留 16×16。','Concatenate C, Pτ, and Pτ−C at corresponding locations. LayerNorm, projection, and SiLU map 2304 channels to 1024, followed by space/time encodings. The first two horizons pool to 8×8; 1.6s retains 16×16.'),formula:'Dτ = SiLU(W · LN([C, stopgrad(Pτ), stopgrad(Pτ) − C])) + PE',note:say('差分由当前特征和预测特征直接相减得到，显式保留同位置的特征变化。','P−C makes the change at each feature location explicit.')},
    h:{shape:'8 × 32 → 8 × 1024 · 1 layer / 4 heads',title:say('保留因果历史的控制上下文。','Control context from causal history.'),copy:say('最多 8 条观测状态覆盖名义 −0.7 秒至当前；状态打包至 32 维容器，并保留有效性掩码与回合重置。历史与动作流共享运动侧投影和前馈参数。','Up to eight observation-state entries span nominal −0.7s to the present, packed into a 32-D container with validity masks and episode resets. History and action streams share motor-side projections and feed-forward parameters.'),formula:'H = Transformer₁(Proj(state history) + PEtime, valid mask)',note:say('RoboSPA 此接口读取驱动目标，不能等同于已核验的物理 qpos。','The supplied RoboSPA interface reads drive targets, not verified physical qpos.')},
    bridge:{
      shape:'3 × 32 → 3 × 256 × 768',
      title:say('从时间桥到三组预测','From the bridge to three forecasts'),
      copy:say('时间桥用任务语义 S 和时距 τ 为 0.4、0.8、1.6 秒各预测一个 32 维潜动作。冻结的 LAM 解码器将同一份当前特征 C 与各自的潜动作 zτ 组合，得到三组未来特征 Pτ。','Given task semantics S and horizon τ, the bridge predicts a 32-dimensional latent action for each of 0.4, 0.8 and 1.6 seconds. A frozen LAM decoder combines the same current features C with each zτ to produce three future feature grids Pτ.'),
      formula:'zτ = Bridge(S, τ)   ·   Pτ = Decoder(C, zτ)',
      note:say('预测进入共享记忆 D 之后，未来目标池和联合注意力分别读取这份记忆。','The forecasts feed memory D. Both the goal pool and joint attention read from this memory.'),
      link:'#allocation',label:say('查看三个时距的网格','Explore the three grids')
    },
    act:{shape:'18 blocks · width 1024 · 8 heads · FFN 4096',title:say('结构化条件，流匹配动作。','Structured conditions, flow-matched actions.'),copy:say('S/D/H 可以互读，且不读取含噪动作 A。动作分支读取全部流，复用条件 KV 与时间目标，经过 10 次 Euler 积分生成 32 步动作。SO-101 真机每 16 个控制周期重新观测，推进的目标数随动作幅度变化。','S/D/H read each other and exclude noisy actions A. Actions read all streams. Ten Euler updates reuse cached conditions and time goals to generate 32 waypoints. The SO-101 replans after 16 control ticks. The number of waypoints reached varies with the motion.'),formula:'vθ(Aᵤ, u | S, D, H, g₁:₃₂)   →   A₁:₃₂',note:say('新的观测到来后，模型重新生成未来预测、目标向量和各层条件缓存。','Each new observation starts a fresh set of forecasts, goals and per-layer caches.'),link:'#control-cycle',label:say('查看执行循环','See the execution cycle')}
  };

  const architecture=$('.architecture-stage');
  function inspectNode(key){
    const item=ARCH[key];
    if(!item || !architecture)return;
    architecture.dataset.focus=key;
    $$('[data-node]',architecture).forEach(el=>{
      const selected=el.dataset.node===key;
      el.classList.toggle('is-active',selected);
      el.setAttribute('aria-pressed',String(selected));
    });
    $$('[data-route]',architecture).forEach(el=>el.classList.toggle('route-active',el.dataset.route.split(' ').includes(key)));
    $$('[data-inspect]',architecture).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.inspect===key)));
    $('#inspector-shape').textContent=item.shape;
    $('#inspector-title').textContent=item.title;
    $('#inspector-description').innerHTML=math(item.copy);
    $('#inspector-formula').innerHTML=math(item.formula);
    $('#inspector-note').textContent=item.note;
    const link=$('#inspector-evidence');
    if(link){
      link.href=item.link||'technical-notes.html#representation';
      link.textContent=(item.label||say('查看特征表示','See feature details'))+' ↗';
    }
  }
  if(architecture && $('#architecture-svg')){
    $$('[data-node]',architecture).forEach(el=>{
      el.addEventListener('click',()=>inspectNode(el.dataset.node));
      if(el.matches('button'))return;
      el.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();inspectNode(el.dataset.node);}
      });
    });
    $$('[data-inspect]',architecture).forEach(el=>el.addEventListener('click',()=>inspectNode(el.dataset.inspect)));
    $$('[data-arch-mode]',architecture).forEach(button=>button.addEventListener('click',()=>{
      const training=button.dataset.archMode==='training';
      $$('[data-arch-mode]',architecture).forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      $$('.train-only',architecture).forEach(el=>el.toggleAttribute('hidden',!training));
      $('#architecture-svg').setAttribute('viewBox',training?'0 0 1320 868':'0 0 1320 625');
      $('#architecture-mode-note').textContent=training
        ? say('真实未来仅作监督 · P → D 截断动作梯度','Future frames supervise training · action gradients stop at P → D')
        : say('仅使用当前及历史观测','Current and past observations only');
    }));
    inspectNode('dual');
  }

  const colors=['#5ef2c8','#d8ff70','#b3a0ed'];

  // One recorded command sequence. Flow updates refine the whole chunk before commands start.
  let stopCycle = ()=>{};
  const cycle = $('#control-cycle');
  if (cycle) {
    const {control_hz:hz,ticks_per_plan:ticks,first_plan,run_summary:run} = D.so101_control;
    const ends = first_plan.command_ticks_at_waypoint; // One-based command indices, not encoder readings.
    const flow = M.flow_steps;
    const generated = 1 + flow, sentAll = generated + ticks, replan = sentAll + 1;
    const stages = [
      [say('观测','Observe'),0],
      [say('构建缓存','Cache'),1],
      [say('积分','Flow')+' ×'+flow,generated],
      [say('下发','Send')+' ×'+ticks,sentAll],
      [say('重规划','Replan'),replan]
    ];
    const play = $('#cycle-play'), description = $('#cycle-description');
    const show = (key,value)=>{ $(key).textContent=value; };
    const secs = n=>n.toFixed(3)+' s';
    show('#cycle-rounds',run.complete_plans+say(' 轮',' ROUNDS'));
    show('#cycle-sample',say(
      '每轮下发 '+ticks+' 条指令，推进 '+run.waypoint_range.join('–')+' 个目标。控制段结束后，再采集观测并同步请求下一轮推理。',
      'Each round sent '+ticks+' commands and advanced through '+run.waypoint_range.join('–')+' waypoints. The robot then captured new observations and waited for the next prediction.'));
    show('#cycle-median-waypoints',run.median_waypoints);
    show('#cycle-median-execution',secs(run.median_execution_s));
    show('#cycle-median-period',secs(run.median_request_interval_s));
    const buttons = stages.map(([label,at],i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b> '+label;
      b.addEventListener('click',()=>seek(at));
      $('#cycle-stages').append(b);
      return b;
    });
    const bars = (container,n)=>Array.from({length:n},()=>$(container).appendChild(document.createElement('span')));
    const flows=bars('#flow-ticks',flow), waypoints=bars('#command-slots',M.chunk);
    const commands=[];
    for (let i=0;i<ends.length;i++) {
      const start=ends[i-1]||0, count=ends[i]-start;
      const group=document.createElement('div');
      group.className='tick-group';
      group.style.setProperty('--group-size',count);
      const cells=document.createElement('div');
      for (let n=start+1;n<=ends[i];n++) {
        const b=document.createElement('button');
        b.type='button';
        b.textContent=n;
        b.setAttribute('aria-label',say('第 '+n+' 条指令','Command '+n)+' · A'+(i+1));
        b.addEventListener('click',()=>seek(generated+n));
        cells.append(b);
        commands.push(b);
      }
      group.append(cells);
      const label=group.appendChild(document.createElement('span'));
      label.textContent='A'+(i+1)+' ×'+count;
      $('#tick-groups').append(group);
    }

    // Rest on the complete example so the mapping is readable without playback.
    let phase=replan, timer=null;
    function renderCycle(){
      const progress=Math.max(0,Math.min(flow,phase-1));
      const sent=Math.max(0,Math.min(ticks,phase-generated));
      const reached=ends.filter(t=>t<=sent).length;
      const active=stages.findIndex(([,at])=>phase<=at);
      const pending=sent>0 && sent!==ends[reached-1];
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
      show('#flow-count',progress+' / '+flow);
      flows.forEach((b,i)=>b.classList.toggle('done',i<progress));
      show('#cache-status',phase===0
        ? say('读取三路图像、任务指令和状态历史。','Read three camera views, the instruction and state history.')
        : phase===replan
          ? say('用新观测重建缓存，预测下一段动作。','The next observation starts a new cache and a fresh action chunk.')
          : say('缓存条件 KV 和时间目标，每次积分更新整个动作块。','Cache condition keys, values and time goals. Each flow update refines the entire chunk.'));
      show('#cache-count',say('构建 ','Builds ')+(phase?1:0)+say(' 次  ·  复用 ','  ·  Uses ')+progress+say(' 次',''));
      show('#waypoint-count',reached+' / '+M.chunk);
      show('#tick-count',sent+' / '+ticks);
      $('#command-slots').classList.toggle('unbuilt',phase<generated);
      waypoints.forEach((b,i)=>{
        b.classList.toggle('done',i<reached);
        b.classList.toggle('moving',pending && i===reached);
      });
      commands.forEach((b,i)=>{
        b.classList.toggle('done',i<sent);
        b.setAttribute('aria-pressed',String(i===sent-1 && phase!==replan));
      });
      let note;
      if(phase===replan){
        note=say(
          '首轮 '+ticks+' 条指令依次达到 '+reached+' 个目标值。新一轮预测将替换剩余的 '+(M.chunk-reached)+' 个目标。点击指令编号可逐条查看。',
          'The first '+ticks+' commands reached '+reached+' waypoint values. The remaining '+(M.chunk-reached)+' are replanned from new observations. Select a command number to inspect it.');
      }else if(sent){
        const i=ends.findIndex(t=>sent<=t), start=ends[i-1]||0;
        const index='A'+(i+1);
        note=say('第 '+sent+' 条指令'+(pending?'正在接近':'已达到')+'目标 '+index+'。这是用于 '+index+' 的第 '+(sent-start)+' 条指令，共 '+(ends[i]-start)+' 条。',
          'Command '+sent+(pending?' moves toward ':' reaches ')+index+'. Tick '+(sent-start)+' of '+(ends[i]-start)+' for this waypoint.');
      }else if(phase===generated){
        note=say('去噪完成，模型输出 '+M.chunk+' 个双臂目标，每个目标有 '+D.so101_control.native_action_dim+' 个有效维度。控制器以 '+hz+' Hz 依次下发指令。',
          'Denoising produced '+M.chunk+' dual-arm waypoints with '+D.so101_control.native_action_dim+' active dimensions each. The controller now sends commands at '+hz+' Hz.');
      }else{
        note=say('一次推理预见未来 '+(M.chunk*M.command_dt).toFixed(1)+' 秒。控制器会把较大的动作拆成多条指令，逐步接近目标。',
          'One prediction covers '+(M.chunk*M.command_dt).toFixed(1)+' seconds. The controller can split a large change across several commands to approach a waypoint.');
      }
      description.textContent=note;
    }
    stopCycle=()=>{
      clearInterval(timer);
      timer=null;
      play.textContent=say('播放循环','Play loop');
      play.setAttribute('aria-pressed','false');
      description.setAttribute('aria-live','polite');
    };
    function seek(at){
      stopCycle();
      phase=at;
      renderCycle();
    }
    function advance(){
      phase=(phase+1)%(replan+1);
      renderCycle();
    }
    play.addEventListener('click',()=>{
      if(timer!==null){stopCycle();return;}
      description.setAttribute('aria-live','off');
      play.textContent=say('暂停循环','Pause loop');
      play.setAttribute('aria-pressed','true');
      if(phase===replan) advance();
      timer=setInterval(advance,400);
    });
    $('#cycle-step').addEventListener('click',()=>{stopCycle();advance();});
    $('#cycle-reset').addEventListener('click',()=>seek(0));
    if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) stopCycle();
    }).observe(cycle);
    renderCycle();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseDemo();$('#foresight-video')?.pause();stopCycle();}});motion.addEventListener('change',()=>{if(motion.matches){pauseDemo();stopCycle();$$('.reveal').forEach(el=>el.classList.add('visible'));}});

  // Keep playback controls outside the image so the bottom two panels remain visible.
  function bindRecording(video,id,chapters=[],autoStart=false,sourceSpeed=null){
    const toggle=$('#'+id+'-play'), range=$('#'+id+'-progress'), expand=$('#'+id+'-expand');
    const time=$('#'+id+'-time');
    const timeLabel=t=>clock(t).replace(/^0/,'');
    const recordingLabel=seconds=>{
      const tenths=Math.round(seconds*sourceSpeed*10);
      return say('实机 ','Robot ')+timeLabel(tenths/10)+'.'+tenths%10;
    };
    const points=$('#'+id+'-points');
    if(points)points.innerHTML=chapters.map(c=>`<button type="button" data-replay-time="${c.time}" aria-controls="${video.id}"><span>${timeLabel(Math.round(c.time))}</span>${esc(c.label)}</button>`).join('');
    const marks=points?$$('button',points):[];
    const showTime=seconds=>{
      const rate = id==='pot' ? 1 : video.playbackRate;
      const label=timeLabel(seconds/rate)+' / '+timeLabel(id==='pot'? Math.ceil(+range.max) : +range.max/rate)
        +(sourceSpeed && rate===1?' · '+recordingLabel(seconds):'');
      range.setAttribute('aria-valuetext',label);
      time.textContent=label;
    };
    // At 2.5×, timeupdate alone can skip several source tenths between updates.
    let clockFrame=null;
    if(sourceSpeed && video.requestVideoFrameCallback){
      const tick=(_,frame)=>{
        clockFrame=null;
        if(video.paused || video.ended)return;
        showTime(frame.mediaTime);
        clockFrame=video.requestVideoFrameCallback(tick);
      };
      video.addEventListener('play',()=>{if(clockFrame===null)clockFrame=video.requestVideoFrameCallback(tick);});
      video.addEventListener('pause',()=>{
        if(clockFrame!==null)video.cancelVideoFrameCallback(clockFrame);
        clockFrame=null;
      });
    }
    const refresh=()=>{
      const seconds=video.currentTime;
      range.value=seconds;
      if(clockFrame===null||video.paused)showTime(seconds);
      toggle.textContent=video.paused?say('播放','Play'):say('暂停','Pause');
      marks.forEach((b,i)=>{
        const next=chapters[i+1]?.time??Infinity;
        if(seconds>=chapters[i].time && seconds<next)b.setAttribute('aria-current','true');
        else b.removeAttribute('aria-current');
      });
    };
    const start=()=>video.play().catch(refresh);
    const flip=()=>{
      autoStart=false;
      if(video.paused)start();else video.pause();
    };
    const jump=seconds=>{
      autoStart=false;
      video.pause();
      if(!video.readyState && video.preload==='none')video.preload='metadata';
      video.currentTime=seconds;
      refresh();
    };
    if(points)$$('[data-replay-time]').forEach(b=>b.addEventListener('click',()=>jump(+b.dataset.replayTime)));
    if(sourceSpeed)$$('[data-source-time]').forEach(a=>a.addEventListener('click',()=>jump(+a.dataset.sourceTime/sourceSpeed)));
    range.addEventListener('input',()=>jump(+range.value));
    toggle.addEventListener('click',flip);
    video.addEventListener('click',()=>{if(!video.controls)flip();});
    video.addEventListener('play',pauseDemo);
    ['loadedmetadata','timeupdate','play','pause','seeked','ended'].forEach(event=>video.addEventListener(event,refresh));
    video.addEventListener('ratechange',()=>{
      marks.forEach((b,i)=>{b.querySelector('span').textContent=timeLabel(Math.round(chapters[i].time/video.playbackRate));});
      refresh();
    });
    if(!video.requestFullscreen && !video.webkitEnterFullscreen)expand.hidden=true;
    expand.addEventListener('click',async()=>{
      video.controls=true;
      try{
        if(video.requestFullscreen)await video.requestFullscreen();
        else video.webkitEnterFullscreen();
      }catch{video.controls=false;}
    });
    document.addEventListener('fullscreenchange',()=>{video.controls=document.fullscreenElement===video;});
    video.addEventListener('webkitendfullscreen',()=>{video.controls=false;});
    video.controls=false;
    toggle.parentElement.hidden=false;
    refresh();
    if(!autoStart)return jump;
    const inView=visible=>{
      if(!visible){video.pause();return;}
      if(autoStart && !document.hidden && !motion.matches){
        autoStart=false;
        start();
      }
    };
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>inView(e.intersectionRatio>=.2),{threshold:.2}).observe(video);
    else inView(true);
    motion.addEventListener('change',()=>{if(motion.matches)video.pause();});
    return jump;
  }
  const take=$('#foresight-video'), pot=$('#pot-video'), heat=$('#heat-video');
  const clip=D.videos.find(v=>v.placement==='cover');
  const seekTake=take && clip && bindRecording(take,'take',clip.chapters,true,clip.source_speed);
  const seekHeat=heat && bindRecording(heat,'heat');
  if(seekTake && seekHeat){
    // The two 25 fps edits preserve the same 886 consecutive 10 Hz frames.
    const targetFrame = new URLSearchParams(location.search).get('frame');
    if (targetFrame!==null && /^\d+$/.test(targetFrame) && +targetFrame<clip.encoding.frames) {
      seekTake(+targetFrame/clip.fps);
    }
    // Both edits use one frame clock, including the three wrist-camera inserts.
    const sync=(from,seek)=>{
      from.pause();
      seek(Math.min((clip.encoding.frames-1)/clip.fps,Math.floor(from.currentTime*clip.fps+1e-5)/clip.fps));
    };
    $('#to-heat').addEventListener('click',()=>sync(take,seekHeat));
    $('#to-take').addEventListener('click',()=>{
      // Before loading, the preview shows the middle still rather than frame zero.
      if(!heat.readyState && heat.preload==='none'){
        seekTake(D.step12000.visualization.heatmap.poster_frame/clip.fps);
      }else sync(heat,seekTake);
    });
    heat.addEventListener('play',()=>{take.pause();pot?.pause();});
    for(const video of [take,pot])video?.addEventListener('play',()=>heat.pause());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)heat.pause();});
  }
  if(pot)bindRecording(pot,'pot');

  const z5=D.step12000?.visualization;
  if(z5 && $('#z5-keyframes')){
    const selectFrame=(index,seek=true)=>{
      const frame=z5.reviewed_frames[index];if(!frame)return;
      $$('[data-z5-frame]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.z5Frame)===index)));
      const caption=`${text(frame.label)} · ${say('播放','Edit')} ${frame.time.toFixed(1)} s · ${say('原片','Source')} ${frame.source_time.toFixed(1)} s`;
      const img=$('#z5-reviewed-image');img.src=asset(frame.src);img.alt=caption+' · '+say('三时点因果预测与真实未来特征变化对比','three-horizon causal versus actual future feature changes');
      $('#z5-frame-caption').textContent=caption;$('#z5-image-link').href=asset(frame.src);
      if(seek){
        seekHeat?.(frame.time);
        $('#z5-frame-viewer').open=true;
      }
    };
    $('#z5-keyframes').innerHTML=z5.reviewed_frames.map((f,i)=>`
      <button type="button" data-z5-frame="${i}" aria-pressed="${i===0}" aria-controls="heat-video z5-frame-viewer">
        <img src="${esc(asset(f.src))}" alt="" loading="lazy">
        <span><strong>${esc(f.label)}</strong><small>${f.time.toFixed(1)}s <span>· ${say('帧','Frame')} ${f.frame}</span></small></span>
      </button>`).join('');
    $$('[data-z5-frame]').forEach(b=>b.addEventListener('click',()=>selectFrame(Number(b.dataset.z5Frame))));
    selectFrame(Math.max(0,z5.reviewed_frames.findIndex(f=>f.src===z5.comparison.poster)),false);
  }
  function selectHorizon(k){if(!$('#feature-grid'))return;const grid=M.grids[k];$('#feature-grid').style.setProperty('--grid',grid);$('#feature-grid').style.color=colors[k];$('#feature-grid').innerHTML='<span></span>'.repeat(grid*grid);$('#feature-grid-shape').textContent=`+${M.horizons[k].toFixed(1)}s · ${grid} × ${grid} · ${M.tokens[k]} tokens`;$$('[data-horizon]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.horizon)===k)));$('#feature-readout-title').textContent=k===2?say('终点保留完整空间网格。','Full spatial detail at the endpoint.'):say('近程记忆采用空间池化。','Spatial pooling for near-term memory.');$('#feature-readout-copy').textContent=k===2?say('1.6秒预测保留16×16的256个位置，作为时间窗口终点的高分辨率条件。','The 1.6-second prediction retains 256 locations on a 16×16 grid as a higher-resolution endpoint condition.'):say('对当前与预测特征同时做8×8池化，每个近程时刻形成64个条件token。','Current and predicted features are pooled to 8×8, yielding 64 condition tokens for each near-term horizon.');$('#feature-media-note').textContent=say('视频同时展示三个时距的实测预测。此网格仅示意张量结构，不是另一个热力图。','The video shows measured forecasts at all three horizons. This grid illustrates tensor structure only; it is not another heatmap.');}
  $$('[data-horizon]').forEach(el=>el.addEventListener('click',()=>selectHorizon(Number(el.dataset.horizon))));selectHorizon(0);

  if($('#libero-board')){
    const L=D.libero;$('#libero-board').innerHTML=`<div class="result-score"><span class="eyebrow">LIBERO / ${say('单权重四套件','ONE CHECKPOINT · FOUR SUITES')}</span><div class="big-score">${fmt(L.success_percent)}<span>%</span></div><p>${fmt(L.successes)} / ${fmt(L.episodes)} ${say('评测回合','evaluation episodes')}</p><div class="protocol-badges"><span>40 ${say('任务','tasks')}</span><span>4 ${say('套件','suites')}</span><span>1 ${say('权重','checkpoint')}</span><span>${say('归档计数已核对','Archived counts checked')}</span></div></div><div class="suite-list">${L.suites.map(row=>`<div class="suite-row"><div class="suite-heading"><span>${esc(row.label)}</span><strong>${fmt(row.success_percent)}%</strong></div><div class="suite-track"><i style="--value:${row.success_percent}%"></i></div><small>${row.successes} / ${row.episodes}</small></div>`).join('')}</div>`;
    $('#benchmark-protocol').innerHTML=`<p>${say('<strong>LIBERO：</strong>每任务 50 回合；32 步动作块，默认执行 10 步。97.15% 来自归档的 3k 续训聚合，随附配置对应更早的 1k 阶段，完整权重/config 绑定尚待补齐。本报告未独立重跑。','<strong>LIBERO:</strong> 50 episodes per task; chunk 32, execute 10. The 97.15% score comes from the archived 3k continuation aggregate, while the supplied config describes an earlier 1k stage. Full checkpoint/config binding remains open; this report did not independently rerun evaluation.')}</p><p>${say('<strong>RoboSPA：</strong>每任务族独立适配；通常 50 个 L3 + 50 个 L5 示范、10k 步训练，各等级 100 局。瓶杯/微波炉上限 1200/1600，汉堡/顺序点击为 600/1000（L3/L5）。','<strong>RoboSPA:</strong> Separate adaptations per family, normally 50 L3 + 50 L5 demos and 10k steps; 100 episodes per level. Caps are 1200/1600 for bottle/cup and microwave, 600/1000 for burger and ordered clicking (L3/L5).')}</p><p>${say('<strong>* 五碗协议：</strong>20k 步适配；L3 一次执行 32 步，L5 执行 10 步、上限 600。两者不是仅改变任务等级的匹配对照。','<strong>* Bowls protocol:</strong> 20k adaptation steps. L3 executes 32 actions; L5 executes 10 with a 600-step cap. These scores are not a matched level-only comparison.')}</p>`;
  }
  function robospa(level='both'){if(!$('#robospa-chart'))return;$('#robospa-chart').innerHTML=D.robospa.families.map(family=>`<div class="robospa-row"><div class="task-label">${esc(family.label)}${family.exception?' *':''}${family.exception?`<small>${say('20k · L3 exec32 / L5 exec10 · cap600','20k · L3 exec32 / L5 exec10 · cap600')}</small>`:''}</div><div class="task-bars">${family.units.map((unit,i)=>{const row=D.robospa.results.find(r=>r.unit===unit),key=i===0?'l3':'l5';if(level!=='both'&&level!==key)return '';return `<div class="result-bar ${key}"><span>${key.toUpperCase()}</span><div class="bar-rail"><i style="--value:${row.success_percent}%"></i></div><strong>${fmt(row.success_percent)}%</strong></div>`;}).join('')}</div></div>`).join('');}
  $$('[data-level]').forEach(button=>button.addEventListener('click',()=>{$$('[data-level]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));robospa(button.dataset.level);}));robospa();
  if($('#stage-funnel')){const S=D.diagnostics.stage_survival;$('#stage-funnel').innerHTML=`<div class="funnel" role="img" aria-label="${esc(S.counts.join(' → '))}">${S.counts.map((n,i)=>`<div class="funnel-row"><span>${say('阶段','Stage')} ${i+1}</span><div class="funnel-shape"><i style="--value:${n/S.episodes*100}%"></i></div><strong>${n}</strong></div>`).join('')}</div>`;$('#funnel-note').textContent=text(S.scope)+' '+say('终局 1% 无法告诉我们单一根因；阶段级记录用于定位错误如何累积。','A 1% terminal score does not identify a single cause. Stage logs locate how failure accumulates.');}
  const returnInput=$('#return-error');if(returnInput){const update=()=>{const value=Number(returnInput.value),inside=value<D.diagnostics.return_criterion.xy_cm_strict,x=180+value*20;$('#return-object').setAttribute('cx',x);$('#return-object').classList.toggle('inside',inside);$('#return-distance').setAttribute('d',`M180 121H${x}`);$('#return-distance-label').setAttribute('x',Math.min(x+20,437));$('#return-distance-label').textContent=`${value.toFixed(1)} cm`;$('#return-verdict').textContent=inside?say('水平判据满足','XY condition passes'):say('水平判据未满足','XY condition fails');returnInput.setAttribute('aria-valuetext',`${value.toFixed(1)} cm, ${$('#return-verdict').textContent}`);};returnInput.addEventListener('input',update);update();}

  const statText=(row,decimals=4)=>`${fmt(row.estimate,{decimals})} [${row.ci95.map(v=>fmt(v,{decimals})).join(', ')}]`;
  function evidenceTable(headers,rows){return `<div class="evidence-table-wrap"><table class="evidence-table"><thead><tr>${headers.map(h=>`<th scope="col">${math(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((cell,i)=>`<${i?'td':'th scope="row"'}>${esc(cell)}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
  function renderZ1Evidence(){
    const z=D.step12000;if(!z)return '';
    return `<div class="evidence-detail"><h4>${say('因果预测 / 128密集窗口','Causal prediction / 128 dense windows')}</h4><p>${say('下表为点估计 [95%轨迹簇Bootstrap区间]。8条轨迹等权，20,000次配对重采样；按未来有效掩码过滤。区间为逐项区间，不是多重比较的同时区间。','Tables show estimates [95% trajectory-cluster bootstrap intervals]. Eight equally weighted trajectories, 20,000 paired resamples; invalid futures are excluded. Intervals are pointwise, not simultaneous multiple-comparison intervals.')}</p>${evidenceTable([say('时距 / 有效窗口','Horizon / valid windows'),'C MSE',say('因果 Pτ MSE','Causal Pτ MSE'),say('因果 Cosine','Causal cosine')],z.z1.dense.map(r=>[`+${r.horizon.toFixed(1)}s / ${r.valid_windows}`,statText(r.current_mse),statText(r.causal_mse),statText(r.causal_cosine,3)]))}<h4>${say('非部署参考：LAM后验 Oracle','Non-deployment reference: LAM posterior oracle')}</h4><p>${say('后验读取真实未来，只作为重建参考；不能作为因果预测或部署指标。','The posterior sees the actual future and serves only as a reconstruction reference; it is not a causal prediction or deployment metric.')}</p>${evidenceTable([say('时距','Horizon'),'Posterior MSE','Posterior Cosine'],z.z1.dense.map(r=>[`+${r.horizon.toFixed(1)}s`,statText(r.posterior_mse),statText(r.posterior_cosine,3)]))}<details class="evidence-more"><summary>${say('标准32窗口复核与误差下降区间','Standard 32-window cross-check and error-reduction intervals')}</summary>${evidenceTable([say('时距','Horizon'),say('密集128 · MSE下降%','Dense 128 · MSE reduction%'),say('标准32 · MSE下降%','Standard 32 · MSE reduction%')],z.z1.dense.map((r,i)=>[`+${r.horizon.toFixed(1)}s`,statText(r.reduction,2),statText(z.z1.standard[i].reduction,2)]))}<p>${say('标准集与密集集来自同8条轨迹，并有窗口重叠，不是独立重复实验。两个集合统一使用单帧教师编码。','Both sets use the same 8 trajectories and overlap in windows; they are not independent replications. Both use matched single-frame teacher encoding.')}</p></details></div>`;
  }
  function renderZ2Evidence(){
    const z=D.step12000;if(!z)return '';
    return `<div class="evidence-detail"><h4>${say('屏蔽结果的解释边界','What these interventions establish')}</h4><p>${say('D=0同时移除了当前特征C与预测条件：Flow MSE相对normal上升，配对差95%区间为[0.0061, 0.0289]，不能将这一上升单独归因于失去未来预测。仅抹除未来或移除显式差分没有使本检查点的离线示范误差恶化。','D=0 removes current features C as well as forecast conditions. Flow MSE increases versus normal, with paired-difference 95% CI [0.0061, 0.0289]; the increase cannot be attributed solely to losing future prediction. Erasing futures or removing the explicit difference did not worsen this checkpoint’s offline demonstration error.')}</p><p>${say('同权重推理干预包含分布偏移，且与观测历史等条件存在共适应。该结果不证明未来信息无用，也不支持已获得闭环控制增益；需要匹配重训与闭环对照。','Same-weight inference interventions introduce distribution shift and interact with co-adapted conditions such as observation history. They neither establish that future information is useless nor demonstrate closed-loop control gains; matched retraining and closed-loop comparisons are still required.')}</p><details class="evidence-more"><summary>${say('动作误差与7×3时段敏感性','Action error and 7×3 temporal sensitivity')}</summary>${evidenceTable([say('推理条件','Condition'),'Action RMSE','Action MAE'],Object.entries(z.z2).map(([id,r])=>[id,statText(r.action_rmse),statText(r.action_mae)]))}${evidenceTable([say('相对normal的RMSE差','RMSE difference vs normal'),'1–8 /0–0.4s','9–16 /0.4–0.8s','17–32 /0.8–1.6s'],z.temporal_deterioration.rows.map((id,i)=>[id,...z.temporal_deterioration.values[i].map((v,j)=>statText({estimate:v,ci95:z.temporal_deterioration.ci95[i][j]}))]))}<p>${say('正差为恶化、负差为误差更低。单位为训练归一化动作坐标，使用12个有效动作维与动作时间掩码；不能解读为弧度误差或真机成功率。','Positive differences indicate deterioration; negative differences indicate lower error. Units are training-normalized action coordinates, using 12 valid dimensions and action-time masks—not radians or real-robot success rates.')}</p></details></div>`;
  }
  function renderSystemsEvidence(){
    const z=D.step12000;if(!z)return '';const n5=z.z4.find(r=>r.n===5),n10=z.z4.find(r=>r.n===10);
    return `<div class="evidence-detail system-gates"><div class="gate-heading">${badge('verified')}<h4>${say('Z3 数值一致性门禁已通过','Z3 numerical agreement gate passed')}</h4></div><p>${say('step12000 · 同输入、初始噪声与N=10：prepare_conditions + denoise_cached 对比非缓存 action_head.forward。标准32窗口及完整密集116窗口均为 Global max |ΔA| = 0、Mean |ΔA| = 0。密集集中12个部分动作时间掩码窗口已排除；两集合存在重叠。','step12000 · identical inputs, initial noise and N=10: prepare_conditions + denoise_cached versus uncached action_head.forward. Across 32 standard and 116 complete dense windows, Global max |ΔA| =0 and Mean |ΔA| =0. Twelve dense windows with partial action-time masks are excluded; the two sets overlap.')}</p><div class="gate-values"><span>Global max |ΔA| <strong>0</strong></span><span>Mean |ΔA| <strong>0</strong></span><span>${say('延迟计时','Latency timing')} ${badge('planned')}</span></div><div class="gate-heading">${badge('verified')}<h4>${say('Z4 Euler积分收敛','Z4 Euler integration convergence')}</h4></div><p>${say('128密集窗口、固定噪声。N=10相对N=50参考解的动作RMSE为','128 dense windows, fixed noise. Action RMSE for N=10 against the N=50 reference is')} <strong>${fmt(n10.vs_n50_rmse.estimate,{decimals:4})}</strong>；${say('N=5 / N=10相对示范动作MAE分别为','demonstration MAE for N=5 / N=10 is')} <strong>${fmt(n5.vs_gt_mae.estimate,{decimals:4})} / ${fmt(n10.vs_gt_mae.estimate,{decimals:4})}</strong>。</p><details class="evidence-more"><summary>${say('查看全部积分步数与95%区间','All integration counts and 95% intervals')}</summary>${evidenceTable(['N','RMSE vs N=50','RMSE vs demonstration','MAE vs demonstration'],z.z4.map(r=>[String(r.n),statText(r.vs_n50_rmse),statText(r.vs_gt_rmse),statText(r.vs_gt_mae)]))}</details><p>${say('N=50仅为数值参考，不是真实动作。本表仅核验 12k 离线数值，未测独占 GPU 耗时或逐局完成率。','N=50 is a numerical reference, not ground truth. These 12k checks cover offline numerics only. They did not measure dedicated-GPU latency or episode completion.')}</p></div>`;
  }
  $$('[data-step12000-summary]').forEach(el=>{el.innerHTML=`<p>${badge('verified')} ${say('8条留出SO-101真机轨迹 · step12000 · 纯离线诊断。','8 held-out SO-101 real-robot trajectories · step12000 · offline diagnostics only.')}</p>${renderZ1Evidence()}${renderZ2Evidence()}`;});
  $$('[data-step12000-systems]').forEach(el=>{el.innerHTML=renderSystemsEvidence();});

  // Showcase evidence uses the same verified records as the academic tables.
  function renderForecastAccuracy(){
    const z=D.step12000;if(z?.status!=='verified')return '';
    const rows=z.z1.dense,axisMax=40,percent=v=>fmt(v,{decimals:2});
    const bars=rows.map(r=>`<div class="forecast-row" data-horizon="${r.horizon}"><span class="forecast-horizon">+${r.horizon.toFixed(1)}s</span><div class="forecast-plot"><div class="forecast-rail"><span class="forecast-fill" style="width:${r.reduction.estimate/axisMax*100}%"></span><span class="forecast-ci" style="left:${r.reduction.ci95[0]/axisMax*100}%;width:${(r.reduction.ci95[1]-r.reduction.ci95[0])/axisMax*100}%" aria-hidden="true"></span></div><small>95% CI [${r.reduction.ci95.map(percent).join(', ')}]%</small></div><strong class="forecast-value">${percent(r.reduction.estimate)}<span>%</span></strong></div>`).join('');
    const cosineCells=key=>rows.map(r=>`<div><strong>${fmt(r[key].estimate,{decimals:3})}</strong><small>95% CI [${r[key].ci95.map(v=>fmt(v,{decimals:3})).join(', ')}]</small></div>`).join('');
    return `<div class="forecast-card"><div class="showcase-evidence-heading"><div><span class="eyebrow">Z1 · STEP 12000</span><h3>${say('预见，看得见的精度。','Foresight, quantified.')}</h3><p>${say('三时点因果预测，相对维持当前特征 C 的 DINOv3 特征 MSE 下降。','Causal forecasts at three horizons: DINOv3 feature MSE reduction versus holding the current features C.')}</p></div>${badge('verified')}</div><div class="forecast-chart" role="group" aria-label="${say('三时点特征预测误差下降与95%置信区间，横轴0至40%','Three-horizon feature error reduction and 95% confidence intervals; axis 0 to 40 percent')}"><div class="forecast-chart-label"><span>${say('特征 MSE 下降 · 越高越好','Feature MSE reduction · higher is better')}</span><span>${say('横线：95% 轨迹簇区间','Whiskers: 95% trajectory-cluster CI')}</span></div>${bars}<div class="forecast-axis" aria-hidden="true"><span>0%</span><span>10%</span><span>20%</span><span>30%</span><span>40%</span></div></div><div class="forecast-cosines"><div class="cosine-head"><span>${say('特征 Cosine 相似度','Feature cosine similarity')}</span>${rows.map(r=>`<span>+${r.horizon.toFixed(1)}s</span>`).join('')}</div><div class="cosine-row causal-cosines"><div><b>${say('因果预测','Causal forecast')}</b><small>${say('仅使用当前及历史观测','Current and past observations only')}</small></div>${cosineCells('causal_cosine')}</div><div class="cosine-row posterior-cosines"><div><b>${say('LAM 后验参考 · 非部署','LAM posterior · non-deployment')}</b><small>${say('读取真实未来，仅作重建参考','Sees the true future; reconstruction reference only')}</small></div>${cosineCells('posterior_cosine')}</div></div><div class="forecast-footnote"><p>${say('8 条留出 SO-101 轨迹，128 个密集窗口，轨迹等权；未来有效掩码后各时距为 120 / 120 / 116 个窗口。95% 区间来自 20,000 次配对轨迹簇 Bootstrap，为逐项区间。','8 held-out SO-101 trajectories, 128 dense windows, equal trajectory weights; 120 / 120 / 116 valid windows after future masking. Pointwise 95% intervals use 20,000 paired trajectory-cluster bootstrap resamples.')}</p><p>${say('标准 32 窗口复核：','Standard 32-window cross-check: ')}<strong>${z.z1.standard.map(r=>percent(r.reduction.estimate)+'%').join(' / ')}</strong>${say('。两集合共享轨迹，并非独立重复实验。特征预测精度不等同于闭环控制增益。','. The sets share trajectories and are not independent replications. Forecast accuracy does not establish closed-loop control gains.')}</p><a class="text-link" href="technical-notes.html#step12000-audit">${say('查看完整误差表与核验口径','Read the full error tables and verification scope')} <span aria-hidden="true">↗</span></a></div></div>`;
  }
  function renderMechanismEvidence(){
    const z=D.step12000;if(z?.status!=='verified')return '';
    const n5=z.z4.find(r=>r.n===5),n10=z.z4.find(r=>r.n===10),f=v=>fmt(v,{decimals:4});
    const max=Math.max(z.z3.standard.max_action_error,z.z3.dense.max_action_error),mean=Math.max(z.z3.standard.mean_action_error,z.z3.dense.mean_action_error);
    return `<div class="mechanism-grid"><article class="mechanism-card"><div class="mechanism-card-top"><span class="eyebrow">Z3 · STEP 12000</span>${badge('verified')}</div><h3>${say('复用条件，数值一致。','Reuse conditions. Preserve outputs.')}</h3><div class="mechanism-number"><strong>${fmt(max)}</strong><span>Global max |ΔA|</span></div><div class="mechanism-pair"><span>Mean |ΔA| <b>${fmt(mean)}</b></span><span>N = 10</span></div><p>${say('同输入、同初始噪声，缓存与非缓存动作路径逐项一致。标准 32 窗口与完整密集 116 窗口均通过。','With identical inputs and initial noise, cached and uncached action paths agree elementwise. Verified on 32 standard and 116 complete dense windows.')}</p><small>${say('密集集中 12 个部分动作时间掩码窗口排除；两集合存在重叠。','12 dense windows with partial action-time masks are excluded; the sets overlap.')}</small></article><article class="mechanism-card"><div class="mechanism-card-top"><span class="eyebrow">Z4 · EULER</span>${badge('verified')}</div><h3>${say('十步积分，接近参考解。','Ten steps, close to the reference.')}</h3><div class="mechanism-number"><strong>${f(n10.vs_n50_rmse.estimate)}</strong><span>RMSE · N=10 vs N=50</span></div><div class="mechanism-pair"><span>N=5 MAE <b>${f(n5.vs_gt_mae.estimate)}</b></span><span>N=10 MAE <b>${f(n10.vs_gt_mae.estimate)}</b></span></div><p>${say('128 个密集窗口，固定初始噪声。MAE 对比真实示范动作，使用有效动作维与时间掩码。','128 dense windows with fixed initial noise. MAE is measured against demonstrated actions, with valid-dimension and action-time masks.')}</p><small>${say('训练归一化动作坐标；N=50 是数值参考，不是真实动作。','Training-normalized action coordinates; N=50 is a numerical reference, not ground truth.')}</small></article></div><div class="mechanism-footer"><p>${say('数值门禁已通过；独占环境延迟计时仍待执行。','Numerical gates passed; latency timing in an exclusive environment is still pending.')}</p><a class="text-link" href="technical-notes.html#step12000-audit">${say('核验细节与完整积分曲线','Verification details and integration results')} <span aria-hidden="true">↗</span></a></div>`;
  }
  $$('[data-forecast-accuracy]').forEach(el=>{el.innerHTML=renderForecastAccuracy();});
  $$('[data-mechanism-evidence]').forEach(el=>{el.innerHTML=renderMechanismEvidence();});

  // Only verified, finite measured values enter charts. Missing values never become zero.
  function validMetrics(metrics,variants){
    if(!metrics || !['bar','line'].includes(metrics.type) || typeof metrics.source!=='string' || !metrics.source.trim())return false;
    const ids=new Set(variants.map(v=>v.id));const valid=v=>typeof v==='number' && Number.isFinite(v) && v>=0 && (metrics.unit!=='%'||v<=100);
    if(metrics.type==='bar')return Array.isArray(metrics.values) && metrics.values.length>0 && metrics.values.every(v=>ids.has(v.variant)&&(v.value===null||valid(v.value))) && metrics.values.some(v=>valid(v.value));
    return Array.isArray(metrics.series) && metrics.series.length>0 && metrics.series.every(s=>ids.has(s.variant)&&Array.isArray(s.points)&&s.points.every(p=>typeof p.x==='number'&&Number.isFinite(p.x)&&(p.y===null||valid(p.y)))) && metrics.series.some(s=>s.points.some(p=>valid(p.y)));
  }
  function renderMetricChart(metrics,variants){
    if(!validMetrics(metrics,variants))return '';
    const unit=esc(metrics.unit||''),find=id=>variants.find(v=>v.id===id),num=v=>typeof v==='number'&&Number.isFinite(v),format=v=>fmt(v,metrics);
    const interval=ci=>Array.isArray(ci)&&ci.length===2?ci.map(format).join(', '):null;
    let body='';
    if(metrics.type==='bar'){
      const max=metrics.unit==='%'?100:Math.max(...metrics.values.filter(v=>num(v.value)).map(v=>v.value),Number.EPSILON)*1.08;
      const baseline=metrics.values.find(v=>num(v.value))?.value;
      body=variants.map(v=>{
        const row=metrics.values.find(r=>r.variant===v.id),value=row?.value;
        if(!num(value))return '<div class="measured-row"><span>'+esc(v.label)+'</span><span>'+say('尚无指标','Awaiting metric')+'</span><span>—</span></div>';
        const delta=value-baseline,compare=metrics.compare_baseline!==false&&value!==baseline;
        const improved=metrics.higher_better===false?delta<0:delta>0;
        const direction=compare?(improved?'improved':'worsened'):'reference';
        const hint=metrics.higher_better===false?(improved?say('误差更低','Lower error'):say('误差更高','Higher error')):(improved?say('指标更高','Higher value'):say('指标更低','Lower value'));
        return '<div class="measured-row '+direction+'" data-variant="'+esc(v.id)+'"><span>'+esc(v.label)+'</span><div><div class="measured-rail"><span style="--value:'+value/max*100+'%"></span></div>'+(interval(row.ci95)?'<div class="metric-ci">95% CI ['+interval(row.ci95)+']</div>':'')+(compare?'<div class="metric-delta '+direction+'">Δ '+(delta>0?'+':'')+format(delta)+' '+(metrics.unit==='%'?'pp':unit)+' · '+hint+' · '+say('相对normal / 首个变体','vs normal / first variant')+(interval(row.delta_ci95)?'<br>Δ 95% CI ['+interval(row.delta_ci95)+']':'')+'</div>':'')+'</div><span class="measured-value">'+format(value)+' '+unit+'</span></div>';
      }).join('');
    }else{
      const points=metrics.series.flatMap(s=>s.points.filter(p=>num(p.y)));let xmin=Math.min(...points.map(p=>p.x)),xmax=Math.max(...points.map(p=>p.x));if(xmax===xmin)xmax=xmin+1;
      const ymax=Math.max(...points.map(p=>p.y),Number.EPSILON)*1.12,px=x=>65+(x-xmin)/(xmax-xmin)*790,py=y=>280-y/ymax*235;
      let svg='';for(let i=0;i<5;i++){const val=ymax*i/4,y=py(val);svg+='<path class="chart-grid" d="M65 '+y+'H855"/><text x="52" y="'+(y+4)+'" text-anchor="end">'+format(val)+'</text>';}
      [...new Set(points.map(p=>p.x))].sort((a,b)=>a-b).forEach(x=>{svg+='<text x="'+px(x)+'" y="307" text-anchor="middle">'+fmt(x)+'</text>';});
      metrics.series.forEach((series,i)=>{let path='',continuing=false;[...series.points].sort((a,b)=>a.x-b.x).forEach(p=>{if(!num(p.y)){continuing=false;return;}path+=(continuing?'L':'M')+px(p.x)+' '+py(p.y)+' ';continuing=true;svg+='<circle class="chart-point" cx="'+px(p.x)+'" cy="'+py(p.y)+'" r="4.5" fill="'+colors[i%3]+'"><title>'+esc(find(series.variant).label)+': '+fmt(p.x)+' / '+format(p.y)+' '+unit+'</title></circle>';});svg+='<path class="chart-line" d="'+path+'" stroke="'+colors[i%3]+'"/>';});
      body='<svg class="metrics-line-svg" viewBox="0 0 900 345" role="img" aria-label="'+esc(say('实测指标折线图','Measured metric line chart'))+'"><text x="20" y="24">'+unit+'</text>'+svg+'<text x="460" y="340" text-anchor="middle">'+esc(metrics.x_label||'N')+'</text></svg><div class="chart-series-legend">'+metrics.series.map((s,i)=>'<span><i style="--series-color:'+colors[i%3]+'"></i>'+esc(find(s.variant).label)+'</span>').join('')+'</div>';
    }
    const extra=[['p50_ms','P50','ms'],['p95_ms','P95','ms'],['peak_vram_gb','VRAM','GB'],['max_action_error','MAX |ΔA|',''],['planning_hz',say('规划吞吐','PLANNING'),'Hz'],['measured_control_hz',say('实测控制频率','MEASURED CONTROL'),'Hz']].filter(([key])=>num(metrics[key])&&metrics[key]>=0).map(([key,label,u])=>'<span>'+label+' '+fmt(metrics[key],metrics)+' '+u+'</span>').join('');
    return '<div class="measured-chart">'+badge('verified')+'<h4>'+say('已核验实测指标','Verified measurements')+'</h4><p class="metric-direction">'+(metrics.higher_better===false?say('数值越低，误差越小。颜色只表示点估计方向。','Lower values mean lower error. Colors indicate point-estimate direction only.'):say('数值越高，指标越好。','Higher values are better.'))+'</p>'+body+(extra?'<div class="measured-extras">'+extra+'</div>':'')+'<p class="metric-source">'+say('来源','Source')+': '+esc(metrics.source)+(metrics.notes?' · '+esc(metrics.notes):'')+'</p></div>';
  }

  function verifiedLine(study){
    return study.lines.find(line=>line.status==='verified' && validMetrics(line.metrics,line.variant_override||study.variants));
  }
  let selectedStudy=(D.ablations.find(verifiedLine)||D.ablations[0])?.id,selectedLine=null;
  function renderAblation(){
    const panel=$('#ablation-panel');if(!panel)return;
    const study=D.ablations.find(s=>s.id===selectedStudy);
    const line=study.lines.find(l=>l.id===selectedLine)||verifiedLine(study)||study.lines.find(l=>l.status==='running')||study.lines[0];
    selectedLine=line.id;
    const variants=line.variant_override||study.variants,hasMetrics=line.status==='verified'&&validMetrics(line.metrics,variants),state=line.status==='verified'&&!hasMetrics?'planned':line.status;
    $$('#ablation-tabs [data-study]').forEach(el=>{
      const active=el.dataset.study===study.id;
      el.setAttribute('aria-selected',String(active));
      el.tabIndex=active?0:-1;
    });
    panel.setAttribute('aria-labelledby','study-tab-'+study.id);
    const table=variants.map(v=>`<tr><td>${esc(v.label)}</td><td><code>${math(v.tensor)}</code></td><td>${v.tokens===null?say('不适用','N/A'):fmt(v.tokens)}</td><td>${v.world_supervision===null?'—':v.world_supervision?say('保留','Retained'):say('关闭 / 无','Off / absent')}</td><td>${esc(v.control)}</td></tr>`).join('');
    const pending=`<div class="awaiting-card"><div>${badge(state)}<h4>${state==='running'?say('实验进行中，等待核验指标。','Experiment running. Metrics await verification.'):say('对照设计已定义。','Controlled comparison specified.')}</h4><p>${state==='running'?say('本研究线已启动，正在按列明的输入、预算与控制变量开展评测。实测指标待核验。','This study is underway under the specified inputs, budgets, and controls. Measurements await verification.'):say('输入、容量与训练预算已列明，待按匹配协议执行。','Inputs, capacity, and training budgets are specified. Execution under the matched protocol is pending.')}</p></div><div class="empty-metric"><span class="mono">${line.hardware?esc(line.hardware):say('匹配协议','MATCHED PROTOCOL')}</span><div class="metric-bracket">[ — ]</div><small>${state==='running'?'AWAITING VERIFIED DATA':'METRICS PENDING'}${line.x_values?'<br>'+esc(line.x_values.join(' / ')):''}</small></div></div>`;
    panel.innerHTML=`<div class="ablation-panel-heading"><div><span class="eyebrow">${esc(study.priority)}</span><h3>${esc(study.title)}</h3><p>${esc(study.description)}</p></div>${badge(study.status)}</div><div class="ablation-line-tabs" role="group" aria-label="${say('评测研究线','Evaluation study line')}">${study.lines.map(l=>`<button type="button" data-line="${esc(l.id)}" aria-pressed="${l.id===line.id}">${esc(l.label)} ${badge(l.status)}</button>`).join('')}</div>${hasMetrics?renderMetricChart(line.metrics,variants):pending}${line.pending_note?`<p class="pending-note">${esc(line.pending_note)}</p>`:""}${line.evidence_kind==='z1'?renderZ1Evidence():line.evidence_kind==='z2'?renderZ2Evidence():line.evidence_kind==='systems'?renderSystemsEvidence():''}<div class="spec-title"><span>CONTROLLED VARIABLES</span><span>EXACT TENSOR INPUT / TOKEN BUDGET</span></div><div class="control-matrix-wrap"><table class="control-matrix"><thead><tr><th>${say('变体','Variant')}</th><th>${say('输入 / 操作','Input / operation')}</th><th>D tokens</th><th>${say('世界监督','World loss')}</th><th>${say('对照说明','Control')}</th></tr></thead><tbody>${table}</tbody></table></div><div class="matrix-controls"><p><strong>${say('固定变量','Held fixed')}</strong>${esc(study.controlled)}</p><p><strong>${say('解释边界','Interpretation')}</strong>${esc(study.caution)}</p></div>`;
    $$('[data-line]').forEach(button=>button.addEventListener('click',()=>{selectedLine=button.dataset.line;renderAblation();}));
  }
  if($('#ablation-tabs')){$('#ablation-tabs').innerHTML=D.ablations.map(study=>`<button type="button" role="tab" id="study-tab-${esc(study.id)}" data-study="${esc(study.id)}" aria-controls="ablation-panel" aria-selected="false">${esc(study.label)}</button>`).join('');$$('[data-study]').forEach(button=>button.addEventListener('click',()=>{selectedStudy=button.dataset.study;selectedLine=null;renderAblation();}));renderAblation();}
})();
