import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const code=ts.transpileModule(readFileSync('src/lib/activity.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {dayKey,summarize}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
test('counts browsers once across Central days, including listeners',()=>{
 assert.equal(dayKey(new Date('2026-12-14T05:45Z')),'2026-12-13')
 const s=summarize([{day:'a',browser:'1',counts:{radio_page_view:2,radio_radio_play:3,source_facebook:2}},{day:'b',browser:'1',repeat:true,counts:{radio_page_view:1,radio_radio_time:120}},{day:'b',browser:'2',counts:{globe_page_view:1}}],['a','b'])
 assert.deepEqual([s.views,s.visitors,s.returning,s.listeners,s.sources.facebook,s.events.radio_radio_time],[4,2,1,1,2,120])
})
for(const app of ['wishes','ornaments','globe','radio','card','village'])test(app+' strips private links and sends one view',()=>{
 const calls=[],window={}
 const document={currentScript:{dataset:{app}},addEventListener(){},createElement(){return {}},head:{append(){}},referrer:'https://facebook.com/secret'}
 const location=new URL('https://www.ianmcdonald.ai/play/'+app+'?gift=secret#secret')
 vm.runInNewContext(readFileSync('public/activity.js','utf8'),{window,location,document,localStorage:{},URL,URLSearchParams,crypto,fetch:async(_,o)=>calls.push(JSON.parse(o.body))})
 window.ianActivity('page_view')
 assert.equal(calls.length,1)
 assert.equal(calls[0].source,'facebook')
 assert.equal(calls[0].app,app)
 assert.equal(window.dataLayer.filter(v=>v[0]==='config').length,1)
 assert.ok(!JSON.stringify([calls,window.dataLayer]).includes('secret'))
})
