// Each study is part of the same document. Native disclosures work without JavaScript.
(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const expand = document.getElementById('expand-report');
  const blocks = [...document.querySelectorAll('main details')];
  function reflect() {
    const expanded = blocks.every(d => d.open);
    expand.textContent = expanded ? (zh ? '收起补充材料' : 'Collapse supporting material')
      : (zh ? '展开补充材料' : 'Expand supporting material');
    expand.setAttribute('aria-pressed', String(expanded));
  }
  expand.hidden = false;
  expand.addEventListener('click', () => {
    const opening = !blocks.every(d => d.open);
    blocks.forEach(d => { d.open = opening; });
    reflect();
  });
  blocks.forEach(d => d.addEventListener('toggle', () => {
    if (!d.open) {
      for (const video of d.querySelectorAll('video')) video.pause();
    }
    reflect();
  }));
  reflect();

  // A second click on the current fragment does not fire hashchange.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || !link.hash) return;
    const dest = document.getElementById(link.hash.slice(1));
    if (!dest) return;
    for (let node = dest; node; node = node.parentElement) {
      if (node.matches('details')) node.open = true;
    }
    if (location.hash === link.hash) {
      event.preventDefault();
      dest.scrollIntoView({behavior:'instant',block:'start'});
    }
  });
  const oldTargets = {
    'positioning':'initialization',
    'rollout-study':'execution-progress', 'solver-check':'execution-progress', 'mechanism-evidence':'execution-progress',
    'real-robot-board':'bowl-completion', 'core-metrics':'architecture',
    'completion-title':'bowl-completion', 'completion-source':'bowl-completion',
    'completion-scope':'bowl-completion', 'stat-reduction':'visual-evaluation',
    'stat-horizons':'architecture', 'stat-saving':'allocation', 'stat-memory':'allocation', 'stat-readout':'control-cycle',
    'stat-handover':'pilot', 'stat-families':'task-mix', 'conclusion':'results'
  };
  // Entries shared by archived figures and their nested controls.
  const retiredSections = {
    'representation': 'patch-map-title patch-position patch-row-label patch-index patch-help',
    'control-cycle': 'bend-note difficulty denoising-curve tail-check tail-readout tail-plot sampling',
    'robospa-table': 'robospa-chart task-failures failure-stages stage-funnel funnel-note return-svg return-grid return-distance return-object return-distance-label return-verdict return-error',
    'generalization': 'generalization-plan',
    'discussion': 'causal-study four-policies e1 e2 reporting',
    'pilot': 'comparison-plan e5',
    'pot-replay': 'replay-notes robospa-study demonstration video-tabs video-hud video-view video-stage video-caption-title video-caption video-controls video-play video-replay video-mute video-prev-frame video-next-frame video-speed video-clock video-seek video-chapters video-chapter-note video-protocol video-tab-latent_five_bowls demo-video',
    'visible-progress': 'hidden-progress e4',
    'comparison': 'robot-ablation so101-ablation correction-study recovery-check recovery-title recovery-old recovery-new recovery-count recovery-change recovery-series recovery-detail grasp-phases',
    'goal-intervention': 'goal-similarity similarity-title cos-map cos-point cos-min cos-a-out cos-a cos-b-out cos-b cos-value',
    'forecast-study': 'ablation-matrix experiment-matrix ablation-tabs ablation-panel study-protocol',
    'audit': 'evidence e0',
    'vision-controls': 'e3',
    'patch-errors': 'contact-test e6'
  };
  for (const [target, fragments] of Object.entries(retiredSections)) {
    for (const fragment of fragments.split(' ')) oldTargets[fragment] = target;
  }
  function followAlias() {
    const id = location.hash.slice(1);
    if (!Object.hasOwn(oldTargets, id)) return;
    if (oldTargets[id]==='pot-replay') {
      const view=id==='robospa-study'?'arms':'bowls';
      document.querySelector('[data-pot="'+view+'"]')?.click();
    }
    location.replace('#'+oldTargets[id]);
  }
  window.addEventListener('hashchange', followAlias);
  followAlias();

  // Native printing should include the substantive sections even if some are collapsed.
  let restore = [];
  window.addEventListener('beforeprint', () => {
    restore = blocks.filter(d => !d.open);
    restore.forEach(d => {d.open=true;});
  });
  window.addEventListener('afterprint', () => {
    restore.forEach(d => {d.open=false;});
    restore=[];
  });
})();
