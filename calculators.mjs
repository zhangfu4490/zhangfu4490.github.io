// Authors can insert a calculator with a standalone <!-- calc:audio --> or <!-- calc:camera -->.
const widgets={
  audio:{
    title:'算一算位时钟',
    fields:[
      ['rate','采样率 (Hz)',48000,1,1536000],
      ['slots','每帧时隙数',2,1,256],
      ['bits','时隙宽度 (bit)',32,1,128]
    ],
    result:'每帧 64 个时钟，BCLK 为 3.072 MHz',
    hint:'修改时隙宽度为 24，比较两次结果。'
  },
  camera:{
    title:'估算 NV12 的内存需求',
    fields:[
      ['stride','行步长 (B)',2048,2,131072,2],
      ['height','图像高度 (行)',1080,2,32768,2],
      ['fps','每秒帧数',30,1,1000],
      ['streams','采集路数',4,1,128],
      ['buffers','每路缓冲数',4,1,1024]
    ],
    result:'单帧 3,317,760 B，缓冲池 50.625 MiB，持续写入 398.131 MB/s',
    hint:'Y 与 UV 行步长相同，假设每行写满且高度无额外填充。'
  }
}
export function calculators(html){
  return html.replace(/<!--\s*calc:(audio|camera)\s*-->/g,(_,kind)=>{
    const {title,fields,hint,result}=widgets[kind]
    const inputs=fields.map(([key,label,value,min,max,step=1])=>`<label>${label}<input required name="${key}" type="number" value="${value}" min="${min}" max="${max}" step="${step}"></label>`).join('')
    return `<form class="calc" data-kind="${kind}"><div><strong>${title}</strong><button type="reset">恢复示例</button></div><section>${inputs}</section><output aria-live="polite">${result}</output><small>${hint}</small></form>`
  })
}
