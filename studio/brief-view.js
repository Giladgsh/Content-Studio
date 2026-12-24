;(function(root){
  'use strict'
  const engine=root.FinBrief
  const html=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]))
  const by=id=>document.getElementById(id)
  const num=n=>n.toLocaleString('en-GB',{maximumFractionDigits:2})
  const pct=n=>n===null?'—':num(n*100)+'%'
  const stamp=t=>t.replace('T',' ').slice(0,16)+' UTC'
  const money=(s,n)=>n===null?'—':({EUR:'€',USD:'$',GBP:'£'})[s.currency]+num(n)
  const action=(title,fn,style='')=>'<button type="button" class="br-action '+style+'" onclick="Brief.'+fn+'">'+html(title)+'</button>'
  const table=(headers,data)=>data.length?'<div class="br-scroll"><table><thead><tr>'+headers.map(t=>'<th>'+html(t)+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(t=>'<td>'+html(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="br-note">No matching rows in this reading.</p>'
  const section=(title,body,note='')=>'<div class="br-panel"><h2>'+html(title)+'</h2>'+(note?'<p class="br-note">'+html(note)+'</p>':'')+body+'</div>'
  let host,scope='',state,editable=false,busy=false,error='',tab=0,mode='',answer='',draft,editor=-1,epoch=0,sample=false
  const tabs=['Overview','Paid funnel','Team & search','Sources & history']
  const active=()=>host.info().id===scope
  const refresh=()=>{if(active())host.refresh()}
  function localState(info){
    const value=localStorage.getItem('finmp.brief.v1.'+info.id)
    if(value)return JSON.parse(value)
    const result=engine.blank()
    result.history=[false,true].map(prior=>root.briefExample(info.id,prior,info.secondary))
    result.example=true
    return result
  }
  function select(){
    const info=host.info()
    if(scope===info.id)return
    scope=info.id;epoch++;waiting='';state=null;busy=false;editable=false;sample=false;error='';mode='';answer='';tab=0;draft=null
    if(info.local){
      try{state=localState(info);editable=true;sample=state.example===true}
      catch{error='Browser storage is unavailable. Allow storage and reload this page.'}
    }else load()
  }
  async function load(){
    if(busy)return
    editable=false
    const id=++epoch
    busy=true;error='';mode='';answer=''
    try{
      const data=await host.api('briefRead',{})
      if(id===epoch&&active()){state=data.state;editable=data.editable;if(waiting){const q=waiting;waiting='';ask(q)}}
    }catch(e){if(id===epoch){error=e.message;state=null}}
    finally{if(id===epoch){busy=false;refresh()}}
  }
  async function save(kind,value){
    if(!editable||busy||!state||!active())return
    const command={kind,value,version:state.version},id=epoch
    error='';busy=true
    try{
      const local=host.info().local
      let updated
      if(local){
        const previous=localState(host.info())
        if(previous.version!==state.version)throw Error('The brief changed in another tab. Reload the page before saving.')
        const base=sample&&kind==='reading'?{...engine.blank(),version:state.version,rules:state.rules}:state
        updated=engine.change(base,scope,command)
        localStorage.setItem('finmp.brief.v1.'+scope,JSON.stringify(updated))
      }else updated=(await host.api('briefChange',command)).state
      if(id!==epoch||!active())return
      state=updated;sample=updated.example===true;answer='';mode='';draft=null;tab=0
    }catch(e){if(id===epoch)error=e.name==='QuotaExceededError'?'Storage is full. No changes were saved.':e.message}
    finally{if(id===epoch){busy=false;refresh()}}
  }
  function view(){
    select()
    const info=host.info(),s=state?.history[0],prev=state?.history[1]
    const m=s&&engine.analyse(s,scope,state.rules)
    const before=prev&&engine.analyse(prev,scope,state.rules)
    const note=info.local?(sample?'Illustrative data · Private demo':'Imported data · This browser only'):'Workspace readings · '+(editable?'Admin':'Read only')
    const title='<div class="br-top"><div><div class="br-tag">'+html(info.name)+'  /  '+note+'</div><h1>Daily brief</h1></div><div class="br-actions">'+
      (!info.local?action('Reload','load()'):'')+(editable?action('Review rules',"show('rules')")+action('Import reading',"show('import')",'solid'):'')+'</div></div>'
    const path=s?'<p class="br-time">Read '+stamp(s.at)+' &nbsp; · &nbsp; '+s.from+' to '+s.to+' &nbsp; · &nbsp; '+s.currency+'</p>':''
    let content=''
    if(busy)content='<p role="status">Syncing the brief…</p>'
    else if(mode)content=editPanel(m)
    else if(!m)content=section('No reading yet','<p>Import a reconciled file for this brand to see the funnel, team performance and decisions.</p>')
    else {
      const prompts=['Which offer converts best?','What needs a decision?','Any search opportunities?']
      content='<form class="br-ask" onsubmit="event.preventDefault();Brief.ask(document.getElementById(\'brQuery\').value)"><input id="brQuery" maxlength="250" aria-label="Ask about this reading" placeholder="Ask about spend, conversion, deals or search…"><button class="br-action solid">Ask ↗</button></form>'+
        (answer?'<div class="br-answer" role="status">'+html(answer)+' '+action('Dismiss',"ask('')")+'</div>':'<div class="br-prompts">'+prompts.map(q=>action(q,"ask('"+q+"')")).join('')+'</div>')+
        '<div class="br-tabs">'+tabs.map((name,i)=>action(name,'switchTo('+i+')',tab===i?'current':'')).join('')+'</div>'+
        [()=>overview(s,m,prev,before),()=>funnel(s,m),()=>team(s,m),()=>sources(s,m)][tab]()
    }
    return '<div class="br-wrap">'+title+path+(error?'<p role="alert" class="br-error">'+html(error)+'</p>':'')+content+'<p class="br-foot">Reports use imported readings. The brief does not contact providers or make changes to campaigns.</p></div>'
  }
  function status(x){return state.reviews.find(r=>r.id===x.id)}
  function overview(s,m,prev,before){
    const same=engine.comparable(s,prev)
    const cards=[['Spend','spend'],['Sales qualified','sql'],['Cost per SQL','perSql'],['Open pipeline','open']]
    const figures='<div class="br-strip">'+cards.map(([name,k])=>{
      const fmt=n=>k==='sql'?num(n):money(s,n)
      return '<div><span>'+name+'</span><strong>'+fmt(m.total[k])+'</strong><small>'+(same?'Previously '+fmt(before.total[k]):prev?'Different reporting period':'First reading')+'</small></div>'
    }).join('')+'</div>'
    const compare=prev?'<p class="br-note">'+(same?'Compared with '+stamp(prev.at)+' for the same reporting period.':'The reporting window or currency changed since '+stamp(prev.at)+' ('+prev.from+' to '+prev.to+', '+prev.currency+'). No direct comparison.')+'</p>':''
    const items=m.decisions.map((x,i)=>({x,i,r:status(x)}))
    const count=items.filter(o=>!o.r||o.r.status==='Open').length
    const queue=items.map(({x,i,r})=>'<div class="br-decision"><div><small>'+html(r?.status||'Open')+'</small><h3>'+html(x.title)+'</h3><p>'+html(x.reason)+' '+html(x.action)+'</p>'+(r?.comment?'<p class="br-comment">'+html(r.comment)+'</p>':'')+'</div>'+(editable?action('Review →','review('+i+')'):'')+'</div>').join('')
    const old=state.reviews.filter(r=>!items.some(y=>y.x.id===r.id))
    const history=old.length?'<details><summary>Earlier decisions outside this reading ('+old.length+')</summary>'+table(['Item','Status','Comment'],old.map(r=>[r.title,r.status,r.comment]))+'</details>':''
    const f=m.total
    const side=section('From spend to deals',[[f.forms,'Form submissions'],[f.contacts,'Paid CRM contacts'],[f.sql,'SQL or opportunity'],[f.deals,'Deals, including lost']].map(([n,k])=>'<div class="br-stage"><div><span>'+k+'</span><b>'+num(n)+'</b></div><i style="width:'+n/Math.max(1,f.forms,f.contacts,f.sql,f.deals)*100+'%"></i></div>').join('')+action('Inspect offers →','switchTo(1)')+'<p class="br-note">Forms and CRM contacts are separate counts. SQL rate uses paid contacts.</p>')
    return figures+compare+'<div class="br-columns">'+section('Decisions · '+count+' open',(queue||'<p>No rules triggered.</p>')+history,'Reviews save your intent. Only a person can execute a change.')+side+'</div>'
  }
  function funnel(s,m){
    const values=x=>[money(s,x.spend),x.forms,money(s,x.cpl),x.contacts,x.sql,pct(x.rate),money(s,x.perSql),x.deals,money(s,x.open)]
    return section('Offer performance',table(['Offer','Channel','Spend','Forms','CPL','CRM','SQL','SQL rate','Cost / SQL','Deals','Open value'],[...m.offers.map(x=>[x.offer,x.channel,...values(x)]),['Total','All',...values(m.total)]])+ '<details><summary>Ad sets and offer mapping</summary>'+table(['Channel','Ad set','CRM offer','Spend','Forms'],m.offers.flatMap(x=>x.sets.map(a=>[x.channel,a.set,x.offer,money(s,a.spend),a.forms])))+'</details>','SQL includes opportunities. A dash means the denominator is zero. All ad sets and CRM counts reconcile to channel totals.')+
      section('Deal movement',table(['ID','Offer','Owner','Stage','Amount','Last activity','Next','Review'],m.tracked.map(x=>[x.id,x.offer,x.owner,x.stage,money(s,x.value),x.last||'None',x.next||'None',[x.flag?'Value excluded':'',x.stalled?'Stalled':''].filter(Boolean).join(' · ')||'—'])),'Open value excludes closed deals, missing amounts and amounts above the brand limit.')
  }
  function team(s,m){
    const rate=(v,n)=>pct(n?v/n:null)
    return section('Lead handling',table(['SDR','New','Attempting','Connected','Qualified','Other'],s.sdr.map(x=>[x.owner,x.new,x.attempting,x.connected,x.qualified,x.other])),rate(m.reached,s.leadTotal)+' reached · '+rate(m.waiting,s.leadTotal)+' awaiting contact · '+s.leadTotal+' lead records')+
      section('Outreach log',table(['Person','Last reading','Invites','Messages','Replies'],s.outreach.map(x=>[x.person,x.date,x.invites,x.messages,x.replies])))+
      section('Company pages',table(['Page','Followers','Posts','Goal','Target date','Needed / day'],s.social.map(x=>{
        const remaining=(Date.parse(x.due)-Date.parse(s.at.slice(0,10)))/86400000
        return [x.page,num(x.followers),x.posts,num(x.goal),x.due,x.goal<=x.followers?0:remaining>0?Math.ceil((x.goal-x.followers)/remaining):'Past due']
      })))+section('Search opportunities',table(['Search query','Page','Position','Impressions','Clicks'],m.near.map(x=>[x.term,x.page,x.position,num(x.impressions),x.clicks])),'Queries with impressions, zero clicks and average position 11–60.')
  }
  function sources(s,m){
    return section('Access evidence',table(['Source','Reported state','Checked at','Next step'],s.access.map(x=>[x.name,x.state,x.checked?stamp(x.checked):'No check',x.state==='Read'?'—':x.fix])),'Statuses are supplied in the file. Unchecked sources are never marked as connected.')+
      section('Validated readings',table(['Read at','Period','Spend','Contacts','SQL','Open pipeline'],state.history.map(x=>{
        const t=engine.analyse(x,scope,state.rules).total
        return [stamp(x.at),x.from+' – '+x.to,money(x,t.spend),t.contacts,t.sql,money(x,t.open)]
      })),'Up to 30 readings are retained per brand. Each one passes the ad, CRM and SDR totals checks.')
  }
  function editPanel(m){
    const cancel=action('Cancel',"show('')")
    if(mode==='import'){
      const preview=draft?engine.analyse(draft,scope,state.rules):null
      return section('Import a reading','<p>Use the JSON template for this brand. Replace the sample rows and control totals with your own figures, then set the sample field to false. Use deal IDs and aggregate counts. Leave out personal contact details, API keys and passwords.</p>'+
        '<div class="br-actions">'+action('Get template','template()')+'<input type="file" aria-label="Select reading" accept=".json,application/json" onchange="Brief.file(this)"></div>'+
        (preview?'<p>'+stamp(draft.at)+' · '+preview.offers.length+' offers · '+money(draft,preview.total.spend)+' spend · '+preview.total.sql+' SQLs. All control totals match.</p>':'')+
        '<div class="br-actions">'+cancel+(preview?action('Save reading',"submit('reading')",'solid'):'')+'</div>',sample?'The first import starts a separate history without sample readings or decisions.':'Only a newer reading for this brand can be saved.')
    }
    if(mode==='rules'){
      const names={stallDays:'Days without activity',maxDeal:'Maximum accepted deal value in the reading currency',minContacts:'Minimum contacts per offer',targetRate:'Target SQL rate (%)'}
      return section('Review rules',Object.entries(names).map(([k,title])=>'<label>'+title+'<input id="br-'+k+'" type="number" step="any" value="'+state.rules[k]+'"></label>').join('')+'<div class="br-actions">'+cancel+action('Save rules',"submit('rules')",'solid')+'</div>','Applies to this brand only. Historical values are recalculated using these thresholds.')
    }
    const x=m.decisions[editor],r=status(x)
    return section(x.title,'<p>'+html(x.reason)+' '+html(x.action)+'</p><label>Owner decision<select id="brStatus">'+['Open','Ready for review','Hold','Resolved'].map(v=>'<option '+(r?.status===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Comment<textarea rows="3" maxlength="600" id="brComment">'+html(r?.comment)+'</textarea></label><div class="br-actions">'+cancel+action('Save decision',"submit('review')",'solid')+'</div>','No external action will be taken.')
  }
  function submit(kind){
    if(kind==='reading')return save(kind,draft)
    if(kind==='rules')return save(kind,Object.fromEntries(Object.keys(state.rules).map(k=>[k,by('br-'+k).value===''?null:Number(by('br-'+k).value)])))
    const item=engine.analyse(state.history[0],scope,state.rules).decisions[editor]
    return save('review',{id:item.id,status:by('brStatus').value,comment:by('brComment').value.trim()})
  }
  async function file(el){
    const f=el.files[0],id=epoch
    if(!f)return
    draft=null;error=''
    try{
      if(f.size>150000)throw Error('Use a JSON file smaller than 150 KB.')
      const data=JSON.parse(await f.text())
      if(id!==epoch||mode!=='import'||!active())return
      engine.change(sample?engine.blank():state,scope,{value:data,kind:'reading',version:sample?0:state.version})
      draft=data
    }catch(e){if(id===epoch)error=e instanceof SyntaxError?'The file must be valid JSON.':e.message}
    if(id===epoch)refresh()
  }
  function template(){
    const example={...root.briefExample(scope),sample:true}
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(example,null,2)],{type:'application/json'}))
    link.download='FinMP-reading-template.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  function ask(question){
    if(!active()||!state?.history.length)return
    const s=state.history[0],m=engine.analyse(s,scope,state.rules),t=m.total
    const q=question.trim().toLowerCase()
    const open=m.decisions.filter(x=>!status(x)||status(x).status==='Open')
    if(!q)answer=''
    else if(/search|query|queries|seo/.test(q)){
      tab=2;const row=m.near[0]
      answer=row?'“'+row.term+'” has '+num(row.impressions)+' impressions and no clicks at position '+row.position+'. Review '+row.page+'.':'No queries matched the search rule.'
    }else if(/access|source|connect|history/.test(q)){
      tab=3;answer=s.access.filter(x=>x.state!=='Read').map(x=>x.name+' · '+x.state+'. '+x.fix).join(' ')||'No reported access issues. Check the source dates below.'
    }else if(/sdr|outreach|reached/.test(q)){
      tab=2;answer=m.reached+' of '+s.leadTotal+' lead records reached connected or qualified. '+m.waiting+' are new or being attempted.'
    }else if(/decision|stuck|stalled|attention|review/.test(q)){
      tab=0;answer=open.length?open.map(x=>x.title+'. '+x.action).join(' '):'There are no open decisions.'
    }else if(/sql|qualif/.test(q)&&!/which|best|worst|highest|lowest|cheap|offer/.test(q)){
      tab=1;answer=t.sql+' of '+t.contacts+' paid contacts reached SQL or opportunity. SQL rate is '+pct(t.rate)+'. Cost per SQL is '+money(s,t.perSql)+'.'
    }else if(/cost|sql|convert|conversion|offer|best|spend|pipeline|deal|funnel/.test(q)){
      tab=1
      const cheapest=/cost|cheapest/.test(q),reverse=cheapest?/highest|worst/.test(q):/lowest|worst/.test(q)
      const offer=m.offers.filter(o=>cheapest?o.sql:o.contacts).sort((a,b)=>(reverse?-1:1)*(cheapest?a.perSql-b.perSql:b.rate-a.rate))[0]
      answer=/pipeline|deal/.test(q)?t.deals+' deals including lost. Open value is '+money(s,t.open)+'. '+m.tracked.filter(x=>x.stalled).length+' stalled.':
        /spend/.test(q)?money(s,t.spend)+' spent across '+m.offers.length+' offer and channel combinations. '+t.sql+' SQLs at '+money(s,t.perSql)+' each.':
        offer?offer.offer+' on '+offer.channel+' has the '+(cheapest?(reverse?'highest':'lowest')+' cost per SQL':(reverse?'lowest':'highest')+' SQL rate')+'. '+offer.sql+' of '+offer.contacts+' contacts qualified ('+pct(offer.rate)+'). Cost per SQL is '+money(s,offer.perSql)+'.':'No qualifying offers to compare.'
    }else answer='Ask about spend, SQL rate, deals, SDRs, search opportunities, sources or decisions.'
    refresh()
  }
  function show(next){mode=next;draft=null;error='';refresh()}
  root.Brief={init(adapter){host=adapter},view,show,file,load,submit,template,ask,
    review(i){editor=i;show('review')},
    switchTo(i){tab=i;answer='';refresh()},
    open(q){select();if(!busy&&state?.history.length)ask(q);else if(busy)waiting=q},
    matches:q=>/\b(sqls?|marketing brief|paid funnel|cost per qualified lead|stalled deals?|open pipeline|search opportunities|which offer|open decisions)\b/i.test(q)}
  let waiting=''
})(globalThis)
