# Personal Expense

আগের নাম হালখাতা। নাম বদলালেও package id (`bd.akash.halkhata`), সাইনিং কী আর রিপোজিটরির নাম একই রাখতে হবে, নইলে পুরোনো অ্যাপের ওপর আপডেট বসবে না।

আয়-খরচ, দোকানের ক্যাশ, মেসের মিল, দেনা-পাওনা ও পাসওয়ার্ডের Android অ্যাপ।

## কোথায় কী
- `web/` অ্যাপের স্ক্রিন ও হিসাব (`core.js` হিসাব, `vault.js` পাসওয়ার্ড, `report.js` PDF ও ছবি, `icons.js` আইকন, `app.js` স্ক্রিন)
- `android/` Android অংশ
- `ai-worker/` AI মুন্সি (Cloudflare Workers AI)
- `build.sh` APK বানানোর স্ক্রিপ্ট

## নতুন ভার্সন ছাড়ার নিয়ম
1. `android/AndroidManifest.xml`-এ `versionCode` ও `versionName` বাড়ান।
2. `web/app.js`-এ `VER` মিলিয়ে দিন এবং `LOG`-এর শুরুতে কী বদলাল লিখুন।
3. `KS_PASS=... ./build.sh` চালিয়ে APK বানান, `dist/` থেকে `apk/` ফোল্ডারে রাখুন।
4. একই কমিটে `version.json`-এ `code`, `version`, `apk`, `sha256`, `notes` বদলান। `sha256` হলো `sha256sum apk/<ফাইল>`-এর ফল; এটা না মিললে অ্যাপ নিজে আপডেট বসায় না। পুশ হলেই অ্যাপে খবর আর নোটিফিকেশন যাবে।

রিপোজিটরি public হতে হবে, নইলে অ্যাপ আপডেটের খবর পড়তে পারবে না।

## সাইনিং কী
`halkhata.keystore` ও `keystore-pass.txt` কখনো GitHub-এ দেবেন না। এগুলো নিজের কাছে নিরাপদে রাখুন। এই কী হারালে পুরোনো অ্যাপের ওপর আপডেট বসানো যাবে না।

## AI বসানো
`ai-worker/` থেকে `npx wrangler deploy`, তারপর `npx wrangler secret put APP_KEY`। Worker-এর ঠিকানা আর APP_KEY অ্যাপের সেটিংস > AI মুন্সি-তে বসান।
