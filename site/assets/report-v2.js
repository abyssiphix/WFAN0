/* Classic script: no imports, fetch, fonts, or runtime network dependencies. */
(() => {
  'use strict';
  const $ = (s,root=document) => root.querySelector(s);
  const $$ = (s,root=document) => [...root.querySelectorAll(s)];
  const zh = document.documentElement.lang.startsWith('zh');
  const say = (z,e) => zh ? z : e;
  const text = value => value && typeof value === 'object' ? (value[zh?'zh':'en'] || value.en || value.zh || '') : (value ?? '');
  const esc = value => String(text(value)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base = new URL('../',document.currentScript.src);
  const asset = path => typeof path === 'string' && path.trim() ? new URL(path,base).href : null;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const clock=t=>`${String(Math.floor((Number.isFinite(t)?t:0)/60)).padStart(2,'0')}:${String(Math.floor((Number.isFinite(t)?t:0)%60)).padStart(2,'0')}`;
  const t=say, all=$$;
  const put = (s,v) => all(s).forEach(el=>{ el.textContent = v; });
  const fmt = (n,k=4) => n.toFixed(k);
  const group = (key,init,change) => {
    const buttons=all('[data-'+key+']');
    if (!buttons.length) return;
    const choose = v => {
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-'+key)===String(v))));
      change(v);
    };
    buttons.forEach(b=>b.addEventListener('click',()=>choose(b.getAttribute('data-'+key))));
    choose(init);
    return choose;
  };
  // Redirect older chapter bookmarks to the same subject in this edition.
  const oldSections={
    'resources':'discussion','lawam':'motivation','temporal':'action-query',
    'control-cycle':'execution-cycle','deployment':'time-lab','execution-prefix':'execution-progress',
    'representation':'world-model','allocation':'world-model','visual-memory':'world-model',
    'libero-frozen':'expert-training','per-family':'robospa-study','robospa-table':'robospa-study',
    'pot-replay':'results','generalization':'robot-evaluation','mechanism':'forecast-study',
    'command-protocol':'time-lab','family-means':'robospa-study','training':'joint-training',
    'velocity-field':'velocity-comparison','goal-intervention':'attention','replay-notes':'results',
    'endpoint-only':'endpoint-test','explanation':'architecture','flow-matching':'time-lab'
  };
  function restoreAnchor() {
    const fragment=location.hash.slice(1);
    if (!fragment || document.getElementById(fragment)) return;
    const key=Object.hasOwn(oldSections,fragment)?oldSections[fragment]:null;
    if(key) location.replace('#'+key);
  }
  restoreAnchor();
  window.addEventListener('hashchange',restoreAnchor);
  // Shared navigation and reading progress; no localStorage permission is required.
  $$('[data-language]').forEach(link => { link.dataset.baseHref=link.getAttribute('href'); });
  const languageLinks = () => $$('[data-language]').forEach(link=>link.setAttribute('href',link.dataset.baseHref+location.search+location.hash));
  languageLinks();window.addEventListener('hashchange',languageLinks);
  let progressFrame=0;
  const header=$('.site-header');
  const chaptersInNav=$$('.site-header nav a').map(link=>({link,section:document.getElementById(link.hash.slice(1))}));
  // Use the visible reading surface, including studies nested in a chapter.
  // Hit testing ignores the off-screen contents of closed disclosures.
  const lightSurfaces='.paper,.open-study.paper-inset,.paper-inset > .fold-body';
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
    if (!target) return;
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
  // A shared set of paths drives both the SVG and the compact disclosure list.
  const framework = $('#framework');
  if (framework) {
    const parts = $$('[data-flow]',framework);
    const layers = $$('[data-map-layer]',framework);
    const cards = $$('.map-small details',framework);
    const selectLayer = group('map-layer','all',name=>{
      framework.dataset.layer = name;
      for (const part of parts) {
        const included = part.dataset.flow.split(' ').includes(name);
        part.classList.toggle('is-muted',name !== 'all' && !included);
        part.classList.toggle('is-lit',name !== 'all' && included);
      }
      for (const card of cards) {
        if (!$('summary',card).classList.contains('is-muted')) card.open = true;
      }
    });
    $('.switches',framework).addEventListener('keydown',event=>{
      const current = layers.indexOf(event.target);
      if (current < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
      const last = layers.length - 1;
      const next = {
        ArrowLeft: current ? current - 1 : last,
        ArrowRight: current === last ? 0 : current + 1,
        Home: 0, End: last
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      layers[next].focus();
      selectLayer(layers[next].dataset.mapLayer);
    });
  }

  // Keep playback controls outside the image so the bottom two panels remain visible.
  function bindRecording(video,id,chapters=[],autoStart=false){
    const toggle=$('#'+id+'-play'), range=$('#'+id+'-progress'), expand=$('#'+id+'-expand');
    const time=$('#'+id+'-time');
    const timeLabel=t=>clock(t).replace(/^0/,'');
    const points=$('#'+id+'-points');
    if(points)points.innerHTML=chapters.map(c=>`<button type="button" data-replay-time="${c.time}" aria-controls="${video.id}"><span>${timeLabel(Math.round(c.time))}</span>${esc(c.label)}</button>`).join('');
    const marks=points?$$('button',points):[];
    const showTime=seconds=>{
      const label=timeLabel(seconds)+' / '+timeLabel(+range.max);
      range.setAttribute('aria-valuetext',label);
      time.textContent=label;
    };
    const refresh=()=>{
      const seconds=video.currentTime;
      range.value=seconds;
      showTime(seconds);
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
    range.addEventListener('input',()=>jump(+range.value));
    toggle.addEventListener('click',flip);
    video.addEventListener('click',()=>{if(!video.controls)flip();});
    ['loadstart','loadedmetadata','timeupdate','play','pause','seeked','ended'].forEach(event=>video.addEventListener(event,refresh));
    const screen = id === 'take' ? video.closest('figure') : video;
    const exitTitle=say('退出全屏','Exit full screen'), expandTitle=expand.textContent;
    if(!screen.requestFullscreen && !video.webkitEnterFullscreen)expand.hidden=true;
    expand.addEventListener('click',async()=>{
      if(document.fullscreenElement===screen) {
        await document.exitFullscreen();
        return;
      }
      try{
        if(screen.requestFullscreen)await screen.requestFullscreen();
        else video.webkitEnterFullscreen();
      }catch{video.controls=false;}
    });
    document.addEventListener('fullscreenchange',()=>{
      video.controls=document.fullscreenElement===video;
      expand.textContent=document.fullscreenElement===screen?exitTitle:expandTitle;
    });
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
  const take=$('#foresight-video'),heat=$('#heat-video');
  const clip={fps:25,encoding:{frames:886},
    chapters:[{"time":4,"label":{"zh":"左臂取碗","en":"Left grasp"}},{"time":15.2,"label":{"zh":"右臂接手","en":"Right arm"}},{"time":32.8,"label":{"zh":"最后落位","en":"Final placement"}}]};
  const seekTake=bindRecording(take,'take',clip.chapters,true);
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
      // Before loading, the preview shows the reference still rather than frame zero.
      if(!heat.readyState && heat.preload==='none'){
        seekTake(6.4);
      }else sync(heat,seekTake);
    });
    heat.addEventListener('play',()=>take.pause());
    take.addEventListener('play',()=>heat.pause());
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){take.pause();heat.pause();}
    });
  }
  group('lens','all',key=>{
    const crop=$('.heat-crop');
    crop.dataset.column=key;
    const left=key==='all'?0:128+Number(key)*488;
    crop.style.setProperty('--offset',(-100*left/1600)+'%');
    crop.style.setProperty('--zoom',(100*1600/480)+'%');
  });
  $('.heat-lens').hidden=false;
  const stills=$$('[data-still]');
  stills.forEach(button=>button.addEventListener('click',()=>seekHeat(Number(button.dataset.still))));
  const refreshStills=()=>stills.forEach(b=>b.setAttribute('aria-pressed',String(heat.paused && Math.abs(heat.currentTime-Number(b.dataset.still))<.02)));
  for(const event of ['seeked','play','pause','loadeddata']) heat.addEventListener(event,refreshStills);

  // Sample a second decoder only when the split view is visible. This keeps
  // the main playback position intact and works on local file URLs.
  const frameBox=$('#frames'),split=$('.frame-split'),divider=$('input',split);
  let sample,shot=4,focus=0;
  const renderPair=()=>{
    if(!sample || sample.seeking || sample.readyState<2 || !frameBox.open)return;
    ['#predicted','#observed'].forEach((id,row)=>{
      const ctx=$(id).getContext('2d');
      ctx.drawImage(sample,128+488*focus,64+278*row,480,270,0,0,480,270);
    });
    split.classList.add('ready');
  };
  const seekSample=()=>{
    if(!frameBox.open)return;
    if(!sample){
      sample=document.createElement('video');
      sample.playsInline=true;
      sample.muted=true;
      sample.preload='auto';
      sample.onloadedmetadata=()=>{sample.currentTime=shot;};
      sample.onseeked=renderPair;
      sample.onloadeddata=renderPair;
      sample.src=heat.src;
    }else if(sample.readyState>0 && sample.currentTime!==shot)sample.currentTime=shot;
    else renderPair();
  };
  frameBox.addEventListener('toggle',seekSample);
  group('shot','4',value=>{shot=Number(value); seekSample();});
  group('focus','0',value=>{focus=Number(value);renderPair();});
  divider.addEventListener('input',()=>split.style.setProperty('--split',divider.value+'%'));
  seekSample();

  const showcase = $('#showcase');
  if (showcase) {
    const drawer = showcase.closest('details');
    const video = $('#plate-video');
    const play = $('#plate-play');
    const expand = $('#plate-expand');
    const caption = showcase.querySelector('figcaption p');
    const gallery = new URL('assets/media/report-v2/',base);
    const descriptions = {
      '01-spatial-gain': [video.getAttribute('aria-label'),caption.textContent],
      '02-validation-windows': [
        t('每行一条示范，展示每个窗口的误差变化','Each row shows the change in error across a demonstration.'),
        t('在 T2，116 个有效窗口中有 114 个在高变化区域的预测误差降低。按全图计算，109 个窗口的误差降低。','At T2, high-change regions improve in 114 of the 116 windows with a matching observation. Full-frame error falls in 109 windows.')
      ],
      '03-posterior-reference': [
        t('全图预测与后验重建的误差降幅','Error reductions for forecasting and offline reconstruction.'),
        t('后验重建可以读取真实未来帧。以沿用当前特征为基线，WFAN0 仅用当时已有的信息，在 T2 就取得了后验重建误差降幅的 94.35%。','Offline reconstruction has access to the actual future frame. Relative to holding current features fixed, WFAN0 captures 94.35% of that reduction in error at T2 using only information available at prediction time.')
      ],
      '04-temporal-memory': [
        t('三个时刻的视觉预测共同引导连续动作','Three visual forecasts guide a sequence of actions.'),
        t('动作序列共享 T0、T1 和 T2 的视觉预测。与三个时刻都保留完整的空间细节相比，WFAN0 只需一半的视觉记忆 token。','The sequence shares forecasts for T0, T1 and T2. Compared with retaining full spatial detail at every horizon, WFAN0 needs half as many visual memory tokens.')
      ]
    };

    // Keep a single decoder. A closed drawer never requests a poster or clip.
    let selected, loaded;
    let inView = !('IntersectionObserver' in window);
    let animate = !motion.matches;
    const refresh = () => {
      play.classList.toggle('playing',!video.paused);
      play.title = video.paused ? t('播放动画','Play animation') : t('暂停动画','Pause animation');
      play.setAttribute('aria-label',play.title);
    };
    const sync = () => {
      if (!drawer.open || document.hidden || !inView) {
        video.pause();
        return;
      }
      if (selected !== loaded) {
        const hd = matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData;
        video.poster = selected + '.webp';
        video.src = selected + (hd ? '-1080.mp4' : '.mp4');
        loaded = selected;
      }
      if (animate) video.play().catch(refresh);
      else video.pause();
      refresh();
    };
    group('plate','01-spatial-gain',key=>{
      const [alt,description] = descriptions[key];
      video.setAttribute('aria-label',alt);
      caption.textContent = description;
      selected = new URL('board-'+parseInt(key,10)+t('-zh','-en'),gallery).href;
      sync();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{
        inView = entry.isIntersecting;
        sync();
      }).observe(video);
    }
    drawer.addEventListener('toggle',sync);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',()=>{ animate=!motion.matches; sync(); });
    const toggle = () => { animate=video.paused; sync(); };
    play.addEventListener('click',toggle);
    video.addEventListener('click',()=>{ if (!video.controls) toggle(); });
    const heatmap = $('#heat-video');
    heatmap?.addEventListener('play',()=>video.pause());
    video.addEventListener('play',()=>{ heatmap?.pause(); refresh(); });
    video.addEventListener('pause',refresh);
    video.addEventListener('error',()=>{
      if (video.src === loaded + '.mp4') {
        video.src = loaded + '-1080.mp4';
        sync();
      }
    });
    if (!video.requestFullscreen && !video.webkitEnterFullscreen) expand.hidden=true;
    expand.addEventListener('click',async()=>{
      video.controls=true;
      try {
        if (video.requestFullscreen) await video.requestFullscreen();
        else video.webkitEnterFullscreen();
      } catch { video.controls=false; }
    });
    document.addEventListener('fullscreenchange',()=>{ video.controls=document.fullscreenElement===video; });
    video.addEventListener('webkitendfullscreen',()=>{ video.controls=false; });
  }

  // Qualitative illustration. A phase changes the whole plan, independent
  // of the frame clock used for the robot recording.
  const cycle=$('#execution-cycle'), phButtons=$$('[data-phase]',cycle);
  const plan=$('.proposal',cycle), shape=plan.getAttribute('d');
  const cycleText=[
    t('用当前画面、任务指令和近期状态确定规划起点。','The latest view, instruction and recent states set the starting point.'),
    t('从同一份观测预测 T0、T1 和 T2，建立由近到远的视觉参照。','Forecast T0, T1 and T2 from the same observation for visual references at increasing distances in time.'),
    t('在流匹配的每一轮更新中，同时调整整段候选动作。','Each flow-matching update refines the entire candidate sequence together.'),
    t('控制器执行前段动作。远处的目标为前段运动提供方向。','The controller executes the first part. Later targets help shape this initial motion.'),
    t('以最新观测为起点，重算后续动作，让计划适应已经发生的变化。','Start from the latest observation and update the remaining motion to account for changes in the scene.')
  ];
  let phase=0, timer, redraw;
  const perturb=progress=>{
    const p=Math.max(0,1-progress);
    const sampleShape=pos=>{
      const pt=plan.getPointAtLength(plan.getTotalLength()*pos);
      return [pt.x,pt.y];
    };
    if(!perturb.ref)perturb.ref=Array.from({length:56},(_,i)=>sampleShape(i/55));
    return p===0 ? shape : perturb.ref.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+(y+p*(20*Math.sin(i*2.8)+13*Math.sin(i*5.1))).toFixed(2)).join('');
  };
  const showPhase=i=>{
    phase=i;
    cancelAnimationFrame(redraw);
    plan.setAttribute('d',shape);
    cycle.dataset.phase=phButtons[i].dataset.phase;
    phButtons.forEach((button,k)=>button.setAttribute('aria-pressed',String(k===i)));
    put('#phase-id','0'+(i+1)+' / 05');
    put('#phase-name',phButtons[i].textContent);
    put('#phase-desc',cycleText[i]);
    if(i===2 && !motion.matches){
      const started=performance.now();
      const refine=now=>{
        const progress=Math.min(1,Math.max(0,(now-started)/1650));
        plan.setAttribute('d',perturb(1-(1-progress)**2));
        if(progress<1)redraw=requestAnimationFrame(refine);
      };
      redraw=requestAnimationFrame(refine);
    }
  };
  const pauseCycle=()=>{
    clearInterval(timer);timer=null;
    put('#cycle-play',t('播放循环','Play cycle'));
    cycle.classList.remove('running');
  };
  phButtons.forEach((b,i)=>b.addEventListener('click',()=>{pauseCycle();showPhase(i);}));
  $('#cycle-play').addEventListener('click',()=>{
    if(timer){pauseCycle();return;}
    put('#cycle-play',t('暂停','Pause'));
    cycle.classList.add('running');
    showPhase((phase+1)%cycleText.length);
    timer=setInterval(()=>showPhase((phase+1)%cycleText.length),3100);
  });
  $('#cycle-step').addEventListener('click',()=>{pauseCycle(); showPhase((phase+1)%cycleText.length);});
  $('#cycle-reset').addEventListener('click',()=>{pauseCycle();showPhase(0);});
  if(window.IntersectionObserver)new IntersectionObserver(([e])=>{if(!e.isIntersecting)pauseCycle();}).observe(cycle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseCycle();});
  showPhase(0);

  group('series','2',key=>{
    const chart=$('#prefix-plot');
    chart.dataset.series=key;
    const line=$('.response-'+key,chart);
    line.parentElement.append(line);
    put('#later-share',['56.7%','59.5%','69.3%'][Number(key)]);
    put('#later-label',t('替换 T'+key+' 后，后半段的变化占比','Share of change in the second half after replacing T'+key));
  });
  const test=$('#endpoint-test'), initialCaption=$('#test-caption').textContent;
  const mse={endpoint:0.1410,full:0.1171};
  const reduction=fmt(100*(mse.endpoint-mse.full)/mse.endpoint,1);
  group('condition-choice','endpoint',key=>{
    const full=key==='full';
    test.dataset.condition=key;
    test.style.setProperty('--mse-ratio',mse[key]/mse.endpoint);
    put('#condition-mse',fmt(mse[key]));
    put('#condition-delta',full?'−'+reduction+'%':t('基准','Baseline'));
    put('#test-caption',full?t('补入 T0 和 T1 后，动作专家还能看到抵达终点前的变化。速度场误差降低了 '+reduction+'%。',
      'T0 and T1 show how the scene evolves before the endpoint. Velocity-field error falls by '+reduction+'%.'):initialCaption);
  });
})();
