import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./docs/',import.meta.url))
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.xml':'application/xml','.svg':'image/svg+xml','.txt':'text/plain','.woff2':'font/woff2','.png':'image/png'}
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
  try{
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(path.endsWith('/'))path+='index.html'
    const target=resolve(root,'.'+path)
    if(!target.startsWith(root)||!types[extname(target)]||path.includes('..'))throw Error()
    const data=await readFile(target)
    res.writeHead(200,{'Content-Type':types[extname(target)]+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(data)
  }catch{
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'})
    res.end(await readFile(resolve(root,'404.html')).catch(()=>Buffer.from('404')))
  }
}).listen(port,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:'+port))
