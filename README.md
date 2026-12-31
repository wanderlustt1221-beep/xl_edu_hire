# XL Classes | Staff recruitment
Start with START-HERE.md for admin login and private JSON storage. If Telegram already works, keep your current token and chat ID.
## Telegram setup (Hinglish)
1. Telegram par https://t.me/BotFather kholo. /newbot bhejo. Display name XL Classes Careers aur unique username ending in bot choose karo. Jo API token mile use private rakho.
2. ZIP extract karo. Node.js 22 LTS ya 24 LTS install karo. Project ki .env file text editor mein kholo. TELEGRAM_BOT_TOKEN= ke baad token paste karke save karo. Token kisi chat, screenshot ya GitHub par share mat karo.
3. Apna naya bot kholo aur Start dabao. Extracted folder mein Terminal ya PowerShell kholkar ye command chalao.

    node --env-file=.env chat-id.mjs

4. Terminal mein jo XL- code aaye, woh apne naye bot ko private message mein bhejo. Phir terminal mein Enter dabao. Output mein TELEGRAM_CHAT_ID= wali line copy karke .env ki doosri line replace karo aur save karo. Sirf authorised recruiter ka private chat use karo.
5. Local test ke liye npm install aur phir npm run dev chalao. Terminal mein jo local address dikhe woh kholo. Dummy application submit karo. Screen ki reference ID aur Telegram message ki ID match honi chahiye.

## Vercel
- Extracted project ko private GitHub repo mein daalo. Root mein package.json, app aur public hone chahiye. .env, node_modules aur .next kabhi upload mat karo. .env.example blank hai.
- Vercel mein Add New > Project se repo import karo. Framework Next.js rakho. Environment Variables mein TELEGRAM_BOT_TOKEN aur TELEGRAM_CHAT_ID alag keys mein add karo. Value mein sirf equals ke baad wala hissa paste karo. Production select karke deploy karo. Existing project ho toh Settings > Environment Variables mein save karne ke baad redeploy karo.
- Live URL par dummy test repeat karo. Telegram mein correct details confirm hone ke baad hi URL applicants ko share karo. Public launch se pehle hosting firewall mein POST /api/apply par rate limit configure karo.
- Token galat ya leak ho toh BotFather mein /revoke se token badlo. Naya token .env aur Vercel dono mein update karo, phir redeploy karo. Chat ID missing ho toh new unused bot par Start aur helper repeat karo. Timeout aaye toh Telegram pehle check karo, duplicate submit ho sakta hai.
- Data Telegram chat mein jaata hai. Separate application database ya automatic WhatsApp messaging included nahi hai. Recruiter manually WhatsApp follow-up kare. Chat access limited rakho aur recruitment ke baad unnecessary records delete karo.
- English UI, India +91 numbers, salary INR per month, availability hours per day. Roles app/data.ts mein edit kar sakte ho. Hero portrait illustrative hai.
- References https://core.telegram.org/bots/tutorial and https://core.telegram.org/bots/api#getupdates and https://vercel.com/docs/environment-variables
