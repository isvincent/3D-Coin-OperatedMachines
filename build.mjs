// 把 src/ 與函式庫打包成單一的 js/app.js，並更新離線快取版本
import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs'; import { createHash } from 'crypto';
await build({ entryPoints:['src/main.js'], bundle:true, minify:true, format:'iife', target:'es2021', outfile:'js/app.js', legalComments:'linked', logLevel:'info', loader:{'.wasm':'binary'} });
const h=createHash('sha1'); for(const f of ['index.html','css/style.css','js/app.js','manifest.webmanifest']) h.update(readFileSync(f)); const v=h.digest('hex').slice(0,10);
writeFileSync('sw.js',readFileSync('sw.js','utf8').replace(/const VERSION = '.*?'/,`const VERSION = '${v}'`)); console.log('快取版本',v);
