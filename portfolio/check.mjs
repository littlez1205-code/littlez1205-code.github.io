import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const projects = JSON.parse(readFileSync('projects.json','utf8'));
const required = ['title','category','summary','image','url','action'];
const text = v=>typeof v==='string' && v.trim().length>0;
const strings = v=>Array.isArray(v) && v.length>0 && v.every(text);
const escape = v=>v.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const seen = new Set();
assert(Array.isArray(projects) && projects.length);
const links = projects.map(item=>{
  assert(Object.keys(item).every(k=>[...required,'tags','workflow'].includes(k)), '清单含未知字段');
  assert(required.every(k=>text(item[k])) && strings(item.tags),item.title);
  const {workflow:w,image,url,title} = item;
  if(w) assert(Object.keys(w).length===3 && text(w.title) && text(w.detail) && strings(w.steps),title);
  assert(/^[\w.-]+(?:\/[\w.-]+)*\.(jpg|png|webp|svg|avif)$/i.test(image) && !image.includes('..') && statSync(image).isFile(), image);
  assert(/^(?:\/(?!\/)|https:\/\/)/.test(url) && !url.includes('\\'),url);
  const dest = new URL(url,'https://littlez1205-code.github.io');
  assert(!dest.username && !dest.password && !dest.search && dest.protocol==='https:' && !seen.has(dest.href),url);
  seen.add(dest.href);
  return `        <a href="${escape(url)}">${escape(title)} ↗</a>`;
});
const page = readFileSync('index.html','utf8').replaceAll('\r\n','\n');
const marker = /<!-- fallback:start -->[\s\S]*?<!-- fallback:end -->/;
assert(marker.test(page));
const updated = page.replace(marker,()=>['<!-- fallback:start -->',...links,'        <!-- fallback:end -->'].join('\n'));
if(updated!==page){
  assert(process.argv[2]==='--write','运行 node portfolio/check.mjs --write 更新备用链接');
  writeFileSync('index.html',updated);
}
console.log('作品字段、封面、链接格式和备用导航通过检查，共 '+projects.length+' 项。');
