'use client'
import {useEffect,useState,useRef} from 'react'
import {ArrowRight,ArrowUpRight,Download,Eye,EyeOff,LogOut,RefreshCw,Search,X,LockKeyhole,Inbox,Send,Check,ChevronLeft,ChevronRight} from 'lucide-react'
import {roles,fields} from '../data'
import {stages,type Application as App} from './model'
import './desk.css'

function date(iso:string){
  return new Date(iso).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
}
function exportRows(rows:App[]){
  const cols=['name','role','medium','board','track','hours','salary','phone','email','dob','father','mother','education','course','college','university','consent']
  const lines=[['Reference','Received IST','Stage','Telegram',...cols,'Private note'],...rows.map(r=>[r.id,date(r.created),r.stage,r.delivery,...cols.map(k=>r.details[k]||''),r.note])]
  const csv=lines.map(line=>line.map(cell=>'"'+(/^[\s]*[=+@-]/.test(cell)?"'":'')+cell.replaceAll('"','""')+'"').join(',')).join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
  a.download='XL-Applications-'+new Date().toISOString().slice(0,10)+'.csv'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const brand=<div className="xlbrand"><img src="/favicon.svg" alt="" width="41"/>XL Classes</div>
export default function Desk(){
  const [session,auth]=useState('checking'),[busy,wait]=useState(false),[error,err]=useState(''),[visible,show]=useState(false)
  const [rows,setRows]=useState<App[]>([]),[storage,store]=useState(''),[role,choose]=useState(''),[stage,filter]=useState(''),[query,search]=useState(''),[pending,flag]=useState(false)
  const [page,jump]=useState(0),[item,select]=useState<App|null>(null),[message,tell]=useState('')
  const modal=useRef<HTMLDialogElement>(null)
  function clear(){auth('login');setRows([]);select(null);modal.current?.close();search('');choose('');filter('');flag(false);jump(0)}
  async function api(action:string,payload={}){
    const res=await fetch('/api/admin',{method:'POST',cache:'no-store',headers:{'content-type':'application/json','x-xl-admin':'1'},body:JSON.stringify({action,...payload})})
    const result=await res.json()
    if(res.status===401)clear()
    if(!res.ok)throw Error(result.error||'Please try again.')
    return result
  }
  async function task(fn:()=>Promise<void>,initial=false){
    wait(true);err('');tell('')
    try{await fn()}catch(e){
      const text=e instanceof Error?e.message:'Please try again.'
      if(!initial||text!=='Sign in to continue.')err(text)
      if(initial)auth('login')
    }finally{wait(false)}
  }
  async function load(){
    const all=new Map<string,App>()
    let cursor=''
    do{
      const result=await api('list',{cursor})
      for(const row of result.rows)all.set(row.id,row)
      store(result.storage);cursor=result.next
    }while(cursor)
    setRows([...all.values()].sort((a,b)=>b.created.localeCompare(a.created)));auth('in');jump(0)
  }
  useEffect(()=>{
    task(load,true)
    const refresh=(e:PageTransitionEvent)=>{if(e.persisted)location.reload()}
    window.addEventListener('pageshow',refresh)
    return()=>window.removeEventListener('pageshow',refresh)
  },[])
  useEffect(()=>{
    if(session!=='in')return
    const timer=setInterval(()=>api('check').catch(()=>{}),60000)
    return()=>clearInterval(timer)
  },[session])
  function change(action:string){
    if(!item)return
    task(async()=>{
      const {row}=await api(action,{id:item.id,stage:item.stage,note:item.note})
      setRows(prev=>prev.map(r=>r.id===row.id?row:r))
      select(action==='retry'?{...item,delivery:row.delivery}:row)
      tell(action==='retry'?'Telegram · '+row.delivery:'Changes saved')
    })
  }
  const filtered=rows.filter(r=>(!role||r.details.role===role)&&(!stage||r.stage===stage)&&(!pending||r.delivery!=='Sent')&&
    [r.id,...Object.values(r.details)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  const pages=Math.max(1,Math.ceil(filtered.length/10)),current=Math.min(page,pages-1)
  const reset=()=>{search('');choose('');filter('');flag(false);jump(0)}
  if(session!=='in')return <main className="desk sign">
    <section><div>{brand}<div className="kicker">Staff recruitment</div><h1>Recruitment <em>desk</em></h1>
    <p>Sign in to review staff applications.</p>
    {session==='checking'?<p>Checking session…</p>:<form method="post" onSubmit={e=>{
      e.preventDefault();const f=new FormData(e.currentTarget)
      task(async()=>{await api('login',{email:f.get('email'),password:f.get('password')});await load()})
    }}>
    <label>Email address<input name="email" required type="email" autoComplete="username" placeholder="Your admin email"/></label>
    <label>Password<span className="pass"><input name="password" required type={visible?'text':'password'} autoComplete="current-password" placeholder="Enter password"/><button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>show(!visible)}>{visible?<EyeOff/>:<Eye/>}</button></span></label>
    {error&&<p role="alert">{error}</p>}
    <button disabled={busy} className="primary">{busy?'Signing in…':'Sign in'} <ArrowRight/></button>
    </form>}<small><LockKeyhole size={14}/> Authorised staff only</small></div></section><aside aria-hidden="true"/></main>
  return <main className="desk">
    <div className="ribbon"><div className="bound line">{brand}<button disabled={busy} onClick={()=>task(async()=>{await api('logout');clear()})}><LogOut/> Sign out</button></div></div>
    <section className="bound content">
    <div className="line titlebar"><div><div className="kicker">Recruitment desk</div><h1>Applications</h1></div>
    <div className="tools"><button className="outline" disabled={busy} onClick={()=>task(load)}><RefreshCw/>{busy?'Loading…':'Refresh'}</button>
    <button className="primary" disabled={busy||!filtered.length} onClick={()=>exportRows(filtered)}><Download/>Export CSV</button></div></div>
    <div className="stats">{['All applications','New','Shortlisted','Telegram pending'].map((s,i)=><button key={s} aria-pressed={i===3?pending:!pending&&(i===0?!stage:s===stage)} onClick={()=>{reset();if(i===3)flag(true);if(i===1||i===2)filter(s)}}>
      <span>{s}</span><b>{i===0?rows.length:rows.filter(r=>i===3?r.delivery!=='Sent':r.stage===s).length}</b></button>)}</div>
    {error&&!item&&<p role="alert">{error}</p>}
    <div className="sheet">
    <div className="find"><label><Search/><input type="search" aria-label="Search applications" placeholder="Name, phone, email or ID" value={query} onChange={e=>{search(e.target.value);jump(0)}}/></label>
    <select aria-label="Role" value={role} onChange={e=>{choose(e.target.value);jump(0)}}><option value="">All roles</option>{roles.map(v=><option key={v}>{v}</option>)}</select>
    <select aria-label="Stage" value={stage} onChange={e=>{filter(e.target.value);jump(0)}}><option value="">All stages</option>{stages.map(v=><option key={v}>{v}</option>)}</select>
    <button onClick={reset}>Reset</button></div>
    <div className="record colhead">{['Candidate','Position','Received · IST','Stage','Telegram',''].map(v=><span key={v}>{v}</span>)}</div>
    {filtered.slice(current*10,current*10+10).map(r=><button className="record" key={r.id} onClick={()=>{err('');tell('');select({...r});modal.current?.showModal()}}>
      <span><b>{r.details.name}</b><small>{r.id}</small></span><span>{r.details.role}<small>₹{Number(r.details.salary).toLocaleString('en-IN')} / month</small></span>
      <span>{date(r.created)}</span><span><i>{r.stage}</i></span><span className={r.delivery==='Sent'?'sent':'unsent'}>{r.delivery==='Sent'?<Check/>:<Send/>}{r.delivery}</span><ChevronRight/></button>)}
    {!filtered.length&&<div className="zero"><Inbox size={38}/><h2>{rows.length?'No matching applications':'No applications yet'}</h2><p>{rows.length?'Try another search or reset the filters.':'New submissions will appear here. Use Refresh to check for updates.'}</p></div>}
    <div className="line bottom"><span>{filtered.length} results · {storage}</span><div className="tools"><button disabled={!current} aria-label="Previous" onClick={()=>jump(current-1)}><ChevronLeft/></button>{current+1} / {pages}<button disabled={current>=pages-1} aria-label="Next" onClick={()=>jump(current+1)}><ChevronRight/></button></div></div>
    </div></section>
    <dialog ref={modal} onClose={()=>select(null)} onCancel={e=>{if(busy)e.preventDefault()}} aria-label="Application details">
    {item&&<><div className="line"><span className="kicker">{item.id}</span><button disabled={busy} aria-label="Close" onClick={()=>modal.current?.close()}><X/></button></div>
    <h2>{item.details.name}</h2><p>{item.details.role} · {date(item.created)} IST</p>
    <div className="tools"><a className="primary" href={'https://wa.me/91'+item.details.phone} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight/></a>
    <a className="outline" href={'mailto:'+encodeURIComponent(item.details.email).replace('%40','@')}>Email</a></div>
    <div className="line delivery"><span>Telegram · {item.delivery}</span>{item.delivery!=='Sent'&&<button disabled={busy} onClick={()=>{if(confirm('Check Telegram first. Retry may duplicate an unconfirmed message.'))change('retry')}}>Retry delivery</button>}</div>
    {fields(item.details).map((block,i)=><div key={i}><h3>{['Position','Personal details','Education'][i]}</h3>
    {block.map(f=><div key={f.key} className="pair"><span>{f.label}</span><b>{item.details[f.key]}</b></div>)}</div>)}
    <div className="pair"><span>Recruitment consent</span><b>{item.details.consent}</b></div>
    <label>Stage<select value={item.stage} onChange={e=>select({...item,stage:e.target.value})}>{stages.map(v=><option key={v}>{v}</option>)}</select></label>
    <label>Private notes<textarea value={item.note} maxLength={1500} onChange={e=>select({...item,note:e.target.value})}/></label>
    <button className="primary" disabled={busy} onClick={()=>change('save')}>Save changes</button>
    {(message||error)&&<p role={error?'alert':'status'}>{error||message}</p>}</>}
    </dialog>
  </main>
}
