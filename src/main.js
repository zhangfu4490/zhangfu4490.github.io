'use strict'
const one = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const page = document.documentElement
const menu = one('.menuBtn')
function changeMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  one('#nav').classList.toggle('shown', open)
}
menu.onclick = () => changeMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) changeMenu(false)
})
one('.theme').onclick = () => {
  const theme = page.dataset.theme === 'dark' ? 'light' : 'dark'
  page.dataset.theme = theme
  try {localStorage.setItem('cockpit-theme', theme)} catch {}
}
const dialog = one('#search')
const input = one('#search input')
const results = one('#results')
const posts = JSON.parse(one('#data').textContent)
function search() {
  const clean = s => s.toLowerCase().normalize('NFKC')
  const terms = clean(input.value.trim()).split(/\s+/)
  const matches = posts.filter(p => {
    const haystack = clean([p.title,p.category,...p.tags,p.summary,p.body].join(' '))
    return terms.every(q => haystack.includes(q))
  })
  results.replaceChildren()
  const msg = document.createElement('div')
  msg.className = 'count'
  msg.textContent = matches.length ? '找到 '+matches.length+' 篇文章' : '没有找到文章，试试其他关键词。'
  results.append(msg)
  for(const p of matches) {
    const link = document.createElement('a')
    link.href = document.body.dataset.root + p.href
    const title = document.createElement('strong')
    title.textContent = p.title
    const sub = document.createElement('span')
    sub.textContent = [p.category, ...p.tags].join('  ·  ')
    link.append(title,sub)
    results.append(link)
  }
}
function showSearch(term='') {
  input.value=term
  search()
  dialog.showModal()
  input.focus()
}
one('.find').onclick=()=>showSearch()
one('.query button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
all('[data-term]').forEach(button=>button.onclick=()=>showSearch(button.dataset.term))
input.oninput=search
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')changeMenu(false)
  if(!dialog.open && (e.key==='/' || ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){
    e.preventDefault()
    showSearch()
  } else if(dialog.open){
    const links = all('#results a')
    const index = links.indexOf(document.activeElement)
    if(e.key==='Enter'&&document.activeElement===input){
      e.preventDefault()
      links[0]?.click()
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      const next = index+(e.key==='ArrowDown'?1:-1)
      ;(links[next]||input).focus()
    }
  }
})
const articles=one('#articles')
if(articles){
  const buttons=all('[data-category]')
  const items=all('[data-cat]')
  function filter(){
    const selected=new URLSearchParams(location.hash.slice(1)).get('topic')
    const category=buttons.find(b=>b.dataset.category===selected)?.dataset.category||''
    for(const item of items)item.hidden=!!category&&category!==item.dataset.cat
    for(const btn of buttons)btn.setAttribute('aria-pressed',String(btn.dataset.category===category))
    const nav=all('#nav a')
    nav[0].removeAttribute('aria-current')
    nav[1].removeAttribute('aria-current')
    nav[category||location.hash==='#articles'?1:0].setAttribute('aria-current','page')
    if(selected)articles.scrollIntoView()
  }
  buttons.forEach(btn=>btn.onclick=()=>{
    const value=btn.dataset.category
    const hash=value?'#topic='+encodeURIComponent(value):'#articles'
    if(location.hash===hash)filter()
    else location.hash=hash
  })
  addEventListener('hashchange',filter)
  filter()
}
all('pre').forEach(pre=>{
  const btn=document.createElement('button')
  btn.className='copy'
  btn.textContent='复制'
  btn.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(pre.querySelector('code').textContent)
      btn.textContent='已复制'
    }catch{
      const range=document.createRange()
      range.selectNodeContents(pre.querySelector('code'))
      const selection=getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      btn.textContent='已选中'
    }
    setTimeout(()=>btn.textContent='复制',1600)
  }
  pre.append(btn)
})
const toc=all('aside a')
if(toc.length){
 const sync=()=>{
   const current=toc.filter(a=>one(a.hash).getBoundingClientRect().top<150).at(-1)||toc[0]
   for(const a of toc)a.classList.toggle('here',a===current)
 }
 addEventListener('scroll',sync,{passive:true})
 sync()
}


all('.calc').forEach(form=>{
  const out=form.querySelector('output')
  const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:6})
  const show=()=>{
    if(!form.checkValidity()){
      out.textContent='请检查输入范围，并确保数值符合步长要求。'
      return
    }
    const n=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]))
    if(form.dataset.kind==='audio'){
      const cycles=n.slots*n.bits
      out.textContent=`每帧 ${cycles} 个时钟，BCLK 为 ${format(n.rate*cycles/1e6)} MHz`
    }else{
      const frame=n.stride*n.height*1.5
      const pool=frame*n.streams*n.buffers/2**20
      const bw=frame*n.streams*n.fps/1e6
      out.textContent=`单帧 ${format(frame)} B，缓冲池 ${format(+pool.toFixed(3))} MiB，持续写入 ${format(+bw.toFixed(3))} MB/s`
    }
  }
  form.oninput=show
  form.onreset=()=>setTimeout(show,0)
  form.onsubmit=e=>e.preventDefault()
  show()
})
