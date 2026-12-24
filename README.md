# NB Hunter — টুল, নোট আর একটা কমিউনিটি

**nbhunter.dpdns.org** একটা পাবলিক ডেস্ক: সাতটা ফ্রি টুল, একাডেমিক নোট, ভিডিও, ডকুমেন্ট, আর একটা চ্যাট-কমিউনিটি যেখানে ইউজাররা নিজেদের মধ্যে কথা বলে। কনটেন্ট আর কমিউনিটি — দুটোই চলে এক অ্যাডমিন প্যানেল থেকে।

> A public study desk and community: seven browser tools, academic notes, videos, documents and a members' chat. No services, no pricing, no portfolio. One admin panel, one SQLite file, no CMS subscription.

---

## ১. দ্রুত শুরু (Quick start)

```bash
npm install
npm run dev          # http://localhost:3000
```

> ডেটাবেস (`data/nbhunter.db`) প্রথম রিকোয়েস্টেই নিজে থেকে তৈরি হয়। আলাদা করে বানাতে চাইলে: `npm run db:init`।

প্রথমবার ব্রাউজারে `http://localhost:3000/admin` খুললে সাইট আপনাকে `/setup` পেজে নিয়ে যাবে — সেখানে **নিজের নাম, ইউজারনেম ও পাসওয়ার্ড** দিয়ে ওনার অ্যাকাউন্ট তৈরি করুন। ওই পাসওয়ার্ড আর কেউ রিসেট করতে পারবে না, তাই কোথাও লিখে রাখুন।

অ্যাডমিন প্যানেল: `http://localhost:3000/admin`

> ডেমো কনটেন্ট (কিছু নমুনা ডিগ্রি, নোট, স্কিল) আগে থেকেই দেওয়া আছে যাতে সাইটটা খালি না লাগে। অ্যাডমিন প্যানেল থেকে সব মুছে নিজের তথ্য বসিয়ে নিন — প্রতিটি সেকশনে "Delete" আছে।

---

## ২. কী কী আছে

### পাবলিক সাইট
| রুট | কী আছে |
| --- | --- |
| `/` | দুই লাইনের হিরো, চার পিলার (টুল / নোট / ভিডিও / ডকুমেন্ট), টুল চিপ, কমিউনিটি ব্যান্ড, শেষ তিনটা নোট |
| `/tools` | **Workbench** — ৭টা টুল, ক্যাটাগরি ফিল্টার (Grades / Focus / Writing / Code) |
| `/tools/<slug>` | `gpa` · `target` · `focus` · `countdown` · `text` · `json` · `password` — এক স্ক্রিনে কন্ট্রোল + বড় রিডআউট |
| `/notes` | ক্যাটাগরি ফিল্টারসহ নোটের তালিকা, প্রতিটির আলাদা পেজ, prev/next |
| `/videos` | আপলোড করা ক্লিপ, ইনলাইন প্লেয়ার (Range রিকোয়েস্ট) |
| `/resources` | ডকুমেন্ট শেলফ: PDF/স্লাইড/শিট + সব নোট + সব টুল |
| `/community` | রুম তালিকা, নতুন সদস্য, house rules; সাইন-ইন করলে নিজের রুম |
| `/community/r/<id>` | চ্যাট রুম (পাবলিক চ্যানেল বা DM) — মেসেজ ৩ সেকেন্ডে পোল হয় |
| `/join`, `/signin` | সদস্য অ্যাকাউন্ট — ইমেইল লাগে না, শুধু ইউজারনেম + পাসওয়ার্ড |
| `/about` | বায়ো, quick facts, স্ট্যাক, যোগাযোগ |
| `/academics` | ডিগ্রি/ফলাফল টাইমলাইন, সার্টিফিকেট, ক্যাটাগরি-ভিত্তিক স্কিল |
| `/contact` | মেসেজ ফর্ম → সরাসরি অ্যাডমিন ইনবক্সে |
| `/cv` | প্রিন্ট/PDF-রেডি ওয়ান-পেজ সিভি |
| `/search` | নোটের ভেতরে ফুল-টেক্সট খোঁজা |
| `/feed.xml` | RSS ফিড |
| `/sitemap.xml`, `/robots.txt` | SEO |

### টুলস (সবই ব্রাউজারে চলে)

| ক্যাটাগরি | টুল | প্রশ্ন যেটার উত্তর দেয় |
| --- | --- | --- |
| Grades | GPA & CGPA (৪.০০ স্কেল, ক্রেডিট-ওয়েটেড, আগের CGPA সহ) | আমার CGPA এখন কত? |
| Grades | Target score (ফাইনালের ওজন + টার্গেট) | ফাইনালে কত লাগবে? |
| Focus | Study timer (২৫/৫, ৫০/১০, ৯০/২০ + সেশন কাউন্ট) | বসা শুরু করব কী করে? |
| Focus | Exam countdown (তারিখ → দিন/ঘণ্টা/মিনিট, ব্রাউজারে সেভ) | হাতে কত সময় আছে? |
| Writing | Text desk (শব্দ/অক্ষর/পড়ার সময়, case + tidy) | সীমার ভেতরে আছে তো? |
| Code | JSON studio (format / minify / validate + লাইন নম্বর) | JSON ভাঙল কোথায়? |
| Code | Password maker (৮–৬৪, crypto.getRandomValues, entropy) | পাসওয়ার্ডটা আসলেই শক্ত? |

কোনো ইনপুট সার্ভারে যায় না — সব হিসাব ক্লায়েন্টেই। নতুন টুল যোগ করতে: `src/lib/tools.ts`-এ ডেফিনিশন, `src/components/tools/<name>.tsx`-এ কম্পোনেন্ট, তারপর `src/app/(site)/tools/[slug]/page.tsx`-এর `VIEWS`-এ রেজিস্টার।

### অ্যাডমিন
- `/admin` — ড্যাশবোর্ড: কাউন্ট, আনরিড মেসেজ, ক্যাটাগরি চার্ট, কুইক অ্যাকশন
- `/admin/notes`, `/education`, `/certifications`, `/skills` — সবই তৈরি (create), সম্পাদনা (edit), সরানো (reorder), মুছে ফেলা (delete) যায়
- `/admin/messages` — ইনবক্স: read / unread / archive / delete, ইমেইল রিপ্লাই
- `/admin/profile` — সাইটের নাম, ট্যাগলাইন, বায়ো, সোশ্যাল লিংক
- `/admin/backup` — পুরো ডেটার JSON ব্যাকআপ ডাউনলোড
- `/login` — ওনার লগইন (scrypt হ্যাশ + HttpOnly কুকি সেশন, ৩০ দিন)

### টেক স্ট্যাক
- **Next.js 15** (App Router, Server Components, Server Actions)
- **TypeScript** — strict mode
- **SQLite** — লোকালে Node 22-এর বিল্ট-ইন `node:sqlite` (নেটিভ মডিউল লাগে না), আর হোস্টিং-এ একই কোড দিয়ে **Turso / libSQL** (`@libsql/client`) — শুধু `TURSO_DATABASE_URL` বসালেই ডেটাবেস ক্লাউডে চলে যায়
- **হাতে লেখা CSS** — কোনো Tailwind/UI লাইব্রেরি নেই, তাই সাইট হালকা ও সম্পূর্ণ নিয়ন্ত্রণে
- **ডিজাইন ল্যাঙ্গুয়েজ** — "Liquid Glass Workbench": হালকা ক্যানভাসে চার রঙের ওয়াশ, কাচের প্যান, প্রতি টুলের নিজের অ্যাকসেন্ট, বড় mono রিডআউট। বিস্তারিত: `DESIGN.md`
- **টাইপোগ্রাফি** — Archivo (variable, width+weight axis) · Instrument Serif italic · JetBrains Mono · Noto Sans Bengali
- **কোনো ORM নেই**, ছোট `src/lib/db.ts` লেয়ার
- Markdown রেন্ডারার নিজের লেখা (HTML আগে escape হয় — XSS নিরাপদ)

---

## ৩. ডেটা মডেল

```
profile        একটি সারি: ব্র্যান্ড, নাম, বায়ো, সোশ্যাল
education      প্রতিষ্ঠান, ডিগ্রি, বছর, ফলাফল, visible
certifications টাইটেল, ইস্যুয়ার, বছর, ভেরিফাই লিংক
skills         নাম, ক্যাটাগরি, লেভেল (0–100)
notes          টাইটেল, slug, excerpt, body, tags, category, published
media          ফাইল (BLOB), mime, alt — ছবি/ভিডিও/PDF সব এখানেই
messages       কন্টাক্ট ফর্মের সব মেসেজ
users          ওনার অ্যাকাউন্ট (scrypt হ্যাশ)
sessions       ওনার লগইন সেশন (token + expiry)
members        কমিউনিটির সদস্য — username, name, scrypt hash, bio
member_sessions  সদস্যের সেশন (32-byte token, expiry)
chat_rooms     রুম: slug, title, topic, kind (public | dm)
chat_members   কে কোন রুমে, last_read
chat_messages  room_id, member_id, body, deleted
```

ডেটাবেস ফাইল: `data/nbhunter.db` (WAL মোড)। `DB_PATH` এনভায়রনমেন্ট ভ্যারিয়েবল দিয়ে অন্য জায়গায় রাখতে পারেন।

---

## ৪. কাস্টমাইজ

| কী বদলাবেন | কোথায় |
| --- | --- |
| নাম, ট্যাগলাইন, বায়ো, সোশ্যাল | `/admin/profile` |
| রঙ, ফন্ট, স্পেসিং | `src/app/globals.css` — `:root` ভ্যারিয়েবল (`--paper`, `--ink`, `--accent`, `--glass`, ওয়াশ); সিস্টেমের ডকুমেন্টেশন `DESIGN.md` |
| ফন্ট বদলানো | `src/app/layout.tsx`-এ `fonts.css` import + CSS-এর `--font-*` ভ্যারিয়েবল (ফাইল: `public/fonts/`) |
| ডিফল্ট থিম (লাইট/ডার্ক) | `src/app/layout.tsx`-এর `themeScript` |
| নতুন কনটেন্ট টাইপ | `src/lib/collections.ts`-এ একটি অবজেক্ট যোগ করুন (টেবিল + ফিল্ড লিস্ট) → অ্যাডমিনে অটোমেটিক পেজ তৈরি হবে |
| হোমপেজের সেকশন | `src/app/(site)/page.tsx` |
| টুলের তালিকা | `src/lib/tools.ts` |
| ডকুমেন্ট শেলফ | `src/app/(site)/resources/page.tsx` |
| কমিউনিটি রুম | `src/lib/community.ts` (`DEFAULT_ROOMS`) |
| নেভিগেশন | `src/components/site-header.tsx` |
| ডেমো ডেটা | `src/lib/seed.ts` (শুধু ফাঁকা ডেটাবেসে চলে) |
| সাইটের URL | `.env`-এ `NEXT_PUBLIC_SITE_URL` |
| ছবি, PDF, ভিডিও, ডকুমেন্ট | `/admin/media` — আপলোড করে URL কপি করুন |

### মিডিয়া লাইব্রেরি (ছবি, PDF, ভিডিও, ডকুমেন্ট…)

`/admin/media` এখন শুধু ছবির জন্য নয় — যেকোনো ফাইল রাখার শেলফ।

- **কী কী চলে:** JPG · PNG · WebP · GIF · AVIF · SVG · ICO, PDF, DOC/DOCX · ODT · RTF, XLS/XLSX · ODS, PPT/PPTX · ODP, TXT · MD · CSV · JSON · XML, MP4 · WebM · MOV · OGV, MP3 · WAV · OGG · M4A · AAC · FLAC, ZIP · RAR · 7Z · TAR · GZ।
- **একসাথে ১০টা ফাইল**, ড্র্যাগ-অ্যান্ড-ড্রপ বা ফাইল পিকার — প্রতিটার আলাদা প্রগ্রেস লাইন।
- **ছবি** ব্রাউজারেই ছোট হয় (max 1600px), বাকি ফাইল অপরিবর্তিত থাকে।
- **ভিডিও/অডিও** `/media/<id>` থেকে **Range রিকোয়েস্ট** সাপোর্ট নিয়ে আসে, তাই প্লেয়ারে সিক করা যায় (পুরো ফাইল ডাউনলোডের অপেক্ষা নেই)।
- **PDF** ব্রাউজারেই খোলে; Office ফাইল আর ZIP `?download=1` লিংকে ডাউনলোড হয়।
- ফাইলগুলো **ডেটাবেসের ভেতরেই** (`media` টেবিল, BLOB) — Vercel-এ আলাদা স্টোরেজ লাগে না, ব্যাকআপেও একসাথে যায়।
- সাইজ সীমা: ছবি ১০ MB, বাকি সব ২৫ MB (`MEDIA_MAX_MB` দিয়ে বদলানো যায়)। **Vercel-এ লিমিট ৪.৫ MB** (তাদের রিকোয়েস্ট বডি ক্যাপ) — বড় ভিডিও রাখতে VPS/Docker/Fly ব্যবহার করুন, ওখানে `MEDIA_MAX_MB` কাজ করে।
- প্রতিটা কার্ডে **Copy URL**, **Full URL**, **Open**, **Save**, **Delete** — টাইপ অনুযায়ী ট্যাব (Images / PDF / Documents / Sheets / Slides / Video / Audio / Archives)।

### থেকে যাওয়া ফিচার যোগ করার সহজ রেসিপি
1. `src/lib/db.ts`-এর `SCHEMA`-তে নতুন `CREATE TABLE IF NOT EXISTS` যোগ করুন।
2. `src/lib/collections.ts`-এ ফিল্ড ডেসক্রিপশন দিন।
3. ব্যস — `/admin/<slug>` তৈরি, ফর্ম, ভ্যালিডেশন, ডিলিট সব কাজ করবে।

---

## ৫. সার্ভারে ডিপ্লয় (nbhunter.dpdns.org)

### ধাপ ১ — DNS
`dpdns.org`-এর DNS প্যানেলে (freedomain.one) একটি **CNAME/A রেকর্ড** যোগ করুন:

```
Type: A    Name: nbhunter    Value: <আপনার সার্ভারের IP>    TTL: 300
```

(যদি হোস্টিং CNAME চায়: `Name: nbhunter` → `Value: your-host.example.com`।)

### ধাপ ২ — সার্ভার (Ubuntu VPS)

```bash
sudo apt update && sudo apt install -y nginx git
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

sudo mkdir -p /var/www && cd /var/www
sudo git clone <your-repo> nbhunter && cd nbhunter
sudo npm ci
sudo npm run build
```

### ধাপ ৩ — সার্ভিস চালু

```bash
sudo cp deploy/nbhunter.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now nbhunter
sudo systemctl status nbhunter      # 127.0.0.1:3000-এ চলছে
```

### ধাপ ৪ — Nginx + HTTPS

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/nbhunter.dpdns.org
sudo ln -s /etc/nginx/sites-available/nbhunter.dpdns.org /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d nbhunter.dpdns.org      # ফ্রি SSL, অটো রিনিউ
```

Caddy পছন্দ হলে `deploy/Caddyfile` ব্যবহার করুন — HTTPS নিজেই সেট করে নেবে।

### Docker দিয়ে (ঐচ্ছিক)

```bash
docker build -t nbhunter .
docker run -d --name nbhunter -p 127.0.0.1:3000:3000 \
  -v nbhunter-data:/data \
  -e NEXT_PUBLIC_SITE_URL=https://nbhunter.dpdns.org \
  nbhunter
```

`/data` ভলিউমটাই আপনার ডেটাবেস — এটাই ব্যাকআপ করবেন।

### ধাপ ৫ — প্রথম লগইন
ব্রাউজারে `https://nbhunter.dpdns.org/setup` খুলে ওনার অ্যাকাউন্ট বানান। তারপর `/admin`।

---

## ৫.১. ফ্রি হোস্টিং — ১ বছরের জন্য কোনটা ভালো?

এই সাইটের সব ডেটা (নোট, প্রজেক্ট, মেসেজ, ডিগ্রি) **একটা SQLite ফাইলে** থাকে। তাই হোস্টিং এমন হতে হবে যেখানে ফাইলটা রিস্টার্ট/ডিপ্লয়ের পরেও টিকে থাকে (persistent disk বা volume)। ২০২৬-এর ডিসেম্বর পর্যন্ত যাচাই করা অবস্থা:

| অপশন | ফ্রি-তে কী পাবেন | SQLite টিকবে? | ক্যাচ |
| --- | --- | --- | --- |
| **Oracle Cloud Always Free** ⭐ | ARM VM **2 OCPU / 12 GB** (জুন ২০২৬-এ ৪/২৪ থেকে কমানো) + ২টি AMD micro + ২০০ GB ডিস্ক + ১০ TB egress — **মেয়াদ নেই** | ✅ | সাইনআপে কার্ড ভেরিফিকেশন (চার্জ হয় না); ফ্রি অ্যাকাউন্টে "out of host capacity" এলে বারবার চেষ্টা করতে হয়; ৭ দিন idle থাকলে Oracle instance reclaim করতে পারে |
| **Fly.io** ⭐ | প্রতি মাসে **$৫ ব্যবহার** (কার্ড দিলে), ২৫৬ MB মেশিন ≈ $২.১৯/মাস, ভলিউম ৫ GB পর্যন্ত | ✅ (volume সহ) | কার্ড লাগে; মাসিক খরচ $৫-এর নিচে থাকলে বিল **$০** |
| Heroku (Student Pack) | ২৪ মাস $১৩/মাস ক্রেডিট | ❌ dyno-র ফাইলসিস্টেম ephemeral | ডেটাবেস Postgres-এ সরাতে হবে |
| Azure for Students | $১০০ ক্রেডিট, কার্ড লাগে না | ⚠️ App Service F1-এ দিনে ৬০ মিনিট compute | B1 প্ল্যানে নিলে $১০০-তে ~৭ মাস |
| Render (free) | ৫১২ MB, ৭৫০ ঘণ্টা/মাস | ❌ প্রতি ডিপ্লয়ে ফাইল মুছে যায় | ১৫ মিনিট নিষ্ক্রিয় থাকলে ঘুমায় |
| Koyeb (free) | ১ সার্ভিস, ৫১২ MB | ❌ free-তে volume নেই | কার্ড হোল্ড, scale-to-zero |
| **Vercel + Turso** ⭐ | সার্ভারলেস + ফ্রি CDN, কাস্টম ডোমেইন, অটো HTTPS | ✅ (Turso-তে) | Hobby শুধু non-commercial; এই রিপোতে Turso সাপোর্ট **রেডি** — §৫.২ দেখুন |

> DigitalOcean-এর $২০০ স্টুডেন্ট ক্রেডিট **২০২৬ সালের ১ আগস্ট বন্ধ হয়ে গেছে** — পুরনো গাইডে যেটা দেখবেন, সেটা আর নেই।

**সুপারিশ (এই সাইটের জন্য, ক্রম অনুযায়ী)**

1. **Oracle Cloud Always Free** — "১ বছর" নয়, **অনির্দিষ্টকাল ফ্রি**; ২০০ GB ডিস্কে আপনার SQLite নিরাপদ। রিজিয়ন `ap-singapore` বা `ap-mumbai` নিন, Ubuntu 24.04 ARM image, ARM instance-এ **২ OCPU / ৪–৬ GB RAM** দিন (Next.js বিল্ডের জন্য)। তারপর উপরের **ধাপ ২–৪** হুবহু — Node 22, `npm ci && npm run build`, systemd, Nginx, certbot।
2. **Fly.io** — কার্ড থাকলে সবচেয়ে ঝামেলাহীন, কনফিগ রেডি আছে:

```bash
fly launch --no-deploy --copy-config --name nbhunter
fly volumes create nbhunter_data -s 1 -r sin      # SQLite এই ভলিউমে থাকবে
fly deploy --ha=false                              # একটা মেশিনই → $৫ allowance-এর ভেতরে
fly certs add nbhunter.dpdns.org
```

3. **ডেটাবেস সরিয়ে দিতে রাজি হলে** — **Vercel + Turso** (কোড এখন রেডি, ধাপগুলো §৫.২ + [`DEPLOY-VERCEL.md`](DEPLOY-VERCEL.md)-এ) বা Heroku student credit। আর দ্রুততম, ঝামেলাহীন ফ্রি ডিপ্লয় চাইলে সোজা **§৫.২** পড়ুন।

> ⚠️ **Render free / Vercel / Netlify**-তে শুধু ফাইল-ভিত্তিক SQLite নিয়ে দিলে **আপনার লেখা ডেটা প্রতি ডিপ্লয়ে মুছে যাবে**। ডেটাবেস Turso-তে নিলে এই সমস্যা নেই।

**ডোমেইন:** যেখানেই হোস্ট করুন, `dpdns.org`-এর DNS-এ `nbhunter` নামে **A রেকর্ড** (সার্ভারের IP) বা প্ল্যাটফর্মের hostname-এ **CNAME** বসাবেন। HTTPS Let's Encrypt/certbot বা প্ল্যাটফর্ম নিজেই দেবে।

## ৫.২. Vercel + Turso — সবচেয়ে সহজ ফ্রি ডিপ্লয় (সুপারিশ)

📱 **কম্পিউটার/ল্যাপটপ নেই?** [`MOBILE-SETUP.md`](MOBILE-SETUP.md) — শুধু ফোন দিয়ে, কোনো কমান্ড ছাড়া পুরো ডিপ্লয়।

**কেন:** Vercel-এ ফাইলসিস্টেম নেই, তাই ডেটাবেসটা Turso (libSQL) — SQLite-এরই ক্লাউড ভার্সন। কোডে দুটোই একসাথে চলে: ভেরিয়েবল না থাকলে লোকাল ফাইল, থাকলে Turso। পুরো ধাপে-ধাপে গাইড: **[`DEPLOY-VERCEL.md`](DEPLOY-VERCEL.md)**।

সংক্ষেপে:

```bash
# ১. Turso-তে ডেটাবেস + টোকেন
turso db create nbhunter --location sin
turso db show nbhunter --url
turso db tokens create nbhunter

# ২. .env.local-এ বসিয়ে টেবিল + ডেমো কনটেন্ট তৈরি
#    TURSO_DATABASE_URL=libsql://... / TURSO_AUTH_TOKEN=...
npm run db:init

# ৩. GitHub-এ পুশ, তারপর vercel.com/new → Import → env ৩টি → Deploy
```

তারপর Vercel → **Settings → Domains** → `nbhunter.dpdns.org` → DNS-এ `CNAME nbhunter → cname.vercel-dns.com`। ডিপ্লয়ের পর `/setup` খুলে নিজের অ্যাডমিন অ্যাকাউন্ট বানান।

| | ফ্রি লিমিট |
| --- | --- |
| Vercel Hobby | ১০০ GB ব্যান্ডউইথ, ১০ লাখ ফাংশন কল, কাস্টম ডোমেইন + অটো HTTPS, কার্ড লাগে না — শুধু non-commercial |
| Turso Free | ৫ GB স্টোরেজ, ৫০ কোটি row read / ১ কোটি write প্রতি মাসে, ১ দিনের restore, কার্ড লাগে না |

অ্যাডমিন প্যানেলটা ফোনে ব্যবহারের জন্য তৈরি — ছোট স্ক্রিনে নেভিগেশন উপরে আটকে থাকে ও পাশে স্ক্রল হয়, লিস্টগুলো কার্ডে বদলে যায়, ইনপুটে ট্যাপ করলে iOS জুম করে না।

## ৬. ব্যাকআপ

```bash
# সরাসরি ফাইল কপি (WAL মোডেও নিরাপদ)
sqlite3 data/nbhunter.db ".backup ~/backups/nbhunter-$(date +%F).db"

# অথবা অ্যাডমিন থেকে JSON
/admin/backup → "Download JSON backup"
```

প্রতিদিন একবার cron দিয়ে চালালেই যথেষ্ট:

```cron
0 3 * * * sqlite3 /var/www/nbhunter/data/nbhunter.db ".backup /home/backup/nbhunter-$(date +\%F).db"
```

---

## ৭. নিরাপত্তা

- পাসওয়ার্ড **scrypt** (N=16384) দিয়ে হ্যাশ, `timingSafeEqual` তুলনা
- সেশন টোকেন ৩২ বাইট র‍্যান্ডম, HttpOnly + SameSite=Lax, প্রোডাকশনে Secure
- সব রাইট-অ্যাকশন `requireUser()` দিয়ে সুরক্ষিত
- Markdown রেন্ডারারের আগে HTML escape → স্টোরড XSS নেই
- কন্টাক্ট ফর্মে honeypot + প্রতি ইমেইলে রেট-লিমিট
- `/setup` শুধু তখনই কাজ করে যখন কোনো ইউজার নেই
- `robots.txt` অ্যাডমিন রুট ব্লক করে, অ্যাডমিন পেজে `noindex`
- **সিকিউরিটি হেডার** (`next.config.ts`): CSP, HSTS (২ বছর), `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP, `X-Powered-By` বন্ধ
- **লগইন থ্রটল**: একই ইউজারনেমে ১৫ মিনিটে ৮ বার ভুল হলে `/login?error=locked`
- **কপি প্রোটেকশন** (`copy-guard.tsx`): রাইট-ক্লিক, সিলেকশন, ড্র্যাগ, Ctrl+C/X/A/S/P ব্লক; ইনপুট/টেক্সটএরিয়া আর `.allow-copy` বাদে কপি করলে ওয়েবসাইটের নাম বসে যায়

> সৎ কথা: ব্রাউজারে যা দেখা যায় তা কেউ কপি করতেই পারে — screenshot, view-source, বা JavaScript বন্ধ করে। এই ব্যবস্থা শুধু সাধারণ কপি-পেস্টের effort বাড়ায়, কোনো DRM নয়।

> `.env`, `data/*.db`, সেশন কুকি — এগুলো কখনো গিটে কমিট করবেন না (`.gitignore`-এ আছে)।

---

## ৮. স্ক্রিপ্ট

```bash
npm run dev      # ডেভ সার্ভার (0.0.0.0:3000)
npm run build    # প্রোডাকশন বিল্ড
npm start        # প্রোডাকশন সার্ভার
npm run db:init  # টেবিল + স্টার্টার কনটেন্ট (লোকাল ফাইল বা Turso), কানেকশন যাচাই
npx tsc --noEmit # টাইপ চেক
```

## ৯. সমস্যা হলে

| লক্ষণ | সমাধান |
| --- | --- |
| `setup` পেজে "already exists" | ইতিমধ্যে অ্যাডমিন আছে → `/login` ব্যবহার করুন |
| পাসওয়ার্ড ভুলে গেছেন | `sqlite3 data/nbhunter.db "DELETE FROM users; DELETE FROM sessions;"` → আবার `/setup` |
| ছবি দেখাচ্ছে না | `/admin/profile`-এ avatar URL দিন (https), নাহলে মনোগ্রাম দেখাবে |
| ফন্ট লোড হচ্ছে না | `@fontsource-variable/*` প্যাকেজ ইনস্টল আছে কিনা দেখুন (`npm ci`) |
| ডেটা হারিয়ে গেছে | `data/nbhunter.db` রিস্টোর করুন, অথবা JSON ব্যাকআপ দেখুন |
| Vercel-এ ৫০০: `TURSO_DATABASE_URL is not set` | Vercel → Settings → Environment Variables-এ URL + token যোগ করে Redeploy করুন (§৫.২) |

---

Built for **NB Hunter** · Cox's Bazar, Bangladesh · Next.js + SQLite (লোকাল) / Turso (হোস্টেড)
