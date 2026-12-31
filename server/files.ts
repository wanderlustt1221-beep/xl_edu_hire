import {get,put,list,del} from '@vercel/blob'
import {mkdir,readFile,writeFile,rename,readdir,rm} from 'node:fs/promises'
import {join} from 'node:path'
import type {Application} from '../app/admin/model'
import type {Entry} from '../app/data'
import {randomUUID} from 'node:crypto'

const root=join(process.cwd(),'.xl-data')
const prefix='xl/forms/'
export function cloud(){
  if(process.env.BLOB_READ_WRITE_TOKEN?.trim())return true
  if(process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME)
    throw Error('Connect a private Blob store')
  return false
}
export async function read(key:string){
  if(cloud()){
    const r=await get(key,{access:'private',useCache:false})
    if(!r || r.statusCode!==200) return null
    return {value:await new Response(r.stream).json(),tag:r.blob.etag}
  }
  try{
    const data=await readFile(join(root,key),'utf8')
    return {value:JSON.parse(data),tag:data}
  }catch(e:any){if(e.code==='ENOENT')return null;throw e}
}
export async function write(key:string,value:unknown,tag?:string){
  const data=JSON.stringify(value)
  if(cloud()){
    await put(key,data,{access:'private',contentType:'application/json',addRandomSuffix:false,
      ...(tag?{ifMatch:tag}:{}),...(key.startsWith('xl/sessions/')?{ttlDays:1}:{})})
    return
  }
  const path=join(root,key)
  await mkdir(join(path,'..'),{recursive:true,mode:0o700})
  const tmp=path+'.'+randomUUID()+'.tmp'
  await writeFile(tmp,data,{mode:0o600})
  try{
    if(tag && (await readFile(path,'utf8'))!==tag)throw Error('Concurrent edit')
    await rename(tmp,path)
  }finally{await rm(tmp,{force:true})}
}
export async function removeSession(key:string){
  if(cloud())await del(key)
  else await rm(join(root,key),{force:true})
}
export async function chunk(cursor:string){
  let paths:string[],next=''
  if(cloud()){
    const result=await list({prefix,cursor:cursor||undefined,limit:32})
    paths=result.blobs.map(b=>b.pathname)
    next=result.cursor||''
  }else{
    await mkdir(join(root,prefix),{recursive:true})
    const all=(await readdir(join(root,prefix))).filter(f=>f.endsWith('.json')).sort().reverse()
    const offset=Number(cursor)||0
    paths=all.slice(offset,offset+32).map(f=>prefix+f)
    if(offset+32<all.length) next=String(offset+32)
  }
  const rows:Application[]=[]
  for(let i=0;i<paths.length;i+=8){
    const records=await Promise.all(paths.slice(i,i+8).map(read))
    for(const r of records)if(r)rows.push(r.value as Application)
  }
  return {rows,next}
}
export const keyOf=(id:string)=>prefix+id+'.json'
export async function save(id:string,details:Entry){
  await write(keyOf(id),{id,details,created:new Date().toISOString(),stage:'New',note:'',delivery:'Pending',tried:0})
}
const limits=new Map<string,{until:number,count:number}>()
export function allowed(key:string,max:number,ms:number){
  const now=Date.now()
  for(const [k,x] of limits)if(x.until<=now)limits.delete(k)
  const bucket=limits.get(key)||{count:0,until:now+ms}
  limits.set(key,bucket)
  return ++bucket.count<=max
}
