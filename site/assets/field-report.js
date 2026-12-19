// The report runs from disk as well as GitHub Pages. Use only bundled media and report-data.js.
(() => {
  'use strict';
  const data = window.WFAN_REPORT_DATA;
  const base = new URL('../',document.currentScript.src);
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (z,e) => zh ? z : e;
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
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
  const model=data.model, z=data.step12000;
  const frames=z.visualization.reviewed_frames, horizons=model.horizons, dense=z.z1.dense;
  const tokens=model.tokens.reduce((a,b)=>a+b,0);
  const grid=Math.max(...model.grids), full=grid*grid*horizons.length;
  const gain=fmt(dense.at(-1).reduction.estimate,2)+'%';
  put('#stat-horizons',horizons.join(' / ')+' s');
  put('#stat-memory',tokens+' tokens');
  put('#stat-saving','−'+fmt(100*(1-tokens/full),0)+'% '+t('相比','vs.')+' '+horizons.length+' × '+grid+'²');
  put('#stat-readout',model.chunk+t(' 步',' steps'));
  put('#stat-reduction','−'+gain);
  put('[data-far-gain]',gain);
  put('#stat-libero',data.libero.success_percent+'%');
  put('[data-valid-windows]',dense.map(d=>d.valid_windows).join(' / '));
  all('[data-mse]').forEach(e=>{e.textContent=[dense[0],dense.at(-1)].map(r=>fmt(r[e.dataset.mse].estimate)).join(t(' 增至 ',' to '));});
  all('[data-mask]').forEach(e=>{e.textContent=fmt(z.z2[e.dataset.mask].action_mae.estimate);});

  // The December report and the earlier archive used different L3 bowl rollouts.
  const study = data.report_study;
  const hot = study.so101_hot_region;
  const far = dense.find(d=>d.horizon===hot.horizon_s);
  const share = hot.patches/hot.total_patches;
  const quiet = (all,active) => fmt((all-share*active)/(1-share),5);
  put('[data-study="region-share"]',fmt(100*share*hot.copy_mse/far.current_mse.estimate,2)+'%');
  put('[data-study="quiet-copy"]',quiet(far.current_mse.estimate,hot.copy_mse));
  put('[data-study="quiet-prediction"]',quiet(far.causal_mse.estimate,hot.prediction_mse));

  const pilot=study.so101_pilot;
  const handoverDrop=fmt(100*(1-pilot.wfan.handover_p50/pilot.pi05.handover_p50),1)+'%';
  put('#stat-handover','−'+handoverDrop);
  put('[data-handover-gap]',handoverDrop);
  put('[data-inference-gap]',fmt(pilot.wfan.inference_ms-pilot.pi05.inference_ms,0));
  if ($('#pilot-chart')) {
    const measures=[
      ['handover_p50',t('跨轮首目标差 P50','Target change, P50'),4,''],
      ['handover_p95',t('跨轮首目标差 P95','Target change, P95'),4,''],
      ['inference_ms',t('模型推理 P50','Inference, P50'),0,' ms'],
      ['frame_age_ms',t('取像至首次下发 P50','Frame to first command, P50'),0,' ms'],
      ['request_interval_s',t('相邻请求间隔 P50','Request interval, P50'),3,' s']
    ];
    const pilotSeries=[['wfan','WFAN0'],['pi05','π₀.₅']];
    const targetMax=Math.max(...pilotSeries.flatMap(([key])=>[pilot[key].handover_p50,pilot[key].handover_p95]));
    const inferenceMax=Math.max(...pilotSeries.map(([key])=>pilot[key].inference_ms));
    const pilotValue=([key,,k,unit],name)=>fmt(pilot[name][key],k)+unit;
    $('#pilot-metrics').innerHTML=measures.map(row=>
      `<tr><th scope="row">${row[1]}</th>${pilotSeries.map(([name])=>`<td>${pilotValue(row,name)}</td>`).join('')}</tr>`
    ).join('');
    $('#pilot-chart').innerHTML=measures.slice(0,3).map(row=>{
      const [key,label]=row;
      const max=key==='inference_ms'?inferenceMax:targetMax;
      return `<div class="pilot-measure" data-metric="${key}"><div class="pilot-name">${label}</div>
        ${pilotSeries.map(([name,title])=>`<div class="pilot-value ${name}"><span>${title}</span>
          <i aria-hidden="true"><b style="width:${100*pilot[name][key]/max}%"></b></i>
          <strong>${pilotValue(row,name)}</strong></div>`).join('')}</div>`;
    }).join('');
  }

  const mse=study.libero_intervention.mse;
  const labels={
    full:t('完整输入','Full input'),
    endpoint:t('仅 1.6 秒终点','1.6 s endpoint only'),
    zero_d:t('视觉转移 D 置零','Zero visual stream D'),
    no_semantic_language:t('关闭直接语言输入','Mask direct language'),
    no_bridge_language:t('关闭桥中语言输入','Mask bridge language'),
    no_language:t('两条语言路径都关闭','Mask both paths'),
    no_goal_pool:t('关闭逐动作读取','Disable timed readout')
  };
  const tests={
    time:[['full','endpoint','zero_d'],
      t('只留终点时，专家仍能看到远端目标。把 D 置零还会一起移除当前画面和显式差分，因而两种干预测量的范围不同。',
        'The endpoint test retains the distant goal. Setting D to zero also removes the current features and their explicit differences, making it a broader intervention.')],
    language:[['full','no_semantic_language','no_bridge_language','no_language'],
      t('单独屏蔽动作专家的直接语言输入，比只屏蔽时间桥中的语言输入带来更大的误差增量。同时屏蔽两条路径时误差最高。若要检验策略对指令语义的依赖，还需控制场景布局，改变指令并记录目标选择。',
        'Masking direct language input to the action expert increases error more than masking language in the temporal bridge alone. Masking both yields the highest error. A test of instruction following would hold scene layout fixed, vary the instruction and record target selection.')],
    readout:[['full','no_goal_pool','endpoint'],
      t('关闭逐动作读取后，专家仍能通过联合注意力访问三个预测。它的误差略低于完整输入。仅保留终点则同时改变可见时刻和 token 数量。',
        'Without the timed lookup, joint attention still sees all three forecasts. Error is slightly lower than with the full model. Keeping just the endpoint changes both the visible horizons and the token count.')]
  };
  group('ablate','time',key=>{
    const [conditions,explanation]=tests[key];
    const scale=Math.max(...Object.values(mse));
    $('#input-readout').innerHTML=conditions.map(id=>
      `<div class="test-line${id==='full'?' reference':''}"><span>${labels[id]}</span><i aria-hidden="true" style="--measure:${100*mse[id]/scale}%"></i><b>${fmt(mse[id])}</b></div>`
    ).join('')+`<p>${explanation}</p>`;
  });

  const families=study.robospa.rows;
  const diff=(row,i)=>row.wfan[i]-row.pi05[i];
  const l3=study.robospa.level_order.indexOf('L3');
  put('#stat-families',families.filter(row=>diff(row,l3)>0).length+' / '+families.length);
  const signed=(n,k=0)=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n),k);
  const levelCell=(row,i)=>{
    const level=study.robospa.level_order[i], delta=diff(row,i);
    const label=zh?row.task.zh:row.task.en;
    return `<div class="family-cell">
      <span class="family-level">${level}</span>
      <div class="family-bars">${['wfan','pi05'].map((name,j)=>
        `<div><span class="study-sr">${label} ${level} ${j?'π₀.₅':'WFAN0'} </span><i aria-hidden="true" style="--measure:${row[name][i]}%"></i><span>${row[name][i]}%</span></div>`).join('')}</div>
      <b class="${delta>0?'ahead':'behind'}">${signed(delta)}<span class="study-sr"> ${t('个百分点','pp')}</span></b>
    </div>`;
  };
  group('cohort','all',filter=>{
    const rows=families.filter(row=>filter==='all'||(diff(row,0)>0&&(filter==='l3'||diff(row,1)>0)));
    const mean=i=>rows.reduce((s,row)=>s+diff(row,i),0)/rows.length;
    $('#family-summary').innerHTML=`<span>${t(`${rows.length} 项等权平均差值`,`Mean gaps · ${rows.length} families`)}</span>
      <strong>L3 ${signed(mean(0),2)} ${t('个百分点','pp')}</strong><strong>L5 ${signed(mean(1),2)} ${t('个百分点','pp')}</strong>`;
    $('#family-rows').innerHTML=rows.map(row=>
      `<div class="family-row"><div class="family-task">${zh?row.task.zh:row.task.en}</div>${levelCell(row,0)}${levelCell(row,1)}</div>`
    ).join('');
  });

  const showcase = $('#showcase');
  if (showcase) {
    const drawer = showcase.closest('details');
    const video = $('#plate-video');
    const play = $('#plate-play');
    const expand = $('#plate-expand');
    const caption = showcase.querySelector('figcaption p');
    const gallery = new URL('assets/media/showcase/',base);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const descriptions = {
      '01-spatial-gain': [video.getAttribute('aria-label'),caption.textContent],
      '02-validation-windows': [
        t('8 条示范的逐窗结果，114 个窗口改善，2 个变差','Window results across eight demonstrations. Error fell in 114 windows and rose in two.'),
        t('提前 1.6 秒时，128 个窗口中有 12 个缺少对应的未来帧。在其余 116 个窗口中，高变化区域有 114 个误差降低，2 个升高。全图有 109 个改善。多个窗口来自同一条示范，不能把这个比例解读为真机任务成功率。',
          'At 1.6 s, 12 of 128 windows lack a future frame. Error fell in the high-change patches of 114 of the 116 valid windows and rose in two. Full-frame error fell in 109. These windows share eight demonstrations and do not measure robot task success.')
      ],
      '03-posterior-reference': [
        t('对比沿用当前特征、因果预测与可见真实未来的后验重建','Full-frame MSE for fixed features, causal forecasts and reconstruction with the future frame.'),
        t('提前 1.6 秒时，WFAN0 仅用当时可得的信息预测，全图特征均方误差为 0.19418。能看到真实未来帧的后验重建为 0.18955。以沿用当前特征为基线，预测获得了后验重建误差降幅的 94.35%。',
          'At 1.6 s, forecasting from available observations yields a full-frame MSE of 0.19418. Reconstruction with the actual future frame yields 0.18955. Relative to holding features fixed, forecasting achieves 94.35% of the error reduction of reconstruction.')
      ],
      '04-temporal-memory': [
        t('32 个动作位置查询三个时距的视觉记忆','Thirty-two action positions query memory at three forecast horizons.'),
        t('图中连线表示 32 个动作位置按执行时刻查询共享的视觉记忆。0.4、0.8 和 1.6 秒分别使用 64、64 和 256 个 token，共 384 个，比三个完整网格少 50%。',
          'The 32 action positions query shared memory by execution time. The 0.4, 0.8 and 1.6 s grids contain 64, 64 and 256 tokens. Their total of 384 halves the token count versus three full grids. Lines illustrate access.')
      ],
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
      selected = new URL(key + t('-zh','-en'),gallery).href;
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
    // Only the neighboring heatmap can share the viewport with this gallery.
    // A delayed play event from the cover must not stop a direct #showcase visit.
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

  // The pot views share one timeline. Bowl stacking is a separate episode.
  const pot=$('#pot-video');
  if (pot && data.pot_replay) {
    const title=$('#pot-title'), reading=$('#pot-reading'), progress=$('#pot-progress');
    const chapters=$('#pot-chapters'), speed=$('#pot-speed');
    const bowls=data.videos.find(v=>v.id==='latent_five_bowls');
    const settings={
      horizons:{
        src:data.pot_replay.horizons.src, title:title.textContent, reading:reading.textContent
      },
      arms:{
        src:data.pot_replay.arms.src,
        title:t('双臂抬锅的区域预测','Pot lifting by region'),
        reading:t(
          '左上是双臂抬锅的仿真回放，右上是 0.8 秒后的预测。下方分别显示锅与把手、两条机械臂上的预测变化。仿真器提供的区域掩码仅用于展示。',
          'The top row compares the simulated lift with the 0.8 s forecast. Below, the left panel isolates the pot and handles, the right panel both arms. Simulator masks are used only for display.'
        )
      },
      bowls:{
        src:bowls.src,
        title:t('五碗叠放的区域预测','Five-bowl stacking by region'),
        reading:t(
          '左上是五碗叠放的仿真回放，右上是 0.8 秒后的预测。下方分别显示五只碗和两条机械臂上的预测变化。仿真器提供的区域掩码仅用于展示。',
          'The top row compares simulated stacking with the 0.8 s forecast. The lower panels isolate the five bowls on the left and both arms on the right. Simulator masks are used only for display.'
        )
      }
    };
    const l5=study.robospa.level_order.indexOf('L5');
    const positions={pot:0,bowls:0};
    const marks=bowls.chapters.map((point,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.textContent=i?i+'/5':t('开始','Start');
      b.setAttribute('aria-controls',pot.id);
      b.setAttribute('aria-label',(zh?point.label.zh:point.label.en)+' · '+point.time+' s');
      b.addEventListener('click',()=>{
        pot.pause();
        pot.currentTime=point.time;
      });
      chapters.append(b);
      return b;
    });
    const markProgress=()=>{
      if(chapters.hidden) return;
      const i=bowls.chapters.findLastIndex(point=>pot.currentTime>=point.time-0.01);
      marks.forEach((b,j)=>{
        if(i===j) b.setAttribute('aria-current','step');
        else b.removeAttribute('aria-current');
      });
    };
    pot.addEventListener('timeupdate',markProgress);
    speed.addEventListener('change',()=>{
      pot.defaultPlaybackRate=pot.playbackRate=Number(speed.value);
    });
    let task='pot';
    group('pot','horizons',key=>{
      const view=settings[key];
      const stacking=key==='bowls';
      const nextTask=stacking?'bowls':'pot';
      const row=families[stacking?0:6];
      title.textContent=view.title;
      reading.textContent=view.reading;
      $('#pot-wfan').textContent=row.wfan[l5]+'%';
      $('#pot-pi05').textContent=row.pi05[l5]+'%';
      chapters.hidden=!stacking;
      pot.dataset.task=nextTask;
      const next=new URL(view.src,base).href;
      if(pot.src===next) return;
      const playing=!pot.paused && !pot.ended;
      positions[task]=pot.ended?0:pot.currentTime;
      task=nextTask;
      const clip=stacking?data.video:data.pot_replay;
      progress.max=clip.duration_seconds;
      progress.step=1/clip.fps;
      pot.pause();
      pot.removeAttribute('poster');
      pot.preload='auto';
      pot.src=next;
      pot.load();
      // Setting currentTime before metadata arrives also works for rapid switches.
      if(positions[task]) pot.currentTime=positions[task];
      markProgress();
      if(playing && !document.hidden) pot.play().catch(()=>{});
    });
    const stopPot=()=>pot.pause();
    pot.addEventListener('play',()=>$('#foresight-video')?.pause());
    document.addEventListener('play',e=>{
      if (e.target instanceof HTMLVideoElement && e.target!==pot) stopPot();
    },true);
    document.addEventListener('visibilitychange',()=>{if (document.hidden) stopPot();});
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) stopPot();
    }).observe(pot);
  }

  // Sort each row by outcome. The source provides counts, not individual scene identities.
  const series=$('#moka-series');
  if (series) {
    const m=data.report_study.libero_moka;
    const total=m.both_lifted_two_pots;
    const rows=[['WFAN0',m.wfan_both_placed],['π₀.₅',m.pi05_both_placed]];
    series.innerHTML=rows.map(([label,count])=>{
      const squares=Array.from({length:total},(_,i)=>i<count?'<i class="hit"></i>':'<i></i>').join('');
      return `<div class="moka-row"><div><b>${label}</b><strong>${count} / ${total}</strong><span>${(count/total*100).toFixed(1)}%</span></div>
        <div class="moka-dots" aria-hidden="true">${squares}</div></div>`;
    }).join('');
  }

  // Measure each panel within the rectified four-column sheet, excluding its gutters.
  const {comparison:sheet,review_panel:panel}=z.visualization;
  const coverScene=Math.max(0,frames.findIndex(f=>f.src===sheet.poster));
  const lens=$('.heat-lens'), crop=$('.heat-crop');
  if(lens && crop){
    const heat=z.visualization.heatmap;
    group('lens','all',key=>{
      crop.dataset.column=key;
      const left=key==='all'?0:panel.x+Number(key)*(panel.width+panel.gap);
      crop.style.setProperty('--offset',(-100*left/heat.width)+'%');
      crop.style.setProperty('--zoom',(100*heat.width/panel.width)+'%');
    });
    lens.hidden=false;
  }
  const tile=(el,scene,row,col)=>{
    const link=new URL(frames[scene].src,base);
    el.style.backgroundImage=`url("${link.href}")`;
    const x=panel.x+col*(panel.width+panel.gap),y=panel.y+row*(panel.height+panel.gap);
    el.style.backgroundSize=`${100*sheet.width/panel.width}% ${100*sheet.height/panel.height}%`;
    el.style.backgroundPosition=`${100*x/(sheet.width-panel.width)}% ${100*y/(sheet.height-panel.height)}%`;
  };
  const cap=$('#layers');
  all('[data-plane]').forEach(el=>{
    const i=+el.dataset.plane;
    el.querySelector('b').textContent='+'+horizons[i].toFixed(1)+' s';
    el.querySelector('small').textContent=model.grids[i]+' × '+model.grids[i]+' '+t('记忆网格','GRID');
    el.setAttribute('aria-label',t('对照预测与实测，时距 ','Compare predicted and observed changes at ')+horizons[i]+' s');
  });
  put('#scene-clock',frames[coverScene].source_time.toFixed(1)+' s');
  group('mode',1,mode=>{
    cap.dataset.layer=mode;
    all('[data-plane]').forEach(el=>tile(el.querySelector('.tile'),coverScene,+el.dataset.plane,+mode));
  });
  if ($('#scene-jumps')) {
    const actions=(key,labels)=>labels.map((v,i)=>`<button type="button" data-${key}="${i}">${v}</button>`).join('');
    $('#scene-jumps').innerHTML=actions('scene',frames.map(f=>f.label[t('zh','en')]));
    $('#time-jumps').innerHTML=actions('delay',horizons.map(h=>'+'+h.toFixed(1)+' s'));
    let scene=coverScene,delay=2;
    const drawReview=()=>{
      tile($('#predicted-tile'),scene,delay,1);
      tile($('#observed-tile'),scene,delay,2);
      const {time,source_time}=frames[scene];
      $('#scene-replay').href='#five-bowls';
      put('#frame-time',`${t('播放','Edit')} ${time.toFixed(1)} s · ${t('原片','Source')} ${source_time.toFixed(1)} → ${(source_time+horizons[delay]).toFixed(1)} s`);
      put('#frame-copy',[
        t('比较运动区域和静态背景的特征变化幅度。实测变化较弱的区域有助于识别预测中的多余响应。','Compare the magnitude of feature changes in moving regions and the static background. Patches with little measured change help identify excess forecast response.'),
        t('拖动分界线，对照预测与实测高响应区的中心位置、边界和覆盖范围。','Drag the divider to compare the centers, boundaries and extent of high-response regions in the forecast and the measurement.'),
        t('遮挡关系发生变化时，运动主体与新显露的背景都可能引起特征变化。读图时应分开检查这两类区域。','Changes in occlusion can produce feature changes on both moving objects and newly visible background. Inspect the two regions separately.')
      ][scene]);
    };
    group('scene',scene,v=>{scene=+v;drawReview();});
    const chooseDelay=group('delay',delay,v=>{delay=+v;drawReview();});
    all('[data-plane]').forEach(a=>a.addEventListener('click',()=>chooseDelay(a.dataset.plane)));
    const wipe=$('#wipe-range');
    function slide(){
      $('#wipe').style.setProperty('--cut',wipe.value+'%');
      wipe.setAttribute('aria-valuetext',t('预测 ','Forecast ')+wipe.value+'% · '+t('实测 ','Observed ')+(100-+wipe.value)+'%');
    }
    wipe.addEventListener('input',slide);slide();
  }

  // Swap only the two measured conditions. All scores use the same LIBERO windows.
  const test=$('#endpoint-test');
  const endpointLabel=t('基准','Reference');
  const initialCaption=$('#test-caption')?.textContent;
  const reduction=fmt(100*(mse.endpoint-mse.full)/mse.endpoint,1);
  put('[data-mse-endpoint]',fmt(mse.endpoint));
  group('condition-choice','endpoint',key=>{
    const full=key==='full';
    const error=mse[key];
    test.dataset.condition=key;
    test.style.setProperty('--mse-ratio',error/mse.endpoint);
    put('#condition-mse',fmt(error));
    put('#condition-delta',full?'−'+reduction+'%':endpointLabel);
    put('#test-caption',full?t(
      '加入 0.4 和 0.8 秒的预测后，速度场 MSE 从 '+fmt(mse.endpoint)+' 降至 '+fmt(error)+'，相对降低 '+reduction+'%。',
      'Restoring the 0.4 and 0.8 s forecasts lowers velocity MSE from '+fmt(mse.endpoint)+' to '+fmt(error)+', a '+reduction+'% reduction.'
    ):initialCaption);
  });
  group('budget','mixed',mode=>{
    const fine={mixed:2,near:0,middle:1}[mode];
    const sizes=model.grids.map((_,i)=>mode==='full'||i===fine?grid:Math.min(...model.grids));
    const counts=sizes.map(n=>n*n);
    $('#budget-grids').innerHTML=sizes.map((n,i)=>`<div><div class="cell-box"><i style="--grid-size:${100/n}%;width:${n/grid*100}%"></i></div><span>+${horizons[i]} s</span><b>${n} × ${n}</b></div>`).join('');
    put('#budget-result',counts.join(' + ')+' = '+counts.reduce((a,b)=>a+b)+' tokens');
  });
})();
