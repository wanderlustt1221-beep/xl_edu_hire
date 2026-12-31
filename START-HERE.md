# XL Classes · Recruitment desk

## Local setup
1. ZIP ek naye folder mein extract karo. Existing .env ko overwrite mat karo. Node 22 LTS ya 24 LTS use karo.
2. Nayi .env mein apni working TELEGRAM_BOT_TOKEN aur TELEGRAM_CHAT_ID values copy karo. ADMIN_EMAIL mein apna email aur ADMIN_PASSWORD mein unique strong password rakho. 20+ random letters aur numbers achha option hain. Dollar signs ko Next.js mein backslash se escape karna hota hai. BLOB_READ_WRITE_TOKEN local testing ke liye blank rakho.
3. Project folder mein PowerShell se npm ci aur phir npm run dev chalao. Purana node_modules copy mat karo.
4. http://localhost:3000/ par dummy registration bhejo. http://localhost:3000/admin par login karo. Port alag ho toh terminal wala port use karo. Reference ID ko Telegram aur admin panel mein match karo. Refresh latest records load karta hai.
5. Local files .xl-data/xl/forms/ mein save hongi. Local files aur Vercel ki files alag hain. .xl-data folder ko private rakho aur backup lo. Naye project folder mein shift karte waqt server band karke forms folder copy karo. Sessions copy karne ki zarurat nahi hai.

## Vercel par publish karna
1. GitHub private repo mein source push karo. .env, .xl-data, node_modules aur .next upload mat karna. Vercel mein Next.js project import karo.
2. Vercel project mein Storage se Blob store create/connect karo. Access PRIVATE select karo. Ye file storage hai. Koi database service nahi chahiye. Production environment mein BLOB_READ_WRITE_TOKEN check karo. Default naam hi use karo. Local .env ki blank value Vercel mein copy mat karna.
3. Settings > Environment Variables mein ADMIN_EMAIL, ADMIN_PASSWORD, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID add karo. Secrets ke saath NEXT_PUBLIC_ prefix kabhi mat lagana. Preview/test environments ko production storage se alag rakho.
4. Redeploy karo. Apne live domain ke end mein /admin lagao. Test form submit karke admin panel aur Telegram dono verify karo. Admin panel mein Private Blob dikhna chahiye. Dusre browser mein bina login data nahi dikhna chahiye.
5. Vercel par storage missing ho toh application save nahi hogi. Temporary disk par fallback nahi hota. Local files aur purane Telegram messages auto-import nahi hote. Har nayi submission ki apni JSON file banti hai. Cloud usage par Vercel ke plan limits aur charges apply ho sakte hain.
6. Public launch se pehle Vercel Firewall par /api/admin aur /api/apply ke liye rate limits set karo. Built-in throttling per running process hai. HTTPS use karo aur credentials sirf authorised staff ke paas rakho.

## Review workflow
- Search, role aur stage se list narrow karo. Export CSV filtered results ki sabhi pages export karta hai. CSV mein personal data hai, private rakho.
- Candidate click karke full form, WhatsApp, email, selection stage aur private notes dekho. Save changes se file update hogi. Stage badalne se automatic message nahi jaata.
- Telegram pending mein Failed, Unconfirmed, Sending aur Pending aate hain. Form save hona aur Telegram par pahunchna alag hain. Token fix karne ke baad Telegram mein ID check karo, phir Retry delivery dabao. Sending state mein ek minute wait karo. Automatic retry nahi hai.
- Sign out active session ko revoke karta hai. Session 8 hours mein expire hota hai. Password change karne ke baad restart/redeploy karo.
- Applicant files automatic delete nahi hoti. Apni retention policy ke hisaab se xl/forms/ mein matching ID ki file aur Telegram ki copy handle karo. Raw files, downloaded CSV aur backups authorised staff tak limited rakho.
- Telegram bot setup README.md mein hai. Official guide https://vercel.com/docs/vercel-blob/private-storage
