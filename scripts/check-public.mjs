// Data-only checks. No package scripts or project dependencies are loaded.
import {execFileSync} from 'node:child_process'
import {readFileSync, lstatSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join, relative} from 'node:path'
import {createHash} from 'node:crypto'
import {TextDecoder} from 'node:util'
const root=fileURLToPath(new URL('../',import.meta.url))
const policy=JSON.parse(readFileSync(join(root,'scripts/public-files.json'),'utf8'))
const approved=new Set(policy.paths)
const reviewPath='scripts/reviewed.json'
const reviewBytes=readFileSync(join(root,reviewPath))
const reviewed=JSON.parse(reviewBytes.toString('utf8'))
const digest=data=>createHash('sha256').update(data).digest('hex')
if(!reviewBytes.equals(Buffer.from(JSON.stringify(reviewed,null,2)+'\n')))stop('Noncanonical review record')
if(Object.keys(reviewed).sort().join(',')!=='files,outputs,wheel')stop('Invalid review fields')
for(const [name,entry] of Object.entries(reviewed.files)){
  if(!approved.has(name)||name===reviewPath||!/^100(644|755):[a-f0-9]{64}$/.test(entry))stop('Invalid file record')
}
for(const [name,entry] of Object.entries(reviewed.outputs)){
  if(!approved.has(name)||!/^([a-f0-9]{64})$/.test(entry))stop('Invalid output record')
}
for(const [name,entry] of Object.entries(reviewed.wheel)){
  if(!/^(aura_fhe\/(?:__init__|client)\.py|aura_fhe-0\.3\.0\.dist-info\/(?:METADATA|WHEEL|top_level\.txt|RECORD))$/.test(name)||!/^([a-f0-9]{64})$/.test(entry))stop('Invalid wheel record')
}
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:8*1024*1024,stdio:['ignore','pipe','ignore']})
const records=buf=>buf.toString().split('\0').filter(Boolean)
function stop(reason){console.error('Public release blocked. '+reason+'. Inspect the changed files locally.');process.exit(1)}
function check(name,data){
  if(!approved.has(name))stop('Unexpected file')
  if(name===reviewPath){
    if(!data.equals(reviewBytes))stop('Review record differs from checkout')
  }else{
    const expected=reviewed.files[name]?.slice(7)??reviewed.outputs[name]
    if(!expected||digest(data)!==expected)stop('Content has no matching release approval')
  }
  const hash=policy.images[name]
  if(hash){
    if(createHash('sha256').update(data).digest('hex')!==hash)stop('Unreviewed image')
    return
  }
  if(data.length>1048576||data.includes(0))stop('Binary or oversized content')
  let text
  try{text=new TextDecoder('utf8',{fatal:true}).decode(data)}catch{stop('Expected UTF-8 text')}
  if(/^(?:MZ|version https:\/\/git-lfs\.github\.com\/spec\/v1)/.test(text)||
     /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|\b(?:github_pat_[a-zA-Z0-9_]{75,}|gh[pousr]_[a-zA-Z0-9]{36,}|AKIA[A-Z0-9]{16}|sk_live_[a-zA-Z0-9]{20,})/.test(text)||
     /[A-Za-z0-9+/_=-]{2048,}/.test(text))stop('Possible secret or embedded payload')
}
function checkTree(ref){
  const rows=ref==='index'?git('ls-files','--stage','-z'):git('ls-tree','-rz',ref)
  const expected=new Set([...Object.keys(reviewed.files),reviewPath])
  for(const r of records(rows)){
    const cut=r.indexOf('\t'),name=r.slice(cut+1)
    const [mode,second,third]=r.slice(0,cut).split(' ')
    if(!['100644','100755'].includes(mode)||!approved.has(name))stop('Unapproved path or file type')
    if(!expected.delete(name)||mode!==(name===reviewPath?'100644':reviewed.files[name].slice(0,6)))stop('Unreviewed path or mode')
    if(ref==='index'&&third!=='0')stop('Unresolved merge')
    const id=ref==='index'?second:third
    if(Number(git('cat-file','-s',id))>4194304)stop('Oversize object')
    check(name,git('cat-file','blob',id))
  }
  if(expected.size)stop('Reviewed file missing')
}
function pack(folder){
  if(!Object.hasOwn(policy.packages,folder))stop('Unknown package')
  check('scripts/public-files.json',readFileSync(join(root,'scripts/public-files.json')))
  const cwd=join(root,folder)
  const files=policy.packages[folder]
  const walk=(dir)=>{
    for(const name of readdirSync(dir)){
      const p=join(dir,name),s=lstatSync(p)
      if(s.isSymbolicLink())stop('Symbolic link')
      if(s.isDirectory()){walk(p);continue}
      if(!s.isFile()||!files.includes(relative(cwd,p).replaceAll('\\','/')))stop('Unexpected package content')
    }
  }
  for(const sub of new Set(files.filter(p=>p.includes('/')).map(p=>p.split('/')[0]))){
    const path=join(cwd,sub)
    if(!lstatSync(path).isDirectory())stop('Invalid package folder')
    if(policy.includes[folder].includes(sub))walk(path)
    else for(const n of readdirSync(path))if(n.endsWith('.md')&&!files.includes(sub+'/'+n))stop('Unexpected package document')
  }
  for(const p of files){
    const path=join(cwd,p)
    if(!lstatSync(path).isFile())stop('Missing package file')
    check(relative(root,path).replaceAll('\\','/'),readFileSync(path))
  }
  const config=JSON.parse(readFileSync(join(cwd,'package.json'),'utf8'))
  if(JSON.stringify(config.files)!==JSON.stringify(policy.includes[folder]))stop('Changed package selection')
  for(const n of readdirSync(cwd))if(/^(readme|licen[cs]e)(\.|$)/i.test(n)&&!files.includes(n))stop('Extra package document')
}
try{
  const [mode,arg]=process.argv.slice(2)
  if(mode==='--pack')pack(arg)
  else if(mode==='--pre-push'){
    // A release checkout exports one reviewed snapshot. Development stays private.
    const checked=new Set()
    for(const row of readFileSync(0,'utf8').trim().split('\n').filter(Boolean)){
      const [,local,target,remote]=row.split(' ')
      if(target!=='refs/heads/main'||/^0+$/.test(remote)||/^0+$/.test(local))stop('Only updates to the existing main branch are supported')
      if(![local,remote].every(x=>/^[a-f0-9]{40,64}$/.test(x)))stop('Invalid ref')
      if(git('cat-file','-t',local).toString().trim()!=='commit')stop('Unexpected object')
      const parents=git('show','-s','--format=%P',local).toString().trim()
      if(parents!==remote)stop('Export exactly one commit directly on top of the public head')
      if(!checked.has(local)){checkTree(local);checked.add(local)}
    }
  }else if(!mode)checkTree('index')
  else stop('Unknown mode')
  if(mode!=='--pack')console.log('Public file checks passed')
}catch{stop('Could not validate release')}
