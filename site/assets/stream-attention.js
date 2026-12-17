// 12,200-step SO-101 analysis. Each view is a separate marginal of the measured joint softmax.
(() => {
  'use strict';
  const root = document.querySelector('#stream-attention');
  const data = window.WFAN_STREAMS;
  if (!root || data?.step !== 12200) return;
  const $ = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const t = (cn, en) => document.documentElement.lang.startsWith('zh') ? cn : en;
  const names = [t('语义','Semantics'), t('动态','Dynamics'), t('历史','History'), t('动作','Actions')];
  const codes = data.streams;
  const fmt = n => n.toFixed(2) + '%';
  const precise = n => n > 99.99 && n < 100 ? '>99.99%' : n > 0 && n < .01 ? '<0.01%' : fmt(n);
  const pad = n => String(n).padStart(2, '0');
  const sum = list => list.reduce((s, v) => s + v, 0);
  const mean = rows => rows[0].map((_, i) => sum(rows.map(row => row[i])) / rows.length);
  const asShares = row => row.map(n => 100 * n / sum(row));
  const {positions, heads, tokens, demos} = data;
  const layers = heads.map(mean);
  const tokenShare = asShares(tokens);
  const conditionShare = asShares(data.joint.slice(0, 3));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const slider = $('#sdh-position');
  const trace = $('#sdh-traces');
  const map = $('#sdh-grid');
  const play = $('#sdh-play');
  let view = 'positions', action = 0, stream = 2, layer = 0, head = -1, selected = 2;
  let visible = false, autoplay = !reduce.matches, playing = autoplay, timer;
  let layout, portrait, focusCell = 5;

  // The 116 comparisons are paired inside windows. Summary means give each demo one vote.
  const audit = $('#sdh-audit');
  const rowHTML = (name, first, last, higher, n) =>
    '<tr><th scope="row">' + name + '</th><td>' + fmt(first) + '</td><td>' + fmt(last) +
    '</td><td>' + higher + '/' + n + '</td></tr>';
  audit.tBodies[0].innerHTML = demos.map((row, i) =>
    rowHTML(pad(i + 1), row.first, row.last, row.higher, row.n)).join('');
  audit.createTFoot().innerHTML = rowHTML(t('汇总','Overall'), mean(positions.slice(0,8))[1],
    mean(positions.slice(-8))[1], sum(demos.map(d => d.higher)), sum(demos.map(d => d.n)));
  audit.hidden = false;

  const findings = {
    positions: t('S 在 32 个位置上始终占比最高。从第 20 个位置起，D 的平均权重超过 H。阴影标出逐窗比较的前 8 步和后 8 步。',
      'S has the largest share at all 32 positions. From position 20 onward, mean D exceeds H. Shading marks the first and last eight positions in each comparison.'),
    heads: t('第 1 层的第 6、8 个头各自分给 H 的权重都超过 99.99%。按层平均后，D 在第 11 层达到峰值 22.29%。',
      'Heads 6 and 8 in layer 1 each place over 99.99% on H. Averaged across heads, D peaks at 22.29% in layer 11.'),
    tokens: t('历史流只占三流有效 token 的 0.58%，获得三流注意力的 11.63%。两种占比都排除了动作键 A。历史长度随可用观测而变。',
      'History accounts for 0.58% of valid condition tokens and receives 11.63% of condition attention. Both shares exclude action keys A. Available history varies by window.')
  };
  const current = $('#sdh-current'), values = $('#sdh-values');
  current.append(document.createElement('b'), document.createElement('span'));
  function reader(title, detail, rows) {
    current.firstChild.textContent = title;
    current.lastChild.textContent = detail;
    if (values.childElementCount !== rows.length) {
      values.innerHTML = '<div class="sdh-value"><span></span><b></b><i></i></div>'.repeat(rows.length);
    }
    rows.forEach(({label, value, color, number}, i) => {
      const item = values.children[i];
      item.dataset.key = color;
      item.firstChild.textContent = label;
      item.children[1].textContent = value;
      item.lastChild.style.setProperty('--size', number + '%');
    });
  }
  function readJoint(title, detail, row) {
    reader(title, detail, row.map((number,i) => ({
      label: codes[i] + ' · ' + names[i], color: codes[i], number, value: precise(number)
    })));
  }

  // Two aligned linear axes keep the D/H crossing legible beside the much larger S series.
  function drawTraces() {
    const width = Math.floor(trace.getBoundingClientRect().width);
    if (!width) return;
    const narrow = width < 420, height = narrow ? 236 : 275;
    const left = narrow ? 31 : 41, right = width - (narrow ? 18 : 24);
    const dx = (right - left) / 31, x = i => left + dx * i;
    const high = narrow ? 88 : 99, low = high + 24, bottom = height - 25;
    const y = (s, v) => s === 0 ? 29 + (80 - v) / 20 * (high - 29) : low + (16 - v) / 12 * (bottom - low);
    layout = {x, y, left, dx};
    const label = (x, y, text, anchor = 'middle', cls = '') =>
      '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + text + '</text>';
    const range = (start, end) => {
      const a = x(start ? start - .5 : 0), b = x(end === 32 ? 31 : end - .5);
      const d = fmt(mean(positions.slice(start, end))[1]);
      return '<rect x="' + a + '" y="21" width="' + (b-a) + '" height="' + (bottom-21) + '" class="sdh-zone"/>' +
        label(start ? b : a, 12, (start+1) + '–' + end + ' · D ' + d, start ? 'end' : 'start', 'sdh-zone-text');
    };
    let svg = '<defs><linearGradient id="sdh-fade" x1="0" y1="0" x2="0" y2="1">' +
      '<stop stop-color="var(--d)" stop-opacity=".23"/><stop offset="1" stop-color="var(--d)" stop-opacity=".01"/></linearGradient></defs>';
    svg += range(0, 8) + range(24, 32);
    for (const [s, ticks] of [[0, [60,70,80]], [1, [4,8,12,16]]]) {
      for (const tick of ticks) {
        const row = y(s, tick);
        svg += '<path class="sdh-rule" d="M' + left + ',' + row + 'H' + right + '"/>' + label(left-6,row+4,tick+'%','end');
      }
    }
    for (const n of [1,8,16,24,32]) svg += label(x(n-1), height-4, n);
    [0,2,1].forEach(s => {
      const path = positions.map((row,i) => (i ? 'L' : 'M') + x(i).toFixed(2) + ' ' + y(s,row[s]).toFixed(2)).join('');
      if (s === 1) svg += '<path d="' + path + 'V' + bottom + 'H' + left + 'Z" fill="url(#sdh-fade)"/>';
      svg += '<g data-key="' + codes[s] + '"><path class="sdh-line" d="' + path + '"/>' +
        label(right+7, y(s,positions.at(-1)[s])+4, codes[s],'start','sdh-tag') + '</g>';
    });
    svg += '<line id="sdh-marker" y1="21" y2="' + bottom + '"/>' + codes.slice(0,3).map(key =>
      '<g data-key="' + key + '" class="sdh-dot"><circle r="9" opacity=".2"/><circle r="4"/></g>').join('');
    trace.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    trace.innerHTML = svg;
    slider.style.marginLeft = (left - 8) + 'px';
    slider.style.width = (right - left + 16) + 'px';
    drawPosition();
  }
  function drawPosition() {
    if (!layout) return;
    const {x, y} = layout, row = positions[action], tick = x(action);
    $('#sdh-marker').setAttribute('x1', tick);
    $('#sdh-marker').setAttribute('x2', tick);
    all('.sdh-dot').forEach((dot,s) => dot.setAttribute('transform', 'translate(' + tick + ' ' + y(s, row[s]) + ')'));
    slider.value = action + 1;
    const title = t('动作位置 ','Position ') + pad(action+1) + ' / 32';
    const time = '+' + ((action+1) / 20).toFixed(2) + ' s';
    slider.setAttribute('aria-valuetext', title + ', ' + time + ', ' + row.map((n,i) => codes[i] + ' ' + fmt(n)).join(', '));
    readJoint(title, time, row);
  }
  slider.addEventListener('input', () => {
    setPlaying(false);
    action = Number(slider.value) - 1;
    drawPosition();
  });
  function pick(e) {
    const px = e.clientX - trace.getBoundingClientRect().left;
    action = Math.min(31, Math.max(0, Math.round((px - layout.left) / layout.dx)));
    setPlaying(false);
    drawPosition();
  }
  trace.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    trace.setPointerCapture(e.pointerId);
    pick(e);
  });
  trace.addEventListener('pointermove', e => {
    if (trace.hasPointerCapture(e.pointerId)) pick(e);
  });

  // Each cell retains a single layer and head. Playback highlights the mean of one layer.
  const layerTitle = l => t('第 ' + (l+1) + ' 层', 'Layer ' + (l+1));
  const headTitle = h => t('第 ' + (h+1) + ' 头', 'Head ' + (h+1));
  const keyBar = $('.sdh-keys');
  const cells = [];
  function chooseStream(index) {
    stream = index;
    layer = layers.reduce((best, v, i) => v[index] > layers[best][index] ? i : best, 0);
    head = -1;
    setPlaying(false);
    paintMap();
  }
  names.slice(0,3).forEach((name,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = codes[i] + ' ' + name;
    b.addEventListener('click', () => chooseStream(i));
    keyBar.append(b);
  });
  function positionMap() {
    const flip = map.clientWidth < 530;
    if (!map.clientWidth || portrait === flip) return;
    portrait = flip;
    map.classList.toggle('sdh-vertical', flip);
    $('#sdh-axes').innerHTML = '<span>' + (flip ? t('横轴 · 8 个头　纵轴 · 18 层','8 heads across · 18 layers down') :
      t('横轴 · 18 层　纵轴 · 8 个头','18 layers across · 8 heads down')) + '</span><span>' +
      t('点格子查看单头','Select a cell to inspect a head') + '</span>';
    map.querySelectorAll('span').forEach(el => el.remove());
    const axis = (num, row, col) => {
      const el = document.createElement('span');
      el.textContent = num;
      el.setAttribute('aria-hidden','true');
      el.style.gridArea = row + '/' + col;
      map.append(el);
    };
    for (let i = 0; i < 18; i++) axis(i+1, flip ? i+2 : 1, flip ? 1 : i+2);
    for (let j = 0; j < 8; j++) axis(j+1, flip ? 1 : j+2, flip ? j+2 : 1);
    cells.forEach((cell,i) => {
      const l = Math.floor(i/8), h = i%8;
      cell.style.gridArea = flip ? (l+2) + '/' + (h+2) : (h+2) + '/' + (l+2);
    });
  }
  function inspect(i, focus) {
    setPlaying(false);
    layer = Math.floor(i/8);
    head = i%8;
    focusCell = i;
    readMap();
    if (focus) cells[i].focus({preventScroll:true});
  }
  heads.flat().forEach((_,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.tabIndex = -1;
    b.addEventListener('click', () => inspect(i, false));
    b.addEventListener('keydown', e => {
      const dx = {ArrowLeft:-1,ArrowRight:1}[e.key] || 0;
      const dy = {ArrowUp:-1,ArrowDown:1}[e.key] || 0;
      if (!dx && !dy) return;
      e.preventDefault();
      const l = Math.max(0, Math.min(17, Math.floor(i/8) + (portrait ? dy : dx)));
      const h = Math.max(0, Math.min(7, (i%8) + (portrait ? dx : dy)));
      inspect(8*l+h, true);
    });
    cells.push(b);
    map.append(b);
  });
  map.addEventListener('focusin', e => {
    if (e.target.matches('button') && playing) setPlaying(false);
  });
  function paintMap() {
    $('#sdh-heads').dataset.key = codes[stream];
    [...keyBar.children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === stream)));
    cells.forEach((cell,i) => {
      const l = Math.floor(i/8), h = i%8, n = heads[l][h][stream];
      cell.style.setProperty('--mass', n + '%');
      cell.dataset.reading = 'L' + pad(l+1) + ' · ' + codes[stream] + ' ' + precise(n);
      cell.setAttribute('aria-label', layerTitle(l) + ' · ' + headTitle(h) + ' · ' + names[stream] + ' ' + precise(n));
    });
    positionMap();
    readMap();
  }
  function readMap() {
    if (head < 0) {
      const h = heads[layer].reduce((best,v,i) => v[stream] > heads[layer][best][stream] ? i : best, 0);
      focusCell = layer*8 + h;
    }
    cells.forEach((cell,i) => {
      const selected = Math.floor(i/8) === layer && (head < 0 || i%8 === head);
      cell.classList.toggle('sdh-mark', selected);
      cell.setAttribute('aria-pressed', String(head >= 0 && i === focusCell));
      cell.tabIndex = i === focusCell ? 0 : -1;
    });
    readJoint(layerTitle(layer), head < 0 ? t('8 头均值','Mean of 8 heads') : headTitle(head),
      head < 0 ? layers[layer] : heads[layer][head]);
  }

  // Paired bars share one zero-based 0–100% scale. The action keys are excluded from both.
  const pairs = $('#sdh-pairs');
  const count = i => Number.isInteger(tokens[i]) ? String(tokens[i]) : tokens[i].toFixed(2);
  const tokenLabel = t('有效 token','Valid tokens'), attentionLabel = t('注意力','Attention');
  const track = (label, n) => '<span class="sdh-track"><span>' + label + '</span><i><i style="--size:' +
    n + '%"></i></i><b>' + fmt(n) + '</b></span>';
  tokens.forEach((_,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.key = codes[i];
    button.innerHTML = '<span class="sdh-name">' + codes[i] + ' · ' + names[i] + '</span>' +
      track(tokenLabel, tokenShare[i]) + track(attentionLabel, conditionShare[i]);
    button.addEventListener('click', () => { setPlaying(false); selected = i; readTokens(); });
    pairs.append(button);
  });
  function readTokens() {
    [...pairs.children].forEach((b,i) => b.setAttribute('aria-pressed', String(selected === i)));
    const i = selected;
    reader(codes[i] + ' · ' + names[i], t('平均 ','Mean ') + count(i) + ' tokens', [
      {label: t('有效 token 占比','Valid token share'), value:fmt(tokenShare[i]), color:codes[i], number:tokenShare[i]},
      {label: t('三流注意力占比','Attention share'), value:fmt(conditionShare[i]), color:codes[i], number:conditionShare[i]}
    ]);
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !visible || document.hidden) return;
    const delay = view === 'positions' ? (action === 0 || action === 31 ? 1750 : 350)
      : view === 'heads' ? (layer === 0 || layer === 10 ? 2400 : 720) : 3000;
    timer = setTimeout(() => {
      if (view === 'positions') {
        action = (action + 1) % positions.length;
        drawPosition();
      } else if (view === 'heads') {
        head = -1;
        layer = (layer + 1) % heads.length;
        readMap();
      } else {
        selected = (selected + 1) % tokens.length;
        readTokens();
      }
      schedule();
    }, delay);
  }
  function setPlaying(on) {
    playing = on;
    play.textContent = playing ? t('暂停','Pause') : t('播放','Play');
    play.classList.toggle('is-playing', playing);
    root.classList.toggle('sdh-animated', playing && !reduce.matches);
    schedule();
  }
  function show(name) {
    view = name;
    all('[data-sdh-view]').forEach(button => {
      const active = button.dataset.sdhView === name;
      button.setAttribute('aria-pressed', String(active));
      $('#' + button.getAttribute('aria-controls')).hidden = !active;
    });
    $('#sdh-finding').textContent = findings[name];
    if (name === 'positions') drawTraces();
    if (name === 'heads') paintMap();
    if (name === 'tokens') readTokens();
  }
  all('[data-sdh-view]').forEach(button => button.addEventListener('click', () => {
    if (view === button.dataset.sdhView) return;
    show(button.dataset.sdhView);
    // A manual inspection pauses only that chart. An explicit pause applies to all views.
    setPlaying(autoplay);
  }));
  play.addEventListener('click', () => {
    if (!playing && view === 'heads' && head >= 0) { head = -1; readMap(); }
    autoplay = !playing;
    setPlaying(autoplay);
  });
  $('#sdh-method').addEventListener('toggle', e => { if (e.target.open) setPlaying(false); });
  reduce.addEventListener('change', e => {
    if (e.matches) { autoplay = false; setPlaying(false); }
  });
  document.addEventListener('visibilitychange', schedule);
  $('.sdh-lab').hidden = false;
  show('positions');
  setPlaying(playing);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .1;
    schedule();
  }, {threshold: .1});
  watch.observe($('.sdh-stage'));
  let lastWidth = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === lastWidth) return;
    lastWidth = entry.contentRect.width;
    if (view === 'positions') drawTraces();
    if (view === 'heads') positionMap();
  }).observe($('.sdh-plots'));
})();
