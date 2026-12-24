// Vector diagrams use the same oblique projection for parts and traces.
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const path=(d,stroke,width=1,fill='none',ext='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" ${ext}/>`
const rec=(x,y,w,h,r,fill,s='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${s}" stroke-width="${sw}"/>`
const cir=(x,y,r,fill,s='none',width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${s}" stroke-width="${width}"/>`
const grad=(id,colors,dx=1,dy=1)=>`<linearGradient id="${id}" x2="${dx}" y2="${dy}">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
const g=(t,body,a=1)=>`<g transform="${t}" opacity="${a}">${body}</g>`
const mark=`<path fill="currentColor" d="m0 -18 25 13 -25 13 -25 -13Z"/><path d="m-23 5 23 12 23 -12" stroke="currentColor" stroke-width="5" />`
export const logo=svg(48,48,`<g color="#275cf3" transform="translate(24,23) scale(.88)">${mark}${path('M-23 15 0 27 23 15','#275cf3',5)}</g>`)
export function board(){
 const ink='#193971',blue='#3064e9',pale='#abc8ff',gold='#ffb145'
 const defs=`<defs>${grad('pcb',['#f6fbff','#cfdefb','#a4c5ff'])}${grad('die',['#3769f3','#1548ce','#1235a5'])}${grad('metal',['#f8fcff','#b6d0fa','#eff6ff','#98b7e8'])}${grad('dark',['#47658f','#132f5a','#0d244a'])}${grad('orange',['#ffdc89','#ff9c36'])}<filter id="blur" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="11"/></filter></defs>`
 const layer=(z,content,alpha=1)=>g(`matrix(.96 .485 -1.03 .54 302 ${207-z})`,content,alpha)
 const block=(x,y,w,h,z,d,fill='url(#dark)',edge=ink,r=2,side='#315497')=>{
  let s=''
  for(let i=0;i<d;i++)s+=layer(z+i,rec(x,y,w,h,r,i===0?edge:side,edge,i===0?1.5:0))
  return s+layer(z+d,rec(x,y,w,h,r,fill,edge,1.25))
 }
 const base=rec(-134,-99,268,198,12,'#416dcf')
 let s=defs
 s+=`<g filter="url(#blur)">${layer(-23,base,.32)}</g>`
 for(let i=-5;i<=5;i++){
  s+=layer(-14,path(`M-252 ${i*33}h504M${i*33} -202v404`,'#6c99ed',.75),.21)
 }
 s+=layer(-14,rec(-145,-111,290,222,14,'none','#7ca5f7',1.5),.55)
 s+=block(-134,-99,268,198,-9,9,'url(#pcb)',ink,12,'#497de8')
 s+=layer(0,rec(-129,-94,258,188,9,'none','#fff',1.8))
 for(let k=0;k<4;k++){
  const len=k%2===0?111:80
  let t=''
  for(let i=0;i<19;i++){
   const y=i*5-45, x=53+Math.abs(i-9)*1.15
   const end=len-((i+3)%4)*3
   t+=path(`M32 ${y} H${x} l9 ${y<0?-9:9} H${end}`,i%5===1?'white':'#517fc9',1.35)
   t+=cir(end,y+(y<0?-9:9),1.95,i%3?'#416dc0':'#eda442','white',.65)
  }
  s+=layer(.3,g(`rotate(${k*90})`,t))
 }
 for(const x of [-121,121])for(const y of [-86,86]){
  s+=layer(1,cir(x,y,7.2,'url(#metal)',ink,1.5)+cir(x,y,3.9,'#21437e')+cir(x,y+1.2,2.35,'#658ccd'))
 }
 // Ribbon sockets and gold fingers
 for(const y of [-91,82]){
  s+=block(-42,y,72,9,1,6,'url(#metal)',ink,1,'#28497e')
  s+=layer(7,repeat(17,i=>rec(-39+i*4,y+.4,2.4,8.2,.6,'#e49a43',ink,.5)))
 }
 for(const x of [-122,110]){
  for(let j=0;j<2;j++){
   const y=-59+j*60
   s+=block(x,y,13,46,1,9,'url(#dark)',ink,1,'#4f6fa7')
   s+=layer(10,repeat(9,i=>rec(x+3,y+2+i*4.8,7,2.6,.4,'#ffc163')))
  }
 }
 // Capacitors, memory packages and pads
 for(const [x,y] of [[-98,15],[-95,-66],[73,-62],[72,14]]){
  s+=layer(1,repeat(10,i=>rec(x-4,y+2+i*4,32,2.2,.4,'#ffca6a','#4c70a2',.7)))
  s+=block(x,y,24,42,1,6,'url(#dark)',ink,2,'#6c91c7')
  s+=layer(7.5,cir(x+4,y+4,1.5,pale)+repeat(3,i=>rec(x+6+i*3.8,y+12,2,18,1,'#799acc')))
 }
 for(const [x,y] of [[-93,70],[50,74],[50,-83],[-86,-86]]){
  for(let j=0;j<5;j++){
   s+=block(x+j*7,y,4.6,10,1,3,j%3?'url(#metal)':'url(#orange)',ink,.7)
  }
 }
 s+=layer(1,rec(-57,-57,114,114,4,'#eaf2ff',ink,1.5)+rec(-51,-51,102,102,3,'#8baaf4',blue,1.5)+repeat(13,i=>repeat(13,j=>cir(-45+7.5*i,-45+7.5*j,2.1,'#d9ecff',blue,.55))))
 s+=`<g filter="url(#blur)">${layer(7,rec(-51,-48,112,110,8,'#102b7c'),.35)}</g>`
 for(let x of [-55,55])for(let y of [-55,55]){
  const a=302+.96*x-1.03*y,b=207+.485*x+.54*y
  s+=path(`M${a} ${b}v-66`,'#4277e9',1.1,'none','stroke-dasharray="3 5"')
 }
 for(let i=0;i<4;i++)s+=layer(58,g(`rotate(${i*90})`,repeat(16,j=>rec(50,-46+6*j,12,3.8,1,gold,ink,1))))
 s+=block(-54,-54,108,108,58,10,'url(#dark)',ink,6,'#082258')
 s+=layer(68,rec(-51,-51,102,102,4,'none','#8dace9',1.1))
 s+=block(-45,-45,90,90,68,6,'url(#die)',ink,5,'#2055dc')
 s+=layer(75,rec(-42,-42,84,84,4,'none','#6f9fff',1.15)+cir(-36,36,2,'#ffe3a0')+`<g color="#fff" transform="rotate(-90) scale(1.1)">${mark}</g>`)
 return svg(600,370,s)
}

const grid=(c)=>`<pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" stroke="${c}" stroke-width=".65" opacity=".16"/></pattern>`
function cover(colors,inner){
 const [bg,bg2,c,m]=colors
 const defs=`<defs>${grad('bg',[bg,bg2])}${grad('tint',['white',bg2,m])}${grad('deep',[m,c])}${grad('fade',[m,'#fff',m],1,0)}${grid(c)}</defs>`
 return svg(480,214,defs+rec(0,0,480,214,0,'url(#bg)')+rec(0,0,480,214,0,'url(#grid)')+inner+g('',[[30,30],[30,184],[450,30],[450,184]].map(([x,y])=>path(`M${x-4} ${y}h8m-4 -4v8`,c,1.4)).join(''),.56))
}
export function covers(){
 const b='#2355db',a='#678dff',v='#634bb7',t='#077e79'
 const audio=g('',repeat(5,k=>path(`M0 ${50+k*28}h480`,a,1,'none','stroke-dasharray="3 6"')),.46)
 +g('',repeat(76,i=>{
  const x=15+i*6
  const h=3+(.67+.33*Math.sin(i*2.17))*(50*Math.exp(-(((x-140)/40)**2))+83*Math.exp(-(((x-232)/42)**2))+38*Math.exp(-(((x-329)/47)**2)))
  return rec(x,107-h,3.6,h*2,1.8,i%5===0?'#8baafa':b)
 }),.9)+repeat(3,k=>{
  const y=x=>107+Math.sin((x+k*23)/37)*(54-8*k)*Math.exp(-(((x-240)/156)**2))
  return path('M0 107'+repeat(121,i=>`L${4*i} ${y(i*4).toFixed(2)}`),['#fff','#416cfa','#81a2fe'][k],[2.7,1.65,1.2][k])
 })+cir(232,52.8,4,'white',b,2)+cir(140,124,3.5,'white',b,2)
 const camera=g('',repeat(6,i=>path(`M0 ${48+26*i}l480 -70`,t,.8)),.25)
 +g('translate(242 107) rotate(-12)',path('M-190 0H190',t,1,'none','stroke-dasharray="5 5"')
 +path('M-142 -63L114 -24M-142 63L114 24M-92 -74L105 41M-92 74L105 -41',t,1.1)
 +g('matrix(.73 .32 0 1 98 0)',rec(-41,-51,82,102,7,'url(#deep)',t,2)+rec(-35,-47,70,94,5,'#a0ede3',t,1.1)+repeat(7,i=>path(`M-34 ${-36+i*12}h68 M${-30+i*10} -45v90`,t,.7)))
 +[40,-14,-64].map((x,i)=>g(`translate(${x} 0) scale(.51 1)`,cir(11,0,69-4*i,'url(#deep)',t,2)+cir(0,0,69-4*i,'url(#tint)',t,2)+cir(0,0,55-4*i,'url(#deep)',t,2)+cir(0,0,44-4*i,'#93f4e4',t,2)+cir(-3,0,37-4*i,'url(#deep)',t,2)+path('M-18 -21Q-4 -37 16 -21','#fff',4)+cir(8,12,5,'#a6fff1'))).join(''))
 const system=g('',repeat(12,i=>path(`M${i*52-210} 214l420 -214 M${i*52-210} 0l420 214`,v,.85)),.2)
 +g('translate(238,106)',[-1,1].map(k=>path(`M${k*200} 0h${-k*55}l${-k*24} -12h${-k*65}M${k*160} 36h${-k*42}l${-k*35} -18`,v,1.5)+cir(k*200,0,3,'white',v,2)+cir(k*160,36,3,v)).join('')+
 [40,4,-32].map((off,i)=>g(`translate(0 ${off})`,path('M-90 0v9L0 55l90-46V0',v,1.65,'url(#deep)')+path('M-90 0 0 -46 90 0 0 46Z',v,1.8,i===2?'url(#deep)':'url(#tint)')+path('M-75 0 0 -38 75 0 0 38Z','#fff',1.1)+repeat(3,j=>cir(51+j*9,30-j*4.55,1.5,'white')))).join('')+
 g('translate(0 -32) scale(1 .55)',path('M-13 -21a25 25 0 1 0 26 0M0 -32v30','#fff',6)))
 return {audio:cover(['#edf4ff','#c6d9ff',b,a],audio),camera:cover(['#e9faf7','#afece1',t,'#49c7b8'],camera),system:cover(['#f4efff','#dbd2ff',v,'#9781f4'],system)}
}


// Day and night illustrations share one geometry and different material colors.
export function night(svg){
  const palette={
    '#f6fbff':'#28477e','#cfdefb':'#183664','#a4c5ff':'#132844',
    '#193971':'#6f98e4','#497de8':'#102649','#416dcf':'#2b64de',
    '#3769f3':'#397fff','#1548ce':'#1859e3','#1235a5':'#082a86',
    '#6c99ed':'#4270be','#7ca5f7':'#35578e','#517fc9':'#558bbe',
    '#eaf2ff':'#162546','#8baaf4':'#213f75','#d9ecff':'#76c1ff',
    '#f8fcff':'#accbf2','#b6d0fa':'#3761a3','#eff6ff':'#c5ddff','#98b7e8':'#5784c6',
    '#3064e9':'#5290f8','#edf4ff':'#0d1b34','#c6d9ff':'#122c57',
    '#2355db':'#5097ff','#678dff':'#4773ef','#8baafa':'#66dcff',
    '#416cfa':'#2dd4ff','#81a2fe':'#508aff',
    '#e9faf7':'#0b202c','#afece1':'#143e45','#077e79':'#56edda',
    '#49c7b8':'#116365','#93f4e4':'#163d54','#a0ede3':'#0c303b',
    '#f4efff':'#1a1635','#dbd2ff':'#2e2057','#634bb7':'#ae91ff','#9781f4':'#6144c6'
  }
  return svg.replace(/#[0-9a-f]{6}\b/g,k=>palette[k]||k)
}
