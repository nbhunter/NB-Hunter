# শুধু ফোন দিয়ে পুরো সাইট লাইভ করা

কম্পিউটার বা ল্যাপটপ না থাকলেও চলবে — **কোনো কিছু ইনস্টল করতে হবে না, টার্মিনাল খুলতে হবে না, `npm`/`git`/`turso` কমান্ড লাগবে না।**

কেন এখন এটা সম্ভব:

- কোডটা আগেই GitHub-এর `main`-এ আছে (Vercel নিজেই সেখান থেকে বিল্ড করবে)।
- ডেটাবেসের টেবিল আর ডেমো কনটেন্ট **সাইটের প্রথম ভিজিটেই নিজে থেকে তৈরি হয়ে যায়** — `npm run db:init` চালানোর দরকার নেই।
- Turso আর Vercel — দুটোরই পুরো কাজটা ওয়েবসাইটে, ফোনের ব্রাউজারে হয়।

সময় লাগবে মোট **~২৫ মিনিট**, খরচ **৳০**, কার্ড লাগবে না।

---

## যা যা লাগবে

- ফোন (Chrome বা Safari), ইন্টারনেট
- GitHub অ্যাকাউন্ট: `nbhunter`
- হাতে রাখুন একটা নোট অ্যাপ (টোকেন/পাসওয়ার্ড কপি করে রাখার জন্য)

> 💡 টিপ: প্রতিটা টোকেন কপি করার সাথে সাথে ফোনের Notes-এ পেস্ট করে রাখুন। ট্যাব বদলালে অনেক সময় ফর্ম খালি হয়ে যায়।

---

## ধাপ ১ — Turso-তে ডেটাবেস (৫ মিনিট)

1. ফোনের ব্রাউজারে খুলুন **https://turso.tech** → **Sign up with GitHub** → GitHub-এ **Authorize**।
2. **Create Database** → নাম লিখুন `nbhunter` → Location/Region-এ **Singapore** (বা Mumbai) বেছে নিন → **Create**।
3. ডেটাবেসটা খুলে **Connect** (কিছু স্ক্রিনে *Overview → URL*) চাপুন → `libsql://nbhunter-xxxx.turso.io` লেখাটা **কপি** করুন → Notes-এ রাখুন।
4. **Tokens** (বা *Settings → Tokens*) → **Create Token** → নাম `vercel` → **Create** → টোকেনটা কপি করুন।
   ⚠️ টোকেনটা **শুধু একবারই** পুরোপুরি দেখায়। হারালে নতুন বানাবেন, সমস্যা নেই।

এখন Notes-এ দুটো লাইন থাকবে:

```
libsql://nbhunter-xxxx.turso.io
eyJhbGciOi...        (টোকেন)
```

---

## ধাপ ২ — Vercel-এ সাইট তোলা (৭ মিনিট)

1. **https://vercel.com** → **Continue with GitHub** → authorize।
2. **Add New… → Project** → লিস্টে **`NB-Hunter`** দেখবেন → **Import**।
   (না দেখলে: **Adjust GitHub App Permissions** → রিপো সিলেক্ট → Save)
3. সেটিংসে কিছু বদলাতে হবে না — Framework **Next.js** নিজেই ধরে নেবে। শুধু নিচের **Environment Variables** অংশে যান।
4. তিনটা ভেরিয়েবল যোগ করুন — একটা লিখে **Add**, তারপর পরেরটা:

   | Key | Value |
   | --- | --- |
   | `TURSO_DATABASE_URL` | `libsql://nbhunter-xxxx.turso.io` |
   | `TURSO_AUTH_TOKEN` | `eyJhbGciOi...` |
   | `NEXT_PUBLIC_SITE_URL` | `https://nbhunter.dpdns.org` |

   > স্ক্রিনে "Key / Value" দুটো ঘর + **Add** বাটন থাকবে। তাড়াহুড়ো করবেন না — এক জায়গায় ভুল হলে সাইট ৫০০ এরর দেবে (সমাধান নিচে)।

5. **Deploy** চাপুন → ১–২ মিনিট অপেক্ষা করুন → **Congratulations** এলে **Visit** চাপুন।
   লিঙ্ক হবে `https://nb-hunter-xxxx.vercel.app`

---

## ধাপ ৩ — ডেটাবেস নিজে নিজে তৈরি (০ মিনিট)

সাইটটা প্রথমবার খুললে **১০–৩০ সেকেন্ড** সময় নিতে পারে — এর মধ্যে ব্যাকগ্রাউন্ডে টেবিল তৈরি হচ্ছে আর ডেমো কনটেন্ট (নমুনা নোট, প্রজেক্ট) বসছে। কিছু চাপতে হবে না।

- হোমপেজ খালি/এরর দেখালে **Redeploy** করুন: Vercel → আপনার প্রজেক্ট → **Deployments** → উপরের ডিপ্লয়ের `⋯` → **Redeploy**।
- তারপর আবার `https://nb-hunter-xxxx.vercel.app` খুলুন।

---

## ধাপ ৪ — নিজের অ্যাডমিন অ্যাকাউন্ট (২ মিনিট)

1. `https://nb-hunter-xxxx.vercel.app/setup` খুলুন
2. নাম, ইউজারনেম, পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) → **Create account**
3. `/login`-এ লগইন → `/admin`-এ ঢুকবেন

> 🔒 পাসওয়ার্ড কেউ রিসেট করতে পারবে না (scrypt হ্যাশ হয়ে ডেটাবেসে থাকে)। ফোনের পাসওয়ার্ড ম্যানেজার বা Notes-এ রাখুন।

---

## ধাপ ৫ — `nbhunter.dpdns.org` জুড়ে দেওয়া (✅ হয়ে গেছে)

এই ধাপটা একবারই লাগে — আপনার সাইট এখন **https://nbhunter.dpdns.org** ঠিকানায় চলছে (`nbhunter.dpdns.org` আর দরকার নেই, `dpdns.org`-এর সাবডোমেইন Vercel-এ verify হয় না)।

দরকার হলে আবার যেভাবে করবেন:

1. **freedomain.one** → `dpdns.org` → **Subdomains** → `nbhunter` নামে সাবডোমেইন তৈরি (DNS-এ আলাদা CNAME বসাতে হয় না)।
2. Vercel → প্রজেক্ট → **Settings → Domains** → `nbhunter.dpdns.org` → **Add**।
3. DNS ছড়াতে ৫ মিনিট থেকে ২ ঘণ্টা। সবুজ ✅ আর HTTPS নিজে থেকেই বসে যাবে।
4. Vercel → **Settings → Environment Variables** → `NEXT_PUBLIC_SITE_URL=https://nbhunter.dpdns.org` → Redeploy।

> `www.nbhunter.dpdns.org` লাগবে না — শুধু মূল ডোমেইনটাই ব্যবহার করুন।

---

## ধাপ ৬ — ফোন থেকেই সাইট চালানো

| কাজ | কোথায় |
| --- | --- |
| লেখা/নোট লেখা | `/admin/notes` → **Add a new note** → Save |
| প্রজেক্ট যোগ | `/admin/projects` |
| ডিগ্রি/সার্টিফিকেট | `/admin/education`, `/admin/certifications` |
| স্কিল, সার্ভিস, টাইমলাইন | `/admin/skills`, `/admin/services`, `/admin/milestones` |
| নিজের নাম/বায়ো/সোশ্যাল লিংক | `/admin/profile` |
| কেউ মেসেজ দিলে | `/admin/messages` |
| ব্যাকআপ | `/admin/backup/export` → JSON ফাইল ফোনে ডাউনলোড |
| ছবি যোগ করা | `/admin/media` → **Upload a photo** → গ্যালারি/ক্যামেরা → **Copy URL** → cover/avatar ফিল্ডে পেস্ট |

- ফোনের জন্য অ্যাডমিন প্যানেল এখন **মোবাইল-ফ্রেন্ডলি**: মেনু উপরে আটকে থাকে আর পাশে স্ক্রল হয়, লিস্টগুলো কার্ডের মতো সাজানো (পাশে স্ক্রল করতে হয় না), ইনপুটে ট্যাপ করলে পেজ জুম হয় না।
- বড় লেখা ফোনে টাইপ করা কষ্ট হলে Google Docs/Notes-এ লিখে পেস্ট করুন — **Markdown** কাজ করে (`**bold**`, `## heading`, `- list`, `> quote`)।
- সেভ করার সাথে সাথেই পাবলিক পেজ আপডেট হয়ে যায় (পেজগুলো dynamic)।
- **হোম স্ক্রিনে অ্যাপের মতো বসাতে পারেন:** Chrome-এ ⋮ → *Add to Home screen* / Safari-তে Share → *Add to Home Screen*। আইকন, নাম আর স্প্ল্যাশ সব সেট করা আছে।

---

## ফোনে সমস্যা হলে

| লক্ষণ | কারণ | সমাধান |
| --- | --- | --- |
| সাইট ৫০০, `TURSO_DATABASE_URL is not set` | ভেরিয়েবল যোগ হয়নি বা ডিপ্লয়ের পরে যোগ করেছেন | Settings → Environment Variables → যোগ করে **Redeploy** |
| ৫০০, `401 / LIBSQL_…` | টোকেন কপিতে শুরু/শেষে স্পেস ঢুকেছে, বা ভুল টোকেন | Turso-তে নতুন টোকেন বানিয়ে পুরোটা কপি করুন |
| সাইট খুলছে কিন্তু লেখা সেভ হচ্ছে না | read-only টোকেন | নতুন টোকেন (default read-write) |
| পুরোনো সাইট দেখাচ্ছে | ব্রাউজার ক্যাশ | Chrome: ⋮ → Reload / Safari: ট্যাব বন্ধ করে আবার খুলুন |
| ডোমেইন *Invalid Configuration* | DNS ছড়ায়নি | `dig`/DNS checker সাইটে `nbhunter.dpdns.org` CNAME দেখুন, ২ ঘণ্টা পর্যন্ত অপেক্ষা |
| Vercel-এ ফর্ম হারিয়ে গেল | স্ক্রিন বদলালে ফর্ম খালি হয় | আগেই Notes-এ ভ্যালুগুলো লিখে রাখুন |
| পেজ জুম হয়ে যায় | iOS-এর ডিফল্ট | আপডেটের পর ঠিক হয়ে গেছে (ইনপুট ১৬px) |
| "Site can't be reached" শুধু মোবাইল ডাটায় | DNS cache | Wi-Fi/ডাটা বদলে ট্রাই করুন |

---

## পরে কোড বদলাতে চাইলে

- **ফোন থেকেই:** GitHub Codespaces (github.com → রিপো → Code → Codespaces) — ব্রাউজারে পুরো VS Code, মাসে ৬০ ঘণ্টা ফ্রি।
- **অথবা এখানেই:** এই চ্যাটে বলুন কী বদলাতে হবে — আমি কোড করে `main`-এ পুশ করে দেব, আপনি শুধু মার্জ চাপবেন। Vercel নিজেই নতুন ভার্সন ডিপ্লয় করে ফেলবে।

---

## চেকলিস্ট

- [ ] Turso-তে `nbhunter` ডেটাবেস + টোকেন ✅
- [ ] Vercel-এ ৩টা এনভায়রনমেন্ট ভেরিয়েবল ✅
- [ ] Deploy সফল, সাইট খুলছে ✅
- [ ] `/setup` → অ্যাডমিন অ্যাকাউন্ট ✅
- [ ] `/admin`-এ ঢুকে একটা নোট এডিট ✅
- [ ] Domain যোগ + DNS CNAME ✅
- [ ] `https://nbhunter.dpdns.org` খুলছে ✅
