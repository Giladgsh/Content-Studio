'use strict'
const $=id=>document.getElementById(id), E=x=>String(x??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k])),v=id=>$(id).value.trim(),uid=()=>crypto.randomUUID(),date=d=>new Date(d).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const pages={desk:'Chat',brief:'Daily brief',source:'Sources',studio:'Content studio',calendar:'Calendar',voice:'Writer profiles',video:'Video',rank:'Search & AI visibility',ads:'Paid campaigns',team:'Team',leads:'Leads',flows:'Outreach',connect:'Connections',brands:'Clients & brands'}
const paths={desk:'M4 3h16v13H9l-5 5zM8 8h8M8 12h5',brief:'M3 4h18v16H3zM7 8h10M7 12h4M7 16h4M15 12h2v4h-2z',source:'M3 5h8l2 3h8v12H3z',studio:'M14 4l6 6M4 20l5-1L21 7l-4-4L5 15z',calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',voice:'M3 12v2M7 7v11M12 3v18M17 7v10M21 11v3',video:'M3 5h13v14H3zM16 10l5-3v10l-5-3',rank:'M4 20V9M10 20V4M16 20V13M22 20V7',ads:'M3 10v5h6l11 5V4L9 10zM6 15l2 6',team:'M4 20v-2a6 5 0 0 1 12 0v2M14 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M18 5q5 3 0 6M18 14q4 1 3 6',leads:'M5 3h15v18H5zM3 8h3M3 16h3M10 9h6M10 13h6',flows:'M3 3h7v7H3zM14 14h7v7h-7zM6 10v7h8M10 6h7v8',connect:'M7 3v5M17 3v5M5 8h14v2a7 7 0 0 1-14 0zM12 17v5',brands:'M3 9l9-6 9 6-9 5zM3 13l9 5 9-5M3 17l9 5 9-5',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4'}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const B=(t,action,cl='')=>'<button type="button" class="'+cl+'" onclick="'+E(action)+'">'+t+'</button>',go=(k,label=pages[k],cl='')=>B(label,"nav('"+k+"')",cl),row=(...x)=>'<div class="row">'+x.join('')+'</div>',split=(a,b='')=>'<div class="between">'+a+b+'</div>',tag=(t,c='')=>'<span class="tag '+c+'">'+E(t)+'</span>',empty=t=>'<p class="blank">'+E(t)+'</p>',line=(a,b='')=>'<div class="line">'+split(a,b)+'</div>',panel=(title,body,act='')=>'<div class="panel">'+split('<h2>'+title+'</h2>',act)+body+'</div>',grid=(...x)=>'<div class="grid">'+x.join('')+'</div>',head=(t,d,a='')=>split('<div><h1>'+E(t)+'</h1><p>'+E(d)+'</p></div>',a),txt=(a,b='')=>'<div><h3>'+E(a)+'</h3><small>'+E(b)+'</small></div>',av=(a,i)=>'<span class="avatar tone'+(i%4)+'">'+E(a.split(' ').map(x=>x[0]).join('').slice(0,2))+'</span>',person=(a,b,i)=>'<div class="unit">'+av(a,i)+txt(a,b)+'</div>'
const field=(l,id,x='',t='text')=>'<label>'+E(l)+(t==='area'?'<textarea id="'+id+'">'+E(x)+'</textarea>':'<input id="'+id+'" type="'+t+'" value="'+E(x)+'">')+'</label>',opts=(arr,selected)=>arr.map(x=>'<option '+(x===selected?'selected':'')+'>'+E(x)+'</option>').join(''),pick=(l,id,arr,x)=>'<label>'+l+'<select id="'+id+'">'+opts(arr,x)+'</select></label>',table=(cols,rows)=>'<div class="scroll"><table><thead><tr>'+cols.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(rows.length?'':empty('No records yet.')),tabs=arr=>'<div class="tabs">'+arr.map((t,i)=>B(t,'sub='+i+';render()',sub===i?'active':'')).join('')+'</div>'
const channels=['Blog','Knowledge base','LinkedIn','Facebook','Instagram','X','Reddit','YouTube','Newsletter'],providers=['OpenAI','Claude','Gemini'],adNetworks=['Google Ads','LinkedIn Ads','Meta Ads','X Ads','Reddit Ads','YouTube'],salesChannels=['LinkedIn','SiGMA','ICE','Money20/20','Email']
const demo=!!window.report
const catalog=[['EBA','https://www.eba.europa.eu/rss.xml','Banking'],['ESMA','https://www.esma.europa.eu/rss','Capital markets'],['FCA','https://www.fca.org.uk/news/rss.xml','UK regulation'],['Finextra','https://www.finextra.com/rss/headlines.aspx','Fintech'],['The Paypers','https://thepaypers.com/rss','Payments'],['iGaming Business','https://www.igamingbusiness.com/feed/','iGaming']]
const makeBrand=(client,name,domain='',id=uid())=>({client,name,domain,id,color:'#1626b9',team:[['Alex Reed','SDR','Qualify prospects, ask one relevant question and hand pricing to the account owner.'],['Ella Lane','Editor','Check facts, author voice and supporting evidence.'],['Noah West','Analyst','Compare visibility, search demand and competing brands.']].map(([name,role,roleText])=>({name,role,roleText,thread:[],tasks:[]})),sources:catalog.map(([name,url,topic],i)=>({name,url,topic,official:i<3,enabled:true})),drafts:[],plans:[],voices:[],leads:[],flows:[],videos:[],chat:[],checks:[],stories:[],notes:[],connections:{}})
let page='desk',sub=0,member=-1,meeting=false,provider='OpenAI',timer,busy=false,white=false,auth=null,book=[],brand,report,local='finmp-next-5'
function toast(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',4500)}
function modal(t,html){$('dialog').innerHTML=split('<h2>'+E(t)+'</h2>',B('Close',"$('dialog').close()",'ghost'))+'<div class="form">'+html+'</div>';$('dialog').showModal()}
function save(){try{localStorage.setItem(local,JSON.stringify(book,(k,x)=>k==='data'?undefined:x));return true}catch{alert('Storage is full. Changes are only in memory.');return false}}
function done(k=page){save();$('dialog').close();nav(k)}
function selectBrand(i){brand=book[i];member=-1;meeting=false;report=(demo&&brand.id==='pilot'&&brand.domain==='obtained.com')?window.report:null;nav('desk')}
function nav(k){if(white&&k==='brands')return;page=k;sub=0;render();window.scrollTo(0,0)}
function render(){
 const b=brand,menu=keys=>keys.split(' ').map(k=>go(k,icon(k)+pages[k],k===page?'active':'')).join(''),group=t=>'<div class="caption">'+t+'</div>'
 document.title=pages[page]+' · '+b.name;document.body.style.setProperty('--a',b.color)
 $('rail').className='';$('rail').innerHTML='<div class="identity">'+(white?(b.logo?'<img alt="" src="'+E(b.logo)+'">':E(b.client)):'<img src="logo.png" alt="FinMP">')+'</div><select class="selector" aria-label="Brand" onchange="selectBrand(+this.value)">'+[...new Set(book.filter(x=>!white||x.client===b.client).map(x=>x.client))].map(c=>'<optgroup label="'+E(c)+'">'+book.map((x,i)=>x.client===c?'<option value="'+i+'" '+(x===b?'selected':'')+'>'+E(x.name)+'</option>':'').join('')+'</optgroup>').join('')+'</select><nav>'+menu('desk brief calendar')+group('Marketing')+menu('studio voice video rank ads')+group('Sales')+menu('team leads flows')+group('Workspace')+menu('source connect'+(white?'':' brands'))+'</nav><footer>'+(white?E(b.client):'<a href="/">Classic workspace</a>')+'<p><small>Saved in this browser</small></p></footer>'
 $('top').innerHTML=row(B('Menu',"$('rail').classList.toggle('open')",'mobile'),'<b>'+E(b.client)+'</b><span class="muted">/</span>'+E(b.name))+row(tag(demo?'Private preview':'Workspace','hold'),white&&(demo||auth?.master)?B('Exit client view',"white=false;nav('brands')"):B('New draft','editDraft()','primary'))
 $('view').innerHTML=({desk,brief,source,studio,calendar,voice,video,rank,ads,team,leads,flows,connect,brands})[page]()
 if($('thread'))$('thread').scrollTop=$('thread').scrollHeight
}
const current=()=>brand.team[member],thread=()=>current()?.thread||brand.chat
function talk(i){member=i;meeting=false;nav('desk')}
function startMeeting(i){member=i;meeting=true;nav('desk')}
function desk(){
 const p=current(),m=thread(),who=p?.name||'Workspace',stories=report?.prompts.filter(x=>x.runs&&!x.mentions)||[]
 const story=(k,a,b,fn)=>B('<span class="tile">'+icon(k)+'</span><span>'+E(a)+'<small>'+E(b)+'</small></span>',fn,'story')
 return '<div class="home"><div><div class="welcome">'+split('<span class="eyebrow">'+E(p?p.role+' · AI teammate':new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))+'</span>',p?B('Team chat','talk(-1)','ghost'):B('New chat','newChat()','ghost'))+'<h1>'+E(p?p.name:'What’s on your agenda?')+'</h1>'+(p?'<p>'+E(p.roleText)+'</p>'+row(meeting?B('Save meeting notes','notes()','primary'):B('Start working session','startMeeting(member)'),B('Assign task','task(member)')):'')+'</div><div id="thread" class="thread">'+m.map((x,i)=>'<div class="entry '+(x.user?'user':'')+'">'+(x.user?'':'<b>'+E(who)+'</b><br>')+E(x.text)+(x.user?'':'<br>'+B('Use as draft','fromChat('+i+')','ghost'))+'</div>').join('')+'</div><form class="composer" onsubmit="event.preventDefault();ask()"><textarea id="query" aria-label="Message" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();ask()}" placeholder="'+E(p?'Message '+who+'…':'Ask your team, add a source or start a campaign…')+'"></textarea>'+split(row('<select aria-label="Model provider" onchange="changeModel(this.value)">'+opts(providers,provider)+'</select>',tag(demo?'Local commands':auth?.models?.includes(provider)?'Configured':'Offline')),row('<button type="button" aria-label="Dictate message" onclick="dictate()">'+icon('mic')+'</button>','<button class="primary" '+(busy?'disabled':'')+'>'+(busy?'Working…':'Send')+'</button>'))+'</form><div class="choices">'+B('Daily brief',"ask('Show daily brief')")+B('Write a post',"ask('Write a LinkedIn post')")+B('Plan outreach',"ask('Plan ICE outreach')")+B('Add a source','sourceForm()')+'</div>'+split('<h2>For your attention</h2>',go('brief','View brief','ghost'))+(stories.length?story('rank',stories.length+' questions where '+brand.name+' was missing','HubSpot · '+report.dates,"nav('rank');sub=1;render()"):'')+story('studio','Editorial queue',brand.drafts.length+' drafts and planned pieces',"nav('studio')")+story('leads','Lead review',brand.leads.filter(x=>x.status==='Qualified').length+' qualified for handover',"nav('leads')")+'</div><div class="side"><div class="block">'+split('<h2>Your team</h2>',go('team','Manage','ghost'))+brand.team.map((x,i)=>B(av(x.name,i+1)+txt(x.name,x.role+' · AI teammate'),'talk('+i+')','unit')).join('')+'</div><div class="block"><h2>Coming up</h2>'+agenda().slice(0,4).map(x=>line(txt(x.title,date(x.at)))).join('')+(agenda().length?'':'<p class="small">No planned items yet.</p>')+go('calendar','Open calendar','ghost')+'</div><div class="block"><h2>Connections</h2><p class="small">'+(demo?'This preview uses saved reports. No external actions run.':'Check channel and model availability before drafting.')+'</p>'+go('connect','Manage connections','ghost')+'</div></div></div>'
}
function changeModel(p){const q=$('query').value;provider=p;render();$('query').value=q}
function newChat(){if(thread().length&&confirm('Clear this conversation in this browser?')){thread().length=0;save();render()}}
function fromChat(i){editDraft(-1,'',thread()[i].text)}
function dictate(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast('Try keyboard dictation in the text field.');if(!confirm('Use microphone dictation? Your browser may process speech remotely. Review the text before sending.'))return;let r=new R(),x=$('query');r.onresult=e=>{x.value=e.results[0][0].transcript;x.focus()};r.onerror=()=>toast('Microphone unavailable');r.start();toast('Listening…')}
async function ask(text){
 const q=text||v('query');if(!q||busy)return
 if(Brief.matches(q)){nav('brief');Brief.open(q);return}
 const b=brand,p=current(),t=thread();t.push({user:true,text:q})
 const say=s=>{t.push({text:s});save();if(b===brand)render()}
 if(/^(add|monitor|follow|track|suggest|watch).*(source|feed|https?:|\.com|\.org|\bEBA\b|\bESMA\b|\bFCA\b)/i.test(q)){say('Check the suggested details and save this source.');return sourceForm(q)}
 if(/^(show |open |my )?daily brief/i.test(q)){save();return nav('brief')}
 if(/^plan (ICE|SiGMA|Money20|LinkedIn)/i.test(q)){save();return flowForm(-1,salesChannels.find(s=>q.toLowerCase().includes(s.toLowerCase()))||'LinkedIn')}
 if(/^(create|plan|prepare) (a )?(paid|ad |google ads|meta ads)/i.test(q)){save();return adForm()}
 if(/^((create|add|new) (a )?)?(writer profile|tone of voice)/i.test(q)){save();return writer()}
 if(/^(create|prepare|start) (a )?video/i.test(q)){save();return scriptForm()}
 if(/^(add|create) (a )?brand/i.test(q)&&!white){save();return brandForm(false)}
 if(/^(add|create) (a )?(lead|prospect)/i.test(q)){save();return lead()}
 if(/^(open|show|view) /i.test(q)){const k=Object.keys(pages).find(k=>q.toLowerCase().includes(pages[k].toLowerCase()));if(k){save();return nav(k)}}
 if(p&&/^(task|assign|please remember)[: ]/i.test(q)){p.tasks.push({text:q,done:false});return say('Added to my task list.')}
 if(!demo&&auth?.models?.includes(provider)){
 busy=true;render()
 try{const r=await api('chat',{provider,conversation:t.slice(-12),teammate:p&&{name:p.name,role:p.role,roleText:p.roleText,tasks:p.tasks},brand:b.name,writer:b.voices[0],articles:b.drafts.map(x=>x.title),stories:b.stories.slice(0,8),sources:b.sources.filter(x=>x.enabled).map(x=>x.name),meeting});say(r.text)}catch(e){say(e.message)}finally{busy=false;render()}return
 }
 if(/write|post|article|blog|draft/i.test(q)){say('I opened the editor. Select a writer and add verified evidence.');return editDraft(-1,q.replace(/^write (a |an )?/i,''),'',channels.find(x=>q.toLowerCase().includes(x.toLowerCase()))||'Blog')}
 if(/visibility|rank|competitor|gap/i.test(q)&&report)return say('In the '+report.dates+' HubSpot report, the tracked brand was third by share of voice. '+report.prompts.filter(x=>!x.mentions).length+' prompts had no mentions. Explore Search & AI visibility to start a brief.')
 if(/lead|outreach|prospect/i.test(q))return say(b.leads.length+' leads are in this brand. '+b.leads.filter(l=>l.status==='Qualified').length+' qualified. Open Leads to review evidence and prepare a CRM handover.')
 if(/task|update|progress/i.test(q)&&p)return say(p.tasks.map(x=>x.text+' · '+(x.done?'Done':'Open')).join('\n')||'No tasks assigned. Type “Task: research ICE attendees” to assign one.')
 say('Local commands are active. Try “Show daily brief”, “Add EBA as a source”, “Draft a LinkedIn post” or “Plan ICE outreach”. Free-form answers require a connected model.')
}
function team(){return head('Team','Select a teammate to start a conversation or prepare a working session.',B('Add teammate','memberForm()','primary'))+grid(...brand.team.map((x,i)=>panel(E(x.name),'<p>'+E(x.role)+' · AI teammate</p><p>'+E(x.roleText)+'</p>'+x.tasks.map((t,j)=>line(txt(t.text),B(t.done?'Reopen':'Complete','toggleTask('+i+','+j+')'))).join('')+'<div class="line">'+row(B('Chat','talk('+i+')','primary'),B('Meet','startMeeting('+i+')'),B('Assign','task('+i+')'),B('Edit','memberForm('+i+')','ghost'))+'</div>',av(x.name,i+1))))+'<section><h2>Session notes</h2><p>Working sessions use text or microphone dictation. Two-way calling is not connected.</p>'+brand.notes.map(x=>line(txt(x.title,x.body))).join('')+'</section>'}
function memberForm(i=-1){let x=brand.team[i]||{};modal('AI teammate',field('Name','nm',x.name)+pick('Role','role',['SDR','Editor','Analyst','Paid media manager'],x.role)+field('Responsibilities and handover rules','rules',x.roleText,'area')+B('Save teammate','saveMember('+i+')','primary'))}
function saveMember(i){if(!v('nm')||!v('rules'))return alert('Add a name and instructions.');const t=brand.team;t[i<0?t.length:i]={tasks:[],thread:[],...t[i],name:v('nm'),role:v('role'),roleText:v('rules')};done('team')}
function task(i){modal('Assign to '+brand.team[i].name,field('Task','taskText','','area')+B('Assign','assign('+i+')','primary'))}
function assign(i){if(!v('taskText'))return;brand.team[i].tasks.push({text:v('taskText'),done:false});done('team')}
function toggleTask(i,j){let t=brand.team[i].tasks[j];t.done=!t.done;done()}
function notes(){modal('Meeting notes',field('Summary and actions','summary',thread().slice(-6).map(x=>x.text).join('\n'),'area')+field('Next task (optional)','next')+B('Save notes','saveNotes()','primary'))}
function saveNotes(){brand.notes.unshift({title:current().name+' · '+date(Date.now()),body:v('summary')});if(v('next'))current().tasks.push({text:v('next'),done:false});meeting=false;done('team')}
function infer(q){
 const match=catalog.find(([n])=>q.toLowerCase().includes(n.toLowerCase())),raw=q.match(/(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}(?:\/[^\s]*)?/i)?.[0]
 let url=raw?(raw.startsWith('http')?raw:'https://'+raw):match?.[1]||'',host=''
 try{host=new URL(url).hostname.replace(/^www\./,'')}catch{}
 const def=catalog.find(x=>x[1]===url)
 return {name:def?.[0]||host||q,url,official:!!def&&catalog.indexOf(def)<3,topic:/mica|crypto/i.test(q)?'Digital assets':/gambling|betting/i.test(q)?'iGaming':def?.[2]||'Industry news',enabled:true,notes:q}
}
function sourceForm(q='',i=-1){
 const s=brand.sources[i]||infer(q)
 modal('Add a source',field('Paste a URL or describe what to follow','src',s.notes||s.url)+B('Suggest details','sourceForm(valSrc())')+field('Source','sn',s.name)+field('Feed or website','su',s.url)+'<details><summary>More settings · '+E(brand.name)+'</summary>'+field('Topic','st',s.topic)+pick('Source type','so',['Industry media','Official source'],s.official?'Official source':'Industry media')+'</details><small>New domains are saved for verification before automatic scanning.</small>'+B('Save source','saveSource('+i+')','primary'))
}
function valSrc(){return v('src')}
function saveSource(i){
 const list=brand.sources;let s=infer(v('src'))
 s.name=v('sn')||s.name;s.url=v('su')||s.url;s.topic=v('st')==='Industry news'?s.topic:v('st');s.official=v('so')==='Official source'||(!v('sn')&&s.official)
 try{const u=new URL(s.url);if(u.protocol!=='https:'||u.username||u.password||!s.name)throw Error();s.url=u.href}catch{return alert('Provide an HTTPS source URL or choose a known source such as EBA.')}
 const dupe=list.findIndex(x=>x.url===s.url);if(dupe!==-1&&dupe!==i){i=dupe;toast('Updated the existing source.')}
 list[i<0?list.length:i]=s;done('source')
}
function source(){return head('Sources','Paste a link or type “Monitor ESMA for MiCA updates”.',B('Suggest source','sourceForm()','primary'))+'<section>'+table(['Source','Topic','Authority','Feed check',''],brand.sources.map((s,i)=>[txt(s.name,new URL(s.url).hostname),E(s.topic),s.official?'Official':'Media',tag(!s.enabled?'Paused':brand.checks.find(c=>c.url===s.url)?.status||(catalog.some(x=>x[1]===s.url)?'Unchecked':'Needs verification')),row(B('Edit','sourceForm("",'+i+')'),B(s.enabled?'Pause':'Enable','pauseSource('+i+')'))]))+'</section>'}
function pauseSource(i){let s=brand.sources[i];s.enabled=!s.enabled;done()}
function brief(){return Brief.view()+'<details><summary>Research feeds and opportunities</summary>'+newsBrief()+'</details>'}
function newsBrief(){
 return head('News and research',brand.last?'Checked '+date(brand.last):'No fresh scan yet. Stored research appears separately.',row(go('source','Sources'),B('Check feeds','scan()','primary')))+'<section><h2>Latest coverage</h2>'+(brand.stories.map((s,i)=>line('<div><a target="_blank" rel="noopener" href="'+E(s.link)+'">'+E(s.title)+'</a><p>'+E(s.source+' · '+date(s.date))+'</p></div>',B('Start brief','storyDraft('+i+')'))).join('')||empty('No dated items retrieved in the last seven days.'))+brand.checks.map(x=>line(E(x.name),tag(x.status))).join('')+'</section><section><h2>Research opportunities</h2><p>'+E(report?'HubSpot snapshot · '+report.dates:'Connect a brand report to see unanswered questions.')+'</p>'+(report?.prompts.slice(0,5).map((x,i)=>line(txt(x.prompt,x.runs+' answers · '+x.mentions+' mentions'),B('Start brief','gap('+i+')'))).join('')||'')+'</section>'
}
async function scan(){
 if(demo)return modal('Feed status','<p>This private preview has no live news service. The Netlify version checks approved feeds, skips undated and old articles, and reports empty or failed feeds.</p>'+goClose('source','Review sources'))
 let b=brand
 try{toast('Checking feeds…');let r=await api('scan',{urls:b.sources.filter(x=>x.enabled).map(x=>x.url)});if(b!==brand)return;Object.assign(b,r);done('brief')}catch(e){toast(e.message)}
}
const goClose=(k,t)=>B(t,"$('dialog').close();nav('"+k+"')",'primary')
function storyDraft(i){let x=brand.stories[i];editDraft(-1,x.title,x.snippet,'Blog',x.link)}
function gap(i){const x=report.prompts[i];editDraft(-1,x.prompt,'Audience — '+x.icp+'\n\nRespond directly to the question. Verify the jurisdiction and date, compare the available routes and cite primary evidence.\n\nResearch gap — '+x.mentions+' mentions in '+x.runs+' answers.')}
function studio(){
 return head('Content studio','Prepare an article once, then adapt it for each channel.',B('New draft','editDraft()','primary'))+'<section>'+table(['Title','Channel','Writer','Status',''],brand.drafts.map((x,i)=>[txt(x.title,x.at?date(x.at):''),E(x.channel),E(x.writer||'House style'),tag(x.status),row(B('Edit','editDraft('+i+')'),B('Preview','previewDraft('+i+')'))]))+'</section>'+go('voice','Manage writer profiles','ghost')
}
function editDraft(i=-1,title='',body='',channel='Blog',evidence=''){
 let x=brand.drafts[i]||{title,body,channel,evidence}
 modal('Content editor',field('Title or question','dt',x.title)+grid(pick('Channel','dc',channels,x.channel),pick('Writer','dw',['House style',...brand.voices.map(w=>w.name)],x.writer))+field('Evidence and links','de',x.evidence)+field('Copy','db',x.body,'area')+row(B('Draft with '+provider,'generate("article")'),B('Edit for voice','generate("rewrite")'),B('Check copy','inspectCopy()'))+'<div id="check" class="small"></div>'+row(B('Save draft','saveDraft('+i+')','primary'),B('Save and preview','saveDraft('+i+',true)')));$('db').rows=9
}
function inspectCopy(){const s=v('db'),warnings=[!v('de')?'Add primary evidence.':'Review evidence dates.',s.split(/\s+/).filter(Boolean).length+' words.',/guarantee|risk.free|always approved/i.test(s)?'Review absolute claims.':'',v('dc')==='X'&&s.length>280?'Consider a shorter post.':'',!s.includes('?')?'Consider using a buyer question as a heading.':''];$('check').textContent=warnings.join(' ')}
function saveDraft(i,preview=false){
 if(!v('dt'))return alert('Add a topic.')
 const x={title:v('dt'),body:v('db'),channel:v('dc'),writer:v('dw'),evidence:v('de'),status:'Draft'}
 if(i<0)i=brand.drafts.length;brand.drafts[i]=x;done('studio');if(preview)previewDraft(i)
}
function previewDraft(i){const x=brand.drafts[i];modal('Local preview · '+x.channel,'<div class="panel"><small>'+E(brand.name+' / '+x.writer)+'</small><h2>'+E(x.title)+'</h2><p class="copy">'+E(x.body)+'</p><p>'+E(x.evidence)+'</p></div><small>Use the brand’s CMS connection for a remote draft. Planning creates a calendar item only.</small>'+field('Planned publication · local time','at',x.at||'','datetime-local')+row(B('Plan date','planDate('+i+')','primary'),B('Adapt to another channel','adapt('+i+')'),B('Copy','copyDraft('+i+')'),B('CMS setup',"$('dialog').close();nav('connect')")))}
function copyDraft(i){navigator.clipboard.writeText(brand.drafts[i].body).then(()=>$('dialog').close()).catch(()=>alert('Copy from the preview text.'))}
function adapt(i){const x=brand.drafts[i];editDraft(-1,x.title,x.body,x.channel,x.evidence)}
function planDate(i){const t=v('at');if(!t||!Number.isFinite(Date.parse(t))||new Date(t)<=new Date())return alert('Choose a future date.');Object.assign(brand.drafts[i],{at:t,status:'Planned'});done('calendar')}
function agenda(){return [...brand.drafts,...brand.plans].filter(x=>x.at).sort((a,b)=>a.at.localeCompare(b.at))}
function calendar(){return head('Calendar','All times in '+Intl.DateTimeFormat().resolvedOptions().timeZone+'. Planned items do not publish automatically.',B('New draft','editDraft()','primary'))+'<section>'+table(['Time','Item','Channel','Status',''],agenda().map(x=>[date(x.at),E(x.title),E(x.channel),tag(x.status),brand.drafts.includes(x)?B('Change','previewDraft('+brand.drafts.indexOf(x)+')'):go('ads','Plan')]))+'</section>'}
function voice(){return head('Writer profiles','Keep examples, editorial rules and preferred phrasing for each writer.',B('New profile','writer()','primary'))+grid(...brand.voices.map((x,i)=>panel(E(x.name),'<p class="copy">'+E(x.rules)+'</p>',B('Edit','writer('+i+')'))))+(brand.voices.length?'':empty('Start with writing the author has approved for this use.'))}
function writer(i=-1){let x=brand.voices[i]||{};modal('Writer profile',field('Author or pen name','wn',x.name)+field('Approved writing samples','ws',x.sample,'area')+B('Analyse samples','analyse()')+field('Rhythm, vocabulary, point of view and boundaries','wr',x.rules,'area')+B('Save profile','saveVoice('+i+')','primary'))}
function analyse(){let s=v('ws');if(!s)return alert('Paste a sample.');const words=s.split(/\s+/),sentences=s.split(/[.!?]+/).filter(x=>x.trim());$('wr').value='Average '+Math.round(words.length/Math.max(1,sentences.length))+' words per sentence. '+(/\b(I|my)\b/i.test(s)?'First person singular. ':/\b(we|our)\b/i.test(s)?'First person plural. ':'Third person. ')+(/\?/.test(s)?'Uses direct questions. ':'')+'Keep concrete examples. Avoid unsupported superlatives.'}
function saveVoice(i){if(!v('wn')||!v('wr'))return alert('Add a writer and a style guide.');brand.voices[i<0?brand.voices.length:i]={name:v('wn'),sample:v('ws'),rules:v('wr')};done('voice')}
function video(){return head('Video','Prepare presenter scripts for review. Rendering is not connected.',B('New script','scriptForm()','primary'))+'<section>'+table(['Presenter','Channel','Script','Consent record'],brand.videos.map(x=>[E(x.name),E(x.channel),E(x.script),E(x.consent)]))+'</section>'}
function scriptForm(){modal('Presenter brief',field('Presenter','pn')+field('Consent record reference and scope','pc')+pick('Channel','dc',['LinkedIn','YouTube'])+pick('Writer','dw',['House style',...brand.voices.map(w=>w.name)])+field('Script','ps','','area')+B('Save brief','saveScript()','primary'))}
function saveScript(){if(!v('pn')||!v('pc')||!v('ps'))return alert('Presenter, consent reference and script are required.');brand.videos.push({name:v('pn'),consent:v('pc'),channel:v('dc'),script:v('ps'),writer:v('dw')});done()}
function renderReports(){
 const d=brand.data||{}
 return '<section>'+row(...['search','aeo','ahrefs'].map((k,i)=>B(['Google Search Console','HubSpot AEO','Ahrefs'][i],'fetchReport("'+k+'")')))+(d.search?'<h2>'+E(d.search.dates)+'</h2>'+table(['Query','Clicks','Impressions','Position'],d.search.rows.map(r=>r.map(E))):'')+(d.ahrefs?table(['Page','Keywords','Traffic'],d.ahrefs.rows.map(r=>r.map(E))):'')+(d.aeo?'<h2>Monitored questions</h2>'+d.aeo.prompts.map((x,i)=>line(E(x.prompt),B('Brief','editDraft(-1,brand.data.aeo.prompts['+i+'].prompt)'))).join('')+'<h2>Recommendations</h2>'+d.aeo.ideas.map(x=>line(E(x))).join(''):'')+'</section>'
}
async function fetchReport(action){
 if(action==='ahrefs'&&!confirm('This request may use Ahrefs API credits. Continue?'))return
 let before=brand;try{toast('Loading data…');let data=await api(action);if(before!==brand)return;brand.data??={};brand.data[action]=data;render();toast('Report loaded')}catch(e){toast(e.message)}
}
function rank(){
 const a=report,top=head('Search & AI visibility',a?'HubSpot · '+a.dates:'This brand has no imported report.',go('connect','Connections'))
 if(!a)return top+renderReports()
 const percent=n=>(100*n).toFixed(1)+'%',s=a.summary
 return top+tabs(['Brands','Questions','Google search','Delivery'])+[
 '<div class="stats">'+[['Visibility',s.averageVisibility],['Average rank',s.averageRank],['Mention rate',percent(s.totalRunsWithMentions/s.totalResponses)],['Owned citations',a.owned]].map(([k,v])=>'<div class="panel"><small>'+k+'</small><strong>'+E(v)+'</strong></div>').join('')+'</div>'+grid(panel('Share of voice',a.brands.map((x,i)=>'<div class="line">'+split((i+1)+'. '+E(x.brandName),percent(x.sharePercent))+'<div class="bar"><i style="width:'+100*x.sharePercent/a.brands[0].sharePercent+'%"></i></div></div>').join('')),panel('Answers with mentions',a.engines.map(e=>line(txt(e.assistant,e.runsWithMentions+' of '+e.totalRuns),tag(percent(e.runsWithMentions/e.totalRuns)))).join('')+'<h2>Cited domains</h2>'+a.domains.map(d=>line(E(d.domain),d.citationCount)).join(''))),
 '<section>'+table(['Question','Mentions','Answers',''],a.prompts.map((x,i)=>[E(x.prompt),x.mentions,x.runs,B('Brief','gap('+i+')')]))+'</section>',
 '<section><h2>Search Console</h2><p>'+E(a.search.dates)+' · '+a.search.totals.join(' / ')+' (clicks, impressions, CTR, position)</p>'+table(['Query','Clicks','Impressions'],a.search.rows.map(r=>r.map(E)))+'</section>',
 '<section><h2>Compare delivery</h2><p>Enter observed activity for the same period. Compare public content cadence separately from private conversion data.</p>'+field('Other brand','competitor')+field('Their public posts','them',0,'number')+field('Our published posts','us',0,'number')+B('Compare','compare()')+'<p id="result"></p></section>'][sub]
}
function compare(){$('result').textContent=brand.name+' published '+Math.abs(+v('us')-v('them'))+(+v('us')>=v('them')?' more':' fewer')+' posts than '+v('competitor')+'.'}
function ads(){return head('Paid campaigns','Plan channel budgets. No ad accounts or spend are activated.',row(go('brief','Review paid funnel'),B('Plan campaign','adForm()','primary')))+'<section>'+table(['Campaign','Channel','Budget','Target',''],brand.plans.map((x,i)=>[txt(x.title,x.at?date(x.at):''),E(x.channel),E(x.budget)+' EUR',E(x.target),B('Edit','adForm('+i+')')]))+'</section>'}
function adForm(i=-1){let x=brand.plans[i]||{};modal('Media plan',field('Campaign','an',x.title)+pick('Platform','ac',adNetworks,x.channel)+field('Audience and objective','ao',x.target)+field('Total budget in EUR','ab',x.budget,'number')+field('Planned start','ad',x.at,'datetime-local')+field('Creative brief','copy',x.copy,'area')+B('Save plan','saveAd('+i+')','primary'))}
function saveAd(i){if(!v('an')||!Number.isFinite(+v('ab'))||+v('ab')<=0||!v('ao'))return alert('Add a name, objective and positive budget.');brand.plans[i<0?brand.plans.length:i]={title:v('an'),channel:v('ac'),target:v('ao'),at:v('ad'),budget:v('ab'),copy:v('copy'),status:'Media plan'};done()}
function leads(){return head('Leads','Review fit, verify interest and prepare a CRM handover.',B('Add lead','lead()','primary'))+'<section>'+table(['Contact','Owner','Status',''],brand.leads.map((x,i)=>[txt(x.name,x.company),E(x.owner),tag(x.status),row(B('Review','lead('+i+')'),x.status==='Qualified'?B('Handover','handover('+i+')'):'')]))+'</section>'}
function lead(i=-1){let x=brand.leads[i]||{};modal('Lead review',field('Name','ln',x.name)+field('Company','lc',x.company)+field('Business email or profile URL','lk',x.key)+B('Enrichment options','enrich()')+pick('Owner','lo',brand.team.map(t=>t.name),x.owner)+pick('Stage','ls',['New','Enriched','Replied','Qualified','Opted out','Closed'],x.status)+field('Evidence of fit, reply and agreed next step','le',x.evidence,'area')+B('Save lead','saveLead('+i+')','primary'))}
function saveLead(i){const x={name:v('ln'),company:v('lc'),key:v('lk').toLowerCase().replace(/\/$/,''),owner:v('lo'),status:v('ls'),evidence:v('le')}
 if(!x.name||!x.company||!x.key||brand.leads.some((l,j)=>i!==j&&l.key===x.key)||brand.leads[i]?.status==='Opted out')return alert('Check the name, company, duplicate identity or existing opt-out.')
 if(x.status==='Qualified'&&!x.evidence)return alert('Record evidence and the agreed next step before handover.');brand.leads[i<0?brand.leads.length:i]=x;done('leads')}
function handover(i){const x=brand.leads[i];if(x.status!=='Qualified')return;modal('CRM handover · review only',field('Owner and context','handoff',[x.name,x.company,x.key,x.owner,x.evidence].join('\n'),'area')+B('Copy handover',"navigator.clipboard.writeText(v('handoff')).then(()=>$('dialog').close())",'primary')+goClose('connect','CRM connections'))}
function flows(){
 const x=brand.flows[sub],step=(a,b)=>'<div class="step">'+txt(a,b)+'</div>',pipe='<div class="pipe"></div>'
 return head('Outreach','Review every message. Replies and opt-outs stop further outreach.',B('New sequence','flowForm()','primary'))+tabs(brand.flows.map(f=>E(f.name)))+(x?'<section>'+split(txt(x.name,x.channel+' · '+x.sender),B('Edit sequence','flowForm('+sub+')'))+'</section><section class="flow">'+step('Audience',x.audience)+pipe+step('Verify identity and permission','Review duplicates and suppression before contact.')+pipe+'<div class="grid"><div>'+pipe+step('No access','Wait for a connection or event permission. Stop after '+x.expiry+' days.')+'</div><div>'+pipe+step('Connected',x.intro)+pipe+step('No reply after '+x.days+' days',x.follow)+pipe+step('Reply received','Pause and send to '+x.sender+' for qualification.')+'</div></div></section><section><h2>Review candidates</h2><p>Only enriched contacts. A channel permission check is still required.</p>'+brand.leads.map((l,i)=>l.status==='Enriched'?line(E(l.name),B('Review message','message('+i+')')):'').join('')+go('leads','Review leads','ghost')+'</section>':empty('Choose a sender and build your first sequence.'))
}
function flowForm(i=-1,c='LinkedIn'){
 const f=brand.flows[i]||{channel:c,name:c+' introductions',days:4,expiry:14,intro:'Hi {first}, is expanding into new markets a priority for {company} this year?',follow:'Would a short comparison of available routes be useful?'}
 modal('Outreach sequence',field('Name','fn',f.name)+pick('Channel','fc',salesChannels,f.channel)+pick('Teammate','fs',brand.team.filter(t=>t.role==='SDR').map(t=>t.name),f.sender)+field('Audience','fa',f.audience)+field('Connection expiry in days','fx',f.expiry,'number')+field('First message','fi',f.intro,'area')+field('Wait in days','fd',f.days,'number')+field('Follow-up','ff',f.follow,'area')+B('Save sequence','saveFlow('+i+')','primary'))}
function saveFlow(i){if(!v('fn')||!v('fa')||!v('fs')||!v('fi')||!v('ff')||+v('fx')<1||+v('fd')<1)return alert('Complete the audience, sender, messages and waiting periods.');let n=i<0?brand.flows.length:i;brand.flows[n]={name:v('fn'),audience:v('fa'),channel:v('fc'),sender:v('fs'),intro:v('fi'),follow:v('ff'),expiry:v('fx'),days:v('fd')};done('flows');sub=n;render()}
function message(i){const x=brand.leads[i],f=brand.flows[sub];if(x.status!=='Enriched'||book.some(b=>b.client===brand.client&&b.leads.some(y=>y.key===x.key&&['Opted out','Replied','Qualified','Closed'].includes(y.status))))return toast('Suppressed or handed over for this client.');modal('Message review',field('First message','msg',f.intro.replaceAll('{first}',x.name.split(' ')[0]).replaceAll('{company}',x.company),'area')+'<p>Verify contact permission and use the approved channel. No auto-send.</p>'+B('Copy draft',"navigator.clipboard.writeText(v('msg')).then(()=>$('dialog').close())"))}
function brands(){
 return head('Clients & brands','A client can manage multiple brands. Each has its own team, content, audience and reporting.',row(B('New client','brandForm(true)'),B('Add brand','brandForm(false)','primary')))+[...new Set(book.map(x=>x.client))].map(c=>'<section><h2>'+E(c)+'</h2>'+book.map((x,i)=>x.client===c?line(person(x.name,x.domain,i),row(B('Edit','brandForm(false,'+i+')'),B('Preview client','white=true;selectBrand('+i+')'),B('Open','selectBrand('+i+')','ghost'))):'').join('')+'</section>').join('')
}
function brandForm(create,i=-1){const x=book[i]||{};modal(create?'New client':'Brand settings',(create?field('Client name','client'):pick('Client','client',[...new Set(book.map(x=>x.client))],x.client||brand.client))+field('Brand name','bn',x.name)+field('Domain','bd',x.domain)+field('Accent','bc',x.color||'#1626b9','color')+'<label>Logo · PNG or JPEG up to 100 KB<input type="file" id="logo" accept="image/png,image/jpeg"></label>'+B('Save brand','brandSave('+i+')','primary'));if(i>=0)$('client').disabled=true}
async function brandSave(i){let c=v('client'),n=v('bn'),d=v('bd'),color=v('bc'),f=$('logo').files[0],logo=book[i]?.logo
 if(!c||!n||book.some((x,j)=>j!==i&&x.client===c&&x.name===n))return alert('Use a unique brand name for this client.')
 if(f){if(f.size>100000||!['image/png','image/jpeg'].includes(f.type))return alert('Choose a smaller PNG or JPEG.');logo=await new Promise(r=>{let reader=new FileReader();reader.onload=()=>r(reader.result);reader.readAsDataURL(f)})}
 if(i<0){i=book.length;book.push(makeBrand(c,n,d))}Object.assign(book[i],{name:n,domain:d,color,logo});save();$('dialog').close();selectBrand(i)}
const systems={'Models':providers,'Search and data':['Ahrefs','Google Search Console','HubSpot AEO','Apollo'],'CRM and publishing':['HubSpot','Salesforce','Pipedrive','WordPress','Webflow','LinkedIn','Meta','X','Reddit','YouTube'],'Paid media':adNetworks,'Workflow and events':['n8n','Zapier','Webhook','ICE','SiGMA','Money20/20']}
function connect(){return head('Connections','Brand-specific setup. Do not enter passwords or API keys here.')+Object.entries(systems).map(([k,list])=>'<section><h2>'+k+'</h2>'+list.map(x=>line(E(x),row(tag(auth?.models?.includes(x)?'Configured':brand.connections[x]?'Requested':report&&['HubSpot AEO','Google Search Console'].includes(x)?'Snapshot':'Not connected'),B('Setup','setup('+JSON.stringify(x)+')')))).join('')+'</section>').join('')}
function setup(x){modal(x,'<p>'+E(providers.includes(x)?'Model credentials are provisioned on the server.':adNetworks.includes(x)?'Choose the ad account, reporting access and spend approver before enabling changes.':x==='Apollo'?'Match contacts using a verified business email or LinkedIn profile. Review access and credit limits first.':'Specify the account or property and required actions. An administrator must connect the provider.')+'</p>'+field('Account label and access needed','request',brand.connections[x]||'','area')+'<small>Saved to the current brand as a setup request only. No credentials or external changes.</small>'+B('Save request','requestSetup('+JSON.stringify(x)+')','primary'))}
function requestSetup(x){if(!v('request'))return;brand.connections[x]=v('request');done('connect')}
async function api(action,input={}){
 const r=await fetch('/api/studio-next',{method:'POST',headers:{Authorization:'Bearer '+(localStorage.getItem('obtained_studio_token')||''),'Content-Type':'application/json'},body:JSON.stringify({clientId:auth?.id||sessionStorage.getItem('finmpClient'),brandId:brand?.id,action,input})})
 let d=await r.json();if(!r.ok)throw Error(d.error||'Connection unavailable');return d
}
async function generate(mode){
 if(demo||!auth?.models.includes(provider))return alert('This preview supports editing. Connect '+provider+' in the authenticated app to generate copy.')
 const el=$('db');try{let r=await api('chat',{provider,mode,brand:brand.name,writer:brand.voices.find(x=>x.name===v('dw')),channel:v('dc'),title:v('dt'),evidence:v('de'),body:v('db')});if(el===$('db'))el.value=r.text}catch(e){alert(e.message)}
}
async function enrich(){
 if(demo||!auth?.brands?.find(b=>b.id===brand.id)?.apollo)return alert('Apollo requires a brand connection. Add a request under Connections.')
 if(!confirm('Send this business identifier to Apollo for enrichment? API credits may apply.'))return
 const el=$('lk');try{const x=await api('enrich',{key:v('lk')});if(el!==$('lk'))return;$('ln').value=x.name||v('ln');$('lc').value=x.company||v('lc');$('le').value+=' '+(x.title||'');alert('Check the match before marking Enriched.')}catch(e){alert(e.message)}
}
async function boot(){
 if(!demo){auth=await api('session');local+='-'+auth.id+'-'+auth.user;white=!auth.master}
 const initial=demo?[makeBrand('Obtained Ltd','Obtained','obtained.com','pilot'),makeBrand('Obtained Ltd','Nevis iGaming','nevisigaming.com')]:auth.brands.length?auth.brands.map(x=>makeBrand(auth.name,x.name,x.domain,x.id)):[makeBrand(auth.name,auth.name,'',auth.id)]
 book=JSON.parse(localStorage.getItem(local)||'null')||initial;save();selectBrand(0)
}
Brief.init({info:()=>({id:brand.id,name:brand.name,local:demo,secondary:brand.id!=='pilot'}),api,refresh:()=>{if(page==='brief')render()}})
boot().catch(()=>{$('view').innerHTML='<h1>Sign in to your workspace</h1><p>Open the authenticated studio to continue.</p><a href="/">Sign in</a>'})
