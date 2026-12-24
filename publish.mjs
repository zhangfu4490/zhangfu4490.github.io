import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const site=JSON.parse(readFileSync('site.json','utf8'))
const origin=git('remote','get-url','--push','origin')
if(!['https://github.com/','git@github.com:'].some(prefix=>origin.replace(/\.git$/,'')===prefix+site.github+'/'+site.github+'.github.io')){
  throw Error('请先确认 origin 指向个人主页仓库。')
}
if(git('branch','--show-current')!=='main')throw Error('请在 main 分支运行。')
if(git('diff','--cached','--name-only'))throw Error('有已暂存的修改，请检查并提交后再运行。')
git('add','--',':(glob)posts/*.md','docs','src/main.js','src/style.css','site.json','build.mjs','calculators.mjs','art.mjs','serve.mjs','check.mjs','publish.mjs','README.md','package.json','package-lock.json')
if(git('diff','--cached','--name-only')) {
  console.log(git('diff','--cached','--stat'))
  console.log(git('commit','-m','Update blog posts and rebuild GitHub Pages'))
}
execFileSync('git',['push','origin','main'],{stdio:'inherit'})
console.log('已推送到 GitHub，发布进度见 '+origin.replace(/\.git$/,'')+'/actions')
