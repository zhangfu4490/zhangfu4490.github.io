import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('./docs/',import.meta.url)))
const files=readdirSync('.',{recursive:true})
const site=JSON.parse(readFileSync('../site.json','utf8'))
const read=f=>readFileSync(f,'utf8')
const origin=new URL(site.url)
for (const asset of ['brush.woff2','OFL.txt','landscape.png'])assert.ok(existsSync('assets/'+asset),asset)
const data=JSON.parse(read('assets/search.js').slice('window.cockpitSearch='.length).trim().slice(0,-1))
assert.equal(data.length,files.filter(f=>f.endsWith('.html')).length-4)
for(const p of data)assert.ok(existsSync(p.href),p.href)
let total=0
for(const file of files.filter(f=>f.endsWith('.html'))){
 const html=read(file)
 assert.ok(html.includes('data-theme="light"'),file+' must default to ink on paper')
 assert.equal((html.match(/<h1>/g)||[]).length,1,file+' should have a single h1')
 assert.ok(html.includes('<title>')&&!html.includes('undefined')&&!html.includes('127.0.0.1'),file)
 assert.ok(!/file:\/\/|[a-z]:\\Users\\|gh[pousr]_[A-Za-z0-9]{20}/i.test(html),'Local-only information in '+file)
 const current=new URL(file.replaceAll('\\','/'),origin)
 for(const [,dest] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   const u=new URL(dest,current)
   if(u.origin!==origin.origin)continue
   const target=decodeURIComponent(u.pathname.slice(origin.pathname.length))||'index.html'
   assert.ok(existsSync(target),file+' links to missing file '+dest)
   if(u.hash&&!u.hash.startsWith('#topic='))assert.ok(read(target).includes('id="'+u.hash.slice(1)+'"'),file+' missing anchor '+dest)
   total++
 }
 assert.ok(html.includes('assets/search.js?'),file+' needs search data')
 if(/cockpit-\d{3}\.html$/.test(file)){
   assert.ok(html.includes('class="arch"')&&html.includes('class="language-python"'),file)
 }
}
const n=readdirSync('../posts').filter(f=>f.endsWith('.md')).length
assert.equal((read('feed.xml').match(/<item>/g)||[]).length,n)
assert.equal((read('sitemap.xml').match(/<loc>/g)||[]).length,n+3)
assert.ok(read('robots.txt').includes(origin.href+'sitemap.xml'))
assert.equal((read('index.html').match(/class="card"/g)||[]).length,n)
console.log('Verified '+n+' posts, '+total+' internal references, RSS, sitemap and search indexes.')
