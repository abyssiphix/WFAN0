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
  const statusName = s => ({verified:say('已核对','Verified'),running:say('进行中','Running'),planned:say('待执行','Planned')})[s] || say('待执行','Planned');
  const badge = s => `<span class="status-badge ${['verified','running','planned'].includes(s)?s:'planned'}">${statusName(s)}</span>`;
  const fmt = value => Number.isFinite(value) ? new Intl.NumberFormat(zh?'zh-CN':'en-US',{maximumFractionDigits:2}).format(value) : '—';
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));

  // Shared navigation and reading progress; no localStorage permission is required.
  $$('[data-language]').forEach(link => { link.dataset.baseHref=link.getAttribute('href'); });
  const languageLinks = () => $$('[data-language]').forEach(link=>link.setAttribute('href',link.dataset.baseHref+location.hash));
  languageLinks();window.addEventListener('hashchange',languageLinks);
  let progressFrame=0;
  const progress=()=>{progressFrame=0;const el=$('#reading-progress');if(!el)return;const full=document.documentElement.scrollHeight-innerHeight;el.style.width=`${full>0?clamp(scrollY/full*100,0,100):0}%`;};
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

  // Video availability is checked by media metadata, never by fetch/file probing.
  const video=$('#demo-video');
  const visibleVideos=D.videos.filter(v=>v.enabled!==false);
  const fallbackVideo=visibleVideos.find(v=>v.id==='latent_five_bowls' && v.src) || visibleVideos.find(v=>v.src);
  let activeVideo=null,manualVideoSelection=false,videoVisible=true,videoStarted=false,resumeOnVisible=false;
  const clock=t=>`${String(Math.floor((Number.isFinite(t)?t:0)/60)).padStart(2,'0')}:${String(Math.floor((Number.isFinite(t)?t:0)%60)).padStart(2,'0')}`;
  function updateTransport(){
    if(!video)return;
    $('#video-play').textContent=video.paused?say('播放','Play'):say('暂停','Pause');
    $('#video-clock').textContent=`${clock(video.currentTime)} / ${clock(video.duration)}`;
    $('#video-mute').textContent=activeVideo?.audio===false?say('无音轨','No audio'):(video.muted?say('开启声音','Unmute'):say('静音','Mute'));
    $('#video-mute').disabled=activeVideo?.audio===false;
    const chapters=activeVideo?.chapters || [];let index=-1;chapters.forEach((c,i)=>{if(video.currentTime>=c.time-.06)index=i;});
    $$('[data-chapter]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.chapter)===index)));
  }
  function showVideo(item,{manual=false,autoplay=true}={}){
    if(!video || !item)return;if(manual)manualVideoSelection=true;
    activeVideo=item;video.pause();videoStarted=false;resumeOnVisible=false;
    $$('[data-video]').forEach(el=>el.setAttribute('aria-selected',String(el.dataset.video===item.id)));
    $('#video-stage').setAttribute('role','tabpanel');$('#video-stage').setAttribute('aria-labelledby','video-tab-'+item.id);
    $('#video-caption-title').textContent=text(item.setting);$('#video-caption').textContent=text(item.caption);
    const hud=[];if(item.autonomous===true)hud.push('NO TELEOPERATION');
    if(item.chunk)hud.push(`${item.protocol_verified?'':say('配置默认 ','POLICY DEFAULT ')}H${item.chunk} · EXEC ${item.execute}`);
    if(item.src)hud.push(say('播放器 1×','PLAYER 1×'));
    $('#video-hud').innerHTML=hud.map(v=>`<span>${esc(v)}</span>`).join('');
    const available=Boolean(item.src);video.hidden=!available;$('#video-placeholder').hidden=available;$('#video-controls').hidden=!available;
    $('#video-chapter-note').textContent=available?text(item.chapter_note || ''):'';
    $('#video-protocol').textContent=text(item.protocol_note || item.caption);
    $('#video-chapters').innerHTML=(item.chapters || []).map((chapter,i)=>`<button type="button" data-chapter="${i}" aria-pressed="false">${esc(chapter.label)} <span class="mono">${clock(chapter.time)}</span></button>`).join('');
    $$('[data-chapter]').forEach(button=>button.addEventListener('click',()=>{const target=item.chapters[Number(button.dataset.chapter)].time;if(Number.isFinite(video.duration))video.currentTime=clamp(target,0,Math.max(0,video.duration-.01));updateTransport();}));
    if(!available){video.removeAttribute('src');video.load();$('#placeholder-status').textContent=`${statusName(item.status)} · ${text(item.setting)}`;$('#placeholder-title').textContent=text(item.placeholder || item.title);$('#placeholder-copy').textContent=text(item.caption);return;}
    $('#video-prev-frame').disabled=!Number.isFinite(item.fps);$('#video-next-frame').disabled=!Number.isFinite(item.fps);
    if(item.poster)video.poster=asset(item.poster);else video.removeAttribute('poster');
    video.src=asset(item.src);video.playbackRate=1;video.load();
    if(autoplay && !motion.matches && videoVisible){videoStarted=true;video.play().catch(()=>{});}updateTransport();
  }
  if(video){
    $('#video-tabs').innerHTML=visibleVideos.map(item=>`<button type="button" role="tab" id="video-tab-${esc(item.id)}" data-video="${esc(item.id)}" aria-controls="video-stage" aria-selected="false"><span>${esc(item.short)}</span>${badge(item.status)}</button>`).join('');
    $$('[data-video]').forEach(button=>button.addEventListener('click',()=>showVideo(visibleVideos.find(item=>item.id===button.dataset.video),{manual:true})));
    $('#video-fallback').addEventListener('click',()=>showVideo(fallbackVideo,{manual:true}));
    $('#video-play').addEventListener('click',()=>{if(video.paused)video.play().catch(()=>{});else video.pause();});
    $('#video-mute').addEventListener('click',()=>{video.muted=!video.muted;updateTransport();});
    const frame=direction=>{if(!Number.isFinite(activeVideo?.fps)||!Number.isFinite(video.duration))return;video.pause();video.currentTime=clamp(video.currentTime+direction/activeVideo.fps,0,Math.max(0,video.duration-1/activeVideo.fps));updateTransport();};
    $('#video-prev-frame').addEventListener('click',()=>frame(-1));$('#video-next-frame').addEventListener('click',()=>frame(1));
    ['timeupdate','loadedmetadata','pause','play','volumechange','seeked'].forEach(event=>video.addEventListener(event,updateTransport));
    video.addEventListener('play',()=>{videoStarted=true;$('#foresight-video')?.pause();});
    video.addEventListener('error',()=>{if(activeVideo && activeVideo.id!==fallbackVideo?.id){showVideo(fallbackVideo);$('#video-chapter-note').textContent=say('所选素材暂不可用，已切换到现有自主执行视频。','Selected media is unavailable; showing the available autonomous rollout.');}else{video.hidden=true;$('#video-placeholder').hidden=false;$('#video-controls').hidden=true;$('#placeholder-status').textContent='MEDIA';$('#placeholder-title').textContent=say('等待可读取的视频文件','Awaiting readable video media');$('#placeholder-copy').textContent=say('请核对共享数据中的视频路径和本地文件。','Check the media path and local file in the shared report data.');}});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{videoVisible=entries[0].isIntersecting;if(!videoVisible){resumeOnVisible=!video.paused;video.pause();}else if((!videoStarted || resumeOnVisible) && activeVideo?.src && !motion.matches){videoStarted=true;resumeOnVisible=false;video.play().catch(()=>{});}},{threshold:.15}).observe(video);
    showVideo(fallbackVideo);
    // Prefer a real clip only AFTER successful metadata loading; the available clip stays visible meanwhile.
    visibleVideos.filter(item=>item.preferred && item.src && item.id!==fallbackVideo?.id).forEach(item=>{const probe=document.createElement('video');probe.preload='metadata';probe.muted=true;probe.addEventListener('loadedmetadata',()=>{if(!manualVideoSelection)showVideo(item);probe.removeAttribute('src');probe.load();},{once:true});probe.addEventListener('error',()=>{probe.removeAttribute('src');probe.load();},{once:true});probe.src=asset(item.src);});
  }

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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){video?.pause();$('#foresight-video')?.pause();stopScan();stopCycle();}});motion.addEventListener('change',()=>{if(motion.matches){video?.pause();stopScan();stopCycle();$$('.reveal').forEach(el=>el.classList.add('visible'));}});

  // The companion player always shows the supplied +0.8s overlay; other horizons show structure only.
  const foresightVideo=$('#foresight-video');
  if(foresightVideo && fallbackVideo?.src){foresightVideo.src=asset(fallbackVideo.src);if(fallbackVideo.poster)foresightVideo.poster=asset(fallbackVideo.poster);foresightVideo.addEventListener('play',()=>video?.pause());if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)foresightVideo.pause();},{threshold:.15}).observe(foresightVideo);}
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
  window.WFAN_REPORT_RENDER={validMetrics,renderMetricChart};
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
