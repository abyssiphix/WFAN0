// Dependency-free release checks. Browser controls and video playback need a browser test too.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const load = file => fs.readFileSync(path.resolve(root, file), 'utf8');
const script = (file, key) => {
  const env = {window:{}};
  vm.runInNewContext(load('assets/'+file), env, {filename:file,timeout:3000});
  return JSON.parse(JSON.stringify(env.window[key]));
};
const close = (x,y,tol=1e-8) => assert.ok(Math.abs(x-y)<tol, x+' vs '+y);
const avg = arr => arr.reduce((x,y)=>x+y,0) / arr.length;
const data = script('report-data.js','WFAN_REPORT_DATA');
assert.deepEqual(data, JSON.parse(load('results.json')));
const joint = script('joint-attention-12k.js','WFAN_JOINT');
const {goalPool:pool,prefix,training} = data.diagnostics1217;
const intervention = joint.intervention;
assert.equal(prefix.step, joint.step);
assert.equal(prefix.pairs, intervention.checks.nPaired);
assert.deepEqual(prefix.horizons, intervention.horizons);
const both = intervention.routes.indexOf('both');
assert.deepEqual(prefix.byPosition, intervention.byAction.map(a=>a[both]));
for (const [i,values] of prefix.byPosition.entries()) {
  assert.equal(values.length, 32);
  close(avg(values), intervention.change[i][both]);
}
const [near,mid,far] = prefix.byPosition;
assert.ok(far.every((x,i)=>x<near[i] && x<mid[i]));
close(50*avg(far.slice(16))/avg(far),69.2855274,1e-6);
close(25*avg(far.slice(0,8))/avg(far),12.0795082,1e-6);

assert.equal(pool.step,12200);
assert.equal(pool.demos,8);
assert.equal(pool.windows*pool.drawsPerWindow,928);
assert.equal(pool.cosine.length,32);
for (const [i,row] of pool.cosine.entries()) {
  assert.equal(row.length,32);
  close(row[i],1);
  row.forEach((value,j)=>{
    assert.ok(value<=1 && value>-1);
    close(value,pool.cosine[j][i]);
  });
}
close(pool.cosine[0][31],0.9999970527);
assert.equal(pool.gates.length,18);
for (const [gate,amplitude,diff] of pool.gates) {
  close(Math.abs(gate)*pool.meanNorm,amplitude,8e-6);
  close(Math.abs(gate)*pool.firstLastL2,diff,1e-7);
}
const {native,constant_080,no_pool}=pool.variants;
close(no_pool.shift/constant_080.shift,8.71,.005);
for (const [key,row] of Object.entries(pool.variants)) {
  close(row.mae-native.mae,row.deltaMAE);
  assert.ok(row.demoBootstrap95[0]<=row.deltaMAE && row.deltaMAE<=row.demoBootstrap95[1]);
  if (key!=='no_pool') assert.ok(Math.abs(row.deltaMAE)<.000005);
}
assert.equal(training.trainable+training.frozenLAM, training.countedOnce);
assert.deepEqual(data.model.horizons.map(n=>n*1000-data.report_study.so101_pilot.wfan.frame_age_ms),[-245,155,955]);
const families=data.report_study.robospa.rows;
assert.equal(families.length,14);
assert.equal(families[0].task.zh,'五碗摆放');
assert.equal(families[6].task.zh,'重复双臂抬锅');
const bowls=data.videos.find(clip=>clip.id==='latent_five_bowls');
assert.equal(bowls.src,data.video.file);
assert.equal(bowls.fps,data.video.fps);
assert.ok(bowls.chapters.every(c=>c.time>=0 && c.time<data.video.duration_seconds));
const clips=[data.pot_replay.horizons.src,data.pot_replay.arms.src,bowls.src];
assert.equal(new Set(clips).size,3);
for(const file of clips) assert.ok(fs.statSync(path.join(root,file)).size>0);
assert.equal(families[12].task.zh,'薯条面包分区');
for (const [k,...expected] of [[-1,9.71,2.21],[6,8.15,-.23],[12,12.38,4.46]]) {
  const kept=families.filter((_,i)=>i!==k);
  expected.forEach((v,i)=>close(avg(kept.map(d=>d.wfan[i]-d.pi05[i])),v,.005));
}
const tilted = data.realRobot.tasks.find(t => t.tiltedStart)?.tiltedStart;
assert.equal(tilted.metric,'five_bowl_episode_completion');
assert.equal(tilted.direction,'WFAN0 minus pi0.5');
assert.equal(tilted.unit,'percentage_points');
assert.equal(tilted.difference,20);
assert.equal(tilted.trialsPerPolicy,10);
assert.deepEqual(tilted.checkpoints,{wfan:12200, pi05:12000});
assert.deepEqual([tilted.wfanAdditionalCorrectiveDemos,tilted.wfanAdditionalUpdates],[34,200]);
assert.ok(data.realRobot.tasks.every(t=>!t.fieldEstimate));
assert.doesNotMatch(JSON.stringify(data),/field estimates|operator estimates|现场估计/i);
const pilot=data.report_study.so101_pilot;
const handoverDrop=(100*(1-pilot.wfan.handover_p50/pilot.pi05.handover_p50)).toFixed(1)+'%';
const delayCost=pilot.wfan.inference_ms-pilot.pi05.inference_ms;
const chapters=['approach','architecture','foresight','time-lab','results','comparison','forecast-study','resources'];
const legacy={
  mechanism:'architecture', evidence:'forecast-study', denoising:'control-cycle',
  experiments:'forecast-study', 'technical-notes':'resources'
};
// Keep the SVG, spatial budgets and sensitivity curves on one horizon order.
const sharedStyles=load('assets/styles.css');
const gridStyles=load('assets/field-report.css');
const readerStyles=load('assets/reader.css');
const theme=Object.fromEntries([...sharedStyles.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map(([,key,value])=>[key,value.trim()]));
assert.equal(Object.keys(theme).filter(k=>/^--navy-\d+$/.test(k)).length,19);
assert.equal(theme['--paper-card'],'var(--navy-25)');
assert.equal(theme['--navy-25'],'#ffffff');
assert.equal(theme['--navy-200'],'#eef2f8');
const horizons=['near','mid','far'];
const gridKeys=[':first-child','',':last-child'];
for (const [i,horizon] of horizons.entries()) {
  const token='var(--horizon-'+horizon+')';
  assert.ok(gridStyles.includes('.budget-grids>div'+gridKeys[i]+'{color:'+token),'Spatial budget '+horizon);
  assert.ok(readerStyles.includes('.delay-'+i+' {--series:'+token),'Action shift '+horizon);
}
assert.doesNotMatch(load('assets/field-report.js'),/row\.adaptation|12,[02]00/);
assert.doesNotMatch(load('assets/app.js'),/STEP 12000|· step12000 ·/);
assert.doesNotMatch(load('assets/app.js'),/RoboSPA 此接口读取驱动目标|verified physical qpos/);
// Check the report and its interactive text. Research records retain their own status fields.
const processNotes = /已核对|未核验|未核对|有待验证|待验证|待执行|待补齐|复核与误差|还需在相同数据|仍需标定|进一步验证需要|归档计数|尚无法据此|独立复测|与核验口径|校验|Archived counts checked|verification scope|32-window cross-check|still need calibration|insufficient to reproduce|matched retraining|with logging enabled|ja-validation|status-badge/i;
for (const source of ['app','field-report','joint-attention','attention','stream-attention','reader','method-appendix','single-report']) {
  assert.doesNotMatch(load('assets/'+source+'.js'),processNotes,source+' has internal review copy');
}
const byFile=new Map();
for (const language of ['','zh/']) {
  const file=language+'index.html', doc=load(file);
  const allIds=[...doc.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const ids=new Set(allIds);
  assert.equal(ids.size,allIds.length,'Duplicate id in '+file);
  if (language) assert.deepEqual(ids,byFile.get('index.html').ids,'Translation anchors differ');
  byFile.set(file,{doc,ids});
  assert.equal((doc.match(/<h1\b/g)||[]).length,1);
  assert.deepEqual(allIds.filter(id=>chapters.includes(id)),chapters);
  // The research narrative must remain accessible when every disclosure is closed.
  const inlineStudies=['inputs','time-bridge','expert-training','adaptation','training','gradient-routes',
    'heatmap-reading','patch-budget','visual-evaluation','patch-errors','execution-progress',
    'pot-replay','visible-progress','robospa-table','task-scope','libero-analysis','placement',
    'so101-versions','pilot','vision-controls','influence-paths',
    'goal-intervention','shared-goal','gate-study','velocity-comparison','discussion'];
  let depth=0, bodyIds=[];
  for (const el of doc.matchAll(/<\/?[a-zA-Z][^>]*>/g)) {
    if (el[0]==='</details>') depth--;
    if (el[0].startsWith('<details ')||el[0]==='<details>') depth++;
    assert.ok(depth>=0, file+' extra disclosure closing tag');
    const id=el[0].match(/\sid="([^"]+)"/)?.[1];
    if (depth===0 && id && inlineStudies.includes(id)) bodyIds.push(id);
  }
  assert.equal(depth,0);
  assert.deepEqual(bodyIds,inlineStudies,file+' main study order or visibility changed');
  const resources=doc.slice(doc.indexOf('id="resources"'));
  assert.deepEqual([...resources.matchAll(/<details class="inplace[^"]*" id="([^"]+)"/g)].map(m=>m[1]),
    ['audit','compare-lawam']);
  assert.equal((doc.match(/class="chapter-topics"/g)||[]).length,6);
  assert.ok(doc.includes('<meta name="theme-color" content="'+theme['--navy-975']+'">'));
  const swatches=[...doc.matchAll(/<pattern id="arch-grid-(\d+)"[^>]*><rect [^>]*fill="([^"]+)"/g)];
  assert.deepEqual(swatches.map(([,id,fill])=>[id,fill]),
    data.model.horizons.map((seconds,i)=>[String(Math.round(seconds*10)).padStart(2,'0'),'var(--horizon-'+horizons[i]+')']));
  // Keep supporting evidence while excluding generic examples and unfinished protocols.
  assert.match(resources,/data-step12000-summary/);
  assert.doesNotMatch(doc,processNotes,file+' has internal review copy');
  assert.doesNotMatch(doc,/检查点|\bcheckpoint\b|targets=False|还需控制场景|needs a separate evaluation/i);
  for (const key of ['region-share','quiet-copy','quiet-prediction']) {
    assert.ok(doc.includes('data-study="'+key+'"'), file+' missing regional MSE detail '+key);
  }
  for (const metric of Object.values(data.report_study.libero_intervention.mse)) {
    assert.ok(doc.includes(metric.toFixed(4)),file+' missing LIBERO intervention '+metric);
  }
  assert.doesNotMatch(resources,/两套完整策略|two full policies|Comparing the full policies/);
  assert.deepEqual([...resources.matchAll(/<h3>([AB]\.\d)/g)].map(m=>m[1]),['B.1','B.2','B.3']);
  assert.doesNotMatch(doc,/href="[^"]*results\.json"|data-export|download-zone|WFAN0-results\.json/);
  assert.match(resources,/class="home-jump" href="#approach"/);
  assert.doesNotMatch(doc,/id="(?:patch-index|bend-note|difficulty|denoising-curve|sampling|tail-plot|task-failures|failure-stages|stage-funnel|return-error|generalization-plan|causal-study|robot-ablation|ablation-matrix|experiment-matrix|study-protocol|evidence)"/);
  assert.doesNotMatch(doc,/去噪曲折度|轨迹直度|高曲折度|各阶段的累积损失|终局判定的几何约束|证据来源与待核对项|E0–E6|ORDERED CLICK \/ L5|RETURN-TO-ORIGIN \/ PHYSICAL CRITERIA/i);
  assert.deepEqual([...doc.matchAll(/FIG\. (\d\d)\b/g)].map(m=>m[1]), ['01','02']);
  const sheets=[...doc.matchAll(/href="[^"]*assets\/([\w-]+\.css)([^"]*)"/g)];
  assert.equal(sheets.length,11,file+' missing style sheet');
  assert.ok(sheets.some(([,name])=>name==='single-report.css'));
  assert.ok(sheets.every(([,name,version])=>version==='?v=methods-1219'),file+' has mixed stylesheet versions');

  for (const key of ['expand-report','five-bowls','bowl-completion','generalization','scale','handover-observation','robot-logs','goal-profile',
    'architecture-svg','heatmap-replay','goal-intervention','gate-bars','gate-detail','attention','joint-attention','stream-attention',
    'prefix-check','pilot','control-cycle','task-mix','lawam','command-protocol','audit','step12000-audit','discussion'])
    assert.ok(ids.has(key),file+' lacks '+key);
  const fragment = (from,to) => {
    const first = doc.indexOf('id="'+from+'"');
    const last = doc.indexOf('id="'+to+'"');
    assert.ok(first>=0 && last>first, file+' expected '+from+' before '+to);
    return doc.slice(first,last);
  };
  const intro=fragment('approach','motivation');
  assert.match(intro,/class="motivation-jump" href="#motivation"/);
  assert.match(intro,/class="results-jump" href="#results"/);
  assert.match(intro,/data-robot-speed="1"/);
  assert.doesNotMatch(intro,/bowl-completion|tilted|翘起|倾斜|20 个百分点|20 percentage points|lead-test/i);
  const rationale=fragment('motivation','architecture');
  assert.ok(rationale.includes(language?'为什么做 WFAN0？':'Why WFAN0?'));
  assert.match(rationale,/class="model-jump" href="#architecture"/);
  assert.match(rationale,/href="#visual-evaluation"/);
  assert.match(rationale,/href="#influence-paths"/);
  assert.doesNotMatch(rationale,/<details\b|tilted|翘起|倾斜|lead-test|\d+(?:\.\d+)?%|留出示范|held-out/i);
  const forecast=data.step12000.z1.dense.at(-1);
  for (const value of [data.model.chunk,...data.model.horizons])
    assert.ok(rationale.includes(String(value)),file+' intro lacks '+value);
  const model=fragment('architecture','foresight');
  assert.match(model,language?/蓝色路径.*青色路径/:/blue path.*cyan path/);
  assert.doesNotMatch(rationale+model,/碗|盘子|抓放|抓取|松爪|夹爪|开场实拍|SO-101|\bbowls?\b|\bgrasp\w*\b|\bgripper\w*\b|\bplate\b|opening video/i);
  assert.match(model,/href="#libero-frozen"/);
  assert.match(model,/id="time-queries"/);
  assert.ok(model.includes(language?'去噪进度':'flow time'));
  assert.ok(model.includes(language?data.model.flow_steps+' 次去噪':data.model.flow_steps+' denoising steps'));
  assert.doesNotMatch(model,/333\/400|83\.25%/);
  const libero=fragment('libero-analysis','libero-board');
  assert.ok(libero.includes('id="libero-frozen"') && libero.includes('333/400') && libero.includes('83.25%'));
  assert.ok(model.includes('0.05 L<sub>dyn</sub> + 0.01 L<sub>z</sub>'));
  const visual=fragment('visual-evaluation','frames');
  for (const f of [data.step12000.z1.dense[0],forecast]) {
    for (const m of ['causal_mse','current_mse'])
      assert.ok(visual.includes(f[m].estimate.toFixed(5)),file+' feature loss mismatch');
    assert.ok(visual.includes(f.reduction.estimate.toFixed(2)+'%'));
  }
  // Keep execution progress, observation delay and the controller timing trace together.
  assert.doesNotMatch(doc,/solver-check|rollout-study|mechanism-evidence|data-step12000-systems|\bZ[34]\b|Z1–Z4/);
  assert.match(fragment('time-lab','results'),/id="delay-check"[\s\S]*id="command-protocol"[\s\S]*id="deployment"/);
  const execution=fragment('execution-progress','command-protocol');
  assert.ok(execution.includes(String(data.model.flow_steps)) && execution.includes(String(data.model.chunk)));
  assert.doesNotMatch(doc,/correction-study|recovery-check|data-recovery|recovery-chart|grasp-phases|goal-similarity|cos-lab|cos-map|cos-knobs|cos-result|0\.999997|目标向量相似度|纠偏续训|corrective training/i);
  assert.doesNotMatch(load('assets/field-report.js'),/correctionProbe|recovery-series/);
  assert.doesNotMatch(load('assets/reader.js'),/cos-map|cos-point|data\.cosine/);
  const paths=fragment('influence-paths','readout-study');
  for (const row of prefix.byPosition)
    for (const part of [row.slice(0,8),row.slice(16)])
      assert.ok(paths.includes(avg(part).toFixed(5)),file+' temporal sensitivity mismatch');

  assert.match(model,/id="dual-path"/);
  assert.match(fragment('architecture','initialization'),/id="architecture-svg"/);
  assert.match(fragment('initialization','architecture-math'),/class="r-lineage"/);
  assert.match(fragment('time-lab','command-protocol'),/id="control-cycle"/);
  const simulation=fragment('results','comparison');
  assert.match(simulation,/id="task-mix"/);
  assert.equal((simulation.match(/<video\b/g)||[]).length,1,file+' expected one simulation player');
  assert.doesNotMatch(doc,/id="(?:replay-notes|robospa-study|video-stage|demonstration)"/);
  const replay=fragment('pot-replay','visible-progress');
  assert.deepEqual([...replay.matchAll(/data-pot="([^"]+)"/g)].map(m=>m[1]),['horizons','arms','bowls']);
  assert.ok(replay.includes(data.pot_replay.horizons.src));
  for (const model of ['wfan','pi05'])
    assert.ok(replay.includes('id="pot-'+model+'">'+families[6][model][1]+'%'));
  assert.doesNotMatch(doc,/budget-plan|已检查中期训练配置|LIBERO 配置与结果的绑定|近期或中期优先只展示|config-to-result binding|inspected mid-training config|proposed 384-token layouts/);
  assert.deepEqual([...doc.matchAll(/data-budget="([^"]+)"/g)].map(m=>m[1]),['mixed','near','middle','full']);
  const estimator=doc.match(/<details class="boundary"><summary>(?:可选终点估计器|Optional endpoint estimator)[\s\S]*?<\/details>/)?.[0];
  assert.match(estimator,/RoboSPA.*λ<sub>F<\/sub>.*0\.01.*λ<sub>align<\/sub>.*LIBERO.*λ<sub>align<\/sub>.*0\.05/);
  for (const id of ['robospa-table','task-scope','libero-analysis','libero-board','placement'])
    assert.ok(simulation.includes('id="'+id+'"'),file+' missing simulation comparison '+id);
  assert.ok(simulation.includes(data.libero.success_percent.toFixed(2)+'%'));
  for (const level of [0,1]) {
    const gaps=families.map(r=>r.wfan[level]-r.pi05[level]).sort((a,b)=>a-b);
    const held=gaps.map((_,i)=>avg(gaps.filter((v,j)=>i!==j)));
    const middle=gaps.length/2;
    for (const value of [avg(gaps.slice(middle-1,middle+1)), Math.min(...held), Math.max(...held)]) {
      const label=value.toFixed(2).replace('-','−');
      assert.ok(simulation.includes(label),file+' missing RoboSPA gap '+label);
    }
  }
  const robot=fragment('comparison','forecast-study');
  const tilt=fragment('bowl-completion','robot-logs');
  assert.doesNotMatch(tilt,/\b(?:50|70|87|99)(?:\.0)?%|\b[57]\s*\/\s*10\b|data-field=/);
  assert.ok(tilt.includes(language?'20 个百分点':'20 percentage points'));
  assert.ok(tilt.includes(language?'10 局':'10 trials per policy'));
  assert.ok(tilt.includes(tilted.wfanAdditionalCorrectiveDemos+(language?' 条针对首次抓取的示范':' additional first-grasp demonstrations')));
  assert.ok(robot.includes('120') && robot.includes('154'),file+' missing training set sizes');
  const visibleCopy=doc.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ');
  assert.doesNotMatch(visibleCopy,/\b(?:12(?:\.2)?k|10k|20k|12[ ,]?[02]00|22[ ,]?500)\b|step\s*12[02]00/i);
  assert.ok(robot.includes(handoverDrop) && robot.includes(delayCost+(language?' 毫秒':' ms')));
  assert.match(fragment('generalization','forecast-study'),/class="tilt-illustration"/);
  assert.match(fragment('goal-profile','velocity-test'),/id="goal-intervention"[\s\S]*id="shared-goal"[\s\S]*id="gate-study"/);
  const pairing=fragment('shared-goal','gate-study');
  assert.match(pairing,/116[\s\S]*928[\s\S]*0\.02089/);
  assert.doesNotMatch(pairing,/8⁸|区间按示范分组|Avoid comparing MAE|results\.json/);
  assert.doesNotMatch(doc,/tabletop\/|(?:evidence|mechanism|experiments|technical-notes|denoising)\.html/);
  const header=doc.match(/<header class="site-header">([\s\S]+?)<\/header>/)[1];
  assert.match(header,/<a class="site-brand" href="#approach" aria-label="OmniDimension 维泛智能/);
  assert.match(header,/<image href="(?:\.\.\/)?assets\/omnidimension\.jpg"/);
  assert.doesNotMatch(header,/class="wordmark"/);
  assert.match(doc,/<h1[^>]*><span class="hero-name">WFAN<em>0<\/em>/);
  const nav=doc.match(/<nav\b[^>]*>([\s\S]+?)<\/nav>/)[1];
  assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),chapters.slice(1));
  assert.equal((doc.match(/\sdata-design-lens=/g)||[]).length,3);
  assert.equal((doc.match(/\sdata-lens=/g)||[]).length,4);
  for (const id of ['normal','erase_future','zero_d','no_explicit_diff'])
    assert.ok(doc.includes(data.step12000.z2[id].action_mae.estimate.toFixed(5)));
  assert.ok(doc.includes(data.step12000.z1.dense.at(-1).reduction.estimate.toFixed(2)+'%'));
  assert.ok(doc.includes('69.3%'));
  assert.ok(doc.includes((no_pool.shift/constant_080.shift).toFixed(2)),file+' missing goal-pool effect ratio');
  for (const row of Object.values(pool.variants)) {
    assert.ok(doc.includes(row.shift.toFixed(7)));
    assert.ok(doc.includes(row.mae.toFixed(7)));
  }
  for (const [path,anchor] of Object.entries(legacy)) {
    const url=language+path+'.html', stub=load(url);
    assert.match(stub,/chapter-links\.js/);
    assert.ok(stub.includes('data-fallback="'+anchor+'"') && ids.has(anchor));
    assert.ok(stub.includes('href="index.html#'+anchor+'"'));
    assert.doesNotMatch(stub,/<main\b/);
    byFile.set(url,{doc:stub,ids:new Set()});
  }
}
for (const [file,{doc,ids}] of byFile) {
  for (const [,link] of doc.matchAll(/\s(?:src|href|poster)="([^"]*)"/g)) {
    const u=new URL(link,'https://local.invalid/'+file);
    if (u.origin!=='https://local.invalid') continue;
    const dest=decodeURIComponent(u.pathname.slice(1));
    assert.ok(fs.existsSync(path.join(root,dest)),file+' → '+link);
    if (u.hash) assert.ok(byFile.get(dest)?.ids.has(u.hash.slice(1)), file+' → '+link);
  }
  for (const [,labels] of doc.matchAll(/\s(?:for|aria-labelledby|aria-controls|aria-describedby)="([^"]+)"/g))
    for (const id of labels.split(/\s+/)) assert.ok(ids.has(id),file+' missing '+id);
}
console.log('Verified focused report, Midnight Slate-Navy, horizon colors, visible bilingual chapters, appendix boundaries, forecast and intervention figures, legacy routes, controller and task comparisons, goal pool, interventions and RoboSPA means.');
