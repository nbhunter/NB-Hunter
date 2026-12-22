# Design system — Aurora + Console

`nbhunter.dpdns.org` এখন **দুটো আলাদা জগৎ** ব্যবহার করে, একটাই ব্র্যান্ডের ভেতরে:

1. **Aurora** — পাবলিক সাইট (হোম, about, academics, projects, notes, company, cv, contact, search, auth, admin)। নরম কাগজ, ভায়োলেট-কোরাল কুয়াশা, কাচের প্যানেল, বড় এডিটোরিয়াল টাইপ।
2. **Console** — `/tools` আর তার ১২টা টুল। কালো টার্মিনাল, ফসফর টাইপ, ASCII ফ্রেম। এখানে ইচ্ছে করেই সাইটের "নরম" ভাষা ভাঙা হয়, কারণ টুল আর পেজ এক জিনিস নয়।

| Aurora (light) | Aurora (dark) | Console |
| --- | --- | --- |
| ![Light](docs/design/home-light.png) | ![Dark](docs/design/home-dark.png) | ![Console](docs/design/tools-console.png) |

মোবাইল: ![Mobile](docs/design/home-mobile.png)

---

## ১. কেন এটা আগের ডিজাইন নয়

আগের ভার্সন ছিল "রাতের ঘর" — warm black, ember কমলা, চুলের সরু রুল, বাম রেল। সেটা বাদ। নতুন ভাষা:

- **আলো প্রথমে** — ডিফল্ট লাইট; সিস্টেম ডার্ক হলে বা টগল করলে ডার্ক, কিন্তু লাইটটাই "প্রথম ছাপ"।
- **একটা সিগনেচার** — পেছনে ধীরে ভাসা aurora কুয়াশা। বাকি সব শান্ত।
- **কাচ, কিন্তু মাপা** — স্ক্রিনে ≤১০টা blurred সারফেস (performance), `backdrop-filter` না থাকলে সলিড ফলব্যাক।
- **বড় টাইপ, ছোট লেবেল** — display ফন্টে হেডলাইন, mono-তে নম্বর/মেটা; কনট্রাস্ট দিয়ে hierarchy, বর্ডার দিয়ে নয়।

## ২. রঙ (Aurora)

| Token | Light | Dark | কোথায় |
| --- | --- | --- | --- |
| `--bg` | `#fbf8f3` | `#0a0812` | ক্যানভাস |
| `--bg-2` | `#ffffff` | `#121020` | কার্ড/প্যানেল |
| `--bg-3` | `#f2ecf9` | `#191529` | ভেতরের সারফেস |
| `--ink` | `#17131d` | `#f7f3ff` | হেডিং |
| `--ink-2` | `#453d54` | `#cfc7e6` | বডি |
| `--ink-3` | `#7d7590` | `#948ca8` | মেটা |
| `--violet` | `#6a4cf6` | `#a48bff` | প্রাইমারি অ্যাকশন, লিংক |
| `--violet-2` | `#9a7cff` | `#c3aeff` | গ্রেডিয়েন্টের দ্বিতীয় প্রান্ত |
| `--coral` | `#ff6a45` | `#ff8a63` | ইটালিক অ্যাকসেন্ট, "গরম" টাচ |
| `--mint` | `#1f9e7f` | `#4fd3ac` | "live" ডট, সফল অবস্থা |

নিয়ম: **ভায়োলেট = কাজ, কোরাল = আবেগ।** কোরাল শুধু একটা শব্দে (serif italic) বা একটা ডটে।

## ৩. টাইপ

| ভূমিকা | ফন্ট | ব্যবহার |
| --- | --- | --- |
| Display | **Bricolage Grotesque Variable** (`wdth` 92–96) | হিরো, h1–h3, নাম্বার |
| Accent italic | **Instrument Serif** italic, গ্রেডিয়েন্ট টেক্সট | বাক্যের একটা শব্দ — "the *story*" |
| Mono | **JetBrains Mono** | লেবেল, নম্বর, টুল UI, কোড |
| Bengali | **Noto Sans Bengali** | টুলের নোট (ব্যবহারকারীর ভাষায়) |

সব ফন্ট self-hosted (fontsource), কোনো থার্ড-পার্টি ফন্ট CDN নেই।

## ৪. লেআউট

- `--max: 1220px`, `--mast: 74px`, radii 10/16/24/32, easing `cubic-bezier(.22,.82,.2,1)`।
- **মাস্টহেড** — ভাসমান pill; মোবাইলে CTA লুকিয়ে যায়, মেনু প্যানেল খোলে।
- **টিকার** — এক লাইনের ধীর স্ট্রিপ (CSS transform, JS নেই)।
- **Aurora ফিল্ড** — তিনটা ব্লব, `prefers-reduced-motion`-এ থেমে যায়।
- হোম: hero → bento (পাঁচটা রুম) → selected work → academic table → writing → studio → CTA।
- ভেতরের পেজ: `page-head` (breadcrumb + kicker + display + lead) → নাম্বার করা সেকশন।

## ৫. Console (টুল)

প্রতিটা টুল আলাদা পেজ, আলাদা অ্যাকসেন্ট, আলাদা মোটিফ:

| টুল | অ্যাকসেন্ট | মোটিফ |
| --- | --- | --- |
| `cgpa` | mint | ledger লাইন |
| `marks` | amber | গ্রিড কলাম |
| `timer` | pink | গোল আর্ক |
| `password` | cyan | ৪৫° হ্যাচ |
| `hash` | violet | ডট ম্যাট্রিক্স |
| `jwt` | orange | তিন ভাগের স্ট্রিপ |
| `cipher` | yellow | তির্যক রুল |
| `subnet` | blue | ৩২-বিট গ্রিড |
| `encoding` | green | স্ক্যানলাইন |
| `json` | tangerine | ইন্ডেন্ট গাইড |
| `units` | ice | রুলার টিক |
| `text` | lilac | টেক্সট কলাম |

শেয়ার্ড চেসিস: topbar (`nb@hunter:~$`), prompt + blinking caret, ASCII রুল, spec প্লেট (৩টা সত্যি তথ্য), terminal উইন্ডো (dots + titlebar), দুই প্যানের bench, প্রতি টুলের sigil ওয়াটারমার্ক, রিলেটেড টুল স্ট্রিপ।

Console-এ **কোনো গ্রেডিয়েন্ট নেই ইনপুটে**, ১px বর্ডার, ০ radius, ফসফর brightness hierarchy। রঙ শুধু হাইলাইটে — মানে গ্রিন-অন-ব্ল্যাক ক্লিশে নয়।

## ৬. কম্পোনেন্ট

`.btn` (primary/ghost/sm), `.badge`, `.tag`, `.bento/.tile`, `.index-list/.index-row`, `.plate`, `.kv`, `.table` (মোবাইলে `data-label` দিয়ে স্ট্যাক), `.prose`, `.timeline`, `.skill`, `.cta-block`, `.form-*`, `.colophon*`, `.reveal`।

মোবাইল টেবিল: ৬৪০px-এর নিচে প্রতিটা সেল ব্লক হয়ে যায়, `data-label` থেকে ছোট mono লেবেল আসে — অনুভূমিক স্ক্রল নেই।

## ৭. অ্যাক্সেসিবিলিটি ও নিয়ম

- ফোকাস রিং সব জায়গায় দৃশ্যমান, `:focus-visible`।
- `prefers-reduced-motion` — সব ট্রান্সফর্ম/অ্যানিমেশন বন্ধ, কনটেন্ট দৃশ্যমান।
- JS না থাকলে `<noscript>` `.reveal` দেখায়।
- ডার্ক মোডে প্রাইমারি বাটনে গাঢ় কালি (সাদা নয়) — কনট্রাস্টের জন্য।
- কপি-প্রোটেকশন একটা **ডিটারেন্ট**, DRM নয় — এটা কোডেও ও কপিতে সত্যি বলা আছে।
