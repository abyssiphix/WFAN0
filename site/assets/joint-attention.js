// Native action queries. Average the probability mass before computing ratios.
(() => {
  'use strict';
  const root = document.getElementById('joint-attention');
  const data = window.WFAN_JOINT;
  const pool = window.WFAN_ATTENTION;
  if (!root || !data || !pool || data.checkpointSHA256 !== pool.references.checkpointSHA256 ||
      data.manifestSHA256 !== pool.references.manifestSHA256) return;
  const $ = selector => root.querySelector(selector);
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn,en) => zh ? cn : en;
  const W = data.mean;
  const U = W.length, L = W[0].length, N = W[0][0].length;
  const labels = pool.horizons.map(h => '+'+h.toFixed(1)+' s');
  const theme = getComputedStyle(document.documentElement);
  const colors = ['--stream-d','--horizon-near','--horizon-mid','--horizon-far']
    .map(name=>theme.getPropertyValue(name).trim());
  const streams = [t('语义','Semantics'),t('动态','Dynamics'),t('历史','History'),t('动作','Actions')];
  const range = n => Array.from({length:n},(_,i)=>i);
  const mean = v => v[0].map((_,j)=>v.reduce((sum,row)=>sum+row[j],0)/v.length);
  const pad = n => String(n).padStart(2,'0');
  const pct = (x,places=2) => (100*x).toFixed(x<.0001 ? 5 : places)+'%';
  const target = i => ((i+1)*data.actionInterval).toFixed(2)+' s';
  const metrics = row => {
    const d = row[1]+row[2]+row[3];
    return [d,row[1]/d,row[2]/d,row[3]/d];
  };
  const positions = [...pool.mean,mean(pool.mean)];
  // The last index is the mean over positions. All color limits remain fixed
  // as the action changes. No rescaling to the frame being inspected.
  const matrix = W.map(layers=>layers.map(rows=>[...rows,mean(rows)].map(metrics)));
  const ceilings = [0,1,2,3].map(k => Math.ceil(10*Math.max(...matrix.flat(2).map(v=>v[k])))/10);
  const $map = $('#ja-map'), $slider = $('#ja-action'), $play = $('#ja-play');
  const $layer = $('#ja-layer'), $update = $('#ja-step'), $avg = $('#ja-avg');
  const $detail = $('#ja-detail'), $rows = $('#ja-rows');
  const modes = [...root.querySelectorAll('[data-ja-mode]')];
  const portrait = matchMedia('(max-width:600px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0, layer = -1, update = -1, mode = 0;
  let rows, timer = null, playing = !reduceMotion.matches;
  let cursor = 0, sweep = 'action';
  const cells = [];
  const layerName = i => t('第 '+(i+1)+' 层','Layer '+(i+1));
  const updateName = i => t('第 '+(i+1)+' 轮','Update '+(i+1));
  const stepText = i => updateName(i)+' · u='+data.denoiseTimes[i].toFixed(1);
  const selectionText = (l,u) => (l===-1?t('全 18 层','18 layers'):layerName(l))+' · '+
                                 (u===-1?t('全 10 轮','10 updates'):updateName(u));
  const metricText = () => mode===0 ? t('动态占全部','D / all keys') : labels[mode-1]+t(' 占动态',' / dynamics');
  const select = (el,label,count,describe) => {
    el.add(new Option(label,'-1'));
    range(count).forEach(i=>el.add(new Option(describe(i),String(i))));
  };
  select($layer,t('18 层均值','All 18 layers'),L,layerName);
  select($update,t('10 轮均值','All 10 updates'),U,stepText);
  $('#ja-stack').innerHTML = streams.map(()=>'<i></i>').join('');
  $('#ja-sources').innerHTML = streams.map(s=>'<div><span>'+s+'</span><b></b></div>').join('');
  $('#ja-horizons').innerHTML = labels.map((label,i)=>
    '<div class="ja-pair" style="--hue:'+colors[i+1]+'"><span>'+label+'</span>'+
    '<div class="ja-goal"><b></b><i></i></div><div class="ja-joint"><b></b><i></i></div></div>').join('');
  const segments = [...$('#ja-stack').children];
  const shares = [...root.querySelectorAll('#ja-sources b')];
  const bars = [...root.querySelectorAll('.ja-pair div')];
  const $point = $('#ja-point');
  $point.setAttribute('aria-live','off');
  // On phones the full comparison sits above the tall grid. Keep the
  // selected cell's three within-D values next to the user's fingertip.
  const mobile = document.createElement('div');
  mobile.className='ja-mini';
  mobile.setAttribute('aria-hidden','true');
  mobile.innerHTML='<span>'+t('动态内','Within D')+'</span>'+labels.map((label,h)=>
    '<span style="color:'+colors[h+1]+'">'+label+'<b></b></span>').join('');
  $('.ja-map-key').after(mobile);
  const localValues = [...mobile.querySelectorAll('b')];
  const rgb = hex => hex.trim().slice(1).match(/../g).map(s=>parseInt(s,16));
  const lo = rgb(theme.getPropertyValue('--surface'));
  const stops = colors.map(rgb);
  const ramp = (v,k) => {
    const end = stops[k];
    const f = Math.max(0,Math.min(1,v/ceilings[k]));
    return 'rgb('+lo.map((x,i)=>Math.round(x+(end[i]-x)*f)).join(',')+')';
  };
  const updatePoint = (l,u,v) => {
    $point.textContent = selectionText(l,u)+' · '+pct(v,2);
  };
  const resetPoint = () => updatePoint(layer,update,metrics(rows[at])[mode]);
  const cellText = (l,u,v) => layerName(l)+' · '+stepText(u)+' · '+metricText()+' '+pct(v,3);
  const applySelection = () => {
    for (const {el,l,u} of cells) {
      const on = (layer>=0 || update>=0) && (layer===l || layer===-1) && (update===u || update===-1);
      el.setAttribute('aria-pressed',String(on));
      el.classList.toggle('ja-single',on && layer!==-1 && update!==-1);
      el.tabIndex = u*L+l===cursor ? 0 : -1;
    }
    $layer.value = layer;
    $update.value = update;
    $('#ja-reset').disabled = layer===-1 && update===-1;
  };
  const paintMap = () => {
    for (const {el,l,u} of cells) {
      const v = matrix[u][l][at][mode];
      el.style.backgroundColor = ramp(v,mode);
      el.setAttribute('aria-label',cellText(l,u,v));
    }
  };
  const layout = () => {
    const vertical = portrait.matches;
    $map.replaceChildren();
    const x = vertical?U:L, y = vertical?L:U;
    const axis = (num,col,row,isLayer) => {
      const node = document.createElement('span');
      node.textContent = pad(num);
      node.setAttribute('aria-hidden','true');
      node.style.gridColumn = col;
      node.style.gridRow = row;
      if (col===1) node.className='ja-y';
      node.dataset.axis = isLayer?'layer':'update';
      $map.append(node);
    };
    for (let j=0;j<x;j++) axis(j+1,j+2,1,!vertical);
    for (let i=0;i<y;i++) axis(i+1,1,i+2,vertical);
    for (const {el,l,u} of cells) {
      el.style.gridColumn = (vertical?u:l)+2;
      el.style.gridRow = (vertical?l:u)+2;
      $map.append(el);
    }
    $('#ja-axes').textContent = vertical ? t('→ 去噪轮次　↓ 层','→ Update　↓ Layer') : t('→ 专家层　↓ 去噪轮次','→ Layer　↓ Update');
  };
  const buildRows = () => {
    const us=update<0?range(U):[update], ls=layer<0?range(L):[layer];
    rows = range(N).map(i=>mean(us.flatMap(u=>ls.map(l=>W[u][l][i]))));
    rows.push(mean(rows));
    if ($detail.open) fillTable();
  };
  const fillTable = () => {
    $rows.innerHTML = rows.map((r,i)=>{
      const m = metrics(r), values = [m[0],...r.slice(1,4),...m.slice(1)];
      const title = i===N?t('均值','Mean'):pad(i+1);
      return '<tr><th scope="row">'+title+'</th><td>'+(i===N?'—':target(i))+'</td>'+
        values.map(v=>'<td>'+pct(v,4)+'</td>').join('')+'</tr>';
    }).join('');
    highlight();
  };
  const highlight = () => {
    for (const tr of $rows.children) tr.classList.toggle('ja-current',tr.sectionRowIndex===at);
  };
  const paintReadout = () => {
    const r=rows[at], m=metrics(r);
    $('#ja-mass').textContent=pct(m[0]);
    localValues.forEach((b,h)=>{b.textContent=pct(m[h+1]);});
    [r[0],m[0],r[4],r[5]].forEach((v,k)=>{
      segments[k].style.width=(v*100)+'%';
      shares[k].textContent=pct(v);
    });
    bars.forEach((el,k)=>{
      const h=Math.floor(k/2);
      const v=k%2?m[h+1]:positions[at][h];
      el.firstElementChild.textContent=pct(v);
      el.lastElementChild.style.setProperty('--weight',(100*v)+'%');
    });
    resetPoint();
    if ($detail.open) highlight();
  };
  // These small multiples are fixed marginals. Changing a cell never
  // changes the denominator or shape of a miniature.
  const guides = [...root.querySelectorAll('[data-ja-sweep]')];
  const scans = {
    action:{n:N,label:t('动作位置','Action'),avg:t('32 步均值','All 32'),ticks:[1,8,16,24,32],
      selected:()=>at,stamp:target,
      values:range(N).map(i=>metrics(mean(W.flat().map(r=>r[i])))[0])},
    layer:{n:L,label:t('专家层','Layer'),avg:t('18 层均值','All 18'),ticks:[1,5,9,14,18],
      selected:()=>layer,stamp:()=>'/ 18',
      values:range(L).map(l=>metrics(mean(W.flatMap(row=>row[l])))[0])},
    update:{n:U,label:t('去噪轮次','Update'),avg:t('10 轮均值','All 10'),ticks:[1,3,5,8,10],
      selected:()=>update,stamp:i=>'u='+data.denoiseTimes[i].toFixed(1),
      values:W.map(row=>metrics(mean(row.flat()))[3])}
  };
  guides.forEach(btn=>{
    const key=btn.dataset.jaSweep, spec=scans[key];
    const high=Math.ceil(Math.max(...spec.values)*20)/20;
    const points=spec.values.map((v,j)=>[(4+j*122/(spec.n-1)).toFixed(2),(42-v*38/high).toFixed(2)]);
    const curve='M'+points.map(p=>p.join(',')).join(' L');
    btn.insertAdjacentHTML('beforeend',
      '<svg viewBox="0 0 130 46" preserveAspectRatio="none" aria-hidden="true">'+
      '<path d="M4 42 H126 M4 23 H126 M4 4 H126" fill="none" stroke="currentColor" stroke-width="0.6" stroke-opacity=".22"/>'+
      '<path d="'+curve+' L126,42 L4,42 Z" fill="currentColor" opacity=".15"/>'+
      '<path d="'+curve+'" fill="none" vector-effect="non-scaling-stroke" stroke-width="1.7" stroke="currentColor" stroke-linejoin="round"/>'+
      '<circle r="3.6" fill="currentColor" stroke="var(--surface)" stroke-width="1.1" /></svg>');
    spec.dot=btn.querySelector('circle');
    spec.points=points;
    btn.setAttribute('aria-controls','ja-action ja-map');
    btn.addEventListener('click',()=>{
      sweep=key;
      layer=update=-1;
      at=key==='action'?0:N;
      cursor=0;
      setAxis();
      buildRows();applySelection();
      changeMode(key==='update'?3:0);
      move(0);sync();
    });
  });
  const setAxis = () => {
    const a=scans[sweep];
    $slider.max=a.n;
    $slider.setAttribute('aria-label',a.label);
    $('#ja-axis').textContent=a.label;
    $avg.textContent=a.avg;
    $('#ja-ticks').innerHTML=a.ticks.map(n=>'<span style="left:'+((n-1)*100/(a.n-1))+'%">'+pad(n)+'</span>').join('');
    guides.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.jaSweep===sweep)));
  };
  const transport = () => {
    const a=scans[sweep], i=a.selected(), all=i<0||i===a.n;
    $avg.setAttribute('aria-pressed',String(all));
    if (!all) $slider.value=i+1;
    $slider.setAttribute('aria-valuetext',all?a.avg:pad(i+1)+' · '+a.stamp(i));
    $('.ja-seek').classList.toggle('ja-all',all);
    $('#ja-index').textContent=all?t('均值','Mean'):pad(i+1);
    $('#ja-time').textContent=all?'01–'+a.n:a.stamp(i);
    for (const spec of Object.values(scans)) {
      const visible=spec===a&&!all;
      spec.dot.style.display=visible?'':'none';
      if (visible) {
        spec.dot.setAttribute('cx',spec.points[i][0]);
        spec.dot.setAttribute('cy',spec.points[i][1]);
      }
    }
  };
  const move = i => {
    const all=i<0||i>=scans[sweep].n;
    if (sweep==='action') {
      at=all?N:i;
      paintMap();
    } else {
      if(sweep==='layer')layer=all?-1:i;
      else update=all?-1:i;
      cursor=Math.max(0,update)*L+Math.max(0,layer);
      buildRows();applySelection();
      paintMap();
    }
    transport();paintReadout();
  };
  const changeMode = k => {
    mode=k;
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    root.style.setProperty('--map-color',colors[k]);
    $('#ja-max').textContent=Math.round(100*ceilings[k])+'%';
    $('#ja-metric').textContent=metricText();
    paintMap();
    resetPoint();
  };
  const sync = () => {
    const box = $('.ja-body').getBoundingClientRect();
    const live = playing && !document.hidden && box.bottom>0 && box.top<innerHeight;
    if (live && timer===null) timer=setInterval(()=>{
      const a=scans[sweep], i=a.selected();
      move(i<0||i>=a.n-1?0:i+1);
    },900);
    if (!live && timer!==null) {clearInterval(timer); timer=null;}
    $play.textContent=live?t('暂停','Pause'):t('播放','Play');
    $play.setAttribute('aria-pressed',String(live));
  };
  const stop = () => {playing=false;sync();};
  const inspect = (l,u,focus=false) => {
    stop();
    layer=l; update=u;
    cursor = Math.max(0,u)*L+Math.max(0,l);
    buildRows();applySelection();transport();paintReadout();
    if (focus) cells[cursor].el.focus({preventScroll:true});
  };
  for (let u=0;u<U;u++) for (let l=0;l<L;l++) {
    const el=document.createElement('button');
    el.type='button';
    el.addEventListener('click',()=>layer===l&&update===u?inspect(-1,-1):inspect(l,u));
    el.addEventListener('pointerenter',e=>{
      if (e.pointerType==='mouse' && !playing) updatePoint(l,u,matrix[u][l][at][mode]);
    });
    el.addEventListener('pointerleave',resetPoint);
    el.addEventListener('keydown',e=>{
      if (e.key==='Escape') {e.preventDefault();inspect(-1,-1,true);return;}
      const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
      if(!d)return;
      e.preventDefault();
      const [dl,du]=portrait.matches?d.slice().reverse():d;
      inspect(Math.max(0,Math.min(L-1,l+dl)),Math.max(0,Math.min(U-1,u+du)),true);
    });
    cells.push({el,l,u});
  }
  $layer.addEventListener('change',()=>inspect(+$layer.value,update));
  $update.addEventListener('change',()=>inspect(layer,+$update.value));
  $('#ja-reset').addEventListener('click',()=>inspect(-1,-1));
  $slider.addEventListener('pointerdown',()=>{stop();if($avg.getAttribute('aria-pressed')==='true')move(+$slider.value-1);});
  $slider.addEventListener('input',()=>{stop();move(+$slider.value-1);});
  $avg.addEventListener('click',()=>{stop();move($avg.getAttribute('aria-pressed')==='true'?+$slider.value-1:-1);});
  $play.addEventListener('click',()=>{
    playing=timer===null;
    if(playing&&$avg.getAttribute('aria-pressed')==='true')move(0);
    sync();
  });
  modes.forEach((b,k)=>b.addEventListener('click',()=>{stop();changeMode(k);}));
  $detail.addEventListener('toggle',()=>{if($detail.open){stop();fillTable();}});
  portrait.addEventListener('change',layout);
  reduceMotion.addEventListener('change',e=>{if(e.matches)stop();});
  document.addEventListener('visibilitychange',sync);
  const n=data.episodeCounts.reduce((a,b)=>a+b,0);
  const c=data.checks;
  $('#ja-validation').textContent=t(
    '每个窗口用一份相同噪声对照记录前后的动作，'+n+' 个窗口的最大绝对差为 '+c.native_max_abs+'。用重算权重对 V 加权，与原生输出逐头逐位置比较，最低余弦相似度为 '+c.min_cosine.toFixed(6)+'。',
    'One paired draw in each of '+n+' windows gave a maximum absolute action difference of '+c.native_max_abs+' with logging enabled. Reweighting V and comparing against the native output gave a minimum cosine similarity of '+c.min_cosine.toFixed(6)+' over heads and positions.');
  // This paired intervention is independent of the current attention filters.
  const routes = data.intervention;
  const drawer = $('#route-test');
  if (routes && drawer && routes.checks.nPaired===n*data.nDraws) {
    const buttons = [...drawer.querySelectorAll('[data-route-view]')];
    const explain = {
      change:t('每个数是替换前后动作的平均绝对差。数值越大，动作变化越大。','Mean absolute difference between paired actions before and after the replacement. Larger values mean a larger change in the generated actions.'),
      maeDelta:t('用替换后的动作 MAE 减去原始 MAE。负值表示更接近留出示范，正值表示误差增大。','Edited MAE minus original MAE. Negative numbers indicate lower error against the held-out demonstration. Positive numbers indicate higher error.'),
      mae:t('对照留出示范计算平均绝对误差。越小表示越接近示范。这项离线指标无法衡量机器人是否完成任务。','Mean absolute error against the held-out demonstrations. Smaller values indicate a closer match. This offline metric does not measure task completion.')
    };
    const display = (x,signed) => {
      if (x===0) return '0';
      const v = Math.abs(x);
      return (x<0?'−':signed?'+':'')+(v<.00001?v.toExponential(2).replace('e-','e−'):v.toFixed(6));
    };
    const renderRoutes = key => {
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.routeView)));
      const matrix=routes[key];
      const signed=key==='maeDelta', maximum=Math.max(...matrix.flat().map(Math.abs));
      const rows=$('#ja-route-rows');
      rows.classList.toggle('ja-signed',signed);
      rows.innerHTML=matrix.map((row,h)=>
        '<tr style="--hue:'+colors[h+1]+'"><th scope="row">'+labels[h]+'</th>'+
        row.map(x=>'<td><b>'+display(x,signed)+'</b><i aria-hidden="true" style="--w:'+
          (maximum?Math.abs(x)/maximum*(signed?50:100):0)+'%;--x:'+(x<0?'-100%':'0')+'"></i></td>').join('')+'</tr>'
      ).join('');
      $('#ja-route-note').textContent=explain[key];
    };
    drawer.hidden=false;
    $('#ja-base-mae').textContent=t('原始 MAE　','Original MAE  ')+routes.base.toFixed(6);
    buttons.forEach(b=>b.addEventListener('click',()=>renderRoutes(b.dataset.routeView)));
    drawer.addEventListener('toggle',()=>{if(drawer.open)stop();});
    const openByHash=()=>{
      if(location.hash==='#route-test'){
        drawer.open=true;
        stop();
        requestAnimationFrame(()=>drawer.scrollIntoView({block:'start',behavior:'instant'}));
      }
    };
    window.addEventListener('hashchange',openByHash);
    renderRoutes('change');
    openByHash();
  }
  layout();setAxis();buildRows();applySelection();changeMode(0);move(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(sync).observe($('.ja-body'));
  else window.addEventListener('scroll',sync,{passive:true});
  sync();
})();
