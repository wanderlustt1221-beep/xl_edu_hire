import {fields, type Entry} from '../app/data'
import {keyOf,read,write} from './files'
function applicationMessage(d: Entry, id: string) {
  const escape = (s: string) => s.trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  const v = (key: string) => escape(d[key])
  const teaching = fields(d)[0].some(f => f.key === 'medium')
  const salary = Number(d.salary).toLocaleString('en-IN')
  const dob = new Date(d.dob).toLocaleDateString('en-GB', {
    day:'2-digit', month:'short', year:'numeric', timeZone:'UTC'
  })
  const received = new Date().toLocaleString('en-IN', {
    timeZone:'Asia/Kolkata', day:'2-digit', month:'short', year:'numeric',
    hour:'numeric', minute:'2-digit', hour12:true
  })
  return [
    '🔔 <b>XL Classes</b>  ·  New application',
    '',
    '<blockquote><b>' + v('name') + '</b>',
    v('role'),
    ...(teaching ? [v('board') + ' · ' + v('medium') + ' medium · ' + v('track')] : []),
    '<b>₹' + salary + '</b> expected / month  ·  ' + v('hours') + (d.hours === '1' ? ' hr' : ' hrs') + ' / day</blockquote>',
    '',
    '🎓 <b>Education</b>',
    v('education') + '  ·  <b>' + v('course') + '</b>',
    v('college'),
    v('university'),
    '',
    '👤 <b>Personal details</b>',
    'Born  ·  ' + dob,
    'Father  ·  ' + v('father'),
    'Mother  ·  ' + v('mother'),
    '',
    '📞 <b>Contact</b>',
    '+91 ' + v('phone') + '  ·  <i>WhatsApp consent ✓</i>',
    v('email'),
    '',
    '🗂 <b>Reference</b>  <code>' + id + '</code>',
    '<i>' + received + ' IST</i>'
  ].join('\n')
}


export async function notify(id:string){
  const now=Date.now()
  const key=keyOf(id)
  const row=await read(key)
  if(!row || row.value.delivery==='Sent' || (row.value.delivery==='Sending' && row.value.tried>now-60000))return false
  await write(key,{...row.value,delivery:'Sending',tried:now},row.tag)
  const d:Entry=row.value.details
  const token=process.env.TELEGRAM_BOT_TOKEN?.trim(),chat_id=process.env.TELEGRAM_CHAT_ID?.trim()
  let result='Failed'
  if(token && chat_id){
  const draft = 'Hello, this is XL Classes regarding your application for ' + d.role + ' (' + id + ').'
  const button = {
    text: '💬  Contact on WhatsApp',
    url: 'https://wa.me/91' + d.phone + '?text=' + encodeURIComponent(draft)
  }
  try {
    const res = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({
        chat_id, text: applicationMessage(d,id), parse_mode:'HTML',
        reply_markup: {inline_keyboard: [[button]]},
        protect_content:true, link_preview_options:{is_disabled:true}
      }),
      signal: AbortSignal.timeout(8000)
    })

    if(res.ok && (await res.json() as {ok:boolean}).ok) result='Sent'
  }catch{result='Unconfirmed'}
  }
  const latest=await read(key)
  if(latest && latest.value.tried===now)await write(key,{...latest.value,delivery:result},latest.tag)
  return result==='Sent'
}
