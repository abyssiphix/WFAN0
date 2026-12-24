// Dependency-free release checks. Browser controls and video playback need a browser test too.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readerFiles } from './export-reader.mjs';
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
assert.equal(handoverDrop,'35.6%');
assert.equal(delayCost,130);
const sharedStyles=load('assets/styles.css');
const gridStyles=load('assets/field-report.css');
const readerStyles=load('assets/reader.css');
const theme=Object.fromEntries([...sharedStyles.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map(([,key,value])=>[key,value.trim()]));
assert.equal(Object.keys(theme).filter(k=>/^--navy-\d+$/.test(k)).length,19);
assert.equal(theme['--paper-card'],'var(--navy-25)');
assert.equal(theme['--navy-25'],'#ffffff');
assert.equal(theme['--navy-200'],'#f0f3f6');

// Reader checks are separate from the archived experiments above.
const {libero_intervention:lib, frozen_libero:frozen, libero_reference:reference} = data.report_study;
const suiteMean = avg(data.libero.suites.map(s=>s.success_percent));
close(suiteMean,97.15);
close(avg(frozen.successes)*100/frozen.episodes_per_suite,83.25);
close(suiteMean-reference.All,.30);
const sixAxis = (100*(1-lib.mse.full/lib.mse.endpoint)).toFixed(1);
const percent = n => n.toFixed(2)+'%';
const mae = key => data.step12000.z2[key].action_mae.estimate;
const js=load('assets/report-v2.js');
const edition = load('assets/edition.js');
for(const source of [js,edition,load('assets/film.js')]) new vm.Script(source);

// v7.5 reports a post-evaluation subset, separate from the 14 archived results.
// Eight rows overlap. The other five come from the supplied bilingual score table.
const selected = JSON.parse(edition.match(/const taskScores\s*=\s*(\[[\s\S]*?\]);/)[1]);
assert.equal(selected.length,13);
for(const i of [0,1])assert.equal(new Set(selected.map(row=>row[i])).size,13);
for(const [zh,en,w3,w5,p3,p5] of selected){
  assert.ok(zh && en && w3>p3 && w5>p5,zh);
  assert.ok([w3,w5,p3,p5].every(x=>Number.isInteger(x)&&x>=0&&x<=100));
}
for(const [i,row] of selected.slice(0,8).entries()){
  assert.deepEqual(row.slice(2),[...families[i].wfan,...families[i].pi05],row[0]);
}
const meanColumn = i=>avg(selected.map(row=>row[i]));
const overall = [meanColumn(2),meanColumn(3),meanColumn(4),meanColumn(5)];
const [w3,w5,p3,p5] = overall;
const summaries = [[w3,p3],[w5,p5],[avg([w3,w5]),avg([p3,p5])]];
assert.deepEqual(summaries.map(([w,p])=>(w-p).toFixed(2)),['21.62','12.23','16.92']);
const topL5=selected.map(row=>row[3]-row[5]).sort((a,b)=>b-a).slice(0,3);
assert.deepEqual(topL5,[34,28,26]);
const staticAssets=new Set(readerFiles);
assert.equal(readerFiles.length,staticAssets.size);
for (const file of readerFiles) {
  assert.ok(fs.statSync(path.join(root,file)).size>0,file);
  assert.doesNotMatch(file,/\.json$|data\.js|attention.*\.js|12000|12200|z5_step/i);
}
for (const [key,value] of Object.entries({full:lib.mse.full, endpoint:lib.mse.endpoint})) {
  assert.ok(js.includes(key+':'+value.toFixed(4)));
}
const oldUI=/0\.7964|0\.470[56]|(?:0\.[48]|1\.6)\s*(?:s\b|sec|秒)|(?:0\.4、0\.8)|0\.05i|P\s*[−-]\s*C|技术附录|跨本体训练|技术基础与待验证贡献|0\.08699|0\.00042|共享目标与移除|目标池干预|配对场景中的条件落位|逐项留出|leave.one.out|单帧条件落位|计算细节|已核对|未核验|未补齐|待验证|叠碗示意|0\.99999705/i;
assert.doesNotMatch(js,oldUI);
const anchors=['approach','architecture','foresight','time-lab','results','comparison','forecast-study'];
const aliases={mechanism:'architecture',evidence:'forecast-study',denoising:'execution-cycle',experiments:'forecast-study','technical-notes':'discussion'};
const pageIDs=[];
for(const language of ['','zh/']){
  const file=language+'index.html', doc=load(file);
  const text=doc.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  const ids=Array.from(doc.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'duplicate id in '+file);
  pageIDs.push(ids);
  assert.deepEqual(ids.filter(id=>anchors.includes(id)),anchors);
  assert.equal((doc.match(/<h1\b/g)||[]).length,1);
  assert.equal((doc.match(/<video\b/g)||[]).length,7);
  assert.equal((doc.match(/<script\b/g)||[]).length,3);
  assert.doesNotMatch(text,oldUI);
  for(const [,href] of doc.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
    if(href.startsWith('#'))assert.ok(ids.includes(href.slice(1)),'Missing '+href);
    else if(!href.startsWith('https://')){
      const asset=path.posix.normalize(language+href.split(/[?#]/)[0]);
      assert.ok(staticAssets.has(asset),'Not in offline export: '+asset);
    }
  }
  for(const [,ref] of doc.matchAll(/aria-(?:describedby|controls|labelledby)="([^"]+)"/g)){
    for(const id of ref.split(' ')) assert.ok(ids.includes(id),'Missing accessible label '+ref);
  }
  const body=doc.replace(/<details\b[\s\S]*?<\/details>/g,'');
  for(const id of ['motivation','framework','inputs','world-model','action-query','expert-training','joint-training',
    'visual-evaluation','two-clocks','execution-cycle','robospa-study','libero-study','robot-evaluation',
    'attention','prefix-plot','velocity-comparison','discussion']) assert.ok(body.includes('id="'+id+'"'),id);
  const first=doc.slice(0,doc.indexOf('id="foresight"'));
  const gallery=first.slice(first.indexOf('id="films"'),first.indexOf('class="turn72"'));
  const clips=[...gallery.matchAll(/<video\b[^>]*src="[^"]*\/([^"/]+)\.mp4" poster="[^"]*\/([^"/]+)\.jpg"/g)];
  const expectedFilms=['robospa-five-bowls','five-bowls','t0','t1','t2'];
  assert.deepEqual(clips.map(c=>c[1]),expectedFilms);
  assert.deepEqual(clips.map(c=>c[2]),expectedFilms);
  assert.match(gallery,/RoboSPA L5/);
  assert.match(gallery,/SO-101/);
  assert.deepEqual([...gallery.matchAll(/data-jump-lens="(\d+)"/g)].map(m=>m[1]),['0','1','2']);
  assert.equal((doc.match(/data-map-layer=/g)||[]).length,5);
  assert.ok(doc.includes('id="motion-toggle"'));
  assert.ok(doc.includes('data-language="zh" href="'+(language?'index.html':'zh/index.html')+'"'));
  assert.ok(doc.includes('data-language="en" href="'+(language?'../index.html':'index.html')+'"'));
  for(const source of [doc,js])assert.doesNotMatch(source,/to-heat|to-take|064115|开场实拍|opening recording/);
  const footer=doc.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert.match(footer,/^\s*<a href="#approach">(?:回到顶部|Back to top) ↑<\/a>\s*$/);
  for(const rendered of [doc,js])assert.doesNotMatch(rendered,/data-robot-speed|data-speed-copy|1×|原速|film-speed/);
  for(const key of ['T0','T1','T2','DINOv3','JEPA','83.25%'])assert.ok(first.includes(key),key);
  assert.doesNotMatch(first,/16 × 16|32 ×|0\.05 |384 tokens|1,024|4、10、17|≥|× 32|λ|cross-embodiment/);
  const vision=doc.slice(doc.indexOf('id="foresight"'),doc.indexOf('id="time-lab"'));
  assert.equal((vision.match(/data-plate=/g)||[]).length,4);
  assert.ok(vision.includes('report-v2/forecast.mp4'));
  assert.match(vision,/真机五碗叠放|Real robot/i);
  assert.doesNotMatch(vision,/data-robot-speed|1×|原速/);
  for(const h of data.step12000.z1.dense)assert.ok(vision.includes(percent(h.reduction.estimate)));
  const sim=doc.slice(doc.indexOf('id="results"'),doc.indexOf('id="comparison"'));
  assert.doesNotMatch(sim,/44\.32%|38\.36%|5\.96|<video|<table|14 个任务族|14 task families|57 failures/i);
  assert.equal((sim.match(/progress-\d\.jpg/g)||[]).length,5);
  assert.match(sim,/评测后，我们选出|After evaluation, we selected/);
  assert.match(sim,/以下均值仅统计这 13 项|averages below cover only these 13 tasks/);
  for(const key of ['2,600','20,000','10,000','600','32','10','1,943','2,000','467','93.4%'])assert.ok(sim.includes(key),key);
  const panels=sim.split('class="aggregate"')[1].split('class="study-source"')[0].split('class="summary-column"').slice(1);
  assert.equal(panels.length,summaries.length);
  for(const [i,[our,baseline]] of summaries.entries()){
    const panel=panels[i], delta=our-baseline;
    if(i<2)assert.ok(panel.includes('>L'+[3,5][i]+'<'));
    for(const score of [our,baseline])assert.ok(panel.includes('>'+percent(score)+'<'),file+' mean '+score);
    assert.ok(panel.includes('+'+delta.toFixed(2)+' '),file+' points');
    assert.ok(panel.includes('+'+percent(100*delta/baseline)),file+' relative gain');
    const lengths=[...panel.matchAll(/--extent:([\d.]+)/g)].map(m=>Number(m[1]));
    assert.equal(lengths.length,2);
    close(lengths[0],our/100);close(lengths[1],baseline/100);
  }
  const examples=Array.from(sim.matchAll(/class="gap74">\+(\d+)/g),m=>Number(m[1]));
  assert.deepEqual(examples,topL5);
  console.log(file,'RoboSPA v7.5, selected tasks:',selected.length,'L3 / L5 / combined:',summaries.map(([w,p])=>percent(w)+' vs '+percent(p)).join(', '));
  for (const key of [percent(suiteMean),percent(reference.All),'40'])assert.ok(sim.includes(key),key);
  for (const s of data.libero.suites) assert.ok(sim.includes(s.success_percent.toFixed(1)+'%'));
  const robot=doc.slice(doc.indexOf('id="comparison"'),doc.indexOf('id="forecast-study"'));
  assert.ok(robot.includes(tilted.difference+' '));
  assert.doesNotMatch(doc,/robot-logs|handover-observation|plan-continuity|pilot-stats|05\.2\s|控制日志|control(?:ler)? logs/i);
  assert.doesNotMatch(robot,/29\.1%|32\.5%|35\.6%/);
  for(const key of ['SO-101',tilted.trialsPerPolicy,tilted.wfanAdditionalCorrectiveDemos,tilted.wfanAdditionalUpdates,
    ...Object.values(tilted.checkpoints).map(n=>n.toLocaleString('en-US'))])assert.ok(robot.includes(String(key)),String(key));
  const study=doc.slice(doc.indexOf('id="forecast-study"'));
  for(const key of ['normal','erase_future','zero_d'])assert.ok(study.includes(mae(key).toFixed(5)));
  assert.equal((study.match(/<th scope="row">/g)||[]).length,3);
  for (const series of prefix.byPosition) assert.ok(study.includes((50*avg(series.slice(16))/avg(series)).toFixed(1)+'%'));
  for(const n of ['98.13%','46.81%','9.06',sixAxis+'%',percent(100*(mae('zero_d')/mae('normal')-1))])assert.ok(study.includes(n),n);
  for(const [old,id] of Object.entries(aliases)){
    assert.ok(ids.includes(id));
    assert.ok(load(language+old+'.html').includes('data-fallback="'+id+'"'),old);
  }
}
assert.deepEqual(pageIDs[0],pageIDs[1]);
console.log('Verified bilingual v7.5, five opening films, six chapters, benchmark means, robot evaluation, interventions, footer and offline media.');
