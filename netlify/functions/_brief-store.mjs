import engine from '../../studio/brief-engine.js'

const result=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const conflict=()=>result({error:'Another edit was saved. Reload the brief and review it before trying again.'},409)
const unavailable=()=>result({error:'Brief storage unavailable. Ask your administrator to check the brief migration and server configuration.'},503)

export async function savedBrief({auth,scopes,brandId,action,input,master,store}){
  const admin=master||auth.membership.role==='client_admin'
  const permitted=Array.isArray(auth.membership.permissions)&&auth.membership.permissions.includes('read_marketing_brief')
  if(!admin&&(!permitted||action!=='briefRead'))return result({error:'Brief access is restricted.'},403)
  if(typeof brandId!=='string'||!Object.hasOwn(scopes,brandId))return result({error:'Select a provisioned brand.'},403)
  if(!['briefRead','briefChange'].includes(action))return result({error:'Unknown action.'},400)
  try {
    const db=store()
    const table=()=>db.from('finmp_briefs')
    const scope=q=>q.eq('client_id',auth.clientId).eq('brand_id',brandId)
    const {data,error}=await scope(table().select('version,payload')).maybeSingle()
    if(error)return unavailable()
    const state=data?data.payload:engine.blank()
    if(action==='briefRead')return result({state,editable:admin})
    if(input?.version!==state.version)return conflict()
    let payload
    try {payload=engine.change(state,brandId,input)}
    catch(e){return result({error:e.message},422)}
    const row={version:payload.version,payload,updated_by:auth.user.id,updated_at:new Date().toISOString()}
    const query=data?scope(table().update(row)).eq('version',data.version):
      table().insert({...row,client_id:auth.clientId,brand_id:brandId})
    const write=await query.select('version').maybeSingle()
    if(write.error)return write.error.code==='23505'?conflict():unavailable()
    if(!write.data)return conflict()
    return result({state:payload,editable:true})
  }catch{return unavailable()}
}
