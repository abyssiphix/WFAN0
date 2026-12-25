// The reading copy contains only the six-chapter site and its media.
// Older evidence bundles and research scripts remain in the working tree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../site/', import.meta.url));
const boards = ['zh','en'].flatMap(lang => [1,2,3,4].flatMap(i =>
  ['.mp4','-1080.mp4','.webp'].map(ext => `board-${i}-${lang}${ext}`)
));
const films = ['robospa-five-bowls', 'five-bowls', 'so101', 't0', 't1', 't2', 'forecast']
  .flatMap(name => [name+'.mp4', name+'.jpg']);
const media = [...films, ...boards];
export const readerFiles = Object.freeze([
  'index.html', 'zh/index.html', 'en/index.html',
  ...['favicon.svg','omnidimension.jpg','report-v2.js','styles.css','field-report.css',
    'reader.css','single-report.css','report-v2.css','edition.css','edition.js',
    'research.css','article.css','film.js','figures.css','long.css'].map(file => 'assets/'+file),
  ...[1,2,3,4,5].map(n => 'assets/progress-'+n+'.jpg'),
  ...media.map(file => 'assets/media/report-v2/'+file)
]);

function exportReader(output) {
  if (!output) throw new Error('Usage: node tools/export-reader.mjs <new-folder>');
  const dest = path.resolve(output);
  const relative = path.relative(source, dest);
  if (!relative || (!relative.startsWith('..'+path.sep) && !path.isAbsolute(relative)))
    throw new Error('Choose an output folder outside site/.');
  if (fs.existsSync(dest)) throw new Error('Choose a new, unused output folder.');
  for (const file of readerFiles) {
    const item = fs.lstatSync(path.join(source,file));
    if (!item.isFile() || !item.size) throw new Error('Invalid reader asset: '+file);
  }
  for (const file of readerFiles) {
    const out = path.join(dest,file);
    fs.mkdirSync(path.dirname(out),{recursive:true});
    fs.copyFileSync(path.join(source,file),out,fs.constants.COPYFILE_EXCL);
  }
  console.log(`Exported ${readerFiles.length} offline files to ${dest}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  exportReader(process.argv[2]);
}
