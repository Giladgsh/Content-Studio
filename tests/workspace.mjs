import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

// Run the actual handlers with a per-request Supabase stub, without project credentials.
const mock = 'data:text/javascript,export const createClient = globalThis.workspaceMock'
const hooks = registerHooks({resolve(name, ctx, next) {
  return name === '@supabase/supabase-js' ? {url:mock, shortCircuit:true} : next(name,ctx)
}})
process.env.SUPABASE_URL = 'https://example.invalid'
process.env.SUPABASE_ANON_KEY = 'public-test'
delete process.env.SUPABASE_SERVICE_ROLE_KEY
delete process.env.FINMP_CONNECTORS
globalThis.workspaceMock = (url,key,opts) => {
  assert.equal(key,'public-test')
  assert.equal(opts.auth.persistSession,false)
  let verified = false
  return {
    auth:{async getUser(token){
      assert.equal(opts.global.headers.Authorization, 'Bearer '+token)
      verified = token === 'valid'
      return {data:{user:verified ? {id:'self',email:'me@example.invalid'} : null}}
    }},
    from(table){
      assert.ok(verified)
      const filters = {}
      return {
        select(){return this},eq(k,v){filters[k]=v;return this},limit(){return this},in(){return this},
        async maybeSingle(){
          if(table==='clients'){
            assert.equal(filters.id,'mine')
            return {data:{id:'mine',name:'My workspace',status:'active'}}
          }
          assert.equal(table,'client_memberships')
          assert.equal(filters.user_id,'self')
          assert.equal(filters.status,'active')
          if(filters.client_id==='offline')return {error:{message:'unavailable'}}
          return {data:filters.client_id && filters.client_id!=='mine' ? null : {client_id:'mine',role:'viewer',permissions:[]}}
        }
      }
    }
  }
}
const {default:me}=await import('../netlify/functions/me.mjs')
const {default:studio}=await import('../netlify/functions/studio-next.mjs')
hooks.deregister()
for(const [name,handler] of [['me',me],['studio',studio]]){
  const run=(token,clientId)=>handler(new Request('https://example.invalid/api/'+name,{
    method:'POST',headers:token?{authorization:'Bearer '+token}:{},
    body:JSON.stringify({action:'session',clientId})
  }))
  test(name+' accepts the active member without an admin key',async()=>{
    const r=await run('valid')
    assert.equal(r.status,200)
    const d=await r.json()
    assert.equal(name==='me'?d.client.id:d.id,'mine')
    assert.equal(name==='me'?d.user.id:d.user,'self')
  })
  test(name+' rejects missing or expired sessions and other clients',async()=>{
    assert.equal((await run()).status,401)
    assert.equal((await run('expired')).status,401)
    assert.equal((await run('valid','other')).status,403)
    assert.equal((await run('valid','offline')).status,503)
  })
}
