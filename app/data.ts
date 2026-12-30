export const roles=['Physics','Chemistry','Mathematics','Biology','Science','Social Science (SST)','Spoken English','Coding Mentor','Tally & Excel Mentor','Graphic Designer','Managing Director']
export const groups=['All roles','Teaching','Skills','Management']
export const group=(i:number)=>i<7?1:i<10?2:3
export type Entry=Record<string,string>
export const education=['Non-graduate','Graduate','Postgraduate']
export const fields=(d:Entry)=>{
const f=(key:string,label:string,type='text',options?:string[])=>({key,label,type,options})
const school=roles.slice(0,6).includes(d.role)
return [[f('role','Position or subject','select',roles),
...(school?[f('medium','Teaching medium','select',['English','Hindi']),f('board','Board','select',['RBSE','CBSE']),f('track','Programme','select',['Foundation','Non-foundation'])]:[]),
f('hours','Hours available per day','select',['1','2','3']),f('salary','Expected monthly salary (₹)','number')],
[f('name','Full name'),f('father',"Father’s name"),f('mother',"Mother’s name"),f('dob','Date of birth','date'),f('phone','WhatsApp number (+91)','tel'),f('email','Email address','email')],
[f('education','Highest qualification','select',education),...(d.education?[f('course',d.education===education[0]?'Class or course':'Degree and subject'),f('college',d.education===education[0]?'School or college':'College name'),f('university',d.education===education[0]?'Board or university':'University name')]:[])]]
}
export function valid(d:Entry){
return d.consent==='yes' && fields(d).flat().every(({key,type,options})=>{
const v=d[key]
if(typeof v!=='string'||!v.trim()||v.length>100||/[\x00-\x1f\x7f]/.test(v))return false
if(options)return options.includes(v)
if(type==='date')return /^\d{4}-\d\d-\d\d$/.test(v)&&v>='1900-01-01'&&Date.parse(v)<Date.now()&&new Date(v).toISOString().startsWith(v)
if(type==='number')return /^[1-9]\d{0,7}$/.test(v)
if(type==='tel')return /^[6-9]\d{9}$/.test(v)
if(type==='email')return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
return /\p{L}/u.test(v)
})
}
