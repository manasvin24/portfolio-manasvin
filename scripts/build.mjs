import {readFile, readdir, mkdir, writeFile, copyFile} from 'node:fs/promises';
import path from 'node:path';
const types = {'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.otf':'font/otf','.pdf':'application/pdf','.txt':'text/plain','.png':'image/png'};
const assets = {};
for (const file of await readdir('public', {recursive:true, withFileTypes:true})) {
  if (!file.isFile()) continue;
  const source = path.join(file.parentPath,file.name);
  assets['/' + path.relative('public',source)] = [types[path.extname(file.name)], (await readFile(source)).toString('base64')];
}
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
const worker = await readFile('worker/index.js','utf8');
await writeFile('dist/server/index.js','const assets = '+JSON.stringify(assets)+';\n'+worker);
