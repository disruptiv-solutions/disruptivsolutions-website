import fs from 'node:fs'
import path from 'node:path'
import service from './service.mjs'
import { assets } from './platform.mjs'

// Static pages bypass Next's instrumentation-client entry point.
fs.copyFileSync(new URL(import.meta.resolve('botid/client/core')), 'public/inquiry-check.js')

const routes=JSON.parse(fs.readFileSync('ian-v2/routes.json','utf8'))
for (const [route,file] of Object.entries(routes)) {
  const target='public/ian-v2/'+file
  if(file.startsWith('views/')){
    const response=await service.fetch(new Request('https://ianmcdonald.ai'+route),{ASSETS:assets})
    const page=await response.text()
    if(!response.ok || !page.includes('https://ianmcdonald.ai'+route) || !page.includes('site-analytics.js'))throw Error('Invalid page '+route)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,page)
  } else fs.accessSync(target)
}

for (const [name,target,parts,size] of [
  ['station','public/radio/north-pole.m4a',4,68276062],
  ['meeting','public/media/meeting.mp4',3,53274105]
]) {
  fs.mkdirSync(path.dirname(target),{recursive:true})
  for(let i=0;i<parts;i++)fs.writeFileSync(target,fs.readFileSync('ian-v2/assets/'+name+'-'+i+'.bin'),{flag:i?'a':'w'})
  if(fs.statSync(target).size!==size)throw Error('Incomplete recording '+name)
}
