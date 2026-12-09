import fs from 'node:fs';
import vm from 'node:vm';
const script=new URL('../site/assets/report-data.js',import.meta.url);
const context={window:{}};
vm.runInNewContext(fs.readFileSync(script,'utf8'),context,{timeout:1000,filename:'report-data.js'});
const data=context.window.WFAN_REPORT_DATA;
if(!data || data.project!=='WFAN0' || !Array.isArray(data.ablations))throw new Error('Invalid WFAN0 report data');
fs.writeFileSync(new URL('../site/results.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
console.log('Synced site/results.json from site/assets/report-data.js. No build required.');
