import {randomBytes} from 'node:crypto'
import {createInterface} from 'node:readline/promises'
const token=process.env.TELEGRAM_BOT_TOKEN?.trim()
if(!token){console.log('Set TELEGRAM_BOT_TOKEN in .env first.');process.exit(1)}
const code='XL-'+randomBytes(5).toString('hex')
const rl=createInterface({input:process.stdin,output:process.stdout})
await rl.question('Send '+code+' to your new bot in your own private Telegram chat. Then press Enter here.')
rl.close()
try{
const r=await fetch('https://api.telegram.org/bot'+token+'/getUpdates',{method:'POST',signal:AbortSignal.timeout(12000)})
const data=await r.json()
if(!data.ok) console.log('Check bot token and use a new bot with no webhook. Error',r.status)
else{
const m=data.result.find(x=>x.message?.chat.type==='private'&&x.message.text===code)?.message
console.log(m?'TELEGRAM_CHAT_ID='+m.chat.id:'Code not found. Run again and send the new code to the same bot.')
}
}catch{console.log('Check your network connection and retry.')}
