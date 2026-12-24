import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import engine from '../studio/brief-engine.js'
import example from '../studio/brief-template.js'
import {savedBrief} from '../netlify/functions/_brief-store.mjs'
const {analyse,blank,change}=engine
const date=Date.parse('2026-12-28T10:00:00Z')
const add=(state=blank(),value=example('a'))=>change(state,'a',{kind:'reading',value,version:state.version},date)

test('maps multiple ad sets, keeps channels distinct and does not confuse CRM and form leads',()=>{
  const m=analyse(example('a'),'a')
  assert.equal(m.offers.length,3)
  assert.equal(m.offers[0].spend,1440)
  assert.equal(m.total.contacts,88)
  assert.equal(m.total.forms,107)
  assert.equal(m.total.sql,13)
  assert.equal(m.total.rate,13/88)
  assert.equal(m.total.perSql,2700/13)
  assert.equal(m.total.open,54500)
  assert.equal(m.total.deals,4)
  assert.equal(m.reached,27)
  assert.equal(m.waiting,29)
  assert.equal(m.near.length,1)
  assert.equal(m.decisions.length,2)
  assert.ok(m.tracked[0].stalled)
})
test('undefined ratios stay absent, suspect deal excluded, zero contact fields are explicit',()=>{
  const s=example('a')
  s.deals[0].value=3000000
  s.deals[1].value=null
  s.totals[0].sql=s.crm[0].sql=0
  s.ads[0].forms=s.ads[1].forms=s.totals[0].forms=0
  const m=analyse(s,'a')
  assert.equal(m.total.open,18500)
  assert.equal(m.offers[0].perSql,null)
  assert.equal(m.offers[0].cpl,null)
  assert.equal(m.tracked.filter(x=>x.flag).length,2)
})
test('rejects broken inputs without changing state',()=>{
  for(const damage of [
    s=>s.sample=true,s=>s.mapping.pop(),s=>s.crm.pop(),s=>s.ads.push(s.ads[0]),s=>s.totals[0].sql++,
    s=>s.totals[0].contacts++,s=>s.totals[1].spend++,s=>s.totals[1].forms++,s=>s.leadTotal++,
    s=>s.sdr[0].new=-1,s=>s.deals.push(s.deals[0]),s=>s.access[0].checked=null,
    s=>s.access[0].checked='2026-12-18T08:00:00Z',s=>s.currency='XXX',s=>s.to='2026-02-31',
    s=>s.at='2027-01-01T10:00:00Z',s=>s.brand='other',s=>s.crm[0].sql=25,
    s=>s.ads[0].spend='960',s=>s.ads[0].forms=null]){
    const s=example('a'),state=blank()
    damage(s)
    assert.throws(()=>add(state,s))
    assert.deepEqual(state,blank())
  }
})
test('new readings preserve owner decisions and rules, old versions cannot overwrite',()=>{
  const s=add(blank(),example('a',true)),id=analyse(s.history[0],'a').decisions[0].id
  const cmd={kind:'review',value:{id,status:'Hold',comment:'Wait for meeting'},version:1}
  const reviewed=change(s,'a',cmd,date)
  const updated=add(reviewed)
  assert.equal(updated.reviews.length,1)
  assert.equal(updated.reviews[0].comment,cmd.value.comment)
  assert.equal(updated.reviews[0].status,'Hold')
  assert.throws(()=>change(updated,'a',cmd,date),/Another edit/)
  assert.throws(()=>add(updated),/newer/)
  assert.equal(engine.comparable(...updated.history),true)
  assert.equal(engine.comparable(updated.history[0],{...updated.history[1],from:'2026-12-02'}),false)
  const edited=change(updated,'a',{kind:'rules',version:3,value:{...updated.rules,stallDays:20,targetRate:2}},date)
  assert.equal(analyse(edited.history[0],'a',edited.rules).decisions.length,0)
  assert.equal(edited.reviews.length,1)
})
test('search boundaries and stale sources stay distinct',()=>{
  const s=example('a')
  s.queries=[10,11,60,61].map(position=>({...s.queries[0],term:'term '+position,position}))
  s.access.push({name:'Ads',state:'Blocked',checked:s.at,fix:'Reconnect this account.'})
  const m=analyse(s,'a')
  assert.deepEqual(m.near.map(x=>x.position),[11,60])
  assert.deepEqual(m.decisions.filter(x=>x.id.startsWith('access/')).map(x=>x.id),['access/Ads'])
})
function setup(){
  const records=new Map()
  const store=()=>({from(name){
    assert.equal(name,'finmp_briefs')
    const filters={}
    let insert,update
    return {
      select(){return this},eq(k,v){filters[k]=v;return this},
      insert(row){insert=row;return this},update(row){update=row;return this},
      async maybeSingle(){
        const k=JSON.stringify([insert?.client_id??filters.client_id,insert?.brand_id??filters.brand_id])
        const old=records.get(k)
        if(insert&&old)return {error:{code:'23505'}}
        if(update&&old?.version!==filters.version)return {data:null}
        if(insert||update)records.set(k,structuredClone(insert||update))
        return {data:records.get(k)||null}
      }
    }
  }})
  const run=(input,overrides={})=>savedBrief({action:input?'briefChange':'briefRead',input,auth:{clientId:'mine',user:{id:'operator'},membership:{role:'client_admin'}},brandId:'a',scopes:{a:{},b:{}},master:false,store,...overrides})
  return {run,records}
}
test('access is checked before invoking storage and read permission cannot write',async()=>{
  const {run}=setup()
  const auth={clientId:'mine',membership:{role:'viewer',permissions:[]}}
  const stop=()=>assert.fail('must not initialize storage')
  assert.equal((await run(null,{auth,store:stop})).status,403)
  assert.equal((await run(null,{brandId:'missing',store:stop})).status,403)
  auth.membership.permissions=['read_marketing_brief']
  assert.equal((await run({},{auth,store:stop})).status,403)
  const res=await run(null,{auth})
  assert.equal((await res.json()).editable,false)
  assert.equal((await run(null,{store(){throw Error('offline')}})).status,503)
})
test('authenticated store rejects collisions, stale revisions and cross-brand imports',async()=>{
  const {run,records}=setup()
  const cmd={kind:'rules',version:0,value:blank().rules}
  const parallel=()=>Promise.all([run(cmd),run(cmd)]).then(rs=>rs.map(x=>x.status).sort())
  assert.deepEqual(await parallel(),[200,409])
  cmd.version=1
  assert.deepEqual(await parallel(),[200,409])
  assert.equal((await run(cmd)).status,409)
  assert.equal((await run({kind:'reading',version:2,value:example('b')})).status,422)
  assert.equal((await (await run(null,{brandId:'b'})).json()).state.version,0)
  const auth={clientId:'other',membership:{role:'client_admin'}}
  assert.equal((await (await run(null,{auth})).json()).state.version,0)
  assert.equal(records.size,1)
})
test('browser flow covers tabs, scoped decisions, import, reload and HTML escaping',async()=>{
  const memory=new Map(),els={},el=id=>els[id]??={value:''}
  const env=vm.createContext({localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},document:{getElementById:el}})
  for(const name of ['engine','template','view'])vm.runInContext(fs.readFileSync('studio/brief-'+name+'.js','utf8'),env)
  const b=env.Brief
  let id='a',html=''
  const refresh=()=>{
    html=b.view()
    for(const x of html.matchAll(/on\w+="([^"]*)"/g))new Function(x[1])
    assert.doesNotMatch(html,/undefined|NaN|Infinity/)
  }
  b.init({info:()=>({id,name:'Sample',local:true}),refresh})
  refresh()
  for(let i=0;i<4;i++)b.switchTo(i)
  b.ask('Which offer converts best?')
  assert.match(html,/33.33%/)
  b.ask('cost per SQL');assert.match(html,/207.69/)
  b.ask('Which offer has the lowest cost per SQL?')
  assert.match(html,/lowest cost/)
  b.review(0);el('brStatus').value='Hold';el('brComment').value='<img src=x>'
  await b.submit('review')
  assert.match(html,/&lt;img/)
  id='b';refresh();assert.doesNotMatch(html,/&lt;img/)
  id='a';refresh();assert.match(html,/&lt;img/)
  b.show('import')
  const file=async data=>b.file({files:[{size:3000,text:async()=>JSON.stringify(data)}]})
  await file(example('b'));assert.match(html,/different brand/)
  const reading=example('a',true)
  reading.at='2025-12-23T08:00:00Z'
  const earlier=JSON.parse(JSON.stringify(reading).replaceAll('2026-', '2025-'))
  await file(earlier);assert.match(html,/All control totals match/)
  await b.submit('reading');assert.match(html,/Imported data/);assert.doesNotMatch(html,/&lt;img/)
})
