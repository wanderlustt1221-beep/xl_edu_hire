import { fields, valid, type Entry } from '../../data'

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

export async function POST(req: Request) {
  const fail = (error: string, status = 400) => Response.json({error}, {status})
  if (!req.headers.get('content-type')?.startsWith('application/json') ||
      req.headers.get('sec-fetch-site') === 'cross-site') return fail('Invalid request.')
  const body = await req.text()
  if (body.length > 5000) return fail('Application too long.')
  let d: Entry
  try { d = JSON.parse(body) } catch { return fail('Invalid form.') }
  if (!d || !valid(d)) return fail('Please check your application details.')
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chat_id = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chat_id) return fail('Registration is not connected yet. Your application has not been sent. Please try again after setup.',503)
  const id = 'XL-' + crypto.randomUUID().slice(0,8).toUpperCase()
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
    if (res.ok && (await res.json() as {ok:boolean}).ok) return Response.json({id})
    return fail('Delivery failed. Please try again later.',502)
  } catch {
    return fail('We could not confirm delivery. Please check with XL Classes before resubmitting.',504)
  }
}
