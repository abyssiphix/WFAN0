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
  const fmt = value => Number.isFinite(value) ? new Intl.NumberFormat(zh?'zh-CN':'en-US',{maximumFractionDigits:2}).format(value) : '—';
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));

  // Shared navigation and reading progress; no localStorage permission is required.
  $$('[data-language]').forEach(link => { link.dataset.baseHref=link.getAttribute('href'); });
  const languageLinks = () => $$('[data-language]').forEach(link=>link.setAttribute('href',link.dataset.baseHref+location.hash));
  languageLinks();window.addEventListener('hashchange',languageLinks);
  let progressFrame=0;
  const header=$('.site-header');
  const updateHeader=()=>{
    if(!header?.getBoundingClientRect)return;
    const edge=header.getBoundingClientRect().bottom;
    const paper=$$('.paper').some(el=>{const r=el.getBoundingClientRect();return r.top<=edge && r.bottom>edge;});
    header.classList.toggle('is-on-paper',paper);
  };
  const progress=()=>{progressFrame=0;updateHeader();const el=$('#reading-progress');if(!el)return;const full=document.documentElement.scrollHeight-innerHeight;el.style.width=`${full>0?clamp(scrollY/full*100,0,100):0}%`;};
  window.addEventListener('scroll',()=>{if(!progressFrame)progressFrame=requestAnimationFrame(progress);},{passive:true});window.addEventListener('resize',progress);progress();
  if ('IntersectionObserver' in window) {
    const nav=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)$$('.site-header nav a').forEach(link=>link.classList.toggle('active',link.hash==='#'+entry.target.id));}),{rootMargin:'-15% 0px -65% 0px'});
    $$('main > section[id]').forEach(el=>nav.observe(el));
    if(!motion.matches){document.documentElement.classList.add('reveal-ready');const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');reveal.unobserve(entry.target);}}),{threshold:.04});$$('.reveal').forEach(el=>reveal.observe(el));}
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
  $$('[data-campaign-note]').forEach(el=>{el.innerHTML=`${badge(D.research_status.real_robot)}<p>${esc(say('负责人已确认双臂 SO-101 / 8 × RTX 4090 实验启动。以下保留详细协议；主页面矩阵显示当前状态，未完成指标不填数值。','The owner has confirmed dual-arm SO-101 / 8 × RTX 4090 experiments are running. Detailed protocols remain below; the main-page matrix tracks status without populating unfinished metrics.'))} <a href="index.html#experiments">${say('查看实验矩阵','Open the experiment matrix')}</a></p>`;});

  const metricStrip=$('#core-metrics');
  $$('[data-real-status]').forEach(el=>{el.innerHTML=`${badge(D.research_status.real_robot)} <span class="technical-caption">SO-101 · ${esc(D.research_status.hardware)}</span>`;});
  if(metricStrip){const rows=[[M.horizons.length,say('预测时间尺度','Prediction horizons'),M.horizons.join(' · ')+' s'],[M.tokens.reduce((a,b)=>a+b,0),say('时空动态条件 Token','Spatiotemporal D tokens'),M.tokens.join(' + ')],[M.chunk,say('动作时间对齐目标','Time-indexed action goals'),say(`${1/M.command_dt} Hz 网格 · 覆盖 ${M.chunk*M.command_dt}s`,`${1/M.command_dt} Hz grid · ${M.chunk*M.command_dt}s window`)],[`${M.container_dim}-D`,say('统一多本体控制容器','Unified control container'),say(`${M.embodiments} 本体 → ALOHA / SO-101`,`${M.embodiments} contracts → ALOHA / SO-101`)]];metricStrip.innerHTML=rows.map(r=>`<div><strong>${esc(r[0])}</strong><p>${esc(r[1])}</p><small>${esc(r[2])}</small></div>`).join('');}

  // Real-robot media and metrics share one task registry. Missing media stays in its own lane.
  const realTasks=D.realRobot?.tasks || [];
  const fallbackVideo=D.videos.find(v=>v.id==='latent_five_bowls' && v.src);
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
  function renderRobotMetric(label,wfanValue,pi05Value){
    return `<div class="robot-metric"><h5>${esc(label)}</h5>${[['ours','WFAN0',wfanValue],['baseline','π₀.₅',pi05Value]].map(([kind,name,value])=>`<div class="robot-metric-row ${kind}"><span class="metric-model">${name}</span><div class="robot-metric-track${validPercent(value)?'':' is-pending'}" aria-hidden="true">${validPercent(value)?`<i style="--value:${value}%"></i>`:''}</div><span class="metric-value">${validPercent(value)?fmt(value)+'%':say('待核验','Pending')}</span></div>`).join('')}</div>`;
  }
  function renderRealRobotBoard(tasks){
    const state=tasks.length && tasks.every(t=>t.status==='verified')?'verified':tasks.some(t=>t.status==='running')?'running':'planned';
    return `<div class="real-board-heading"><div><span class="eyebrow">SO-101 / ${say('真机三任务套件','THREE REAL-ROBOT TASKS')}</span><h3>${say('SO-101 真机实测：与匹配 π₀.₅ 的同台对比','SO-101 Real-Robot Evaluation: Head-to-Head vs. Matched π₀.₅')}</h3></div><div>${badge(state)}<div class="model-legend"><span class="ours">WFAN0 (Ours)</span><span class="baseline">${say('匹配 π₀.₅ 基线','Matched π₀.₅')}</span></div></div></div><div class="real-task-grid">${tasks.map((task,i)=>`<article class="real-task-card"><header><span class="eyebrow">0${i+1} / SO-101</span><h4>${esc(task.title)}</h4><span class="challenge-tag">${esc(task.challengeTag)}</span><small>${Number.isInteger(task.episodes)&&task.episodes>0?say(`每模型 ${task.episodes} 个评测回合`,`${task.episodes} evaluation episodes per model`):say('评测回合数待核验','Evaluation episode count pending')}</small></header>${renderRobotMetric(say('整回合成功率','Episode success rate'),task.wfan.successRate,task.pi05.successRate)}${renderRobotMetric(say('平均阶段完成率','Stage completion'),task.wfan.stageProgress,task.pi05.stageProgress)}<button type="button" class="quiet-button" data-watch-task="${esc(task.id)}">${say('观看同屏实录 ↑','Watch side-by-side ↑')}</button></article>`).join('')}</div><p class="technical-caption">${say('相同示范集与训练预算；无遥操作自主执行。缺失指标显示为待核验，不记作零。','Matched demonstrations and training budget; autonomous execution without teleoperation. Missing metrics are shown as pending, never as zero.')}</p>`;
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
    $$('[data-speed]').forEach(b=>{b.disabled=!available;b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===speed));});
    let index=-1;chapters().forEach((c,i)=>{if(time>=c.time-.06)index=i;});
    $$('[data-chapter]').forEach(b=>{b.disabled=!available;b.setAttribute('aria-pressed',String(Number(b.dataset.chapter)===index));});
  }
  function placeholder(task,key,failed=false){
    const model=key==='wfan'?'WFAN0 (Ours)':'π₀.₅ (Matched Baseline)';
    return `<div class="model-placeholder"><span class="eyebrow">${esc(model)}</span><h3>${esc(task.title)}</h3><p>${failed?say('视频暂不可用','Video unavailable'):say('实测视频待导出','Video pending')}</p><small>${say('SO-101 · 自主执行','SO-101 · Autonomous execution')}</small>${fallbackVideo?`<button type="button" class="quiet-button" data-fallback>${say('观看已就绪的仿真预见 ↗','Watch available simulation ↗')}</button>`:''}</div>`;
  }
  function pane(task,key){
    const model=task[key],ours=key==='wfan',name=ours?'WFAN0 (Ours)':'π₀.₅ (Matched Baseline)';
    return `<article class="model-panel ${ours?'ours':'baseline'}" data-model-panel="${key}"><div class="model-panel-heading"><div><strong>${name}</strong><small>${esc(model.config || (ours?'SO-101 · 32-D · H32':say('匹配数据与训练预算','Matched Data & Budget')))}</small></div><span class="model-summary">${esc(model.summary)}</span></div><div class="model-media">${model.videoSrc?`<video data-model="${key}" ${ours?'id="demo-video"':''} muted playsinline preload="metadata" aria-label="${esc(task.title)} · ${name}"${model.poster?` poster="${esc(asset(model.poster))}"`:''} src="${esc(asset(model.videoSrc))}"></video>`:placeholder(task,key)}</div></article>`;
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
        pauseDemo();v.dataset.failed='true';v.hidden=true;
        if(activeTask)v.insertAdjacentHTML('afterend',placeholder(activeTask,v.dataset.model,true));
        else v.insertAdjacentHTML('afterend',`<div class="model-placeholder"><h3>${say('视频暂不可用','Video unavailable')}</h3><p>${say('请检查视频文件路径。','Check the configured media path.')}</p></div>`);
        updateTransport();
      },{once:true});
    });
  }
  function applyView(mode){
    const time=now();pauseDemo();viewMode=mode;
    const grid=$('.comparison-grid',stage);if(grid)grid.dataset.view=mode;
    $$('[data-model-panel]',stage).forEach(p=>{p.hidden=mode!=='compare'&&p.dataset.modelPanel!==mode;});
    $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
    seekDemo(time);updateTransport();
  }
  function showTask(id,{autoplay=false}={}){
    if(!stage)return;
    const task=realTasks.find(t=>t.id===id),sim=!task&&id===fallbackVideo?.id?fallbackVideo:null;
    if(!task&&!sim)return;
    pauseDemo();allPlayers().forEach(v=>{v.removeAttribute('src');v.load();});
    activeTask=task||null;activeVideo=sim;viewMode='compare';timeline=0;
    stage.classList.toggle('is-comparison',Boolean(task));
    stage.setAttribute('aria-labelledby','video-tab-'+id);
    $$('[data-video]').forEach(b=>{const selected=b.dataset.video===id;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});
    $('#video-view').hidden=!task;
    if(task){
      stage.innerHTML=`<div class="comparison-grid" data-view="compare">${pane(task,'wfan')}${pane(task,'pi05')}</div>`;
      $('#video-hud').innerHTML=`<span>SO-101 / ${say('匹配对照协议','MATCHED COMPARISON')}</span>${badge(task.status)}`;
      $('#video-caption-title').textContent=text(task.title);$('#video-caption').textContent=text(task.challenge||task.challengeTag);
      $('#video-protocol').textContent=text(task.protocolNote);
      $('#video-chapter-note').textContent=say('匹配示范集 · 匹配训练预算 · 无遥操作自主执行','Matched demonstrations · Matched training budget · No teleoperation');
    }else{
      stage.innerHTML=`<div class="sim-media"><video id="demo-video" muted playsinline preload="metadata" aria-label="${esc(sim.title)}" src="${esc(asset(sim.src))}"${sim.poster?` poster="${esc(asset(sim.poster))}"`:''}></video></div>`;
      $('#video-hud').innerHTML=`<span>${say('仿真 · 潜空间预见','SIMULATION · LATENT FORESIGHT')}</span>${badge(sim.status)}`;
      $('#video-caption-title').textContent=text(sim.setting);$('#video-caption').textContent=text(sim.caption);
      $('#video-protocol').textContent=text(sim.protocol_note||sim.caption);$('#video-chapter-note').textContent=text(sim.chapter_note||'');
    }
    $('#video-chapters').innerHTML=chapters().map((c,i)=>`<button type="button" data-chapter="${i}" aria-pressed="false">${esc(c.label)} <span class="mono">${clock(c.time)}</span></button>`).join('');
    $$('[data-chapter]').forEach(b=>b.addEventListener('click',()=>seekDemo(chapters()[Number(b.dataset.chapter)].time)));
    bindMedia();applyView('compare');
    if(autoplay&&!motion.matches){const start=()=>{if(videoVisible&&readyPlayers().length===players().length)playDemo();};allPlayers().forEach(v=>v.addEventListener('loadedmetadata',start,{once:true}));}
  }
  if(stage){
    const tabs=[...realTasks.map((t,i)=>({id:t.id,label:t.short||t.title,status:t.status})),...(fallbackVideo?[{id:fallbackVideo.id,label:say('仿真 · 潜空间预见','Sim · Latent Foresight'),status:fallbackVideo.status}]:[])];
    $('#video-tabs').innerHTML=tabs.map(t=>`<button type="button" role="tab" id="video-tab-${esc(t.id)}" data-video="${esc(t.id)}" aria-controls="video-stage" aria-selected="false"><span>${esc(t.label)}</span>${badge(t.status)}</button>`).join('');
    $$('[data-video]').forEach(b=>b.addEventListener('click',()=>showTask(b.dataset.video)));
    stage.addEventListener('click',event=>{if(event.target.closest('[data-fallback]'))showTask(fallbackVideo.id,{autoplay:true});});
    $$('[data-view]').forEach(b=>b.addEventListener('click',()=>applyView(b.dataset.view)));
    $('#video-play').addEventListener('click',()=>playing?pauseDemo():playDemo());
    $('#video-replay').addEventListener('click',()=>{pauseDemo();seekDemo(0);playDemo();});
    $('#video-mute').addEventListener('click',()=>{muted=!muted;allPlayers().forEach(v=>v.muted=muted);updateTransport();});
    $('#video-seek').addEventListener('input',event=>seekDemo(Number(event.target.value)/1000*duration()));
    $$('[data-speed]').forEach(b=>b.addEventListener('click',()=>{speed=Number(b.dataset.speed);allPlayers().forEach(v=>v.playbackRate=speed);updateTransport();}));
    const frame=direction=>{const fps=activeTask?activeTask[leader()?.dataset.model]?.fps:activeVideo?.fps;if(!Number.isFinite(fps)||fps<=0)return;pauseDemo();seekDemo(now()+direction/fps);};
    $('#video-prev-frame').addEventListener('click',()=>frame(-1));$('#video-next-frame').addEventListener('click',()=>frame(1));
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{videoVisible=entries[0].isIntersecting;if(!videoVisible)pauseDemo();},{threshold:.1}).observe(stage);
    const initial=realTasks.find(t=>t.wfan.videoSrc||t.pi05.videoSrc)||realTasks[0];
    showTask(initial?.id||fallbackVideo?.id);
  }
  const realBoard=$('#real-robot-board');
  if(realBoard){realBoard.innerHTML=renderRealRobotBoard(realTasks);$$('[data-watch-task]',realBoard).forEach(b=>b.addEventListener('click',()=>{showTask(b.dataset.watchTask);$('#demonstration').scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});$('#video-tab-'+b.dataset.watchTask)?.focus({preventScroll:true});}));}


  const ARCH={
    s:{shape:'Nₛ × 1024 · VLM 2048 → 1024',title:say('任务条件下的语义上下文。','Task-conditioned semantic context.'),copy:say('主相机与左右腕相机、语言和离散状态进入 π0.5 初始化的 VLM。提取从 0 编号的第 4、10、17 层，分别归一化与投影后，以可学习 softmax 权重混合。','Base/wrist views, language, and discrete state enter the π0.5-initialized VLM. Zero-based layers 4, 10, and 17 are normalized and projected, then mixed with learned softmax weights.'),formula:'S = Σ softmax(α)ₗ · Wₗ · RMSNorm(hₗ)',note:say('语义流可参与 Bridge 与动作路径；VLM 是否训练由配方决定。','S feeds both the bridge and action routes; VLM trainability is recipe-dependent.')},
    d:{shape:'64 + 64 + 256 = 384 tokens × 1024',title:say('当前、未来与显式变化。','The present, the future, and the change.'),copy:say('同位置拼接 C、Pτ、Pτ−C：2304 维输入经 LayerNorm、投影和 SiLU，加入二维空间与时间编码。0.4/0.8 秒在读取前池化到 8×8，1.6 秒保留 16×16。','Concatenate C, Pτ, and Pτ−C at corresponding locations. LayerNorm, projection, and SiLU map 2304 channels to 1024, followed by space/time encodings. The first two horizons pool to 8×8; 1.6s retains 16×16.'),formula:'Dτ = SiLU(W · LN([C, stopgrad(Pτ), stopgrad(Pτ) − C])) + PE',note:say('P−C 是确定性差分；收益应按表示归纳偏置验证。','P−C is deterministic; its benefit must be tested as a representational inductive bias.')},
    h:{shape:'8 × 32 → 8 × 1024 · 1 layer / 4 heads',title:say('保留因果历史的控制上下文。','Control context from causal history.'),copy:say('最多 8 条观测状态覆盖名义 −0.7 秒至当前；状态打包至 32 维容器，并保留有效性掩码与回合重置。历史与动作流共享运动侧投影和前馈参数。','Up to eight observation-state entries span nominal −0.7s to the present, packed into a 32-D container with validity masks and episode resets. History and action streams share motor-side projections and feed-forward parameters.'),formula:'H = Transformer₁(Proj(state history) + PEtime, valid mask)',note:say('RoboSPA 此接口读取驱动目标，不能等同于已核验的物理 qpos。','The supplied RoboSPA interface reads drive targets, not verified physical qpos.')},
    bridge:{shape:'3 × 32 latent codes → 384 D tokens → 32 goals',title:say('从时间条件潜变量到逐动作目标。','From temporal latents to per-command goals.'),copy:say('Bridge 结合任务语义与预测时距 τ ∈ {0.4, 0.8, 1.6}s，预测 32 维潜变量；冻结解码器从同一当前特征 C 得到三个未来表示。FutureGoalPool 再以语义均值、历史均值和动作结束时刻查询全部 D。','The bridge combines task semantics and forecast horizon τ ∈ {0.4, 0.8, 1.6}s to predict 32-D latent codes. A frozen decoder generates three futures from the same current C. FutureGoalPool then queries all of D using semantic/history means and command endpoint times.'),formula:'Pτ = Dec(C, Bridge(S, τ))   ·   gᵢ = O(Attn(qᵢ, K(D), V(D)))',note:say('目标池化为 128 维、4 头；输出 1024 维目标，通过零初始化逐层门控注入专家。','The pool is 128-wide with 4 heads; 1024-wide goals modulate the expert through zero-initialized layer gates.')},
    act:{shape:'18 blocks · width 1024 · 8 heads · FFN 4096',title:say('结构化条件，流匹配动作。','Structured conditions, flow-matched actions.'),copy:say('S/D/H 可互读，条件屏蔽含噪动作 A；动作可读取全部流。条件 KV 与时间目标仅构建一次，10 次 Euler 积分更新 A，输出 H32 动作块；默认执行 10 步后重新观察。','S/D/H read one another but never noisy actions A; actions read every stream. Condition KV and time goals are built once. Ten Euler steps update A to produce an H32 chunk; the default controller executes ten actions before observing again.'),formula:'vθ(Aᵤ, u | S, D, H, g₁:₃₂)   →   A₁:₃₂',note:say('缓存每次观测重建。实际延迟与吞吐需用同硬件数值一致性/计时实验验证。','The cache is rebuilt for each observation. Latency and throughput require matched numerical-equivalence and timing tests.')}
  };
  function inspectNode(key){const item=ARCH[key];if(!item)return;$$('[data-node]').forEach(el=>el.classList.toggle('is-active',el.dataset.node===key));$$('[data-route]').forEach(el=>el.classList.toggle('route-active',el.dataset.route.split(' ').includes(key)));$$('[data-inspect]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.inspect===key)));$('#inspector-shape').textContent=item.shape;$('#inspector-title').textContent=item.title;$('#inspector-description').innerHTML=math(item.copy);$('#inspector-formula').innerHTML=math(item.formula);$('#inspector-note').textContent=item.note;}
  if($('#architecture-svg')){
    $$('[data-node]').forEach(el=>{el.addEventListener('click',()=>inspectNode(el.dataset.node));el.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();inspectNode(el.dataset.node);}});});
    $$('[data-inspect]').forEach(el=>el.addEventListener('click',()=>inspectNode(el.dataset.inspect)));
    $$('[data-arch-mode]').forEach(button=>button.addEventListener('click',()=>{const training=button.dataset.archMode==='training';$$('[data-arch-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));$$('.train-only').forEach(el=>{if(training)el.removeAttribute('hidden');else el.setAttribute('hidden','');});$('#architecture-svg').setAttribute('viewBox',training?'0 0 1320 842':'0 0 1320 625');$('#architecture-mode-note').textContent=training?say('真实未来仅作监督 · P → D 梯度阻断','Actual futures supervise training · P → D detached'):say('当前观测可用 · 未来帧不可见','Current observation available · future frames unseen');}));inspectNode('bridge');
  }

  // 384 geometric cells are memory-shape illustrations, never invented activations.
  const qsvg=$('#query-svg'),query=$('#action-query');let scanTimer=null,queryVisible=true;
  const colors=['#5ef2c8','#d8ff70','#b3a0ed'];
  if(qsvg){
    let markup='';const centers=[190,550,910];
    centers.forEach((cx,k)=>{const grid=M.grids[k],cell=108/grid,gap=grid===16?1.2:2;markup+=`<g style="color:${colors[k]}"><rect class="grid-memory-bg" x="${cx-91}" y="25" width="182" height="186" rx="7"/><text class="memory-label" x="${cx}" y="55" text-anchor="middle">+${M.horizons[k].toFixed(1)}s</text>`;for(let y=0;y<grid;y++)for(let x=0;x<grid;x++)markup+=`<rect class="memory-cell" x="${cx-54+x*cell}" y="${73+y*cell}" width="${cell-gap}" height="${cell-gap}"/>`;markup+=`<text class="memory-count" x="${cx}" y="199" text-anchor="middle">${grid}×${grid} · ${M.tokens[k]} tokens</text><path class="query-path" id="query-path-${k}" d="M${cx} 214Q${cx} 250 300 291"/></g>`;});
    markup+='<circle class="query-dot" id="query-dot" cx="300" cy="291" r="8"/><text class="query-label" id="query-dot-label" x="300" y="275">q₈</text>';
    for(let i=0;i<32;i++)markup+=`<rect data-slot="${i+1}" class="query-slot" x="${38+i*32}" y="327" width="25" height="42" rx="2"/>`;
    [1,8,16,32].forEach(i=>{const x=50.5+(i-1)*32;markup+=`<text class="query-axis-label" text-anchor="middle" x="${x}" y="391">${i}</text><text class="query-axis-label" text-anchor="middle" x="${x}" y="414">${(i*.05).toFixed(2)}s</text>`;});
    [8,16,32].forEach(i=>{const x=50.5+(i-1)*32;markup+=`<path class="query-anchor" d="M${x} 313V374"/>`;});qsvg.innerHTML=markup;
    const updateQuery=()=>{const i=Number(query.value),time=(i*M.command_dt).toFixed(2),x=50.5+(i-1)*32;$('#query-index').textContent=`${say('动作','Action')} ${String(i).padStart(2,'0')} / 32`;$('#query-time').textContent=`${time}s`;query.setAttribute('aria-valuetext',say(`动作 ${i}，结束时刻 ${time} 秒`,`Action ${i}, endpoint ${time} seconds`));$('#query-dot').setAttribute('cx',x);$('#query-dot-label').setAttribute('x',x);$('#query-dot-label').textContent=`q${i}`;centers.forEach((cx,k)=>$('#query-path-'+k).setAttribute('d',`M${cx} 214C${cx} 250 ${x} 253 ${x} 291`));$$('[data-slot]').forEach(el=>el.classList.toggle('selected',Number(el.dataset.slot)===i));const viewport=qsvg.parentElement;if(viewport.scrollWidth>viewport.clientWidth)viewport.scrollLeft=clamp(x*qsvg.getBoundingClientRect().width/1100-viewport.clientWidth/2,0,viewport.scrollWidth-viewport.clientWidth);};
    query.addEventListener('input',updateQuery);query.addEventListener('pointerdown',()=>stopScan());
    $('#query-auto').addEventListener('click',()=>{if(scanTimer)stopScan();else{scanTimer=setInterval(()=>{if(!document.hidden && queryVisible){query.value=String(Number(query.value)%32+1);updateQuery();}},135);$('#query-auto').setAttribute('aria-pressed','true');$('#query-auto').textContent=say('停止扫描','Stop scan');}});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{queryVisible=entries[0].isIntersecting;},{threshold:.1}).observe(qsvg);updateQuery();
  }
  function stopScan(){clearInterval(scanTimer);scanTimer=null;if($('#query-auto')){$('#query-auto').setAttribute('aria-pressed','false');$('#query-auto').textContent=say('自动扫描','Auto scan');}}

  let cyclePhase=0,cycleNumber=0,cycleTimer=null,cycleVisible=true;
  const cycleLabels=[say('观测','Observe'),say('构建缓存','Cache'),say('流积分 ×10','Flow ×10'),say('执行前缀','Execute'),say('窗口右移','Replan')];
  function renderCycle(){if(!$('#cycle-stages'))return;let active=cyclePhase===0?0:cyclePhase===1?1:cyclePhase<=12?2:cyclePhase<=22?3:4;const flow=cyclePhase>=2?Math.min(cyclePhase-1,10):0,executed=cyclePhase>=13?Math.min(cyclePhase-12,10):0;
    $$('#cycle-stages > div').forEach((el,i)=>el.classList.toggle('active',i===active));$$('#flow-ticks > span').forEach((el,i)=>el.classList.toggle('done',i<flow));
    $('#cache-status').textContent=cyclePhase===0?say('等待当前观测','Awaiting observation'):say('S / D / H KV 与时间目标已缓存','S / D / H KV and time goals cached');$('#cache-status').classList.toggle('built',cyclePhase>0);
    $('#flow-count').textContent=`FLOW ${flow} / 10`;$('#cache-count').textContent=`${say('构建','BUILDS')} ${cyclePhase>0?1:0} · ${say('复用','USES')} ${flow}`;
    $('#cycle-time').textContent=`t = ${(cycleNumber*.5).toFixed(2)}s · ${say('动作窗口','WINDOW')} ${cycleNumber*10+1}–${cycleNumber*10+32}`;
    $('#command-slots').classList.toggle('unbuilt',cyclePhase<12);$$('#command-slots span').forEach((el,i)=>{el.classList.toggle('prefix',i<10);el.classList.toggle('done',i<executed);el.title=say(`全局动作 ${cycleNumber*10+i+1}`,`Global action ${cycleNumber*10+i+1}`);});
    const descriptions=[say('读取当前图像、指令与因果状态历史。','Read the current views, instruction, and causal state history.'),say('预测三个未来时刻，构建逐层 KV 与 32 个时间目标。','Predict three horizons; prepare per-layer KV and 32 time goals.'),say(`第 ${flow} / 10 次流积分。条件保持不变，只更新含噪动作。`,`Flow step ${flow} / 10. Reuse conditions and update only the noisy actions.`),say(`执行本轮前缀 ${executed} / 10 步；其余 22 步留待新观测后重规划。`,`Execute ${executed} / 10 prefix actions; the remaining 22 will be replanned from a new observation.`),say('新的名义 0.5 秒观测窗口到来，旧缓存丢弃，动作窗口右移 10 步。','A new nominal 0.5-second observation arrives. Discard the cache and shift the action window by ten.')];$('#cycle-description').textContent=descriptions[active];
  }
  function advanceCycle(){cyclePhase++;if(cyclePhase>23){cyclePhase=0;cycleNumber++;}renderCycle();}
  function stopCycle(){clearInterval(cycleTimer);cycleTimer=null;if($('#cycle-play')){$('#cycle-play').textContent=say('播放循环','Play loop');$('#cycle-play').setAttribute('aria-pressed','false');}}
  if($('#cycle-stages')){$('#cycle-stages').innerHTML=cycleLabels.map((label,i)=>`<div><b>${String(i+1).padStart(2,'0')}</b><span>${label}</span></div>`).join('');$('#flow-ticks').innerHTML='<span></span>'.repeat(10);$('#command-slots').innerHTML='<span aria-hidden="true"></span>'.repeat(32);$('#cycle-play').addEventListener('click',()=>{if(cycleTimer)stopCycle();else{cycleTimer=setInterval(()=>{if(!document.hidden && cycleVisible)advanceCycle();},380);$('#cycle-play').textContent=say('暂停循环','Pause loop');$('#cycle-play').setAttribute('aria-pressed','true');}});$('#cycle-step').addEventListener('click',()=>{stopCycle();advanceCycle();});$('#cycle-reset').addEventListener('click',()=>{stopCycle();cyclePhase=0;cycleNumber=0;renderCycle();});if('IntersectionObserver' in window)new IntersectionObserver(entries=>{cycleVisible=entries[0].isIntersecting;},{threshold:.1}).observe($('#cycle-stages'));renderCycle();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseDemo();$('#foresight-video')?.pause();stopScan();stopCycle();}});motion.addEventListener('change',()=>{if(motion.matches){pauseDemo();stopScan();stopCycle();$$('.reveal').forEach(el=>el.classList.add('visible'));}});

  // The companion player always shows the supplied +0.8s overlay; other horizons show structure only.
  const foresightVideo=$('#foresight-video');
  if(foresightVideo && fallbackVideo?.src){foresightVideo.src=asset(fallbackVideo.src);if(fallbackVideo.poster)foresightVideo.poster=asset(fallbackVideo.poster);foresightVideo.addEventListener('play',pauseDemo);if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)foresightVideo.pause();},{threshold:.15}).observe(foresightVideo);}
  function selectHorizon(k){if(!$('#feature-grid'))return;const grid=M.grids[k];$('#feature-grid').style.setProperty('--grid',grid);$('#feature-grid').style.color=colors[k];$('#feature-grid').innerHTML='<span></span>'.repeat(grid*grid);$('#feature-grid-shape').textContent=`+${M.horizons[k].toFixed(1)}s · ${grid} × ${grid} · ${M.tokens[k]} tokens`;$$('[data-horizon]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.horizon)===k)));$('#feature-readout-title').textContent=k===2?say('终点保留完整空间网格。','Full spatial detail at the endpoint.'):say('近程记忆采用空间池化。','Spatial pooling for near-term memory.');$('#feature-readout-copy').textContent=k===2?say('1.6 秒预测保留 16×16 的 256 个位置，作为时间窗口终点的高分辨率条件。','The 1.6-second prediction retains 256 locations on a 16×16 grid as a higher-resolution endpoint condition.'):say('对当前与预测特征同时做 8×8 池化，每个近程时刻形成 64 个条件 token。','Current and predicted features are pooled to 8×8, yielding 64 condition tokens for each near-term horizon.');$('#feature-media-note').textContent=k===1?say('左侧为已提供的 +0.8s 实际叠加视频；网格仅示意张量结构。','The player shows the supplied +0.8s overlay. The grid illustrates tensor structure only.'):say('该时刻尚无独立可视化素材；左侧仍播放已提供的 +0.8s 视频。网格不表示预测值。','No separate visualization was supplied for this horizon. The player still shows +0.8s; the grid does not represent predicted values.');}
  $$('[data-horizon]').forEach(el=>el.addEventListener('click',()=>selectHorizon(Number(el.dataset.horizon))));selectHorizon(1);

  if($('#libero-board')){
    const L=D.libero;$('#libero-board').innerHTML=`<div class="result-score"><span class="eyebrow">LIBERO / ${say('单权重四套件','ONE CHECKPOINT · FOUR SUITES')}</span><div class="big-score">${fmt(L.success_percent)}<span>%</span></div><p>${fmt(L.successes)} / ${fmt(L.episodes)} ${say('评测回合','evaluation episodes')}</p><div class="protocol-badges"><span>40 ${say('任务','tasks')}</span><span>4 ${say('套件','suites')}</span><span>1 ${say('权重','checkpoint')}</span><span>${say('归档计数已核对','Archived counts checked')}</span></div></div><div class="suite-list">${L.suites.map(row=>`<div class="suite-row"><div class="suite-heading"><span>${esc(row.label)}</span><strong>${fmt(row.success_percent)}%</strong></div><div class="suite-track"><i style="--value:${row.success_percent}%"></i></div><small>${row.successes} / ${row.episodes}</small></div>`).join('')}</div>`;
    $('#benchmark-protocol').innerHTML=`<p>${say('<strong>LIBERO：</strong>每任务 50 回合；32 步动作块，默认执行 10 步。97.15% 来自归档的 3k 续训聚合，随附配置对应更早的 1k 阶段，完整权重/config 绑定尚待补齐。本报告未独立重跑。','<strong>LIBERO:</strong> 50 episodes per task; chunk 32, execute 10. The 97.15% score comes from the archived 3k continuation aggregate, while the supplied config describes an earlier 1k stage. Full checkpoint/config binding remains open; this report did not independently rerun evaluation.')}</p><p>${say('<strong>RoboSPA：</strong>每任务族独立适配；通常 50 个 L3 + 50 个 L5 示范、10k 步训练，各等级 100 局。瓶杯/微波炉上限 1200/1600，汉堡/顺序点击为 600/1000（L3/L5）。','<strong>RoboSPA:</strong> Separate adaptations per family, normally 50 L3 + 50 L5 demos and 10k steps; 100 episodes per level. Caps are 1200/1600 for bottle/cup and microwave, 600/1000 for burger and ordered clicking (L3/L5).')}</p><p>${say('<strong>* 五碗协议：</strong>20k 步适配；L3 一次执行 32 步，L5 执行 10 步、上限 600。两者不是仅改变任务等级的匹配对照。','<strong>* Bowls protocol:</strong> 20k adaptation steps. L3 executes 32 actions; L5 executes 10 with a 600-step cap. These scores are not a matched level-only comparison.')}</p>`;
  }
  function robospa(level='both'){if(!$('#robospa-chart'))return;$('#robospa-chart').innerHTML=D.robospa.families.map(family=>`<div class="robospa-row"><div class="task-label">${esc(family.label)}${family.exception?' *':''}${family.exception?`<small>${say('20k · L3 exec32 / L5 exec10 · cap600','20k · L3 exec32 / L5 exec10 · cap600')}</small>`:''}</div><div class="task-bars">${family.units.map((unit,i)=>{const row=D.robospa.results.find(r=>r.unit===unit),key=i===0?'l3':'l5';if(level!=='both'&&level!==key)return '';return `<div class="result-bar ${key}"><span>${key.toUpperCase()}</span><div class="bar-rail"><i style="--value:${row.success_percent}%"></i></div><strong>${fmt(row.success_percent)}%</strong></div>`;}).join('')}</div></div>`).join('');}
  $$('[data-level]').forEach(button=>button.addEventListener('click',()=>{$$('[data-level]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));robospa(button.dataset.level);}));robospa();
  if($('#stage-funnel')){const S=D.diagnostics.stage_survival;$('#stage-funnel').innerHTML=`<div class="funnel" role="img" aria-label="${esc(S.counts.join(' → '))}">${S.counts.map((n,i)=>`<div class="funnel-row"><span>${say('阶段','Stage')} ${i+1}</span><div class="funnel-shape"><i style="--value:${n/S.episodes*100}%"></i></div><strong>${n}</strong></div>`).join('')}</div>`;$('#funnel-note').textContent=text(S.scope)+' '+say('终局 1% 无法告诉我们单一根因；阶段级记录用于定位错误如何累积。','A 1% terminal score does not identify a single cause. Stage logs locate how failure accumulates.');}
  const returnInput=$('#return-error');if(returnInput){const update=()=>{const value=Number(returnInput.value),inside=value<D.diagnostics.return_criterion.xy_cm_strict,x=180+value*20;$('#return-object').setAttribute('cx',x);$('#return-object').classList.toggle('inside',inside);$('#return-distance').setAttribute('d',`M180 121H${x}`);$('#return-distance-label').setAttribute('x',Math.min(x+20,437));$('#return-distance-label').textContent=`${value.toFixed(1)} cm`;$('#return-verdict').textContent=inside?say('水平判据满足','XY condition passes'):say('水平判据未满足','XY condition fails');returnInput.setAttribute('aria-valuetext',`${value.toFixed(1)} cm, ${$('#return-verdict').textContent}`);};returnInput.addEventListener('input',update);update();}

  // Only verified, finite measured values enter charts. Missing values never become zero.
  function validMetrics(metrics,variants){
    if(!metrics || !['bar','line'].includes(metrics.type) || typeof metrics.source!=='string' || !metrics.source.trim())return false;
    const ids=new Set(variants.map(v=>v.id));const valid=v=>typeof v==='number' && Number.isFinite(v) && v>=0 && (metrics.unit!=='%'||v<=100);
    if(metrics.type==='bar')return Array.isArray(metrics.values) && metrics.values.length>0 && metrics.values.every(v=>ids.has(v.variant)&&(v.value===null||valid(v.value))) && metrics.values.some(v=>valid(v.value));
    return Array.isArray(metrics.series) && metrics.series.length>0 && metrics.series.every(s=>ids.has(s.variant)&&Array.isArray(s.points)&&s.points.every(p=>typeof p.x==='number'&&Number.isFinite(p.x)&&(p.y===null||valid(p.y)))) && metrics.series.some(s=>s.points.some(p=>valid(p.y)));
  }
  function renderMetricChart(metrics,variants){
    if(!validMetrics(metrics,variants))return '';
    const unit=esc(metrics.unit||''),find=id=>variants.find(v=>v.id===id),num=v=>typeof v==='number'&&Number.isFinite(v);
    let body='';
    if(metrics.type==='bar'){
      const max=metrics.unit==='%'?100:Math.max(...metrics.values.filter(v=>num(v.value)).map(v=>v.value),1),baseline=metrics.values.find(v=>num(v.value))?.value;
      body=variants.map(v=>{const row=metrics.values.find(r=>r.variant===v.id),value=row?.value;if(!num(value))return `<div class="measured-row"><span>${esc(v.label)}</span><span class="technical-caption">${say('尚无指标','Awaiting metric')}</span><span class="measured-value">—</span></div>`;const delta=value-baseline;return `<div class="measured-row"><span>${esc(v.label)}</span><div><div class="measured-rail"><span style="--value:${value/max*100}%"></span></div>${value!==baseline?`<div class="metric-delta">Δ ${delta>0?'+':''}${fmt(delta)} ${metrics.unit==='%'?'pp':unit} · ${say('相对首个已测变体','vs first measured variant')}</div>`:''}</div><span class="measured-value">${fmt(value)} ${unit}</span></div>`;}).join('');
    }else{
      const points=metrics.series.flatMap(s=>s.points.filter(p=>num(p.y)));let xmin=Math.min(...points.map(p=>p.x)),xmax=Math.max(...points.map(p=>p.x));if(xmax===xmin)xmax=xmin+1;const ymax=Math.max(...points.map(p=>p.y),1)*1.12;const px=x=>65+(x-xmin)/(xmax-xmin)*790,py=y=>280-y/ymax*235;
      let svg='';for(let i=0;i<5;i++){const val=ymax*i/4,y=py(val);svg+=`<path class="chart-grid" d="M65 ${y}H855"/><text x="52" y="${y+4}" text-anchor="end">${fmt(val)}</text>`;}
      const xs=[...new Set(points.map(p=>p.x))].sort((a,b)=>a-b);xs.forEach(x=>{svg+=`<text x="${px(x)}" y="307" text-anchor="middle">${fmt(x)}</text>`;});
      metrics.series.forEach((series,i)=>{let path='',continuing=false;[...series.points].sort((a,b)=>a.x-b.x).forEach(p=>{if(!num(p.y)){continuing=false;return;}path+=`${continuing?'L':'M'}${px(p.x)} ${py(p.y)} `;continuing=true;svg+=`<circle class="chart-point" cx="${px(p.x)}" cy="${py(p.y)}" r="4.5" fill="${colors[i%3]}"><title>${esc(find(series.variant).label)}: ${fmt(p.x)} / ${fmt(p.y)} ${unit}</title></circle>`;});svg+=`<path class="chart-line" d="${path}" stroke="${colors[i%3]}"/>`;});
      body=`<svg class="metrics-line-svg" viewBox="0 0 900 345" role="img" aria-label="${esc(say('实测指标折线图','Measured metric line chart'))}"><text x="20" y="24">${unit}</text>${svg}<text x="460" y="340" text-anchor="middle">${esc(metrics.x_label||'N')}</text></svg><div class="chart-series-legend">${metrics.series.map((s,i)=>`<span><i style="--series-color:${colors[i%3]}"></i>${esc(find(s.variant).label)}</span>`).join('')}</div>`;
    }
    const extra=[['p50_ms','P50','ms'],['p95_ms','P95','ms'],['peak_vram_gb','VRAM','GB'],['max_action_error','MAX |ΔA|',''],['planning_hz',say('规划吞吐','PLANNING'),'Hz'],['measured_control_hz',say('实测控制频率','MEASURED CONTROL'),'Hz']].filter(([key])=>num(metrics[key])&&metrics[key]>=0).map(([key,label,u])=>`<span>${label} ${fmt(metrics[key])} ${u}</span>`).join('');
    return `<div class="measured-chart">${badge('verified')}<h4>${say('已核验实测指标','Verified measurements')}</h4>${body}${extra?`<div class="measured-extras">${extra}</div>`:''}<p class="metric-source">${say('来源','Source')}: ${esc(metrics.source)}${metrics.notes?' · '+esc(metrics.notes):''}</p></div>`;
  }
  // Expose pure validation/render helpers for local checks without modifying real report data.
  window.WFAN_REPORT_RENDER={validMetrics,renderMetricChart,validPercent,renderRobotMetric,renderRealRobotBoard};
  let selectedStudy=D.ablations[0]?.id,selectedLine=null;
  function renderAblation(){
    const panel=$('#ablation-panel');if(!panel)return;const study=D.ablations.find(s=>s.id===selectedStudy),line=study.lines.find(l=>l.id===selectedLine)||study.lines.find(l=>l.status==='verified')||study.lines.find(l=>l.status==='running')||study.lines[0];selectedLine=line.id;const variants=line.variant_override||study.variants,hasMetrics=line.status==='verified'&&validMetrics(line.metrics,variants),state=line.status==='verified'&&!hasMetrics?'planned':line.status;
    $$('[data-study]').forEach(el=>el.setAttribute('aria-selected',String(el.dataset.study===study.id)));panel.setAttribute('aria-labelledby','study-tab-'+study.id);
    const table=variants.map(v=>`<tr><td>${esc(v.label)}</td><td><code>${math(v.tensor)}</code></td><td>${v.tokens===null?say('不适用','N/A'):fmt(v.tokens)}</td><td>${v.world_supervision===null?'—':v.world_supervision?say('保留','Retained'):say('关闭 / 无','Off / absent')}</td><td>${esc(v.control)}</td></tr>`).join('');
    const pending=`<div class="awaiting-card"><div>${badge(state)}<h4>${state==='running'?say('实验进行中，等待核验指标。','Experiment running. Metrics await verification.'):say('对照设计已定义。','Controlled comparison specified.')}</h4><p>${state==='running'?say('本研究线已启动，正在按列明的输入、预算与控制变量开展评测。实测指标待核验。','This study is underway under the specified inputs, budgets, and controls. Measurements await verification.'):say('输入、容量与训练预算已列明，待按匹配协议执行。','Inputs, capacity, and training budgets are specified. Execution under the matched protocol is pending.')}</p></div><div class="empty-metric"><span class="mono">${line.hardware?esc(line.hardware):say('匹配协议','MATCHED PROTOCOL')}</span><div class="metric-bracket">[ — ]</div><small>${state==='running'?'AWAITING VERIFIED DATA':'METRICS PENDING'}${line.x_values?'<br>'+esc(line.x_values.join(' / ')):''}</small></div></div>`;
    panel.innerHTML=`<div class="ablation-panel-heading"><div><span class="eyebrow">${esc(study.priority)}</span><h3>${esc(study.title)}</h3><p>${esc(study.description)}</p></div>${badge(study.status)}</div><div class="ablation-line-tabs" role="group" aria-label="${say('评测研究线','Evaluation study line')}">${study.lines.map(l=>`<button type="button" data-line="${esc(l.id)}" aria-pressed="${l.id===line.id}">${esc(l.label)}</button>`).join('')}</div>${hasMetrics?renderMetricChart(line.metrics,variants):pending}<div class="spec-title"><span>CONTROLLED VARIABLES</span><span>EXACT TENSOR INPUT / TOKEN BUDGET</span></div><div class="control-matrix-wrap"><table class="control-matrix"><thead><tr><th>${say('变体','Variant')}</th><th>${say('输入 / 操作','Input / operation')}</th><th>D tokens</th><th>${say('世界监督','World loss')}</th><th>${say('对照说明','Control')}</th></tr></thead><tbody>${table}</tbody></table></div><div class="matrix-controls"><p><strong>${say('固定变量','Held fixed')}</strong>${esc(study.controlled)}</p><p><strong>${say('解释边界','Interpretation')}</strong>${esc(study.caution)}</p></div>`;
    $$('[data-line]').forEach(button=>button.addEventListener('click',()=>{selectedLine=button.dataset.line;renderAblation();}));
  }
  if($('#ablation-tabs')){$('#ablation-tabs').innerHTML=D.ablations.map(study=>`<button type="button" role="tab" id="study-tab-${esc(study.id)}" data-study="${esc(study.id)}" aria-controls="ablation-panel" aria-selected="false">${esc(study.label)}</button>`).join('');$$('[data-study]').forEach(button=>button.addEventListener('click',()=>{selectedStudy=button.dataset.study;selectedLine=null;renderAblation();}));renderAblation();}
})();
