'use client'
import {useRef,useState,useEffect} from 'react'
import {ArrowUpRight,ArrowRight,ArrowDown,GraduationCap,Menu,X,Plus,Check,Atom,FlaskConical,Calculator,Dna,Microscope,Globe,Speech,CodeXml,Sheet,PenTool,BriefcaseBusiness,MessageCircle} from 'lucide-react'
import {roles,groups,group,fields,valid,Entry} from './data'
const icons=[Atom,FlaskConical,Calculator,Dna,Microscope,Globe,Speech,CodeXml,Sheet,PenTool,BriefcaseBusiness]
const steps=['Role & availability','Personal details','Education','Review application']
const faq=[['Can freshers apply?','Yes. Freshers are welcome. Select your preferred role and include your current educational qualification.'],['Which teaching options are available?','For school subjects, select Hindi or English medium, RBSE or CBSE, and Foundation or Non-foundation. Physics, Chemistry, Mathematics and Biology include opportunities for graduates and PGTs.'],['How will I receive updates?','XL Classes will share further information about your application and any queries through WhatsApp. Please enter an active number.'],['Where should I register?','This is the only registration portal for the XL Classes staff selection and recruitment programme. Select a position or choose Apply now to begin.']]
export default function Home(){
const [filter,setFilter]=useState(0),[menu,setMenu]=useState(false),[step,setStep]=useState(0),[d,set]=useState<Entry>({}),[error,err]=useState(''),[busy,wait]=useState(false),[receipt,done]=useState('')
const modal=useRef<HTMLDialogElement>(null)
useEffect(()=>{const scroll=()=>document.documentElement.style.setProperty('--y',Math.min(80,scrollY*.13)+'px');window.addEventListener('scroll',scroll);return()=>window.removeEventListener('scroll',scroll)},[])
function go(n:number){setStep(n);err('');modal.current?.scrollTo(0,0)}
function open(role=''){setMenu(false);if(role)set({...d,role});go(0);modal.current?.showModal()}
const all=fields(d)
async function submit(e:React.FormEvent){
e.preventDefault()
if(busy)return
if(step<3){go(step+1);return}
if(!valid(d)){err('Check your answers. Names and education details must include letters.');return}
wait(true);err('')
try{
const res=await fetch('/api/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries([...all.flat().map(f=>[f.key,d[f.key]]),['consent',d.consent]]))})
const data=await res.json() as {id?:string,error?:string}
if(res.ok&&data.id){done(data.id);set({});go(4)}else err(data.error||'Please try again later.')
}catch{err('Delivery unconfirmed. Check your connection before trying again.')}finally{wait(false)}
}
return <>
<header id="home"><div className="wrap bar">
<a className="logo" href="#home"><img width="43" height="48" alt="" src="/favicon.svg"/>XL Classes</a>
<nav className={menu?'show':''} onClick={()=>setMenu(false)}><a href="#home">Overview</a><a href="#positions">Open positions</a><a href="#faq">FAQs</a></nav>
<button className="btn" onClick={()=>open()}>Apply now <ArrowUpRight/></button><button className="mobile" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
</div></header>
<main>
<section className="hero"><div className="photo"/><div className="wrap"><div className="intro">
<div className="label">Staff recruitment programme</div>
<h1>Build your future<br/><em>at XL Classes.</em></h1>
<p>Join our team of educators, skill mentors and leaders.<br className="wide"/> Explore opportunities across Hindi and English mediums.</p>
<div className="actions"><button className="btn gold" onClick={()=>open()}>Start application <ArrowRight/></button><a href="#positions">View positions <ArrowDown size={17}/></a></div>
<div className="fresh"><GraduationCap size={23}/> Freshers are welcome to apply</div>
</div></div></section>
<section className="wrap section" id="positions">
<div className="label">Careers at XL Classes</div>
<div className="row"><h2>Open positions</h2><div className="filters">{groups.map((g,i)=><button key={g} aria-pressed={filter===i} onClick={()=>setFilter(i)}>{g}</button>)}</div></div>
<div className="grid" key={filter}>{roles.map((role,i)=>{
const Icon=icons[i]
return (!filter||filter===group(i))&&<button key={role} className="job" onClick={()=>open(role)} style={{animationDelay:(i%3)*.08+'s'}}><span><Icon/></span><div>{role}<small>{i<6?'Hindi / English medium':groups[group(i)]}</small></div><ArrowUpRight size={20}/></button>})}</div>
<p className="note">Graduate and PGT opportunities are available in Physics, Chemistry, Mathematics and Biology.</p>
</section>
<section id="faq"><div className="wrap section questions"><div><div className="label">Applicant guide</div><h2>Common questions</h2></div><div>{faq.map(([q,a])=><details key={q}><summary>{q}<Plus size={19}/></summary><p>{a}</p></details>)}</div></div></section>
</main>
<footer><div className="wrap"><a className="logo" href="#home"><img width="40" alt="" src="/favicon.svg"/>XL Classes</a><p>Official staff recruitment portal</p><a href="#home">Back to top ↑</a></div></footer>
<dialog ref={modal} aria-labelledby="title" onCancel={e=>{if(busy)e.preventDefault()}}>
<button className="close" aria-label="Close" disabled={busy} onClick={()=>modal.current?.close()}><X/></button>
{step===4?<div className="success"><Check size={46}/><h2 id="title">Application received</h2><p>Reference <strong>{receipt}</strong></p><p>XL Classes will contact you via WhatsApp with further information.</p><button className="btn" onClick={()=>modal.current?.close()}>Done</button></div>:<>
<div className="label">Application · {step+1} of 4</div>
<h2 id="title">{steps[step]}</h2><div className="progress"><div style={{width:25*(step+1)+'%'}}/></div>
<form method="post" key={step} onSubmit={submit}>
{step<3?<div className="inputs">{all[step].map(({key,label,type,options})=>{
const props={required:true,name:key,value:d[key]||'',onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>set({...d,[key]:e.target.value})}
return <label key={key}>{label}{options?<select {...props}><option value="">Select an option</option>{options.map(v=><option key={v}>{v}</option>)}</select>:<input {...props} type={type} maxLength={100} min={type==='date'?'1900-01-01':type==='number'?1:undefined} max={type==='date'?new Date().toISOString().slice(0,10):type==='number'?99999999:undefined} placeholder={type==='tel'?'10-digit mobile number':''} pattern={type==='tel'?'[6-9][0-9]{9}':type==='email'?'[^@ ]+@[^@ ]+\\.[^@ ]+':type==='text'?'.*\\p{L}.*':undefined} title={type==='text'?'Include at least one letter':undefined}/>}</label>})}</div>:<>
{all.map((a,i)=><div className="review" key={i}><button type="button" onClick={()=>go(i)} disabled={busy}>Edit {steps[i].toLowerCase()}</button>{a.map(f=><div key={f.key}><span>{f.label}</span><b>{d[f.key]}</b></div>)}</div>)}
<label className="consent"><input required type="checkbox" checked={d.consent==='yes'} onChange={e=>set({...d,consent:e.target.checked?'yes':''})}/>I agree that XL Classes may store my application, share it with its recruitment team via Telegram and contact me on WhatsApp.</label></>}
{error&&<p className="error" role="alert">{error}</p>}
<div className="controls">{step>0&&<button type="button" disabled={busy} onClick={()=>go(step-1)}>Back</button>}<button disabled={busy} className="btn">{busy?'Sending…':step===3?'Submit application':'Continue'} <ArrowRight/></button></div>
<div className="info"><MessageCircle size={17}/> Application updates will be shared via WhatsApp.</div>
</form></>}
</dialog></>}
