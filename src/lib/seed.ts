import type { Driver } from "./db-adapters";

/**
 * Demo / starter content. Everything here is editable from /admin.
 * The seed only runs once, when the notes table is still empty.
 */
export async function seedIfEmpty(driver: Driver) {
  const row = await driver.get("SELECT COUNT(*) AS n FROM notes", []);
  if (row && Number(row.n) > 0) return;

  // Statements are queued while the demo content is declared, then executed in
  // order — small enough to run comfortably over a remote libSQL connection.
  const queue: { sql: string; params: (string | number | null)[] }[] = [];

  const insert = (table: string, data: Record<string, unknown>) => {
    const keys = Object.keys(data);
    const sql = `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
    queue.push({ sql, params: Object.values(data) as (string | number | null)[] });
  };

  queue.push({
    sql: (`UPDATE profile SET
      brand = ?, full_name = ?, headline = ?, tagline = ?, bio = ?, now = ?, location = ?, email = ?,
      github = ?, linkedin = ?, website = ?, company_name = ?, company_tagline = ?, company_vision = ?, company_status = ?
     WHERE id = 1`),
    params: [
    "NB Hunter",
    "NB Hunter",
    "Student · Builder · Founder in progress",
    "A single home for my academics, my craft and the company I am building — notes, projects and proof of work, all in one place.",
    `I am a student from Bangladesh who fell for computers somewhere between a broken laptop and a borrowed internet connection. Since then I have been learning in public: writing code, taking notes, and shipping small things that solve problems I actually have.

This site is my **operating system for everything** — the marks I earned, the things I built, the ideas I am testing, and the company I want to grow out of all of it. Nothing lives in scattered folders anymore.

If you are a student reading this: start before you feel ready. If you are a client or a future teammate: everything you need to evaluate me is one click away.`,
    `Finishing my undergraduate coursework in Computer Science, shipping two small products, and writing the first draft of a studio that builds useful software for students and small businesses in Bangladesh.`,
    "Cox's Bazar, Bangladesh",
    "hello@nbhunter.dpdns.org",
    "https://github.com/nbhunter",
    "https://linkedin.com/in/nbhunter",
    "https://nbhunter.dpdns.org",
    "NB Hunter Studio",
    "A small studio building useful software for students and local businesses.",
    `NB Hunter Studio starts from a simple observation: students and small businesses in Bangladesh run on WhatsApp, paper registers and goodwill. The software they need exists, but it is priced, packaged and written for somewhere else.

**What we will build**
- Tools students actually use daily: results, notes, routines, scholarships.
- Boring-but-vital software for small businesses: invoices, stock, customers.
- Bangla-first interfaces, offline-tolerant, cheap enough to be honest.

**How we work**
Start absurdly small. Ship in weeks, not quarters. Charge for outcomes, not seats. Keep the team tiny and the promises smaller than the delivery.

**Where we are**
In planning. One product in private beta, one person, zero funding, and a notebook full of things to try.`,
    "In planning",
    ],
  });

  const education = [
    {
      institution: "University of Chittagong",
      degree: "B.Sc. (Engineering)",
      field: "Computer Science & Engineering",
      start_year: "2024",
      end_year: "Present",
      grade: "CGPA 3.62 / 4.00",
      description:
        "Coursework in data structures, algorithms, databases, operating systems and software engineering. Undergraduate teaching assistant for the introductory programming lab.",
      sort: 0,
    },
    {
      institution: "Chittagong College",
      degree: "Higher Secondary Certificate (HSC)",
      field: "Science",
      start_year: "2021",
      end_year: "2023",
      grade: "GPA 5.00 / 5.00",
      description: "Physics, Chemistry, Higher Mathematics and ICT. First place in the college programming contest, 2022.",
      sort: 1,
    },
    {
      institution: "Govt. High School",
      degree: "Secondary School Certificate (SSC)",
      field: "Science",
      start_year: "2019",
      end_year: "2021",
      grade: "GPA 5.00 / 5.00",
      description: "Where the first HTML file was written, and never really stopped.",
      sort: 2,
    },
  ];
  education.forEach((e) => insert("education", e));

  [
    { title: "Responsive Web Design", issuer: "freeCodeCamp", year: "2023", credential_id: "fcc-rwd-2023", url: "https://freecodecamp.org", sort: 0 },
    { title: "Python for Everybody", issuer: "Coursera · University of Michigan", year: "2024", credential_id: "", url: "https://coursera.org", sort: 1 },
    { title: "CS50x: Introduction to Computer Science", issuer: "HarvardX", year: "2024", credential_id: "", url: "https://cs50.harvard.edu/x", sort: 2 },
    { title: "Git & GitHub Essentials", issuer: "Google Career Certificates", year: "2025", credential_id: "", url: "", sort: 3 },
  ].forEach((c) => insert("certifications", c));

  [
    { name: "TypeScript", category: "Engineering", level: 78, sort: 0 },
    { name: "React / Next.js", category: "Engineering", level: 82, sort: 1 },
    { name: "Node.js", category: "Engineering", level: 72, sort: 2 },
    { name: "SQL & data modelling", category: "Engineering", level: 68, sort: 3 },
    { name: "Python", category: "Engineering", level: 70, sort: 4 },
    { name: "Git & Linux", category: "Engineering", level: 74, sort: 5 },
    { name: "UI design in Figma", category: "Design", level: 76, sort: 6 },
    { name: "Design systems & CSS", category: "Design", level: 84, sort: 7 },
    { name: "Bangla & English writing", category: "Craft", level: 80, sort: 8 },
    { name: "Teaching & explaining", category: "Craft", level: 78, sort: 9 },
  ].forEach((s) => insert("skills", s));

  [
    {
      title: "NB Hunter Hub",
      slug: "nb-hunter-hub",
      summary:
        "The site you are reading: one private admin panel where I keep my academics, writing, projects and company plans.",
      body: `I was tired of information living in five places — a folder of certificates, a Notion page, a WhatsApp group with myself, and a phone gallery full of result screenshots.

So I built one system instead:

- **SQLite** as the single source of truth, with WAL for safe concurrent reads.
- **Next.js App Router** with server components for the public pages.
- **Server actions + a schema-driven admin panel** so adding a new content type is a config change, not a new page.
- **Cookie sessions with scrypt-hashed passwords** — no third-party auth dependency.

The interesting part is not the stack, it is the constraint: every piece of content must be editable by a tired human at 1am.`,
      tags: JSON.stringify(["nextjs", "sqlite", "product"]),
      stack: "Next.js · TypeScript · SQLite",
      repo_url: "https://github.com/nbhunter",
      live_url: "https://nbhunter.dpdns.org",
      status: "live",
      year: "2026",
      featured: 1,
      sort: 0,
    },
    {
      title: "Result Finder",
      slug: "result-finder",
      summary: "A fast, ad-free way for students to check board results and compare their subject-wise marks.",
      body: `Board result sites are slow, ad-heavy and fall over on result day. Result Finder caches the public result feed, renders a clean summary card, and works on a 2G connection.

**In progress:** subject-wise trend view, Bangla interface, and a printable marksheet PDF.`,
      tags: JSON.stringify(["education", "bangla", "web"]),
      stack: "Next.js · SQLite · Tailwind",
      repo_url: "",
      live_url: "",
      status: "building",
      year: "2026",
      featured: 1,
      sort: 1,
    },
    {
      title: "Bangla Study Notes",
      slug: "bangla-study-notes",
      summary: "Community notes for HSC students — written by seniors, indexed by chapter, free forever.",
      body: `An attempt to make the thing I needed in class 11: short, correct, Bangla-language notes for each chapter, with past board questions attached.

Currently 40+ notes from 6 contributors. The hard part is moderation, not code.`,
      tags: JSON.stringify(["education", "community"]),
      stack: "Next.js · Markdown · SQLite",
      repo_url: "",
      live_url: "",
      status: "building",
      year: "2025",
      featured: 1,
      sort: 2,
    },
    {
      title: "Campus Bus Tracker",
      slug: "campus-bus-tracker",
      summary: "A crowdsourced tracker for university shuttle routes, built for unreliable mobile data.",
      body: `The idea: drivers (or students on the bus) tap one button, everybody else sees where the bus is. Offline-first, no login, no map tiles — just route names and minutes.

Still a sketch on paper. Looking for two people who ride different routes.`,
      tags: JSON.stringify(["mobility", "idea"]),
      stack: "Idea · React Native",
      repo_url: "",
      live_url: "",
      status: "planned",
      year: "2026",
      featured: 0,
      sort: 3,
    },
    {
      title: "Personal Portfolio v1",
      slug: "portfolio-v1",
      summary: "The first version of this site — a static page that taught me CSS grid, the hard way.",
      body: `Archived, but kept honest. Three sections, one font, a lot of trial and error. It is where I learned that spacing is the design.`,
      tags: JSON.stringify(["archive"]),
      stack: "HTML · CSS",
      repo_url: "",
      live_url: "",
      status: "archived",
      year: "2023",
      featured: 0,
      sort: 4,
    },
  ].forEach((p) => insert("projects", p));

  [
    {
      title: "Database systems, in my own words",
      slug: "database-systems-in-my-own-words",
      excerpt:
        "Normalisation, indexes and the moment a query plan finally made sense. My semester notes, cleaned up.",
      body: `Every semester I rewrite my lecture notes in plain language, because if I cannot explain it simply I did not understand it.

## Normalisation, without the ceremony

1NF, 2NF, 3NF sound like bureaucracy until you meet a table with a phone number, three email columns and a typo in the institution name in 400 rows. The rules are just a way of saying: **one fact, one place**.

## Why an index is not magic

An index is a sorted copy of a column with pointers back to the row. It makes reads cheap and writes expensive. That is the whole trade — everything else is implementation detail.

## The query plan moment

\`EXPLAIN QUERY PLAN\` is the closest thing SQL has to a debugger. The first time I saw \`SCAN TABLE messages\` on a table with 40,000 rows, I understood why my admin inbox felt slow. One index, forty milliseconds gone.`,
      tags: JSON.stringify(["database", "cse", "notes"]),
      category: "academic",
      published_at: "2026-11-18 09:00:00",
    },
    {
      title: "How I actually study (and what I dropped)",
      slug: "how-i-actually-study",
      excerpt:
        "Four techniques that survived two years of exams, and three that quietly wasted my time.",
      body: `I used to measure studying by hours. Now I measure it by the number of questions I can answer without looking.

## What stayed

- **Blank-page recall.** Close the book, write everything on an A4. The gaps are the syllabus.
- **Past papers first.** Learn the shape of the exam before the chapter.
- **Teach one person.** A friend, a junior, a rubber duck. Confusion shows up out loud.
- **Fixed start time.** Motivation is unreliable; a 7am alarm is not.

## What I dropped

- Colour-coded notes I never reread.
- Watching three-hour lecture videos at 1.5× at midnight.
- Studying in a room with a phone within reach. The phone always wins.

The honest summary: fewer resources, more repetitions, and sleep — which is a study technique, not a reward.`,
      tags: JSON.stringify(["study", "habits", "student-life"]),
      category: "personal",
      published_at: "2026-10-02 18:30:00",
    },
    {
      title: "Why I am starting a studio, not a startup",
      slug: "studio-not-startup",
      excerpt:
        "A startup needs a market. A studio needs a first customer. I am choosing the smaller, more honest thing.",
      body: `Everyone around me is writing pitch decks. I wrote an invoice template instead.

A studio means: I take problems from real people, build the smallest useful version, and charge for it. No funding round, no hockey stick, no pretending to have traction.

## The rules I am giving myself

- One customer at a time, one problem per customer.
- Ship within four weeks or shrink the scope.
- Price the outcome, not the hours. Hours punish competence.
- Say no to anything I cannot maintain at exam time.

If it works, it becomes a company. If it does not, I become a better engineer with receipts. Either way the portfolio wins.`,
      tags: JSON.stringify(["founder", "company", "strategy"]),
      category: "company",
      published_at: "2026-09-12 11:00:00",
    },
    {
      title: "Building a Bangla-first interface",
      slug: "bangla-first-interface",
      excerpt:
        "Line height, numerals, and why translated English is not a Bangla product. Notes from the study-notes build.",
      body: `The first version of Bangla Study Notes was an English app with Bangla strings dropped in. It felt like reading a form, not a book.

## What changed

- **Line height 1.85.** Bangla glyphs have deeper descenders; default leading clips them.
- **Bangla numerals by default,** with a toggle. Students think in ১২৩.
- **No truncation by character count.** Truncate by word, or not at all.
- **Real print styles.** Half the users print the notes anyway.

The lesson generalises: localisation is typography, defaults and respect — not a translation file.`,
      tags: JSON.stringify(["bangla", "design", "i18n"]),
      category: "academic",
      published_at: "2026-08-04 20:15:00",
    },
    {
      title: "A quiet week in Cox's Bazar",
      slug: "a-quiet-week",
      excerpt: "What the sea does to my code review habits. A short, slightly sentimental log.",
      body: `I took a week off screens — mostly. Walked to the beach before sunrise, read two paperbacks, and wrote in an actual notebook with an actual pen.

Two things came back with me:

1. Most of my "urgent" tasks were not.
2. The best product idea I have had this year arrived on the fourth day, when nothing was open.

I still check my inbox at the beach. But now I know what the alternative feels like.`,
      tags: JSON.stringify(["life", "journey"]),
      category: "personal",
      published_at: "2026-07-20 07:45:00",
    },
  ].forEach((n) => insert("notes", n));

  [
    { title: "Web development", description: "Marketing sites, dashboards and small web apps — designed and built end to end.", icon: "◆", sort: 0 },
    { title: "Interface design", description: "Bangla-first layouts, design systems and clickable prototypes in Figma.", icon: "◈", sort: 1 },
    { title: "Academic tutoring", description: "ICT, mathematics and programming, one-to-one or for a small group.", icon: "▲", sort: 2 },
    { title: "Automation & scripts", description: "Python tools that kill repetitive work: reports, scraping, data cleanup.", icon: "●", sort: 3 },
  ].forEach((s) => insert("services", s));

  [
    { year: "2021", title: "SSC completed with GPA 5.00", description: "Science group, first encounter with HTML in the school computer lab.", kind: "academic", sort: 0 },
    { year: "2022", title: "First programming contest", description: "Won the inter-college contest with a brute-force solution and a lot of luck.", kind: "academic", sort: 1 },
    { year: "2023", title: "Started freelancing", description: "Small websites for local businesses; learned invoices, clients and deadlines.", kind: "work", sort: 2 },
    { year: "2024", title: "Admitted to CSE", description: "Computer Science & Engineering at the University of Chittagong.", kind: "academic", sort: 3 },
    { year: "2025", title: "Bangla Study Notes launched", description: "40+ community notes, six contributors, zero taka spent.", kind: "work", sort: 4 },
    { year: "2026", title: "NB Hunter Studio — planning", description: "Turned freelance work into a studio with a name, a rate card and a roadmap.", kind: "company", sort: 5 },
  ].forEach((m) => insert("milestones", m));

  [
    {
      name: "Ayesha Rahman",
      email: "ayesha@example.com",
      subject: "Small business website",
      body: "Hi! I run a small handicraft shop in Cox's Bazar and need a simple website with a catalogue. What would that cost and how long would it take?",
      is_read: 1,
      created_at: "2026-12-08 10:22:00",
    },
    {
      name: "Tanvir Hasan",
      email: "tanvir@example.com",
      subject: "Collaborating on Study Notes",
      body: "I'm a final-year CSE student and I write Bangla notes too. Can I contribute a few chapters to the study notes project?",
      is_read: 0,
      created_at: "2026-12-17 21:05:00",
    },
  ].forEach((m) => insert("messages", m));

  for (const statement of queue) {
    await driver.run(statement.sql, statement.params);
  }
}
