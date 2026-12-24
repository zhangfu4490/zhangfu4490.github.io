import {readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {calculators} from './calculators.mjs'
import {marked} from 'marked'
import {board, logo, covers, night} from './art.mjs'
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
const art=covers()
const routes={audio:'车载音频',camera:'摄像头与影像',system:'系统架构'}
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
 return {...obj,slug,href:'posts/'+slug+'.html',cover:art[obj.cover]?obj.cover:'system',tags:(obj.tags||'').split(/[,，]/).map(s=>s.trim()).filter(Boolean),minutes:Math.max(1,Math.ceil(count/290)),html,toc,body}
}).sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug))
if(!posts.length)throw Error('No articles')
const categories=[...new Set(posts.map(p=>p.category))]
const out='docs/'

mkdirSync(out+'posts',{recursive:true})
mkdirSync(out+'assets',{recursive:true})
for(const old of readdirSync(out+'posts'))if(/^[a-z0-9-]+\.html$/.test(old)&&!posts.some(p=>p.href==='posts/'+old))rmSync(out+'posts/'+old)
const save=(file,s)=>writeFileSync(out+file,s)
for(const [id,s] of Object.entries({...art,logo,board:board()}))save('assets/'+id+'.svg',s)
for(const [id,s] of Object.entries({...art,board:board()}))save('assets/'+id+'-dark.svg',night(s))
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
const page=(file,name,desc,active,content)=>{
 const root=file==='404.html'?base:file.includes('/')?'../':'./'
 const home=root+'index.html'
 const nav=[['首页',home],['文章',home+'#articles'],['归档',root+'archive.html'],['关于',root+'about.html']]
 const full=name?esc(name)+' · '+title:title+' · '+esc(site.headline+site.accent)
 const canon=esc(base+(file==='index.html'?'':file))
 const brand=`<a class="brand" href="${home}"><img width="36" height="36" src="${root}assets/logo.svg" alt="">${title}</a>`
 save(file,`<!doctype html>
<html lang="zh-CN" data-theme="dark"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${full}</title><meta name="description" content="${esc(desc)}"><meta name="color-scheme" content="light dark">
<link rel="canonical" href="${canon}"><meta property="og:type" content="${file.includes('/')?'article':'website'}"><meta property="og:title" content="${full}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">
<link rel="alternate" type="application/rss+xml" title="${title}" href="${root}feed.xml">
<link rel="icon" href="${root}assets/logo.svg" type="image/svg+xml">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('cockpit-theme')==='light'?'light':'dark'}catch{}</script>
<link rel="stylesheet" href="${root}assets/style.css"><script defer src="${root}assets/main.js"></script></head>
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
<script type="application/json" id="data">${searchData}</script>
</body></html>`)
}
const readtime=p=>`<time datetime="${p.date}">${p.date.replaceAll('-','.')}</time><i></i>${icon('clock')}${p.minutes} 分钟`
const chip=p=>`<span class="chip ${p.cover}">${esc(p.category)}</span>`
const filterURL=cat=>'#topic='+encodeURIComponent(cat)
const filter=(key,txt)=>`<a href="${filterURL(routes[key])}" class="call ${key}" aria-label="查看${routes[key]}文章">${txt}</a>`
page('index.html','',site.intro,0,`<section class="hero"><div class="wrap intro">
<div class="welcome">
<div class="eyebrow">${author?`<span>${author}</span> / `:''}ENGINEERING NOTES</div>
<h1>${esc(site.headline)}<em>${esc(site.accent)}</em></h1>
<p>${esc(site.intro)}</p>
<div class="actions"><a class="primary" href="#articles">浏览文章 ${icon('down')}</a><a class="secondary" href="about.html">关于我 ${icon('out')}</a></div>
</div>
<div class="diagram"><img class="dark-art" src="assets/board-dark.svg" width="600" height="370" alt="智能座舱主板和悬浮处理器的分层示意图"><img class="light-art" src="assets/board.svg" width="600" height="370" alt="智能座舱主板和悬浮处理器的分层示意图">
<svg viewBox="0 0 600 370" fill="none" aria-hidden="true"><path d="M83 97h55l49 49v33M510 63h-76l-57 57M526 260h-66l-47 -47"/><circle cx="187" cy="179" r="4"/><circle cx="377" cy="120" r="4"/><circle cx="413" cy="213" r="4"/></svg>
${filter('audio','I²S')}${filter('system','SoC')}${filter('camera','CSI-2')}</div>
</div></section>
<section class="wrap articles" id="articles"><div class="sectionhead"><h2>最新文章</h2>
<div class="filters" role="group" aria-label="按主题筛选">${['',...categories].map(cat=>`<button data-category="${esc(cat)}" aria-pressed="${!cat}">${esc(cat||'全部')}</button>`).join('')}</div></div>
<div class="cards">${posts.map(p=>`<article class="card" data-cat="${esc(p.category)}"><a href="${p.href}"><div class="thumb"><img class="dark-art" width="480" height="214" alt="" src="assets/${p.cover}-dark.svg"><img class="light-art" width="480" height="214" alt="" src="assets/${p.cover}.svg"></div>
<div class="caption"><div class="meta">${chip(p)}${readtime(p)}</div>
<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="more">阅读全文 ${icon('right')}</div></div></a></article>`).join('')}</div>
<div class="archiveLink"><a href="archive.html">全部归档 ${icon('right')}</a></div></section>`)
page('archive.html','文章归档','按年份查阅所有技术文章。',2,`<div class="narrow archive"><div class="eyebrow">ARCHIVE</div><h1>文章归档</h1><p class="muted">${posts.length} 篇笔记，${categories.length} 个主题</p>
${[...new Set(posts.map(p=>p.date.slice(0,4)))].map(year=>`<h2>${year}</h2>${posts.filter(p=>p.date.startsWith(year)).map(p=>`<a class="row" href="${p.href}"><time>${p.date.slice(5)}</time><strong>${esc(p.title)}</strong>${chip(p)}${icon('chev')}</a>`).join('')}`).join('')}</div>`)
page('about.html','关于我',site.intro,3,`<div class="narrow about"><div class="eyebrow">ABOUT</div><h1>${author?'你好，我是 '+author:'关于我'}</h1><div class="prose">
<p>我关注智能座舱里的系统软件，喜欢顺着信号走一遍，从芯片引脚到 Linux 驱动，再到 Android 应用。这本《${title}》用来记录一路上遇到的工程问题。</p>
<h2>这里写什么</h2><p>一个时钟为什么多出了几个周期？一块缓冲区究竟要留多大？屏幕亮起之前，应用还在等谁？我喜欢把这类问题拆成能测量、能复算的小步骤。</p>
<div class="topics">${categories.map(cat=>`<a href="index.html${filterURL(cat)}">${esc(cat)} ${icon('right')}</a>`).join('')}</div>
<h2>关于算例</h2><p>文中的示例参数用于解释方法。具体硬件的行为取决于器件规格、驱动和系统配置。文章末尾会列出可继续查阅的技术资料。</p></div>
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
