// Shared by the browser and the authenticated Studio handler. No provider calls.
;(function (root) {
  'use strict'
  const requireThat = (ok, message) => { if (!ok) throw new Error(message) }
  const label = v => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= 140
  const count = v => Number.isSafeInteger(v) && v >= 0 && v <= 1e9
  const amount = v => Number.isFinite(v) && v >= 0 && v <= 1e10 && Math.abs(100*v-Math.round(100*v))<0.0002
  const time = v => typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(v) &&
    Number.isFinite(Date.parse(v)) && new Date(v).toISOString().replace('.000Z','Z') === v
  const day = v => typeof v === 'string' && v.length === 10 && time(v+'T00:00:00Z')
  const rows = (items, name, key, valid) => {
    requireThat(Array.isArray(items) && items.length <= 1500, 'Expected a list for '+name+'.')
    const seen = new Set()
    items.forEach((v,i)=>{
      requireThat(v && valid(v), 'Check '+name+' row '+(i+1)+'.')
      const id=key(v)
      requireThat(!seen.has(id),'Duplicate '+name+' row '+(i+1)+'.')
      seen.add(id)
    })
  }
  const sum = (list,k) => list.reduce((n,r)=>n+r[k],0)
  const money = (list,k) => list.reduce((n,r)=>n+Math.round(r[k]*100),0)/100
  const ratio = (a,b) => b ? a/b : null
  const metrics = r => ({...r,cpl:ratio(r.spend,r.forms),perSql:ratio(r.spend,r.sql),rate:ratio(r.sql,r.contacts)})
  const pair = (a,b) => JSON.stringify([a,b])
  const defaults = {stallDays:7,maxDeal:1000000,minContacts:8,targetRate:15}
  function rules(v){
    requireThat(v && count(v.stallDays) && v.stallDays>=1 && v.stallDays<=365 &&
      amount(v.maxDeal) && v.maxDeal>0 && count(v.minContacts) && v.minContacts>0 &&
      Number.isFinite(v.targetRate) && v.targetRate>=0 && v.targetRate<=100,'Check the four review thresholds.')
    return {stallDays:v.stallDays,maxDeal:v.maxDeal,minContacts:v.minContacts,targetRate:v.targetRate}
  }
  function analyse(s, brand, preferences=defaults) {
    const rule=rules(preferences)
    requireThat(s && s.brand===brand && label(brand),'This reading belongs to a different brand. Use the template for this workspace.')
    requireThat(time(s.at) && day(s.from) && day(s.to) && s.from<=s.to && s.to<=s.at.slice(0,10),'Check UTC reading time and reporting dates.')
    requireThat(['EUR','USD','GBP'].includes(s.currency),'Use one supported currency per reading.')
    const {ads,mapping,crm,totals,deals,sdr,access,queries,social,outreach}=s
    const columns={ads:'channel set spend forms',mapping:'channel set offer',crm:'channel offer contacts sql',totals:'channel spend forms contacts sql',
      deals:'id channel offer owner stage value created last next',sdr:'owner new attempting connected qualified other',
      access:'name state checked fix',queries:'term page clicks impressions position',social:'page followers goal posts due',
      outreach:'person invites messages replies date'}
    const top=['brand','sample','at','from','to','currency','leadTotal',...Object.keys(columns)]
    requireThat(Object.keys(s).every(key=>top.includes(key)),'Remove unexpected fields before importing.')
    for(const [name,fields] of Object.entries(columns)){
      const permitted=fields.split(' ')
      requireThat(Array.isArray(s[name])&&s[name].every(row=>row && Object.keys(row).every(key=>permitted.includes(key))),'Check column names for '+name+'.')
    }
    rows(mapping,'mapping',x=>pair(x.channel,x.set),x=>[x.channel,x.set,x.offer].every(label))
    rows(ads,'ad set',x=>pair(x.channel,x.set),x=>[x.channel,x.set].every(label)&&amount(x.spend)&&count(x.forms))
    const checks=x=>count(x.contacts)&&count(x.sql)&&x.sql<=x.contacts
    rows(crm,'CRM offer',x=>pair(x.channel,x.offer),x=>[x.channel,x.offer].every(label)&&checks(x))
    rows(totals,'channel total',x=>x.channel,x=>label(x.channel)&&amount(x.spend)&&count(x.forms)&&checks(x))
    requireThat(totals.length>0 && ads.length>0 && crm.length>0,'Include ad sets, CRM offers and independent channel totals.')
    const lookup=new Map(mapping.map(x=>[pair(x.channel,x.set),x.offer]))
    const groups=new Map(crm.map(x=>[pair(x.channel,x.offer),{...x,sets:[]}]))
    for(const a of ads){
      const offer=lookup.get(pair(a.channel,a.set))
      requireThat(offer,'Map the ad set “'+a.set+'” to an offer.')
      const g=groups.get(pair(a.channel,offer))
      requireThat(g,'Missing CRM row for '+a.channel+' / '+offer+'. Include explicit zero counts when verified.')
      g.sets.push(a)
    }
    const offers=[...groups.values()].map(g=>{
      requireThat(g.sets.length && totals.some(t=>t.channel===g.channel),'Missing spend or control total for '+g.channel+' / '+g.offer+'.')
      return metrics({...g,spend:money(g.sets,'spend'),forms:sum(g.sets,'forms')})
    })
    for(const t of totals){
      const matched=offers.filter(o=>o.channel===t.channel)
      requireThat(matched.length,'Missing rows for '+t.channel+'.')
      for(const field of ['spend','forms','contacts','sql']){
        const n=field==='spend'?money(matched,field):sum(matched,field)
        requireThat(n===t[field],t.channel+' '+field+' adds up to '+n+' across offers. The source total is '+t[field]+'. Check mapping and reporting dates.')
      }
    }
    rows(sdr,'SDR',x=>x.owner,x=>label(x.owner)&&[x.new,x.attempting,x.connected,x.qualified,x.other].every(count))
    const reached=sum(sdr,'connected')+sum(sdr,'qualified'),waiting=sum(sdr,'new')+sum(sdr,'attempting')
    requireThat(count(s.leadTotal)&&reached+waiting+sum(sdr,'other')===s.leadTotal,'SDR rows do not match the lead record total.')
    rows(deals,'deal',x=>x.id,x=>[x.id,x.channel,x.offer,x.owner].every(label) && groups.get(pair(x.channel,x.offer))?.contacts>0 &&
      ['open','won','lost'].includes(x.stage) && (x.value===null||amount(x.value)) && day(x.created)&&x.created<=s.to &&
      (x.last===null || day(x.last)&&x.last>=x.created&&x.last<=s.at.slice(0,10)) && (x.next===null || day(x.next)))
    rows(queries,'search query',x=>pair(x.term,x.page),x=>label(x.term)&&label(x.page)&&count(x.clicks)&&count(x.impressions)&&Number.isFinite(x.position)&&x.position>=1)
    rows(social,'company page',x=>x.page,x=>label(x.page)&&[x.followers,x.goal,x.posts].every(count)&&day(x.due))
    rows(outreach,'outreach',x=>x.person,x=>label(x.person)&&[x.invites,x.messages,x.replies].every(count)&&day(x.date)&&x.date<=s.at.slice(0,10))
    rows(access,'source',x=>x.name,x=>label(x.name)&&['Read','Blocked','Unchecked'].includes(x.state)&&
      (x.state==='Unchecked'?x.checked===null:time(x.checked)&&x.checked<=s.at&&x.checked.slice(0,10)===s.at.slice(0,10))&&
      (x.state==='Read'?(x.fix===undefined||label(x.fix)):label(x.fix)))
    const decisions=[]
    const add=(id,title,reason,action)=>decisions.push({id,title,reason,action})
    const tracked=deals.map(x=>{
      const days=Math.floor((Date.parse(s.at)-Date.parse(x.last||x.created))/86400000)
      const open=x.stage==='open', flag=open&&(x.value===null||x.value>rule.maxDeal)
      const stalled=open && days>=rule.stallDays && (!x.next||x.next<s.at.slice(0,10))
      if(stalled)add('stalled/'+x.id,'Follow up on '+x.id,x.owner+' · '+x.offer+' · '+days+' days without activity and no upcoming task.','Ask the owner to confirm a next step and date.')
      if(flag)add('amount/'+x.id,'Verify '+x.id+' value',x.value===null?'The deal has no amount. It is excluded from open value.':'The amount exceeds the review limit and is excluded from open value.','Confirm the currency and deal amount in the CRM.')
      return {...x,flag,stalled,accepted:open&&!flag?x.value:0}
    })
    for(const o of offers){
      const d=tracked.filter(x=>x.channel===o.channel&&x.offer===o.offer)
      o.deals=d.length
      o.open=money(d,'accepted')
      if(o.contacts>=rule.minContacts && 100*o.rate<rule.targetRate)
        add('quality/'+pair(o.channel,o.offer),'Review '+o.offer+' on '+o.channel,o.sql+' of '+o.contacts+' contacts reached SQL or opportunity, below the '+rule.targetRate+'% target.','Check targeting and SDR follow-up before increasing spend.')
    }
    for(const x of access)if(x.state==='Blocked')add('access/'+x.name,'Restore '+x.name,'The imported check reported a problem at '+x.checked+'.',x.fix)
    const total=metrics({spend:money(offers,'spend'),forms:sum(offers,'forms'),sql:sum(offers,'sql'),contacts:sum(offers,'contacts'),deals:tracked.length,open:money(tracked,'accepted')})
    return {total,offers,decisions,tracked,reached,waiting,near:queries.filter(x=>x.impressions>0&&!x.clicks&&x.position>=11&&x.position<=60).sort((a,b)=>b.impressions-a.impressions)}
  }
  const blank=()=>({version:0,history:[],reviews:[],rules:{...defaults}})
  function change(state,brand,command,now=Date.now()){
    requireThat(command && state.version===command.version,'Another edit was saved. Reload the brief before saving again.')
    const next={...state,version:state.version+1}
    if(command.kind==='reading'){
      const s=command.value
      requireThat(s && (s.sample===undefined||s.sample===false),'Replace the example data and set sample to false before importing.')
      analyse(s,brand,state.rules)
      requireThat(Date.parse(s.at)<=now,'Reading time cannot be in the future.')
      requireThat(!state.history.length||s.at>state.history[0].at,'Choose a newer reading. Existing readings are preserved.')
      requireThat(JSON.stringify(s).length<=50000,'Keep the reading below 50,000 characters.')
      next.history=[s,...state.history].slice(0,30)
    }else if(command.kind==='rules') next.rules=rules(command.value)
    else {
      const v=command.value
      requireThat(command.kind==='review'&&v&&['Open','Ready for review','Hold','Resolved'].includes(v.status)&&typeof v.comment==='string'&&v.comment.length<=600,'Check decision and note.')
      const item=state.history[0]&&analyse(state.history[0],brand,state.rules).decisions.find(x=>x.id===v.id)
      requireThat(item,'This decision is no longer open for review.')
      next.reviews=[{...item,status:v.status,comment:v.comment,at:new Date(now).toISOString()},...state.reviews.filter(x=>x.id!==v.id)]
    }
    return next
  }
  const api={analyse,blank,change,comparable:(a,b)=>!!b&&a.currency===b.currency&&a.from===b.from&&a.to===b.to}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.FinBrief=api
})(globalThis)
