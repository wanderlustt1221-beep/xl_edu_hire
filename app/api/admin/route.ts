import {NextResponse, type NextRequest} from 'next/server'
import {randomBytes,createHash,createHmac,timingSafeEqual} from 'node:crypto'
import {allowed,read,write,removeSession,chunk,keyOf,cloud} from '../../../server/files'
import {notify} from '../../../server/telegram'
import {stages} from '../../admin/model'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const name='xl_staff'
const lifetime=8*3600
const digest=(s:string)=>createHash('sha256').update(s).digest()
const same=(a:string,b:string)=>timingSafeEqual(digest(a),digest(b))
function reply(data:unknown,status=200){
  return NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}})
}
const fail=(error:string,status=400)=>reply({error},status)
function sessionKey(token:string){
  const secret=JSON.stringify([process.env.ADMIN_EMAIL,process.env.ADMIN_PASSWORD])
  return 'xl/sessions/'+createHmac('sha256',secret).update(token).digest('hex')+'.json'
}
function cookie(res:NextResponse,token:string){
  res.cookies.set(name,token,{httpOnly:true,path:'/api/admin',sameSite:'strict',
    secure:process.env.NODE_ENV==='production',maxAge:token?lifetime:0})
  return res
}
export async function POST(req:NextRequest){
  if(req.headers.get('sec-fetch-site')==='cross-site'||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('x-xl-admin')!=='1')return fail('Invalid request.',403)
  const raw=await req.text()
  if(raw.length>6000)return fail('Request too large.')
  let data
  try{data=JSON.parse(raw)}catch{return fail('Invalid input.')}
  const token=req.cookies.get(name)?.value||''
  const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(),password=process.env.ADMIN_PASSWORD
  try{
    if(data?.action==='logout'){
      if(token)await removeSession(sessionKey(token))
      return cookie(reply({ok:true}),'')
    }
    if(!email||!password?.trim())return fail('Admin sign-in is not configured.',503)
    if(data?.action==='login'){
      const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'local').slice(0,64)
      if(!allowed('login:'+ip,10,300000))return fail('Too many attempts. Wait five minutes.',429)
      const passOK=same(String(data.password||''),password)
      if(!same(String(data.email||'').trim().toLowerCase(),email)||!passOK)return fail('Incorrect email or password.',401)
      const value=randomBytes(32).toString('hex')
      await write(sessionKey(value),{expires:Date.now()+lifetime*1000})
      return cookie(reply({ok:true}),value)
    }
    if(!/^[a-f0-9]{64}$/.test(token)||!((await read(sessionKey(token)))?.value?.expires>Date.now()))return fail('Sign in to continue.',401)
    if(data.action==='check')return reply({ok:true})
    if(data.action==='list')return reply({...await chunk(String(data.cursor||'')),storage:cloud()?'Private Blob':'Local files'})
    const id=data.id
    if(typeof id!=='string'||!/^XL-[A-F0-9]{12}$/.test(id))return fail('Invalid reference.')
    const key=keyOf(id)
    if(data.action==='save'){
      if(!stages.includes(data.stage)||typeof data.note!=='string'||data.note.length>1500)return fail('Invalid changes.')
      const item=await read(key)
      if(!item)return fail('Record not found.',404)
      await write(key,{...item.value,stage:data.stage,note:data.note.trim()},item.tag)
    }else if(data.action==='retry'){await notify(id)}
    else return fail('Unknown action.')
    return reply({row:(await read(key))?.value})
  }catch{return fail('Storage unavailable or record changed. Refresh and check your private storage settings.',503)}
}
