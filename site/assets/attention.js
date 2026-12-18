// Attention over the shared dynamic memory, measured once per planning window.
(() => {
  'use strict';
  const panel = document.querySelector('#attention');
  if (!panel) return;
  const data = window.WFAN_ATTENTION;
  if (!data) return;
  const $ = selector => panel.querySelector(selector);
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn, en) => zh ? cn : en;
  const {horizons, tokenCounts, actionInterval, mean, heads, headPatchMass} = data;
  const steps = mean.length;
  const tokenTotal = tokenCounts.reduce((a,b)=>a+b,0);
  const percent = (v, precise=false) => {
    const pct = v*100;
    if (pct < .00001) return pct.toExponential(precise?4:3).replace('e-','e−')+'%';
    return pct.toFixed((pct<.01 ? 6 : 4)+(precise?2:0))+'%';
  };
  const two = value => String(value).padStart(2,'0');
  const time = i => ((i+1)*actionInterval).toFixed(2);
  const slider = $('#action-query');
  const play = $('#query-auto');
  const modes = [...panel.querySelectorAll('[data-attn-head]')];
  const slots = $('#attention-slots');
  const theme = getComputedStyle(document.documentElement);
  const colors = ['near','mid','far'].map(h=>theme.getPropertyValue('--horizon-'+h).trim());
  const columns = [];
  const cards = [];
  const lines = [];
  const curves = [];
  const segments = [];
  const cells = [];
  const rows = [];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs) => {
    const node = document.createElementNS(ns,tag);
    Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));
    return node;
  };
  const meanPatches = mean.map((_,i) => Array.from({length:tokenTotal},(_,k) =>
    headPatchMass.reduce((sum,head)=>sum+head[i][k],0)/heads.length));
  const views = [mean,...heads];
  const grids = [meanPatches,...headPatchMass];
  let view = 0;
  let at = 0;
  let timer = null;
  let wantsPlayback = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = $('.attention-body');
  slider.max = steps;

  horizons.forEach((seconds,h) => {
    const card = document.createElement('div');
    card.className = 'attention-card';
    card.style.setProperty('--hue',colors[h]);
    const size = Math.sqrt(tokenCounts[h]);
    const label = '+'+seconds.toFixed(1)+' s';
    card.innerHTML = '<div class="attention-text"><span class="attention-horizon">'+label+'</span>'+
      '<strong></strong><span class="attention-reference">'+tokenCounts[h]+' tokens <span>'+t('均分参照 ','Uniform ')+(tokenCounts[h]*100/tokenTotal).toFixed(2)+'%</span></span></div>'+
      '<svg class="attention-map" viewBox="0 0 128 128" aria-hidden="true"></svg>'+
      '<div class="attention-trend"><svg viewBox="0 0 320 80" preserveAspectRatio="none" aria-hidden="true">'+
      '<defs><linearGradient id="wash-'+h+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
      '<path stroke="currentColor" stroke-opacity=".19" stroke-dasharray="2 4" d="M0 8H320 M0 40H320 M0 72H320"/>'+
      '<path class="trace-fill" fill="url(#wash-'+h+')"/><polyline class="trace-line" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-width="2" fill="none"/>'+
      '<line class="trace-guide" y1="0" y2="80" stroke="currentColor" stroke-opacity=".65" stroke-dasharray="3 3"/></svg>'+
      '<i></i><span></span></div>';
    const grid = card.querySelector('.attention-map');
    const unit = 128/size;
    for (let k=0; k<tokenCounts[h]; k++) {
      const cell = svg('rect',{x:(k%size)*unit+0.6,y:Math.floor(k/size)*unit+0.6,width:unit-1.2,height:unit-1.2,rx:0.8});
      grid.append(cell);
      cells.push(cell);
    }
    cards.push(card.querySelector('strong'));
    const trend = card.querySelector('.attention-trend');
    curves.push({plot:trend,line:trend.querySelector('polyline'),fill:trend.querySelector('.trace-fill'),
      guide:trend.querySelector('line'),marker:trend.querySelector('i'),range:trend.querySelector('span')});
    const segment = document.createElement('i');
    segment.style.backgroundColor=colors[h];
    $('#attention-share').append(segment);
    segments.push(segment);
    $('#attention-cards').append(card);
    const path = svg('path',{class:'attention-link',stroke:colors[h],fill:'none'});
    $('#query-svg').append(path);
    lines.push(path);
  });

  mean.forEach((_,i) => {
    const bar = document.createElement('span');
    bar.className = 'attention-column';
    bar.dataset.step = i+1;
    if ([1,8,16,24,32].includes(i+1)) {
      const tick = document.createElement('b');
      tick.textContent = i+1;
      bar.append(tick);
    }
    slots.append(bar);
    columns.push(bar);
    const row = $('#attention-rows').insertRow();
    row.innerHTML = '<th scope="row">'+two(i+1)+'</th><td>'+time(i)+' s</td><td></td><td></td><td></td>';
    rows.push(row);
  });

  const paint = i => {
    columns[at].classList.remove('selected');
    rows[at].removeAttribute('aria-current');
    at = i;
    const share = views[view][i];
    const x = (i+.5)*960/steps;
    slider.value = i+1;
    $('#query-index').textContent = t('动作 ','Action ')+two(i+1)+' / '+steps;
    $('#query-time').textContent = time(i)+' s';
    slider.setAttribute('aria-valuetext',t('第 '+(i+1)+' 步，','Step '+(i+1)+', ')+time(i)+' s, '+
      share.map((v,h)=>horizons[h]+' s '+percent(v)).join(', '));
    columns[i].classList.add('selected');
    rows[i].setAttribute('aria-current','true');
    cards.forEach((output,h) => {
      output.textContent = percent(share[h]);
      segments[h].style.width=(100*share[h])+'%';
      const curve=curves[h], [cx,cy]=curve.points[i];
      curve.guide.setAttribute('x1',cx);
      curve.guide.setAttribute('x2',cx);
      curve.marker.style.left=(cx/320*100)+'%';
      curve.marker.style.top=(cy/80*100)+'%';
      const source = (h+.5)*960/3;
      lines[h].setAttribute('d','M'+source+' 0 C'+source+' 46 '+x+' 32 '+x+' 78');
    });
    const weights = grids[view][i];
    cells.forEach((cell,k) => {
      cell.setAttribute('opacity',(.05+.95*Math.log1p(weights[k]*1e12)/Math.log1p(1e12)).toFixed(5));
    });
  };
  // The linear strip shows absolute shares. Each trace spans its own labeled range.
  const chooseHead = index => {
    view = index;
    modes.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===view));
    $('#attention-table-mode').textContent=modes[index].textContent;
    curves.forEach((curve,h) => {
      const series = views[view].map(row=>row[h]);
      const min=Math.min(...series),max=Math.max(...series);
      curve.points=series.map((value,i)=>[4+312*i/(steps-1),max===min?40:72-64*(value-min)/(max-min)]);
      const points=curve.points.map(p=>p.join(',')).join(' ');
      curve.line.setAttribute('points',points);
      curve.fill.setAttribute('d','M4 80 L'+points+' L316 80 Z');
      curve.range.textContent=percent(min)+' – '+percent(max);
      series.forEach((v,i)=>{rows[i].cells[h+2].textContent=percent(v,true);});
    });
    paint(at);
  };

  const sync = () => {
    // Use current geometry even after multiple queued intersection changes.
    const bounds = body.getBoundingClientRect();
    const run = wantsPlayback && bounds.bottom>0 && bounds.top<innerHeight && !document.hidden;
    if (run && timer===null) timer=setInterval(()=>paint((at+1)%steps),750);
    if (!run && timer!==null) { clearInterval(timer); timer=null; }
    play.setAttribute('aria-pressed',String(run));
    play.textContent = run ? t('暂停','Pause') : t('播放','Play');
  };
  const pause = () => { wantsPlayback=false; sync(); };
  play.addEventListener('click',()=>{wantsPlayback=timer===null;sync();});
  slider.addEventListener('pointerdown',pause);
  slider.addEventListener('input',()=>{pause();paint(Number(slider.value)-1);});
  modes.forEach((btn,j)=>btn.addEventListener('click',()=>{pause();chooseHead(j);}));
  curves.forEach(curve=>{
    curve.plot.addEventListener('click',e=>{
      const r=curve.plot.getBoundingClientRect();
      pause();
      const i=Math.round(((e.clientX-r.left)/r.width*320-4)/312*(steps-1));
      paint(Math.max(0,Math.min(steps-1,i)));
    });
  });
  $('#attention-detail').addEventListener('toggle',e=>{if(e.target.open)pause();});
  document.addEventListener('visibilitychange',sync);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)pause();});
  chooseHead(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(sync).observe(body);
  else window.addEventListener('scroll',sync,{passive:true});
  sync();
})();
