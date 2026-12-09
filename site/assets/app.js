(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const streamContent = {
    s: ['SEMANTIC CONTEXT', 'A task-aware view of the present.', 'A learned mix of VLM layers 4, 10, and 17 combines the instruction, current images, and tokenized state. The semantic reader projects this information to width 1,024.', 'Base + left-wrist + right-wrist views in the archived recipe.'],
    d: ['VISUAL DYNAMICS', 'The present, the prediction, the change.', 'For each horizon, the reader combines current features C, predicted features P, and their difference P − C. Spatial pooling allocates 64, 64, and 256 tokens to the three horizons: 384 dynamics tokens in total.', 'Base-camera DINOv3 features; feature displacement is not optical flow.'],
    h: ['CAUSAL HISTORY', 'A short memory of the robot state.', 'Eight observation-state entries cover nominal offsets from −0.7 seconds to the present. A history encoder applies validity masks and resets its buffer at each episode boundary.', 'The supplied RoboSPA observation interface includes arm drive targets; it is not verified physical joint sensing.']
  };
  $$('[data-stream]').forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.stream;
    $$('[data-stream]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    $('.architecture-visual').dataset.active = key;
    ['#stream-tag', '#stream-title', '#stream-description', '#stream-footnote'].forEach((id, index) => { $(id).textContent = streamContent[key][index]; });
  }));
  $$('[data-level]').forEach((button) => button.addEventListener('click', () => {
    $$('[data-level]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    $$('[data-column]').forEach((cell) => { cell.hidden = button.dataset.level !== 'both' && cell.dataset.column !== button.dataset.level; });
  }));
  if ($('#action-ticks')) {
    for (let i = 0; i < 32; i++) { const tick = document.createElement('span'); if (i < 10) tick.className = 'executed'; tick.setAttribute('aria-hidden', 'true'); $('#action-ticks').append(tick); }
  }
  if ('IntersectionObserver' in window) {
    const sections = $$('main > section[id]');
    const navObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) $$('.site-header nav a').forEach((link) => link.classList.toggle('active', link.hash === '#' + entry.target.id));
    }), {rootMargin: '-15% 0px -65% 0px'});
    sections.forEach((section) => navObserver.observe(section));
  }

  const demoVideo = $('#demo-video');
  if (demoVideo && 'IntersectionObserver' in window) {
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let started = false;
    demoVideo.addEventListener('play', () => { started = true; });
    new IntersectionObserver((entries) => {
      const visible = entries[0].isIntersecting;
      if (visible && !started && !motionPreference.matches) { started = true; demoVideo.play().catch(() => {}); }
      if (!visible && !demoVideo.paused) demoVideo.pause();
    }, { threshold: .25 }).observe(demoVideo);
    motionPreference.addEventListener('change', () => { if (motionPreference.matches) demoVideo.pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) demoVideo.pause(); });
  }

  // 原创概念动画，不读取/伪造模型预测。真实自主执行视频使用单独的 <video>。
  const canvas = $('#foresight-canvas');
  const ctx = canvas?.getContext('2d');
  if (ctx) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduced.matches, visible = true, frame = 0, last = 0, time = 0, selected = 0, w = 0, h = 0;
    const toggle = $('#motion-toggle');
    const syncMotion = () => { toggle.textContent = paused ? 'Play animation' : 'Pause animation'; toggle.setAttribute('aria-pressed', String(paused)); };
    const colors = [[164,184,154], [216,255,112], [163,208,150], [190,170,232]];
    const horizon = ['CURRENT', '+0.4 s', '+0.8 s', '+1.6 s'];
    function draw() {
      ctx.clearRect(0,0,w,h);
      const mobile = w < 600;
      const size = Math.min(w * .235, h * .48);
      const centerY = h * .46;
      ctx.lineWidth = .6;
      ctx.strokeStyle = 'rgba(155,180,134,.10)';
      for(let k=-5;k<=10;k++) { ctx.beginPath();ctx.moveTo(w*.5+k*42,h*.18);ctx.lineTo(w*.5+k*105,h*.82);ctx.stroke(); }
      for(let k=0;k<8;k++) { const y=h*.18+Math.pow(k/7,1.8)*h*.64;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke(); }
      const centers = [w*.14, w*.385, w*.625, w*.865];
      // The same current observation branches to all horizons.
      for(let j=1;j<4;j++) {
        const active = j === selected+1;
        ctx.strokeStyle = active ? 'rgba(216,255,112,.58)' : 'rgba(166,188,145,.17)';
        ctx.lineWidth = active ? 1.1 : .7;
        ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(centers[0],centerY+size*.44);
        ctx.bezierCurveTo(centers[0]+w*.07,centerY+size*.75,centers[j]-w*.05,centerY+size*.75,centers[j],centerY+size*.44);ctx.stroke();ctx.setLineDash([]);
      }
      for(let layer=0;layer<4;layer++) {
        const active = layer === 0 || layer === selected+1;
        const c = colors[layer]; const alpha = active ? 1 : .47;
        const cx = centers[layer], cy = centerY-layer*size*.04;
        const n = mobile ? 15 : 24;
        const points = [];
        for(let v=0;v<n;v++) {
          points[v]=[];
          for(let u=0;u<n;u++) {
            const a=u/(n-1)*2-1,b=v/(n-1)*2-1;
            const peak=Math.exp(-((a-.22*Math.sin(time*.3+layer*.7))**2+(b+.12*layer-.2)**2)*3.1);
            const wave=Math.sin(a*4+b*3+time*.65+layer*.65)*.065;
            const z=peak*.73+wave;
            points[v][u]={x:cx+(a*.66+b*.34)*size*.68,y:cy+(b*.32-a*.18-z*.68)*size,energy:peak};
          }
        }
        ctx.lineWidth=.65;
        for(let v=0;v<n-1;v++) for(let u=0;u<n-1;u++) {
          const p=points[v][u],q=points[v][u+1],r=points[v+1][u+1],s=points[v+1][u];
          ctx.fillStyle=`rgba(${c},${(.025+p.energy*.13)*alpha})`;ctx.strokeStyle=`rgba(${c},${(.11+p.energy*.30)*alpha})`;
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(r.x,r.y);ctx.lineTo(s.x,s.y);ctx.closePath();ctx.fill();ctx.stroke();
        }
        for(let v=0;v<n;v+=2) for(let u=0;u<n;u+=2) {const p=points[v][u];ctx.fillStyle=`rgba(${c},${(.3+p.energy*.65)*alpha})`;ctx.beginPath();ctx.arc(p.x,p.y,p.energy> .65 ? 1.6 : .9,0,Math.PI*2);ctx.fill();}
        const labelY=centerY+size*.42;
        ctx.textAlign='center';ctx.font=`${mobile?10:12}px "Courier New", monospace`;ctx.fillStyle=active?'#d8ff70':'#93a586';ctx.fillText(horizon[layer],cx,labelY);
        if(!mobile){ctx.font='10px "Courier New", monospace';ctx.fillStyle='#788b6c';ctx.fillText(layer===0?'DINOv3 features':'Predicted features',cx,labelY+19);}
      }
    }
    function run(now) {
      frame=0;
      if(paused || !visible || document.hidden) return;
      if(now-last>32){time+=Math.min((now-last)/1000,.06);last=now;draw();}
      frame=requestAnimationFrame(run);
    }
    function resume(){ if(!paused && visible && !document.hidden && !frame){last=performance.now();frame=requestAnimationFrame(run);} }
    function resize(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
    toggle.addEventListener('click',()=>{paused=!paused;syncMotion();if(paused){cancelAnimationFrame(frame);frame=0;}else resume();});
    $$('[data-horizon]').forEach((button)=>button.addEventListener('click',()=>{selected=Number(button.dataset.horizon);$$('[data-horizon]').forEach((item)=>item.setAttribute('aria-pressed',String(item===button)));draw();}));
    reduced.addEventListener('change',()=>{paused=reduced.matches;syncMotion();if(paused){cancelAnimationFrame(frame);frame=0;draw();}else resume();});
    document.addEventListener('visibilitychange',resume);
    if('IntersectionObserver' in window){new IntersectionObserver((entries)=>{visible=entries[0].isIntersecting;if(visible)resume();}).observe(canvas);}
    new ResizeObserver(resize).observe(canvas);syncMotion();resize();resume();
  }
  // 本地预览自动刷新，仅在本项目开发服务器启用；不访问线上第三方服务。
  if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
    let version;
    const poll = async () => { try {const response=await fetch('/__version',{cache:'no-store'});if(!response.ok || response.headers.get('content-type')!=='application/json')return;const next=await response.json();if(version && next.version!==version)location.reload();version=next.version;}catch{/* Preview server may have stopped. */} };
    poll();setInterval(poll,1600);
  }
})();
