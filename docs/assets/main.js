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
  try {localStorage.setItem('ink-theme', theme)} catch {}
}
const dialog = one('#search')
const input = one('#search input')
const results = one('#results')
const posts = window.cockpitSearch || []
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
  const more = document.createElement('button')
  more.type='button'
  more.className='more-posts'
  articles.append(more)
  let limit=12
  function display(category){
    let count=0
    for(const item of items){
      const match=!category||item.dataset.cat===category
      item.hidden=!match||++count>limit
    }
    more.hidden=count<=limit
    more.textContent='继续浏览 · 还有 '+Math.max(0,count-limit)+' 篇'
  }
  more.onclick=()=>{
    limit+=12
    const next=items.find(item=>item.hidden&&(!chosen||item.dataset.cat===chosen))
    display(chosen)
    if(next)next.querySelector('a').focus({preventScroll:true})
  }
  let chosen=''
  function filter(){
    const selected=new URLSearchParams(location.hash.slice(1)).get('topic')
    const category=buttons.find(b=>b.dataset.category===selected)?.dataset.category||''
    if(category!==chosen)limit=12
    chosen=category
    display(category)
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

const calc=one('#cpu')
if(calc){
  const out=calc.querySelector('output')
  const initial=out.textContent
  const format=val=>Number(val.toFixed(3))+'%'
  function snapshot(line){
    const [label,...values]=line.trim().split(/\s+/)
    if(label!=='cpu'||values.length<8||!values.every(x=>/^\d+$/.test(x)&&Number.isSafeInteger(+x)))return null
    return values.slice(0,8).map(Number)
  }
  function calculate(){
    const v=Object.fromEntries(new FormData(calc))
    if(!v.before&&!v.after)return initial
    const from=snapshot(v.before),to=snapshot(v.after)
    if(!from||!to)return '请输入两行以 cpu 开头的汇总值，每行至少包含八个非负整数。'
    const delta=to.map((x,i)=>x-from[i])
    if(delta.some(x=>x<0))return '计数器出现回退，请检查采样顺序或重新采样。'
    const total=delta.reduce((sum,x)=>sum+x,0)
    if(!total||!Number.isSafeInteger(total))return '总时间增量为零或超出可用范围，请重新采样。'
    const busy=total-delta[3]-delta[4]-delta[7]
    const parts=[`系统忙碌率 ${format(100*busy/total)}（${busy} / ${total} tick）`]
    if([v.p0,v.p1,v.duration,v.hz].some(Boolean)||[...calc.querySelectorAll('input[type=number]')].some(el=>el.validity.badInput)){
      const valid=[v.p0,v.p1].every(x=>x!==''&&Number.isSafeInteger(+x)&&+x>=0)
      if(!valid||+v.p1<+v.p0)return '请填齐进程起止计数，确认数值为非负整数且没有回退。'
      const diff=+v.p1-(+v.p0)
      if(diff>total)return '进程增量超过整机总量，请检查窗口、单位和采样范围。'
      parts.push('进程占整机 '+format(100*diff/total))
      if(v.duration||v.hz||calc.elements.duration.validity.badInput||calc.elements.hz.validity.badInput){
        const perCpu=Number(v.duration)*Number(v.hz)
        if(!(perCpu>0&&Number.isFinite(perCpu)&&Number.isSafeInteger(+v.hz)&&+v.hz>0&&Number.isFinite(100*diff/perCpu)))return '请提供正数窗口长度和正整数的每秒 tick 数。'
        parts.push('进程单核口径 '+format(100*diff/perCpu))
      }
    }
    return parts.join('  ·  ')
  }
  function update(){out.textContent=calculate()}
  calc.addEventListener('input',update)
  calc.addEventListener('reset',()=>{out.textContent=initial})
  calc.addEventListener('submit',e=>e.preventDefault())
  calc.querySelector('.example').onclick=()=>{
    const values={before:'cpu  1000 20 300 5000 40 20 20 0 0 0',after:'cpu  1240 20 400 5400 70 30 40 0 0 0',p0:650,p1:950,duration:2,hz:100}
    for(const [key,val] of Object.entries(values)) calc.elements.namedItem(key).value=val
    update()
  }
}
