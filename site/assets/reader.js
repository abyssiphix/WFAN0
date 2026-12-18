// The overview and individual studies work over file:// as well as on Pages.
(() => {
  'use strict';
  const report = window.WFAN_REPORT_DATA;
  const study = report.diagnostics1217;
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn, en) => zh ? cn : en;
  const $ = id => document.getElementById(id);
  const all = s => [...document.querySelectorAll(s)];
  const signed = (x, n = 2) => (x < 0 ? '−' : x > 0 ? '+' : '') + Math.abs(x).toFixed(n);
  const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
  const press = (buttons, key, value) => buttons.forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset[key] === String(value)));
  });

  // Playback rate is relative to the accelerated edit, never to the robot clock.
  function transport() {
    const clip = report.videos.find(v => v.placement === 'cover');
    const speedButtons = all('[data-robot-speed]');
    const video = $('foresight-video'), heat = $('heat-video');
    const duplicate = speedButtons[0].parentElement.cloneNode(true);
    duplicate.classList.add('heat-speed');
    document.querySelector('#heatmap-replay .z5-heading').append(duplicate);
    const buttons = all('[data-robot-speed]');
    function setSpeed(factor) {
      const rate = factor / clip.source_speed;
      for (const v of [video, heat]) {
        v.defaultPlaybackRate = rate;
        v.playbackRate = rate;
      }
      const display = factor+'× · '+(clip.encoding.frames / clip.fps / rate).toFixed(factor === 1 ? 1 : 2)+' s';
      document.querySelector('[data-speed-copy]').textContent = display;
      document.querySelector('[data-heat-speed]').textContent = 'SO-101 · '+display;
      press(buttons, 'robotSpeed', factor);
    }
    buttons.forEach(b => b.addEventListener('click', () => setSpeed(+b.dataset.robotSpeed)));
    setSpeed(clip.source_speed);
  }

  function prefixChart() {
    const { byPosition: series, horizons } = study.prefix;
    const high = Math.ceil(Math.max(...series.flat()) * 1000) / 1000;
    const buttons = all('[data-prefix]');
    const count = series[0].length;
    const step = 480 / (count - 1);
    const lastHalf = 100 * mean(series[2].slice(count/2)) / (2 * mean(series[2]));
    const axis = document.createElement('div');
    axis.className = 'position-scale';
    axis.setAttribute('aria-hidden', 'true');
    for (const n of [high, high/2, 0]) {
      const tick = document.createElement('span');
      tick.textContent = String(n);
      axis.append(tick);
    }
    $('position-plot').before(axis);
    const paths = series.map((values, i) => '<polyline class="delay-'+i+'" points="'+
        values.map((v, k) => (k * step).toFixed(2)+','+(143-137*v/high).toFixed(2)).join(' ')+'"/>').join('');
    function refresh(range) {
      const [a, b] = range.split(':').map(Number);
      press(buttons, 'prefix', range);
      const from = Math.max(0, (a-1.5)*step), to = Math.min(480, (b-.5)*step);
      const label = t('逐位置动作改变量，纵轴从 0 到 ', 'Absolute action shifts by position, y-axis from 0 to ')+high;
      $('position-plot').innerHTML = '<svg viewBox="0 0 480 150" role="img" aria-label="'+label+'">'+
        '<rect x="'+from+'" y="0" width="'+(to-from)+'" height="143" fill="currentColor" opacity=".09"/>'+
        '<path d="M0 6H480M0 74.5H480M0 143H480" stroke="currentColor" opacity=".19"/>'+paths+'</svg>';
      $('prefix-rows').innerHTML = series.map((values, i) => {
        const v = mean(values.slice(a-1, b));
        return '<div class="prefix-row delay-'+i+'"><span>+'+horizons[i]+' s</span><i><b style="width:'+
          v/high*100+'%"></b></i><strong>'+v.toFixed(5)+'</strong></div>';
      }).join('');
      const p = series[2], share = 100 * mean(p.slice(a-1,b)) * (b-a+1)/(count*mean(p));
      const selected = a===1 && b===32
        ? t('后 16 步与前 16 步的占比分别为 '+lastHalf.toFixed(1)+'% 和 '+(100-lastHalf).toFixed(1)+'%。',
            'The second and first halves account for '+lastHalf.toFixed(1)+'% and '+(100-lastHalf).toFixed(1)+'% of the far-horizon shift, respectively.')
        : t('第 '+a+'–'+b+' 步占 1.6 秒干预全部改变量的 '+share.toFixed(1)+'%。',
            'Positions '+a+'–'+b+' account for '+share.toFixed(1)+'% of the total shift from the 1.6 s intervention.');
      $('prefix-result').textContent = selected + t('在全部 32 个位置上，替换最远时距的平均动作改变量都小于替换另外两个时距。',
        ' At all 32 positions, replacing the far horizon causes a smaller mean shift than replacing either nearer horizon.');
    }
    buttons.forEach(b => b.addEventListener('click', () => refresh(b.dataset.prefix)));
    refresh('1:8');
  }

  function familyMeans() {
    const { rows, level_order: levels } = report.report_study.robospa;
    const select = $('leave-out'), buttons = all('[data-exclude]');
    const name = row => zh ? row.task.zh : row.task.en;
    rows.forEach((row, i) => select.add(new Option(t('去掉','Omit ')+name(row), String(i))));
    const pp = t(' 个百分点',' pp');
    const label = number => number.toFixed(2)+'%';
    function refresh(key) {
      press(buttons, 'exclude', key);
      select.value = key;
      const kept = rows.filter((_, i) => String(i)!==key);
      const results = levels.map((level, i) => {
        const average = model => mean(kept.map(row => row[model][i]));
        const a = average('wfan'), b = average('pi05');
        // Average the paired differences directly, before rounding either mean.
        const gap = mean(kept.map(row => row.wfan[i]-row.pi05[i]));
        return {level,a,b,gap};
      });
      $('mix-rows').innerHTML = results.map(({level,a,b,gap}) => {
        const score = (model,x) => '<div><span>'+model+'</span><i><b style="width:'+x+'%"></b></i><strong>'+label(x)+'</strong></div>';
        return '<div class="mix-level"><h4>'+level+'</h4><div class="mix-means">'+score('WFAN0',a)+score('π₀.₅',b)+
          '</div><b class="mix-gap'+(gap<0?' negative':'')+'">'+signed(gap)+' <small>pp</small></b></div>';
      }).join('');
      $('mix-detail').textContent = key==='all'
        ? t('去掉双臂抬锅，L5 平均差距变为 −0.23 个百分点。去掉薯条面包分区，L5 差距变为 +4.46 个百分点。',
            'Without pot lifting the L5 gap is −0.23 pp. Without fries and bread sorting it is +4.46 pp.')
        : t('去掉「'+name(rows[+key])+'」后，剩余 13 项的平均差距为 L3 '+signed(results[0].gap)+pp+'，L5 '+signed(results[1].gap)+pp+'。',
            'Omitting '+name(rows[+key])+' leaves 13 families. Mean gaps are '+signed(results[0].gap)+pp+' at L3 and '+signed(results[1].gap)+pp+' at L5.');
    }
    select.addEventListener('change', () => refresh(select.value));
    buttons.forEach(b => b.addEventListener('click', () => refresh(b.dataset.exclude)));
    refresh('all');
  }

  function goals() {
    const data = study.goalPool;
    const map = $('cos-map'), ctx = map.getContext('2d');
    const count = data.cosine.length, size = map.width/count;
    const minimum = Math.min(...data.cosine.flat());
    $('cos-min').textContent = minimum.toFixed(8);
    // The canvas and its CSS legend share the same three color stops.
    const theme = getComputedStyle(document.documentElement);
    const [a,b,c] = ['low','mid','high'].map(stop =>
      theme.getPropertyValue('--heat-'+stop).trim().slice(1).match(/../g).map(pair=>parseInt(pair,16)));
    const color = f => {
      const p = f<.55 ? f/.55 : (f-.55)/.45;
      const left = f<.55 ? a : b, right = f<.55 ? b : c;
      return 'rgb('+left.map((v,i) => Math.round(v+p*(right[i]-v))).join(',')+')';
    };
    data.cosine.forEach((row, y) => row.forEach((v, x) => {
      ctx.fillStyle = color((1-v)/(1-minimum));
      ctx.fillRect(size*x, size*y, size-1, size-1);
    }));
    const row = $('cos-a'), column = $('cos-b'), marker = $('cos-point');
    function read() {
      const y = +row.value - 1, x = +column.value - 1;
      $('cos-a-out').textContent = String(y+1).padStart(2,'0');
      $('cos-b-out').textContent = String(x+1).padStart(2,'0');
      $('cos-value').textContent = data.cosine[y][x].toFixed(8);
      marker.style.top = y/count*100+'%';
      marker.style.left = x/count*100+'%';
    }
    function pick(event) {
      const r = map.getBoundingClientRect();
      const index = f => Math.max(1, Math.min(count, Math.floor(f*count)+1));
      column.value = index((event.clientX-r.left)/r.width);
      row.value = index((event.clientY-r.top)/r.height);
      read();
    }
    map.addEventListener('pointerdown', e => { map.setPointerCapture(e.pointerId); pick(e); });
    map.addEventListener('pointermove', e => { if (map.hasPointerCapture(e.pointerId)) pick(e); });
    [row, column].forEach(control => control.addEventListener('input', read));
    read();

    const high = Math.max(...data.gates.map(g => g[1]));
    const titles = [t('有效门控','Effective gate'),t('平均加入量 L2','Mean term L2'),t('首末差 L2','First–last L2')];
    const items = data.gates.map(([gate, amplitude], i) => {
      const b = document.createElement('button');
      b.type='button';
      b.dataset.layer=String(i);
      b.setAttribute('aria-label', t('第 '+(i+1)+' 层，平均加入量 ','Layer '+(i+1)+', mean term ')+amplitude);
      b.innerHTML='<i style="height:'+amplitude/high*100+'%"></i><span>'+(i+1)+'</span>';
      b.addEventListener('click', () => choose(i));
      $('gate-bars').appendChild(b);
      return b;
    });
    function choose(i) {
      press(items, 'layer', i);
      const layer = String(i+1).padStart(2,'0');
      $('gate-detail').innerHTML='<strong>L'+layer+'</strong>'+data.gates[i].map((n, j) =>
        '<div><small>'+titles[j]+'</small><b>'+(j===0?signed(n,6):n.toFixed(6))+'</b></div>').join('');
    }
    choose(data.gates.findIndex(g=>g[1]===high));
  }

  if ($('prefix-check')) prefixChart();
  if ($('task-mix')) familyMeans();
  if ($('cos-map')) goals();
  if ($('foresight-video') && $('heat-video')) transport();
})();
