import {readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {calculators} from './calculators.mjs'
import {marked} from 'marked'
import {logo} from './art.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const site=JSON.parse(readFileSync('site.json','utf8'))
const repo=process.env.GITHUB_REPOSITORY||''
const login=site.github||repo.split('/')[0]
if(login&&!/^[a-z0-9-]+$/i.test(login)) throw Error('Invalid GitHub username')
const git=login?'https://github.com/'+login:''
const base=(process.env.SITE_URL||site.url||(repo?`https://${login.toLowerCase()}.github.io/${repo.split('/')[1].toLowerCase()===login.toLowerCase()+'.github.io'?'':repo.split('/')[1]}`:'http://127.0.0.1:4173')).replace(/\/+$/,'')+'/'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const author=esc(site.author||login||'')
const title=esc(site.title)
const posts=readdirSync('posts').filter(f=>f.endsWith('.md')).map(f=>{
 const slug=f.slice(0,-3)
 if(!/^[a-z0-9-]+$/.test(slug)) throw Error('Use lowercase English slugs in posts/: '+f)
 const file=readFileSync('posts/'+f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
 const meta=file.match(/^---\n([\s\S]+?)\n---\n/)
 if(!meta) throw Error(f+' is missing front matter')
 const obj=Object.fromEntries(meta[1].split('\n').filter(Boolean).map(line=>{const colon=line.indexOf(':');return [line.slice(0,colon).trim(),line.slice(colon+1).trim()]}))
 for(const key of ['date','title','category','summary']) if(!obj[key])throw Error('Missing '+key+' for '+f)
 if(!/^\d{4}-\d\d-\d\d$/.test(obj.date)||new Date(obj.date).toISOString().slice(0,10)!==obj.date)throw Error('Bad date for '+f)
 const text=file.slice(meta[0].length).trim()
 const toc=[]
 const html=calculators(marked.parse(text)).replace(/<h2>(.*?)<\/h2>/g,(_,h)=>{const id='part-'+(toc.length+1);toc.push({id,label:h.replace(/<[^>]*>/g,'')});return `<h2 id="${id}">${h}</h2>`}).replaceAll('<table>','<div class="table-scroll"><table>').replaceAll('</table>','</table></div>')
 const body=html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')
 const count=(body.match(/[\u3400-\u9fff]|[A-Za-z0-9]+/g)||[]).length
 return {...obj,slug,href:'posts/'+slug+'.html',tags:(obj.tags||'').split(/[,，]/).map(s=>s.trim()).filter(Boolean),minutes:Math.max(1,Math.ceil(count/290)),html,toc,body}
}).sort((a,b)=>b.date.localeCompare(a.date)||Number(b.slug==='sa8295p-00-index')-Number(a.slug==='sa8295p-00-index')||a.slug.localeCompare(b.slug))
if(!posts.length)throw Error('No articles')
const categories=[...new Set(posts.map(p=>p.category))]
const out='docs/'

mkdirSync(out+'posts',{recursive:true})
mkdirSync(out+'assets',{recursive:true})
for(const old of readdirSync(out+'posts'))if(/^[a-z0-9-]+\.html$/.test(old)&&!posts.some(p=>p.href==='posts/'+old))rmSync(out+'posts/'+old)
const save=(file,s)=>writeFileSync(out+file,s)
save('assets/logo.svg',logo)
for(const f of ['style.css','main.js'])copyFileSync('src/'+f,out+'assets/'+f)
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
 right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
 out:'<path d="M6 18 18 6M6 6h12v12"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 moon:'<path d="M21 13a9.1 9.1 0 0 1-10-10A9 9 0 1 0 21 13Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 rss:'<circle cx="5" cy="19" r="1.6" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.14c-3.21.7-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11.04 11.04 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.59.24 2.76.12 3.05.73.81 1.18 1.84 1.18 3.1 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.15c0 .3.21.66.8.55A11.5 11.5 0 0 0 12 .7Z"/>'
}
const icon=k=>`<svg class="ico ${k}" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
const searchData=JSON.stringify(posts.map(({href,title,summary,category,tags,body})=>({href,title,summary,category,tags,body}))).replaceAll('<','\\u003c')
save('assets/search.js','window.cockpitSearch='+searchData+';\n')
const page=(file,name,desc,active,content)=>{
 const root=file==='404.html'?base:file.includes('/')?'../':'./'
 const home=root+'index.html'
 const nav=[['首页',home],['文章',home+'#articles'],['归档',root+'archive.html'],['关于',root+'about.html']]
 const full=name?esc(name)+' · '+title:title+' · '+esc(site.headline+site.accent)
 const canon=esc(base+(file==='index.html'?'':file))
 const brand=`<a class="brand" href="${home}"><img width="36" height="36" src="${root}assets/logo.svg?v=ink118b" alt="">${author||title}</a>`
 save(file,`<!doctype html>
<html lang="zh-CN" data-theme="light"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${full}</title><meta name="description" content="${esc(desc)}"><meta name="color-scheme" content="light dark">
<link rel="canonical" href="${canon}"><meta property="og:type" content="${file.includes('/')?'article':'website'}"><meta property="og:title" content="${full}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">
<link rel="alternate" type="application/rss+xml" title="${title}" href="${root}feed.xml">
<link rel="icon" href="${root}assets/logo.svg?v=ink118b" type="image/svg+xml">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('ink-theme')==='dark'?'dark':'light'}catch{}</script>
<link rel="stylesheet" href="${root}assets/style.css?v=ink118b"><script defer src="${root}assets/search.js?v=ink118b"></script><script defer src="${root}assets/main.js?v=ink118b"></script></head>
<body data-root="${root}"><a class="skip" href="#main">跳到正文</a>
<header class="top"><div class="wrap bar">${brand}
<nav id="nav" aria-label="主导航">${nav.map(([label,target],i)=>`<a href="${target}"${i===active?' aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="controls">
<button class="find" aria-label="搜索文章" aria-haspopup="dialog">${icon('search')}<span>搜索文章</span><kbd>/</kbd></button>
<button class="theme" aria-label="切换深浅主题">${icon('moon')}${icon('sun')}</button>
${git?`<a class="profile" href="${git}" aria-label="GitHub 个人主页">${icon('github')}</a>`:`<a class="profile" href="${root}feed.xml" aria-label="订阅 RSS">${icon('rss')}</a>`}
<button class="menuBtn" aria-label="展开导航" aria-controls="nav" aria-expanded="false">${icon('menu')}</button></div>
</div></header><main id="main">${content}</main>
<footer><div class="wrap foot"><span>© ${new Date().getFullYear()} ${author||title}</span><div>${git?`<a href="${git}">GitHub ${icon('out')}</a>`:''}<a href="${root}feed.xml">${icon('rss')} RSS 订阅</a><a href="#main">回到顶部 ↑</a></div></div></footer>
<dialog id="search" aria-label="搜索文章"><div class="query">${icon('search')}<input type="search" aria-label="输入搜索词" placeholder="搜索标题、标签或正文…" autocomplete="off"><button aria-label="关闭搜索">${icon('close')}</button></div><div id="results" aria-live="polite"></div></dialog>
</body></html>`)
}
const readtime=p=>`<time datetime="${p.date}">${p.date.replaceAll('-','.')}</time><i></i>${p.minutes} 分钟阅读`
const chip=p=>`<span class="chip">${esc(p.category)}</span>`
const filterURL=cat=>categories.length===1?'#articles':'#topic='+encodeURIComponent(cat)
page('index.html','',site.intro,0,`<section class="hero">
 <img class="landscape" fetchpriority="high" src="assets/landscape.png" alt="" width="2172" height="724">
 <div class="wrap intro">
  <div class="welcome">
   <h1>${title}<span aria-hidden="true" class="seal">技术</span></h1>
   <p>${esc(site.intro)}</p>
   <div class="actions"><a class="primary" href="#articles">浏览文章 ${icon('down')}</a><a class="secondary" href="feed.xml">${icon('rss')} 订阅</a></div>
  </div>
 </div>
</section>
<section class="wrap articles" id="articles">
 <div class="sectionhead"><h2>最新文章</h2><a href="archive.html">全部归档 ${icon('right')}</a></div>
${categories.length>1?`<div class="filters" role="group" aria-label="按主题筛选">${['',...categories].map(cat=>`<button data-category="${esc(cat)}" aria-pressed="${!cat}">${esc(cat||'全部')}</button>`).join('')}</div>`:''}
 <div class="cards">${posts.map(p=>`<article class="card" data-cat="${esc(p.category)}"><a href="${p.href}">
 <time class="date" datetime="${p.date}"><strong>${p.date.slice(8)}</strong><small>${p.date.slice(0,7).replace('-',' · ')}</small></time>
 <div class="caption">
  <div class="meta">${chip(p)}<i></i>${p.minutes} 分钟阅读<time datetime="${p.date}">${p.date.replaceAll('-','.')}</time></div>
  <h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
  <div class="keywords">${p.tags.map(t=>`<span># ${esc(t)}</span>`).join('')}</div>
 </div><div class="more" aria-hidden="true">${icon('out')}</div>
 </a></article>`).join('')}</div>
</section>`)
page('archive.html','文章归档','按年份查阅所有技术文章。',2,`<div class="narrow archive"><h1>文章归档</h1><p class="muted">共 ${posts.length} 篇手记</p>
${[...new Set(posts.map(p=>p.date.slice(0,4)))].map(year=>`<h2>${year}</h2>${posts.filter(p=>p.date.startsWith(year)).map(p=>`<a class="row" href="${p.href}"><time datetime="${p.date}">${p.date.slice(5)}</time><strong>${esc(p.title)}</strong>${chip(p)}${icon('chev')}</a>`).join('')}`).join('')}</div>`)
page('about.html','关于我',site.intro,3,`<div class="narrow about"><h1>关于我</h1><div class="prose">
<p>你好，我是 ${author}，一名关注智能座舱系统软件的开发者。</p>
<p>我喜欢从一个具体的问题开始。监控工具里的百分比是怎样算出来的？系统还有空闲，为什么界面依然会卡？从应用到内核，一层一层找证据，是我写这本《${title}》的方式。</p>
<h2>关于这些手记</h2>
<p>这里记录 Android 与嵌入式 Linux 的开发方法。为了方便复算，文章会交代公式、单位和假设。具体设备的表现，还要结合实际采样和系统配置判断。</p>
</div>
<div class="actions">${git?`<a href="${git}" class="primary">${icon('github')} GitHub</a>`:''}<a class="secondary" href="feed.xml">${icon('rss')} RSS 订阅</a></div></div>`)

for(const [i,p] of posts.entries()){
 const next=posts[(i+1)%posts.length]
 page(p.href,p.title,p.summary,1,`<div class="reading"><div class="post">
 <a class="backlink" href="../index.html#articles">${icon('back')} 文章列表</a>
 <article><div class="meta"><a href="../index.html${filterURL(p.category)}">${chip(p)}</a>${readtime(p)}</div>
 <h1>${esc(p.title)}</h1><div class="summary">${esc(p.summary)}</div>
 <div class="prose">${p.html}</div><div class="tags">${p.tags.map(t=>`<button data-term="${esc(t)}"># ${esc(t)}</button>`).join('')}</div></article>
 ${next===p?'':`<a class="next" href="../${next.href}"><small>接着读 ${icon('right')}</small><strong>${esc(next.title)}</strong></a>`}</div>
 ${p.toc.length?`<aside><b>本篇目录</b>${p.toc.map(h=>`<a href="#${h.id}">${h.label}</a>`).join('')}</aside>`:''}</div>`)
}
page('404.html','页面未找到','页面未找到',-1,`<div class="narrow"><div class="eyebrow">404</div><h1>这里还没有笔记</h1><a class="primary" href="${esc(base)}">返回首页 ${icon('right')}</a></div>`)
save('feed.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${title}</title><link>${esc(base)}</link><language>zh-CN</language><description>${esc(site.intro)}</description><atom:link href="${esc(base)}feed.xml" rel="self" type="application/rss+xml"/>${posts.map(p=>`<item><title>${esc(p.title)}</title><link>${esc(base+p.href)}</link><guid>${esc(base+p.href)}</guid><pubDate>${new Date(p.date+'T00:00:00Z').toUTCString()}</pubDate><category>${esc(p.category)}</category><description>${esc(p.summary)}</description></item>`).join('')}</channel></rss>`)
save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['','about.html','archive.html',...posts.map(p=>p.href)].map(h=>`<url><loc>${esc(base+h)}</loc></url>`).join('')}</urlset>`)
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
save('.nojekyll','')
console.log(`Built ${posts.length} articles at ${base}`)
