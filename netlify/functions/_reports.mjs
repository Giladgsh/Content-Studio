const day=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10)
async function request(url, token, body, headers={}) {
 const res=await fetch(url,{headers:{...token?{Authorization:'Bearer '+token}:{},'Content-Type':'application/json',...headers},method:body?'POST':'GET',body:body&&JSON.stringify(body),signal:AbortSignal.timeout(24000)})
 if(!res.ok) throw Error(new URL(url).hostname+' returned '+res.status+'. Check access, scopes and quota.')
 return res.json()
}
export async function connect(action,c,input={}) {
 const domain=c.domain
 if(action==='search'&&c.googleRefresh&&c.property) {
  const {access_token}=await request('https://oauth2.googleapis.com/token',null,{client_id:c.googleId,client_secret:c.googleSecret,refresh_token:c.googleRefresh,grant_type:'refresh_token'})
  const startDate=day(30),endDate=day(3)
  const query=dimensions=>request('https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(c.property)+'/searchAnalytics/query',access_token,{startDate,endDate,dimensions,rowLimit:100,type:'web'})
  const [total,terms,pages]=await Promise.all([query([]),query(['query']),query(['page'])])
  const t=total.rows?.[0]
  if(!t)throw Error('No search results in this period.')
  const rows=r=>(r.rows||[]).map(x=>[x.keys[0],x.clicks,x.impressions,x.position.toFixed(1)])
  return {dates:startDate+' – '+endDate,totals:[t.clicks,t.impressions,(100*t.ctr).toFixed(2)+'%',t.position.toFixed(1)],rows:rows(terms),pages:rows(pages)}
 }
 if(action==='ahrefs'&&c.ahrefs&&domain){
  const params=new URLSearchParams({target:domain,mode:'domain',date:day(2),limit:'20',select:'url,keywords,sum_traffic',order_by:'sum_traffic:desc',output:'json'})
  const d=await request('https://api.ahrefs.com/v3/site-explorer/top-pages?'+params,c.ahrefs)
  return {date:day(2),rows:(d.pages||[]).map(x=>[x.url,x.keywords,x.sum_traffic])}
 }
 if(action==='aeo'&&c.hubspot&&/^\d{4}-\d{2}(-beta)?$/.test(c.aeoVersion)){
  const base='https://api.hubapi.com/marketing/aeo/'+c.aeoVersion
  const [p,r]=await Promise.all(['prompts','recommendations'].map(path=>request(base+'/'+path+'?limit=100',c.hubspot)))
  return {prompts:p.results.map(x=>({prompt:x.prompt,phase:x.buyingJourneyPhase})),ideas:r.results.map(x=>x.title||x.contentTitle).filter(Boolean),more:!!(p.paging?.next||r.paging?.next)}
 }
 if(action==='crm'&&c.hubspot){
  const d=await request('https://api.hubapi.com/crm/v3/objects/contacts/search',c.hubspot,{limit:100,sorts:[{propertyName:'createdate',direction:'DESCENDING'}],properties:['hs_lead_status','lead_enrichment_status','hubspot_owner_id','client_source','notes_next_activity_date','person_linkedin_url']})
  return d.results.map(({id,properties:p})=>({id,status:p.hs_lead_status||'Unset',enrichment:p.lead_enrichment_status||'Unset',owner:p.hubspot_owner_id||'',source:p.client_source||'',next:p.notes_next_activity_date||'',linked:!!p.person_linkedin_url}))
 }
 throw Error('This connector needs configuration for this brand.')
}
