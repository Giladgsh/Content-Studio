import {readBrief} from '../netlify/functions/_brief.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const src=fs.readFileSync('netlify/functions/studio-next.mjs','utf8')
const chat=src.slice(src.indexOf('async function post'),src.indexOf('export default')).replace('export async','async')
test('model interfaces and output extraction',async()=>{
 for(const [provider,payload,domain] of [
  ['Gemini',{candidates:[{content:{parts:[{text:'Answer'}]}}]},'generativelanguage.googleapis.com'],
  ['Claude',{content:[{type:'text',text:'Answer'}]},'api.anthropic.com'],
  ['OpenAI',{output:[{content:[{type:'output_text',text:'Answer'}]}]},'api.openai.com']
 ]){
 const f=vm.runInNewContext(chat+';converse',{env:{},AbortSignal,fetch:async(url,o)=>{assert.equal(new URL(url).hostname,domain);assert.equal(o.method,'POST');return Response.json(payload)}})
 assert.equal(await f({provider},{[provider]:'test'}),'Answer')
 }
})
test('unverified sources ignored, expired and duplicate items excluded',async()=>{
 let prev=global.fetch,urls=[]
 global.fetch=async url=>{
  urls.push(url)
  const item=d=>'<item><title>Payment update</title><link>https://example.org/a</link><pubDate>'+d+'</pubDate></item>'
  return new Response(item('2021-01-02')+item(new Date().toUTCString())+item(new Date().toUTCString()))
 }
 try{const r=await readBrief(['https://www.fca.org.uk/news/rss.xml','https://example.org/']);assert.equal(urls.length,1);assert.equal(r.stories.length,1);assert.equal(r.checks[0].status,'1 recent')}finally{global.fetch=prev}
})
test('source has no private snapshots',()=>{
 assert.ok(!fs.readFileSync('studio/index.html','utf8').includes('example.js'))
 assert.ok(!fs.existsSync('studio/example.js'))
})
