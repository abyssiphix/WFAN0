// Interactive figures in the technical notes.
(() => {
  'use strict';
  const t=document.documentElement.lang.startsWith('zh') ? (zh,en)=>zh : (zh,en)=>en;
  const patchIndex=document.getElementById('patch-index');
  if(patchIndex){
    const grid=document.querySelector('.patch-grid');
    const position=document.getElementById('patch-position');
    const label=document.getElementById('patch-row-label');
    const side=Math.sqrt(Number(patchIndex.max));
    function readPatch(){
      const n=patchIndex.valueAsNumber;
      const row=Math.floor((n-1)/side), col=(n-1)%side;
      grid.style.setProperty('--row',row);
      grid.style.setProperty('--col',col);
      position.textContent=t(`第 ${row+1} 行，第 ${col+1} 列`,`Row ${row+1}, column ${col+1}`);
      label.textContent=t(`第 ${n} 个向量`,`Vector ${n}`);
      patchIndex.setAttribute('aria-valuetext',position.textContent+' · '+label.textContent);
    }
    grid.addEventListener('click',event=>{
      const rect=grid.getBoundingClientRect();
      const cell=ratio=>Math.max(0,Math.min(side-1,Math.floor(ratio*side)));
      const row=cell((event.clientY-rect.top)/rect.height);
      const col=cell((event.clientX-rect.left)/rect.width);
      patchIndex.value=row*side+col+1;
      readPatch();
    });
    patchIndex.addEventListener('input',readPatch);
    readPatch();
  }
  const root=document.getElementById('lawam');
  if(!root) return;
  const all=s=>[...root.querySelectorAll(s)];
  // Each comparison is structural. The length of the drawing does not specify LaWAM's horizon.
  const lenses=[
    [[t('一个动作块，一个终点子目标','One endpoint per action chunk'),
      t('LaWM 根据当前特征与潜动作预测终点的空间特征。动作专家可以直接参考这份预测。','LaWM decodes one spatial endpoint from current features and a latent action. The action expert has direct access to the prediction.')],
     [t('一个起点，三组带时间的预测','One origin, three timed forecasts'),
      t('共享 Bridge 分别接收三个时距。从同一当前特征并行预测，模型可以同时参考中间变化与远端目标。','One Bridge receives three horizon values. Parallel predictions anchored to the same observation expose intermediate changes alongside the endpoint.')]],
    [[t('物理时间编码与终点特征','Physical timestamps and an endpoint'),
      t('动作查询包含物理时间。Alternate-DiT 交替读取语义信息与当前、终点视觉特征。','Action queries include physical time. Alternate-DiT alternates between semantic context and spatial features of the present and endpoint.')],
     [t('32 个位置，各自查询整份记忆','32 individual reads over shared memory'),
      t('每个动作时刻结合语义和状态历史，生成自己的查询。目标向量通过 18 层可学习门控调节动作生成。','Time, semantics and history form a query per command. The resulting goals modulate generation through gates in 18 expert layers.')]],
    [[t('第二阶段继续训练前向解码器','Stage 2 updates the forward decoder'),
      t('后验编码器提供教师信号。未来特征损失可以更新解码器，动作损失在预测特征处停止回传。','The posterior encoder supplies targets. Future-feature supervision can update the decoder. Action gradients stop at the forecast.')],
     [t('固定解码器，学习时间条件映射','A fixed decoder and a learned time mapping'),
      t('在 12k 配方中，预测损失穿过冻结的解码器训练 Bridge。可以在固定解码映射下研究不同时间条件。动作损失同样在预测特征处截断。','In our 12k recipe, forecast gradients flow through a frozen decoder to train the Bridge. This keeps the decoder mapping fixed across horizons. The forecast also stops action gradients.')]]
  ];
  const diagram=(i,k)=>{
    const stroke=i?'var(--accent)':'var(--baseline)';
    const path=(d,dash='')=>`<path d="${d}" stroke="${stroke}" stroke-opacity=".62" stroke-dasharray="${dash}" fill="none"/>`;
    const txt=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${stroke}">${s}</text>`;
    const node=(x,y,s,size=50)=>`<rect x="${x-size/2}" y="${y-17}" width="${size}" height="34" fill="${stroke}" fill-opacity=".085" stroke="${stroke}" rx="3"/>${txt(x,y+4,s)}`;
    const patch=(x,y,l,n=6,ink=stroke)=>`<g>${Array.from({length:n*n},(_,m)=>`<rect x="${x-21+m%n*42/n}" y="${y-21+Math.floor(m/n)*42/n}" height="${42/n-1.1}" width="${42/n-1.1}" fill="${ink}" opacity="${.45+.45*(m%n)/n}"/>`).join('')}${txt(x,y+43,l)}</g>`;
    let fig;
    if(k===0){
      const pos=i?[[136,'+0.4 s',4],[233,'+0.8 s',4],[360,'+1.6 s',8]]:[[360,'T',6]];
      fig=patch(36,73,t('当前','Now'))+path('M62 73H334','3 5')+pos.map(([x,label,n],j)=>path(`M36 48 C36 ${13+j*5} ${x} ${13+j*5} ${x} 48`)+patch(x,73,label,n,i?['var(--horizon-near)','var(--horizon-mid)','var(--horizon-far)'][j]:stroke)).join('');
    }else if(k===1){
      fig=i?node(200,24,'D  ·  384 tokens',170)+[0,1,2,3,4,5,6,7].map(j=>path(`M${131+20*j} 41L${32+48*j} 85`)).join('')+node(200,99,'g₁   g₂   ···   g₃₂',374):
        node(98,24,t('语义','Semantics'),124)+node(302,24,'C  +  P(T)',124)+path('M98 41V58H302V41M200 58V82')+node(200,99,'Alternate-DiT    ·    PE(tᵢ)',332);
    }else{
      fig=node(59,58,i?'Bridge':'VLM',98)+path('M108 58H135M265 58H292')+node(200,58,'Decoder',130)+node(346,58,i?'P(τ)':'P(T)',96)+path(i?'M346 78V103H59V78':'M346 78V103H200V78','5 3')+txt(i?200:274,123,i?t('冻结 · 梯度穿过','Frozen · gradients pass'):t('更新解码器','Decoder updates'));
    }
    return `<svg viewBox="0 0 400 135" aria-hidden="true">${fig}</svg>`;
  };
  const buttons=all('#lawam [data-design-lens]');
  function selectLens(k){
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.designLens===k)));
    all('#lawam .track').forEach((track,i)=>{
      track.querySelector('.track-graphic').innerHTML=diagram(i,k);
      track.querySelector('h4').textContent=lenses[k][i][0];
      track.querySelector('p').textContent=lenses[k][i][1];
    });
  }
  buttons.forEach(button=>button.addEventListener('click',()=>selectLens(+button.dataset.designLens)));
  selectLens(0);
})();
