// The report runs from disk as well as GitHub Pages. Use only bundled media and report-data.js.
(() => {
  // Preserve previously shared links now that the comparison lives in the appendix.
  function openAppendix(){
    if(location.hash==='#lawam')location.replace('technical-notes.html#lawam');
  }
  window.addEventListener('hashchange',openAppendix);
  openAppendix();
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

  // Locked observation windows and noise draws, separate from closed-loop estimates.
  const probe=data.realRobot?.correctionProbe;
  const demoSeries=$('#recovery-series');
  if(probe && demoSeries){
    const reduction=r=>fmt(100*(1-r.mae_12200/r.mae_12000),2)+'%';
    put('[data-recovery-total]',reduction(probe.recovery));
    put('[data-original-old]',fmt(probe.original.mae_12000,5));
    put('[data-original-new]',fmt(probe.original.mae_12200,5));
    put('[data-original-change]',reduction(probe.original));
    // One shared axis across the three views. Plot a pair per demo, not per window.
    const views=all('[data-recovery]').map(b=>probe[b.dataset.recovery]);
    const ceiling=Math.ceil(5*Math.max(...views.flatMap(v=>v.mae_by_demo.flat())))/5;
    $('.recovery-ticks').innerHTML=Array.from({length:5},(_,i)=>
      `<span style="bottom:${i*25}%">${fmt(ceiling*i/4,2)}</span>`).join('');
    const demoName=i=>t('示范 ','Demo ')+String(i+1).padStart(2,'0');
    let selected=0,active=probe.recovery;
    const points=active.mae_by_demo.map((pair,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.innerHTML=`<i aria-hidden="true"></i><span>${String(i+1).padStart(2,'0')}</span>`;
      button.addEventListener('click',()=>selectDemo(i));
      demoSeries.append(button);
      return button;
    });
    function selectDemo(index){
      selected=index;
      points.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
      const [a,b]=active.mae_by_demo[index];
      put('#recovery-detail',demoName(index)+'   ·   '+fmt(a,5)+' → '+fmt(b,5));
    }
    group('recovery','recovery',key=>{
      active=probe[key];
      put('#recovery-old',fmt(active.mae_12000,5));
      put('#recovery-new',fmt(active.mae_12200,5));
      put('#recovery-count',active.windows+t(' 个窗口',' windows'));
      put('#recovery-change',(active.mae_12200>active.mae_12000?'+':'−')+reduction(active).replace('-',''));
      active.mae_by_demo.forEach(([a,b],i)=>{
        const point=points[i];
        point.style.setProperty('--before',(a/ceiling*100)+'%');
        point.style.setProperty('--after',(b/ceiling*100)+'%');
        point.setAttribute('aria-label',demoName(i)+', 12,000 · '+fmt(a,5)+', 12,200 · '+fmt(b,5));
      });
      selectDemo(selected);
    });
  }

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
      t('单独关闭进入专家的语言条件，比只关闭时间桥中的语言条件影响更大。两者都关闭时误差最高。要检验物体选择是否随指令改变，可以固定布局后对调蓝色和橙色的目标侧。',
        'Masking the direct language path has a larger effect than masking language in the bridge alone. Removing both gives the highest error in this group. Swapping the color rule in a fixed scene would directly test target selection.')],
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
      `<div class="family-row"><div class="family-task">${zh?row.task.zh:row.task.en}<small>${row.adaptation}</small></div>${levelCell(row,0)}${levelCell(row,1)}</div>`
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

  // The two simulated views share a frame clock. Keep the timestamp across a source change.
  const pot=$('#pot-video');
  if (pot && data.pot_replay) {
    const reading=$('#pot-reading');
    const byTime=reading.textContent;
    const byPart=t(
      '右上是提前 0.8 秒的预测。左下只看锅和把手，右下只看两条机械臂。分区来自仿真器，仅用于展示，颜色表示区域内的预测变化幅度。',
      'Top right shows the 0.8 s forecast. The lower panels isolate the pot and handles on the left and both arms on the right. Simulator masks are used for display only. Color indicates the magnitude of predicted change.'
    );
    let restore=null;
    pot.addEventListener('loadedmetadata',()=>{
      if (!restore || pot.readyState<1) return;
      const {time,playing}=restore;
      restore=null;
      pot.currentTime=Math.min(time,pot.duration);
      if (playing && !document.hidden) pot.play().catch(()=>{});
    });
    group('pot','horizons',key=>{
      reading.textContent=key==='arms'?byPart:byTime;
      const next=new URL(data.pot_replay[key].src,base).href;
      if (pot.src===next) return;
      restore??={time:pot.currentTime,playing:!pot.paused};
      pot.pause();
      pot.removeAttribute('poster');
      pot.preload='metadata';
      pot.src=next;
      pot.load();
    });
    const stopPot=()=>{
      if (restore) restore.playing=false;
      pot.pause();
    };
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
      $('#scene-replay').href='index.html?frame='+Math.round(time*z.visualization.heatmap.fps)+'#five-bowls';
      put('#frame-time',`${t('播放','Edit')} ${time.toFixed(1)} s · ${t('原片','Source')} ${source_time.toFixed(1)} → ${(source_time+horizons[delay]).toFixed(1)} s`);
      put('#frame-copy',[
        t('左臂靠近第一只碗。比较左腕附近的亮区与右侧静止的碗。','The left arm approaches the first bowl. Compare the wrist region with the stationary bowls on the right.'),
        t('第一只碗移向盘子。拖动分界线，比较两侧亮区在左臂和盘沿附近的范围。','The first bowl moves over the plate. Drag the divider to compare the bright areas near the left arm and the rim of the plate.'),
        t('右臂从下方提起第三只碗。注意夹爪后面露出的桌面，以及碗与中央堆叠区域之间的变化。','The right arm lifts the third bowl. Look at the newly exposed table and the space between the bowl and the stack.')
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

  if (!$('#tail-plot')) return;
  // Use screen-space coordinates to keep the bend plot legible on phones.
  const draw=(el,label,content)=>{
    const width=Math.max(225,el.clientWidth),height=width<550?245:300;
    const left=44,top=16,bottom=height-32,right=width-18;
    const x=v=>left+v*(right-left), y=v=>bottom-v*(bottom-top);
    const tick=(px,py,v,where='middle')=>`<text x="${px}" y="${py}" text-anchor="${where}" fill="currentColor">${v}</text>`;
    const grid=(py,v)=>tick(left-9,py+4,v,'end')+`<path d="M${left} ${py}H${right}" stroke="currentColor" opacity=".26"/>`;
    const graph=content({x,y,tick,grid,top,bottom,width,left,right});
    el.innerHTML=`<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="${label}">${graph}</svg>`;
  };
  const bend=data.bend12k;
  put('[data-rho]',fmt(bend.rho,3));
  put('[data-rho-ci]','['+bend.rho_ci95.map(n=>fmt(n,3)).join(', ')+']');
  let cutoffId='p90';
  function scatter(){
    const {cutoff,episodes,hits,high_error_count:count}=bend.thresholds[cutoffId];
    const selected=bend.points.filter(([d])=>d>=cutoff);
    const mean=pts=>pts.reduce((a,p)=>a+p[1],0)/pts.length;
    const rest=mean(bend.points.filter(([d])=>d<cutoff));
    const above=mean(selected);
    $('#tail-readout').innerHTML=`<strong>${fmt(above/rest,2)}×</strong><p>${t('选中组与其余组的平均 MAE 之比','Mean MAE of selected windows vs. the rest')}</p>
      <dl><dt>${t('曲折度阈值','Cutoff')}</dt><dd>${fmt(cutoff,7)}</dd>
      <dt>${t('窗口 / 示范','Windows / demos')}</dt><dd>${selected.length} / ${episodes}</dd>
      <dt>${t('选中 / 其余 MAE','Selected / other MAE')}</dt><dd>${fmt(above)} / ${fmt(rest)}</dd>
      <dt>${t('命中误差最高的 10%','Top-decile errors found')}</dt><dd>${hits} / ${count}</dd></dl>`;
    draw($('#tail-plot'),t('曲折度与动作误差','Bend and action MAE'),({x,y,tick,grid,top,bottom,width})=>{
      const px=d=>x(Math.log10(d/.00005)/Math.log10(220)),py=m=>y(m/.36);
      const ticks=width<390?[.0001,.001,.01]:[.0001,.0003,.001,.003,.01];
      let items=[0,.1,.2,.3].map(m=>grid(py(m),fmt(m,1))).join('')+tick(6,top,'MAE','start');
      items+=ticks.map(d=>tick(px(d),bottom+23,d)).join('');
      items+=`<rect fill="#dbe8b8" opacity=".6" x="${px(cutoff)}" y="${top}" height="${bottom-top}" width="${x(1)-px(cutoff)}"/><path d="M${px(cutoff)} ${top}V${bottom}" stroke="#4b6527" stroke-dasharray="3 4"/>`;
      items+=tick(px(cutoff)-5,top+11,cutoffId.toUpperCase(),'end');
      items+=bend.points.map(([d,m])=>`<circle cx="${px(d)}" cy="${py(m)}" r="${d>=cutoff?4.7:3.3}" fill="${d>=cutoff?'#225324':'#46677c'}" fill-opacity="${d>=cutoff?1:.63}" stroke="#fff" stroke-width=".6"><title>${t('曲折度','Bend')} ${fmt(d,7)} · MAE ${fmt(m)}</title></circle>`).join('');
      return items;
    });
  }
  group('cut',cutoffId,value=>{cutoffId=value;scatter();});
  if('ResizeObserver' in window){
    const plot = $('#tail-plot');
    let width = plot.clientWidth;
    new ResizeObserver(([entry])=>{
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      scatter();
    }).observe(plot);
  }else window.addEventListener('resize',scatter);
})();
