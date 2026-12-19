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
  // Use the visible reading surface, including studies nested in a chapter.
  // Hit testing ignores the off-screen contents of closed disclosures.
  const lightSurfaces='.paper,.open-study.paper-inset,.notes-main,.method-appendix,.paper-inset > .fold-body';
  const surfaceSelector=lightSurfaces+',.dark,.dark-inset > .fold-body';
  const rootStyle=getComputedStyle(document.documentElement);
  const updateHeader=()=>{
    if(!header?.getBoundingClientRect)return;
    const edge=header.getBoundingClientRect().bottom;
    // Probe just inside the anchor clearance as well as below the sticky bar.
    const offset=parseFloat(rootStyle.getPropertyValue('--anchor-offset')) || 0;
    const y=Math.min(innerHeight-1,Math.max(edge,offset)+2);
    const surface=document.elementsFromPoint(innerWidth/2,y).find(node=>node.matches(surfaceSelector));
    header.classList.toggle('is-on-paper',!!surface?.matches(lightSurfaces));
    const readingLine=Math.max(edge+60,innerHeight*.23);
    chaptersInNav.forEach(({link,section})=>{
      const box=section?.getBoundingClientRect();
      link.classList.toggle('active',!!box&&box.top<=readingLine&&box.bottom>readingLine);
    });
  };
  const progress=()=>{progressFrame=0;updateHeader();const el=$('#reading-progress');if(!el)return;const full=document.documentElement.scrollHeight-innerHeight;el.style.width=`${full>0?clamp(scrollY/full*100,0,100):0}%`;};
  const queueProgress=()=>{if(!progressFrame)progressFrame=requestAnimationFrame(progress)};
  window.addEventListener('scroll',queueProgress,{passive:true});
  window.addEventListener('resize',queueProgress);
  window.addEventListener('pageshow',queueProgress);
  document.addEventListener('toggle',queueProgress,true);
  if(window.ResizeObserver)new ResizeObserver(queueProgress).observe(document.body);
  progress();
  const sectionsToReveal=$$('.reveal');
  let reveal;
  function showAnchor(event){
    const target=document.getElementById(location.hash.slice(1));
    if (location.hash && !target) return;
    const wasClosed=target?.closest('details:not([open])');
    if (target?.matches('details')) target.open=true;
    for(let parent=target?.parentElement;parent;parent=parent.parentElement){
      if(parent.matches('details'))parent.open=true;
    }
    if (wasClosed) requestAnimationFrame(()=>{
      if (target.id===location.hash.slice(1)) target.scrollIntoView({behavior:'instant',block:'start'});
    });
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

  const metricStrip=$('#core-metrics');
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

  const clock=t=>`${String(Math.floor((Number.isFinite(t)?t:0)/60)).padStart(2,'0')}:${String(Math.floor((Number.isFinite(t)?t:0)%60)).padStart(2,'0')}`;

  const ARCH={
    dual:{
      shape:'D · 384 × 1024',
      title:say('同一个动作，两种查询','Two queries for one action'),
      copy:say('以第 1 步为例，目标池按预定的 0.05 秒查询全部预测，得到 g₁。去噪过程中，g₁ 保持不变。每层门控把它加入去噪条件，调制第 1 步的动作特征。联合注意力再用更新后的特征发起查询，因此每轮可以读出不同的内容。','For the first action, the goal pool uses its scheduled time of 0.05 s to query all three forecasts. The resulting g₁ stays fixed. Each layer gates g₁ into the denoising condition, modulating the action features. Joint attention can then retrieve different content as those features change.'),
      formula:'Pool(D | S, H, tᵢ) → gᵢ   ·   Q(Aᵤ | cℓ,ᵢ) → [S, D, H, Aᵤ]',
      note:say('tᵢ 标记动作在序列中的计划时刻，u 标记流匹配的去噪进度。两条路径在动作专家内相互作用。','tᵢ locates the action in the plan. The flow variable u tracks denoising progress. Both paths interact inside the expert.'),
      link:'#readout-study',label:say('对照两条路径的实测权重','Compare the measured weights')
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
    h:{shape:'8 × 32 → 8 × 1024 · 1 layer / 4 heads',title:say('保留因果历史的控制上下文。','Control context from causal history.'),copy:say('最多 8 条观测状态覆盖名义 −0.7 秒至当前；状态打包至 32 维容器，并保留有效性掩码与回合重置。历史与动作流共享运动侧投影和前馈参数。','Up to eight observation-state entries span nominal −0.7s to the present, packed into a 32-D container with validity masks and episode resets. History and action streams share motor-side projections and feed-forward parameters.'),formula:'H = Transformer₁(Proj(state history) + PEtime, valid mask)'},
    bridge:{
      shape:'3 × 32 → 3 × 256 × 768',
      title:say('从时间桥到三组预测','From the bridge to three forecasts'),
      copy:say('时间桥用任务语义 S 和时距 τ 为 0.4、0.8、1.6 秒各预测一个 32 维潜动作。冻结的 LAM 解码器将同一份当前特征 C 与各自的潜动作 zτ 组合，得到三组未来特征 Pτ。','Given task semantics S and horizon τ, the bridge predicts a 32-dimensional latent action for each of 0.4, 0.8 and 1.6 seconds. A frozen LAM decoder combines the same current features C with each zτ to produce three future feature grids Pτ.'),
      formula:'zτ = Bridge(S, τ)   ·   Pτ = Decoder(C, zτ)',
      note:say('预测进入共享记忆 D 之后，未来目标池和联合注意力分别读取这份记忆。','The forecasts feed memory D. Both the goal pool and joint attention read from this memory.'),
      link:'#allocation',label:say('查看三个时距的网格','Explore the three grids')
    },
    act:{
      shape:'18 blocks · width 1024 · 8 heads · FFN 4096',
      title:say('以视觉预测为条件生成动作','Generating actions from visual forecasts'),
      copy:say('动作专家从高斯噪声出发，根据语义 S、动态记忆 D、历史 H 和每步的目标向量估计速度场。每次积分同时更新 32 个动作位置。经过 10 次 Euler 积分，模型得到完整动作块。','Starting from Gaussian noise, the expert estimates a velocity field conditioned on semantics S, dynamics D, history H and the goal vector for each command. Each update refines all 32 positions. Ten Euler steps produce the complete action chunk.'),
      formula:'vθ(Aᵤ, u | S, D, H, g₁:₃₂)   →   A₁:₃₂',
      note:say('动作时刻 tᵢ 决定目标查询中的时间编码。去噪进度 u 随积分更新，同一轮规划中的目标向量保持不变。','Command time tᵢ sets the time encoding in each goal query. Flow time u changes with integration while the goals stay fixed within the plan.'),
      link:'#time-queries',label:say('查看两种时间变量','How the two time variables work')
    }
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
    const note=$('#inspector-note');
    note.textContent=item.note || '';
    note.hidden=!item.note;
    const link=$('#inspector-evidence');
    if(link){
      link.href=item.link||'#representation';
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

  const colors = ['near','mid','far'].map(h=>'var(--horizon-'+h+')');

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
      [say('预测','Forecast'),1],
      [say('积分','Flow')+' ×'+flow,generated],
      [say('下发','Send')+' ×'+ticks,sentAll],
      [say('重规划','Replan'),replan]
    ];
    const play = $('#cycle-play'), description = $('#cycle-description');
    const show = (key,value)=>{ $(key).textContent=value; };
    const secs = n=>n.toFixed(3)+' s';
    show('#cycle-rounds',run.complete_plans+say(' 轮',' ROUNDS'));
    show('#cache-count',M.horizons.map(t=>'+'+t+' s').join('  ·  '));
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
          ? say('根据新的画面更新预测，重新规划双臂动作。','Update the forecasts from the new view and replan both arms.')
          : phase===1
            ? say('预测三个时刻的视觉特征，按动作时刻提取目标向量。','Forecast visual features at three horizons and extract a goal vector for each action time.')
            : phase<generated
              ? say('动作专家读取预测特征，同时更新整段双臂动作。','The action expert reads the forecasts and updates the full action sequence.')
              : say('动作块已生成。控制器按顺序下发指令。','The action chunk is ready. The controller sends commands in sequence.'));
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){$('#foresight-video')?.pause();stopCycle();}});motion.addEventListener('change',()=>{if(motion.matches){stopCycle();$$('.reveal').forEach(el=>el.classList.add('visible'));}});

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
    // Chapter timestamps can fall halfway between two frames on the range grid.
    if(id==='pot')range.addEventListener('keydown',event=>{
      const direction={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[event.key];
      if(!direction || event.altKey || event.ctrlKey || event.metaKey)return;
      event.preventDefault();
      jump(clamp(video.currentTime+direction*Number(range.step),0,Number(range.max)));
    });
    toggle.addEventListener('click',flip);
    video.addEventListener('click',()=>{if(!video.controls)flip();});
    ['loadstart','loadedmetadata','timeupdate','play','pause','seeked','ended'].forEach(event=>video.addEventListener(event,refresh));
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
  function selectHorizon(k){
    if(!$('#feature-grid')) return;
    const grid=M.grids[k];
    const panel=$('#feature-grid');
    panel.style.setProperty('--grid',grid);
    panel.style.color=colors[k];
    panel.innerHTML='<span></span>'.repeat(grid*grid);
    $('#feature-grid-shape').textContent=`+${M.horizons[k].toFixed(1)} s · ${grid} × ${grid} · ${M.tokens[k]} tokens`;
    $$('[data-horizon]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.horizon)===k)));
    $('#feature-readout-title').textContent=k===2?
      say('终点保留完整空间网格','Full spatial detail at the endpoint'):
      say('近期和中期采用空间池化','Spatial pooling at the first two horizons');
    $('#feature-readout-copy').textContent=k===2?
      say('1.6 秒的预测保留 16 × 16 的完整网格，为动作块末端提供 256 个空间位置。','At 1.6 s the full 16 × 16 grid supplies 256 spatial positions for the end of the action chunk.'):
      say('当前特征与预测特征分别池化到 8 × 8，每个时距保留 64 个空间位置。','Current and predicted features are each pooled to 8 × 8, retaining 64 spatial positions per horizon.');
    $('#feature-media-note').textContent=say('每个方格对应一个动态 token，空间和时距编码标记它的位置与预测时间。','Each cell corresponds to a dynamic token. Spatial and horizon encodings mark its location and forecast time.');
  }
  $$('[data-horizon]').forEach(el=>el.addEventListener('click',()=>selectHorizon(Number(el.dataset.horizon))));selectHorizon(0);

  if($('#libero-board')){
    const L=D.libero;
    $('#libero-board').innerHTML=`<div class="result-score">
      <span class="eyebrow">LIBERO / ${say('一套策略 · 四个套件','ONE POLICY · FOUR SUITES')}</span>
      <div class="big-score">${fmt(L.success_percent)}<span>%</span></div>
      <p>${fmt(L.successes)} / ${fmt(L.episodes)} ${say('评测回合','evaluation episodes')}</p>
      <div class="protocol-badges">
        <span>${L.tasks} ${say('项任务','tasks')}</span>
        <span>${say('每项 '+L.episodes_per_task+' 局',L.episodes_per_task+' episodes per task')}</span>
        <span>${say('每轮执行 '+L.execute_steps+' 步',L.execute_steps+' actions per cycle')}</span>
      </div></div>
      <div class="suite-list">${L.suites.map(row=>`<div class="suite-row"><div class="suite-heading"><span>${esc(row.label)}</span><strong>${fmt(row.success_percent)}%</strong></div><div class="suite-track"><i style="--value:${row.success_percent}%"></i></div><small>${row.successes} / ${row.episodes}</small></div>`).join('')}</div>`;
  }
  const estimate=(row,decimals=4)=>({
    value:fmt(row.estimate,{decimals}),
    interval:row.ci95.map(v=>fmt(v,{decimals})).join(', ')
  });
  function evidenceTable(headers,rows){
    const header=headers.map(h=>`<th scope="col">${math(h)}</th>`).join('');
    const body=rows.map(([name,...metrics])=>{
      const cells=metrics.map(({value,interval},i)=>`<td>
        <span class="metric-label" aria-hidden="true">${math(headers[i+1])}</span>
        <span class="metric-estimate">${esc(value)}<small>[${esc(interval)}]</small></span>
      </td>`).join('');
      return `<tr><th scope="row">${esc(name)}</th>${cells}</tr>`;
    }).join('');
    return `<div class="evidence-table-wrap"><table class="evidence-table">
      <thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function renderZ1Evidence(){
    const z=D.step12000;if(!z)return '';
    const rows=z.z1.dense;
    const prediction=evidenceTable(
      [say('时距与有效窗口','Horizon and sample size'),say('基线 MSE','Baseline MSE'),say('预测 MSE','Forecast MSE'),say('MSE 降幅 (%)','MSE drop (%)'),say('余弦相似度','Cosine similarity')],
      rows.map(r=>[`+${r.horizon.toFixed(1)} s · ${r.valid_windows} ${say('个窗口','windows')}`,estimate(r.current_mse,5),estimate(r.causal_mse,5),estimate(r.reduction,2),estimate(r.causal_cosine,3)])
    );
    const posterior=evidenceTable(
      [say('时距','Horizon'),say('后验重建 MSE','Reconstruction MSE'),say('余弦相似度','Cosine similarity')],
      rows.map(r=>[`+${r.horizon.toFixed(1)} s`,estimate(r.posterior_mse,5),estimate(r.posterior_cosine,3)])
    );
    return `<div class="evidence-detail">
      <h4>${say('三个时距的特征预测误差','Feature prediction at three horizons')}</h4>
      <p>${say('以当前特征 C 作为基线，按时距比较预测特征与实测未来特征。8 条示范等权，方括号表示按示范配对重采样得到的 95% 置信区间。','We compare forecasts with observed future features at each horizon, using current features C as the baseline. Each of the eight demonstrations has equal weight. Brackets show 95% confidence intervals from paired resampling of demonstrations.')}</p>
      ${prediction}
      <h4>${say('LAM 后验重建','LAM posterior reconstruction')}</h4>
      <p>${say('预测时，时间桥根据任务语义和时距估计潜动作。后验重建时，LAM 编码器从当前帧和真实未来帧提取潜动作。两种潜动作通过同一解码器还原为视觉特征。','For forecasting, the time bridge estimates the latent action from task semantics and the horizon. For reconstruction, the LAM encoder infers it from the current and observed future frames. The same decoder maps each latent action to visual features.')}</p>
      ${posterior}
    </div>`;
  }
  function renderZ2Evidence(){
    const z=D.step12000;if(!z)return '';
    const segments=z.temporal_deterioration;
    const conditions={
      normal:say('完整 WFAN0','Full WFAN0'),
      erase_future:say('替换全部预测','Replace all forecasts'),
      zero_d:say('动态流 D 置零','Zero dynamics stream D'),
      mask_04:say('仅替换 0.4 秒预测','Replace only 0.4 s'),
      mask_08:say('仅替换 0.8 秒预测','Replace only 0.8 s'),
      mask_16:say('仅替换 1.6 秒预测','Replace only 1.6 s'),
      no_explicit_diff:say('显式差分置零','Zero explicit difference')
    };
    const actionErrors=evidenceTable(
      [say('输入条件','Input condition'),say('动作 RMSE','Action RMSE'),say('动作 MAE','Action MAE')],
      segments.rows.map(id=>[conditions[id],estimate(z.z2[id].action_rmse,5),estimate(z.z2[id].action_mae,5)])
    );
    const byPosition=evidenceTable(
      ['Δ RMSE',...segments.bins.map(([a,b])=>say('第 '+a+'–'+b+' 步','Positions '+a+'–'+b))],
      segments.rows.map((id,i)=>[conditions[id],...segments.values[i].map((v,j)=>estimate({estimate:v,ci95:segments.ci95[i][j]},5))])
    );
    return `<div class="evidence-detail">
      <h4>${say('动态输入与动作误差','Dynamic inputs and action error')}</h4>
      <p>${say('替换一个时距时，只把该时距的预测换成当前特征，保留其余时距和空间布局。将 D 置零则同时移除动态流中的当前特征、预测和差分。','A single-horizon replacement substitutes current features for that forecast, preserving the other horizons and the spatial layout. Zeroing D removes current features, forecasts and differences from the dynamics stream together.')}</p>
      <details class="evidence-more"><summary>${say('七种输入条件下的动作误差与分段变化','Action errors by input condition and position range')}</summary>
        <p>${say('在 128 个窗口内，用训练时的归一化坐标计算 12 个有效维度上的动作误差，跳过填充位置。','We compute action errors across 128 windows in normalized training coordinates, using the 12 valid dimensions and excluding padded positions.')}</p>
        ${actionErrors}
        <p>${say('按动作位置分段后，分别计算干预相对完整模型的 RMSE 变化。负值表示该段的动作更接近示范。','For each range of action positions, we subtract the full model’s RMSE from the intervention RMSE. Negative values indicate a closer match to the demonstration.')}</p>
        ${byPosition}
      </details>
    </div>`;
  }
  $$('[data-step12000-summary]').forEach(el=>{
    el.innerHTML=`<p>${say('SO-101 · 8 条留出示范 · 离线评测','SO-101 · 8 held-out demonstrations · Offline evaluation')}</p>${renderZ1Evidence()}${renderZ2Evidence()}`;
  });
  // Use the same held-out estimates for the main figure and appendix.
  function renderForecastAccuracy(){
    const z=D.step12000;if(z?.status!=='verified')return '';
    const rows=z.z1.dense,axisMax=40,percent=v=>fmt(v,{decimals:2});
    const bars=rows.map(r=>`<div class="forecast-row" data-horizon="${r.horizon}"><span class="forecast-horizon">+${r.horizon.toFixed(1)}s</span><div class="forecast-plot"><div class="forecast-rail"><span class="forecast-fill" style="width:${r.reduction.estimate/axisMax*100}%"></span><span class="forecast-ci" style="left:${r.reduction.ci95[0]/axisMax*100}%;width:${(r.reduction.ci95[1]-r.reduction.ci95[0])/axisMax*100}%" aria-hidden="true"></span></div><small>95% CI [${r.reduction.ci95.map(percent).join(', ')}]%</small></div><strong class="forecast-value">${percent(r.reduction.estimate)}<span>%</span></strong></div>`).join('');
    const cosineCells=key=>rows.map(r=>`<div><strong>${fmt(r[key].estimate,{decimals:3})}</strong><small>95% CI [${r[key].ci95.map(v=>fmt(v,{decimals:3})).join(', ')}]</small></div>`).join('');
    return `<div class="forecast-card">
      <div class="showcase-evidence-heading"><div>
        <span class="eyebrow">SO-101 · DINOv3</span>
        <h3>${say('三个时距的预测误差降幅','Forecast error reduction by horizon')}</h3>
        <p>${say('在每个时距，比较 WFAN0 与沿用当前特征 C 两种方法预测未来特征的均方误差。','At each horizon we compare the MSE of WFAN0 forecasts against carrying current features C forward.')}</p>
      </div></div>
      <div class="forecast-chart" role="group" aria-label="${say('三个时距的特征误差降幅与 95% 置信区间，横轴 0 至 40%','Feature error reductions and 95% confidence intervals across three horizons, on a 0 to 40 percent scale')}">
        <div class="forecast-chart-label"><span>${say('特征 MSE 降幅 · 越高越好','Feature MSE reduction · higher is better')}</span><span>${say('横线表示 95% 置信区间','Whiskers show 95% confidence intervals')}</span></div>
        ${bars}
        <div class="forecast-axis" aria-hidden="true"><span>0%</span><span>10%</span><span>20%</span><span>30%</span><span>40%</span></div>
      </div>
      <div class="forecast-cosines">
        <div class="cosine-head"><span>${say('特征余弦相似度','Feature cosine similarity')}</span>${rows.map(r=>`<span>+${r.horizon.toFixed(1)}s</span>`).join('')}</div>
        <div class="cosine-row causal-cosines"><div><b>${say('WFAN0 预测','WFAN0 forecast')}</b><small>${say('使用当前与历史观测','Uses current and past observations')}</small></div>${cosineCells('causal_cosine')}</div>
        <div class="cosine-row posterior-cosines"><div><b>${say('LAM 后验重建','LAM posterior reconstruction')}</b><small>${say('使用当前帧和真实未来帧','Uses the current and observed future frames')}</small></div>${cosineCells('posterior_cosine')}</div>
      </div>
      <div class="forecast-footnote"><a class="text-link" href="#step12000-audit">${say('查看各时距的误差与置信区间','View error estimates and intervals by horizon')} <span aria-hidden="true">↗</span></a></div>
    </div>`;
  }
  $$('[data-forecast-accuracy]').forEach(el=>{el.innerHTML=renderForecastAccuracy();});
})();
