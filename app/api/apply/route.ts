import { fields, valid, type Entry } from '../../data'
import {allowed,save} from '../../../server/files'
import {notify} from '../../../server/telegram'
export const runtime='nodejs'
export async function POST(req: Request) {
  const fail = (error: string, status = 400) => Response.json({error}, {status})
  if (!req.headers.get('content-type')?.startsWith('application/json') ||
      req.headers.get('sec-fetch-site') === 'cross-site') return fail('Invalid request.')
  const body = await req.text()
  if (body.length > 5000) return fail('Application too long.')
  let d: Entry
  try { d = JSON.parse(body) } catch { return fail('Invalid form.') }
  if (!d || !valid(d)) return fail('Please check your application details.')

  const id='XL-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase()
  const clean:Entry={consent:'yes'}
  for(const field of fields(d).flat()) clean[field.key]=d[field.key].trim()
  try {
    const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'local'
    if(!await allowed('apply:'+ip.slice(0,64),40,600000))return fail('Too many requests. Please try later.',429)
    await save(id,clean)
  }catch{return fail('We could not save your application. Please try again later.',503)}
  try{await notify(id)}catch{console.warn('Telegram delivery pending',id)}
  return Response.json({id})
}
