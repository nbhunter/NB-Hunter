# Vercel + Turso — ডিপ্লয় গাইড (nbhunter.dpdns.org)

> সংক্ষেপে: **Vercel (ফ্রি) + Turso (ফ্রি)** — এই সাইটের জন্য সবচেয়ে কম ঝামেলার, সবচেয়ে দ্রুত ফ্রি ডিপ্লয়। কার্ড লাগে না, ডোমেইন ফ্রি, HTTPS অটো।
>
> 📱 **কম্পিউটার নেই, শুধু ফোন?** → [`MOBILE-SETUP.md`](MOBILE-SETUP.md) — একই কাজ, কোনো টার্মিনাল/কমান্ড ছাড়া, শুধু ট্যাপ করে।

---

## ১. Vercel না Render — কোনটা?

দুটোই ভালো, কিন্তু এই সাইটের **ডেটাবেসটা SQLite** — আর এখানেই পার্থক্যটা তৈরি হয়:

| প্রশ্ন | Vercel (Hobby) | Render (Free) |
| --- | --- | --- |
| ফাইলসিস্টেম টেকে? | ❌ নেই (serverless) | ❌ প্রতি ডিপ্লয়ে মুছে যায়, free-তে disk নেই |
| তাহলে ডেটাবেস? | Turso (libSQL) লাগবে | Turso বা Postgres লাগবে — **দুটোতেই বাইরের ডেটাবেস লাগে** |
| স্পিড | বিশ্বের এজ নেটওয়ার্ক, প্রথম byte ~100 ms | সিঙ্গাপুর/ওরেগন, ঘুম থেকে উঠতে ৩০–৬০ সেকেন্ড |
| ঘুমায়? | ❌ না (ফাংশন অন-ডিমান্ড) | ✅ ১৫ মিনিট নিষ্ক্রিয় থাকলে |
| ফ্রি লিমিট | ১০০ GB ব্যান্ডউইথ, ১০ লাখ ফাংশন কল/মাস | ৭৫০ ঘণ্টা/মাস, ৫১২ MB RAM |
| কাস্টম ডোমেইন + HTTPS | ✅ ফ্রি, অটো | ✅ ফ্রি, অটো |
| কার্ড লাগে? | না | না |
| ক্যাচ | **শুধু non-commercial** কাজে (Hobby) | ফ্রি-তে ঘুমায় + RAM কম |

**সিদ্ধান্ত: Vercel + Turso।** কারণ ডেটাবেস যেভাবেই বাইরে নিতে হচ্ছে (Render-এও), তাই যে প্ল্যাটফর্মে ফাইলসিস্টেমের চিন্তাই নেই এবং সাইট ঘুমায় না — সেটাই নেওয়া উচিত। ২bd.net ডোমেইন, HTTPS, CDN — সবকিছু ফ্রি।

Render তখনই নেবেন যদি **লম্বা সময় ধরে চলা প্রসেস** দরকার হয় (ব্যাকগ্রাউন্ড জব, WebSocket সার্ভার) — এই সাইটে দরকার নেই। বিকল্প হিসেবে Render-এর ধাপপগুলোও নিচে §৯-এ দেওয়া আছে।

> ⚠️ Vercel Hobby **ব্যক্তিগত / অ-বাণিজ্যিক** ব্যবহারের জন্য। পোর্টফোলিও, ব্লগ, নিজের কোম্পানির পরিচিতি পেজ — ঠিক আছে। কিন্তু সাইট থেকেই টাকা নেওয়া/বিজ্ঞাপন বসানো হলে Vercel Pro ($২০/মাস) বা Render-এ যেতে হবে।

---

## ২. কী কী লাগবে

- GitHub অ্যাকাউন্ট — আছে (`nbhunter/NB-Hunter`)
- Vercel অ্যাকাউন্ট — [vercel.com/signup](https://vercel.com/signup) → **Continue with GitHub**
- Turso অ্যাকাউন্ট — [turso.tech](https://turso.tech) → GitHub দিয়ে সাইন-ইন (কার্ড লাগে না)
- `dpdns.org`-এর DNS প্যানেলের অ্যাক্সেস (যেখানে ডোমেইনটা নিয়েছেন)

কোডে যা যা বদলেছে (আগেই করা হয়ে গেছে):

| ফাইল | কাজ |
| --- | --- |
| `src/lib/db.ts` | একই কোডে **লোকাল SQLite ফাইল** অথবা **Turso** — `TURSO_DATABASE_URL` থাকলে Turso, নাহলে ফাইল |
| `src/lib/db-adapters.ts` | দুটো ড্রাইভারের ছোট অ্যাডাপ্টার (`node:sqlite` / `@libsql/client`) |
| `scripts/db-init.ts` + `npm run db:init` | টেবিল তৈরি + ডেমো কনটেন্ট ভরা + কানেকশন যাচাই |
| `.env.example` | কোন কোন ভেরিয়েবল লাগবে |

লোকালে সব আগের মতোই চলবে — কোনো এনভায়রনমেন্ট ভেরিয়েবল ছাড়াই `npm run dev` → `data/nbhunter.db`।

---

## ৩. ধাপ ১ — Turso-তে ডেটাবেস বানান (৫ মিনিট)

### উপায় A — ওয়েবসাইট দিয়ে (সহজ)

1. [turso.tech](https://turso.tech) → GitHub দিয়ে লগইন
2. **Create Database** → নাম: `nbhunter` → Location/Group: **Singapore (sin)** বা **Mumbai (bom)** (বাংলাদেশের জন্য সবচেয়ে কাছের)
3. ডেটাবেসটা খুলে **Connect** (বা *URL*) বাটন → `libsql://nbhunter-xxxx.turso.io` কপি করুন
4. **Tokens** → **Create Token** → নাম `vercel` → টোকেনটা কপি করুন

> 🔑 টোকেনটা **একবারই** পুরো দেখায়। অন্য কোথাও লিখে রাখুন। হারালে নতুন বানাবেন, সমস্যা নেই।

### উপায় B — CLI দিয়ে

```bash
# Turso CLI ইনস্টল
curl -sSfL https://get.tur.so/install.sh | bash

turso auth signup                 # ব্রাউজার খুলবে, GitHub দিয়ে লগইন

turso db create nbhunter --location sin     # ডেটাবেস তৈরি
turso db show nbhunter --url                # libsql://... URL কপি করুন
turso db tokens create nbhunter             # টোকেন কপি করুন
```

---

## ৪. ধাপ ২ — টেবিল তৈরি ও কনটেন্ট ভরা

প্রজেক্ট ফোল্ডারে `.env.local` বানান (ফাইলটা `.gitignore`-এ আছে, GitHub-এ যাবে না):

```bash
TURSO_DATABASE_URL=libsql://nbhunter-yourname.turso.io
TURSO_AUTH_TOKEN=eyJhbGciOi...
NEXT_PUBLIC_SITE_URL=https://nbhunter.dpdns.org
```

তারপর:

```bash
npm run db:init
```

আউটপুট এমন হবে:

```
  Database : libsql://nbhunter-yourname.turso.io
  Driver   : libsql

  profile             1 rows
  users               0 rows
  notes               5 rows
  projects            5 rows
  education           3 rows
  ...
  Next step: open /setup on the deployed site to create your admin account.
```

এটা নিরাপদে একাধিকবার চালানো যায় — টেবিল থাকলে আর নতুন করে বানায় না, কনটেন্ট থাকলে আর সিড করে না।

> 💡 `db:init` না চালালেও সমস্যা নেই — সাইটের প্রথম রিকোয়েস্টেই টেবিল আর ডেমো কনটেন্ট নিজে থেকে তৈরি হয়ে যাবে (একসাথে একাধিক রিকোয়েস্ট এলেও ডুপ্লিকেট হবে না — `meta` টেবিলে atomic claim আছে)। ফোন থেকে করলে **এই ধাপটা বাদ দিন**।

লোকাল থেকে Turso-টেই ডেভেলপ করতে চাইলে `.env.local` রেখেই `npm run dev` চালান — কোড লিখে সাথে সাথেই লাইভ ডেটাবেসে দেখতে পাবেন।

---

## ৫. ধাপ ৩ — কোড GitHub-এ

Vercel GitHub থেকে অটো-ডিপ্লয় করে, তাই `main` ব্রাঞ্চে কোডটা থাকতে হবে:

```bash
git checkout main
git merge arena/ed7d625f-nb-hunter     # অথবা PR মার্জ করে নিন
git push origin main
```

> Vercel Hobby অ্যাকাউন্ট দিয়ে **ব্যক্তিগত (personal) রিপোতে** প্রজেক্ট ইমপোর্ট হয়। রিপোটা কোনো GitHub **Organization**-এর হলে Hobby-তে ইমপোর্ট হবে না — সেক্ষেত্রে Pro লাগবে। `nbhunter/NB-Hunter` ব্যক্তিগত অ্যাকাউন্টের রিপো হলে ঠিক আছে।

---

## ৬. ধাপ ৪ — Vercel-এ ইমপোর্ট

1. [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → `NB-Hunter` → **Import**
2. সেটিংসে শুধু এগুলো দেখুন:
   - **Framework Preset:** `Next.js` (নিজে থেকেই ধরে নেবে)
   - **Root Directory:** `./`
   - **Build Command:** `npm run build` (ডিফল্ট)
   - **Output Directory:** খালি রাখুন
3. **Environment Variables** → **Add** করে দুটো দিন:

   | Name | Value | Environments |
   | --- | --- | --- |
   | `TURSO_DATABASE_URL` | `libsql://nbhunter-xxxx.turso.io` | Production, Preview, Development |
   | `TURSO_AUTH_TOKEN` | `eyJhbGciOi...` | Production, Preview, Development |
   | `NEXT_PUBLIC_SITE_URL` | `https://nbhunter.dpdns.org` | Production |

4. **Deploy** চাপুন → ১–২ মিনিটে লাইভ: `https://nb-hunter-xxxx.vercel.app`

> ⚠️ এনভায়রনমেন্ট ভেরিয়েবল **যোগ করার আগে** ডিপ্লয় করলে সাইট ৫০০ এরর দেবে (`TURSO_DATABASE_URL is not set`)। সেক্ষেত্রে ভেরিয়েবল যোগ করে **Deployments → ⋯ → Redeploy** করুন।

---

## ৭. ধাপ ৫ — নিজের অ্যাডমিন অ্যাকাউন্ট

1. `https://nb-hunter-xxxx.vercel.app/setup` খুলুন
2. নাম, ইউজারনেম, পাসওয়ার্ড দিন → **Create account**
3. `/login`-এ লগইন → `/admin`-এ সব কনটেন্ট এডিট করুন

`/setup` শুধু তখনই কাজ করে যখন কোনো ইউজার নেই — অ্যাকাউন্ট বানানোর পর ওই পেজ নিজেই `/login`-এ পাঠিয়ে দেবে। পাসওয়ার্ড scrypt দিয়ে হ্যাশ হয়ে ডেটাবেসে থাকে, কেউ রিসেট করতে পারবে না — তাই লিখে রাখুন।

---

## ৮. ধাপ ৬ — `nbhunter.dpdns.org` ডোমেইন জুড়ে দেওয়া

### ৮.১ Vercel-এ ডোমেইন যোগ

Vercel → আপনার প্রজেক্ট → **Settings → Domains** → `nbhunter.dpdns.org` লিখে **Add**।
Vercel বলবে *Invalid Configuration* আর যে রেকর্ড লাগবে সেটা দেখাবে।

### ৮.২ DNS রেকর্ড (dpdns.org-এর প্যানেলে)

সাধারণত এটাই লাগে:

| Type | Name / Host | Value / Target | TTL |
| --- | --- | --- | --- |
| `CNAME` | `nbhunter` | `cname.vercel-dns.com` | Auto / 3600 |

কিছু ফ্রি ডোমেইন প্রোভাইডার সাবডোমেইনে CNAME দিতে দেয় না — তখন A রেকর্ড দিন:

| Type | Name / Host | Value |
| --- | --- | --- |
| `A` | `nbhunter` | `76.76.21.21` |

> `Name` ফিল্ডে শুধু `nbhunter` লিখবেন (পুরো ডোমেইন নয়)। কোথাও `nbhunter.dpdns.org` লিখতে বললে পুরোটা লিখুন। `@` বা `www` **হাত দেবেন না** — সেগুলো আপনার অন্য সাইটের জন্য।

### ৮.৩ যাচাই

```bash
dig nbhunter.dpdns.org CNAME +short     # cname.vercel-dns.com দেখাবে
# অথবা
curl -I https://nbhunter.dpdns.org
```

DNS ছড়াতে ৫ মিনিট থেকে ২ ঘণ্টা লাগতে পারে। Vercel-এ ডোমেইনের পাশে সবুজ ✅ এলে HTTPS সার্টিফিকেটও নিজে থেকেই বসে যাবে (Let's Encrypt)।

> `www.nbhunter.dpdns.org`-ও চাইলে সেটাও Domains-এ যোগ করে একইভাবে CNAME দিন, তারপর একটাকে অন্যটায় redirect করুন (Vercel নিজেই অপশন দেয়)।

---

## ৯. ধাপ ৭ — কাজ করছে কি না, চেকলিস্ট

| চেক | কী দেখবেন |
| --- | --- |
| `https://nbhunter.dpdns.org/` | হোমপেজ, নেভিগেশন, টিকার |
| `/academics`, `/projects`, `/notes`, `/company`, `/cv`, `/contact` | কনটেন্টসহ লোড হয় |
| `/admin` (লগইন ছাড়া) | `/login`-এ redirect |
| `/admin` (লগইনের পর) | ড্যাশবোর্ড, কাউন্টার |
| `/admin/notes` → একটা নোট এডিট → Save | সাথে সাথে পাবলিক `/notes/...`-এ দেখা যায় (পেজগুলো dynamic) |
| `/admin/profile` | নিজের নাম/বায়ো বদলে Save |
| `/contact` → ফর্ম পূরণ → Send | `/admin/messages`-এ মেসেজ আসে |
| `/admin/backup/export` | `nbhunter-backup.json` ডাউনলোড হয় |
| `/feed.xml`, `/sitemap.xml` | ভ্যালিড XML, লিংকগুলো `https://nbhunter.dpdns.org/...` |
| `/setup` (অ্যাকাউন্ট বানানোর পর) | `/login`-এ redirect |

---

## ১০. ব্যাকআপ (Turso)

```bash
# পুরো ডেটাবেস SQL ফাইলে
turso db shell nbhunter .dump > nbhunter-$(date +%F).sql

# অথবা অ্যাডমিন প্যানেল থেকে JSON
# https://nbhunter.dpdns.org/admin/backup/export
```

Turso Free-তে **১ দিনের point-in-time restore** আছে — ভুলে কিছু মুছে গেলে ড্যাশবোর্ড থেকে আগের অবস্থায় ফেরা যায়।

---

## ১১. লিমিট (ডিসেম্বর ২০২৬-এ যাচাই করা)

**Vercel Hobby — $0**

- ১০০ GB Fast Data Transfer/মাস, ১০ লাখ ফাংশন ইনভোকেশন
- ৪ CPU-ঘণ্টা active CPU, ৩৬০ GB-ঘণ্টা provisioned memory
- ফাংশন টাইমআউট ৩০০ সেকেন্ড, বিল্ড ৪৫ মিনিট
- দিনে ১০০ ডিপ্লয়, ২০৩টি প্রজেক্ট, প্রতি প্রজেক্টে ৫০টি ডোমেইন
- লগ ১ ঘণ্টা রাখে, **non-commercial**

**Turso Free — $0**

- ৫ GB স্টোরেজ, ১০০ ডেটাবেস
- ৫০ কোটি row read/মাস, ১ কোটি row write/মাস, ৩ GB sync
- কার্ড লাগে না, কোনো মেয়াদ নেই
- লিমিট ছাড়ালে ডেটাবেস ব্লক হয় (অটো বিল হয় না); চাইলে overage চালু করা যায়

এই সাইটের জন্য (মাসে কয়েক হাজার ভিজিট) দুটোর ১%-ও লাগবে না।

---

## ১২. সমস্যা হলে

| লক্ষণ | কারণ | সমাধান |
| --- | --- | --- |
| ৫০০, `TURSO_DATABASE_URL is not set` | ভেরিয়েবল যোগ হয়নি | Vercel → Settings → Environment Variables → যোগ করে **Redeploy** |
| ৫০০, `TURSO_AUTH_TOKEN is not set` | টোকেন মিসিং | `turso db tokens create nbhunter` → নতুন টোকেন বসান |
| ৫০০, `LIBSQL_…` / `Server returned HTTP status 401` | টোকেন ভুল/বাতিল | নতুন টোকেন, পুরোটা কপি হয়েছে কিনা দেখুন (শুরু/শেষে স্পেস নয়) |
| সাইট চলে কিন্তু এডিট সেভ হয় না | পুরোনো টোকেন বা read-only টোকেন | নতুন (default read-write) টোকেন |
| বিল্ড ফেইল | Node ভার্সন | Settings → General → **Node.js Version: 22.x** |
| ডোমেইন *Invalid Configuration* | DNS এখনো ছড়ায়নি | `dig` দিয়ে চেক, ২ ঘণ্টা পর্যন্ত অপেক্ষা |
| পুরোনো কনটেন্ট দেখাচ্ছে | ব্রাউজার ক্যাশ | hard reload (Ctrl+Shift+R) — পেজগুলো dynamic, সার্ভার ক্যাশ নেই |
| Vercel-এ ইমপোর্ট লিস্টে রিপো নেই | রিপো GitHub Organization-এর | রিপো নিজের অ্যাকাউন্টে fork/transfer করুন, বা Vercel Pro |

---

## ১৩. বিকল্প: Render-এ করতে চাইলে

Turso ডেটাবেস একই থাকবে (§৩), শুধু হোস্টিং বদলাবে:

1. [render.com](https://render.com) → GitHub দিয়ে সাইন-ইন → **New → Web Service** → রিপো কানেক্ট
2. সেটিংস:
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
3. **Environment → Add Environment Variable**: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `NEXT_PUBLIC_SITE_URL`
4. **Create Web Service** → লাইভ `https://nb-hunter.onrender.com`
5. **Settings → Custom Domains** → `nbhunter.dpdns.org` → Render যে CNAME টার্গেট দেবে সেটা dpdns.org-এর DNS-এ বসান
6. `/setup`-এ গিয়ে অ্যাডমিন অ্যাকাউন্ট

মনে রাখুন: free ইনস্ট্যান্স **১৫ মিনিট নিষ্ক্রিয় থাকলে ঘুমায়** (পরের ভিজিটে ৩০–৬০ সেকেন্ড দেরি), RAM ৫১২ MB, মাসে ৭৫০ ঘণ্টা। সাইটের ডেটা Turso-তে থাকায় ঘুম থেকে উঠলেও কিছু হারাবে না। ফ্রি Render-এ **disk নেই** — তাই ডেটাবেস অবশ্যই Turso/Postgres-এ থাকতে হবে (এই রিপোতে Turso রেডি)।

---

## ১৪. এক নজরে পুরো কাজ

```
Turso → db বানান → URL + token
        ↓
.env.local → npm run db:init          (টেবিল + ডেমো কনটেন্ট)
        ↓
GitHub main-এ push
        ↓
Vercel → Import → env 3টি → Deploy
        ↓
/setup → অ্যাডমিন অ্যাকাউন্ট
        ↓
Settings → Domains → nbhunter.dpdns.org → DNS CNAME
        ↓
https://nbhunter.dpdns.org  ✅
```
