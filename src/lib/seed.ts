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
    "A free workbench and study desk — tools, notes, videos, documents, and a place to talk to other students.",
    `I am a student from Bangladesh who fell for computers somewhere between a broken laptop and a borrowed internet connection. Since then I have been learning in public: writing code, taking notes, and shipping small things that solve problems I actually have.

This site is my **shared desk**. The tools stay free, the notes stay open, and the community is where the questions live.

If you are a student reading this: start before you feel ready.`,
    `Finishing my undergraduate coursework in Computer Science, keeping seven small tools free, and answering questions in the community at night.`,
    "Cox's Bazar, Bangladesh",
    "hello@nbhunter.dpdns.org",
    "https://github.com/nbhunter",
    "https://linkedin.com/in/nbhunter",
    "https://nbhunter.dpdns.org",
    "",
    "",
    "",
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
      title: "The seven tools I keep open all semester",
      slug: "seven-tools",
      excerpt:
        "GPA, target score, focus timer, countdown, text desk, JSON studio, password maker. Why each one earned its place.",
      body: `I deleted every bloated tool from my bookmarks and kept seven. Each one does a single thing, loads instantly, and works on the campus wifi that drops every few minutes.

## What survived

- **GPA and CGPA** — because the result sheet never tells you the running number.
- **Target score** — the arithmetic that decides whether the last week matters.
- **Focus timer** — 25 minutes is short enough to start when I do not want to.
- **Exam countdown** — a number that is harder to lie to than a to-do list.
- **Text desk** — word limits are real, and Bangla counts differently.
- **JSON studio** — because a missing comma should not cost an hour.
- **Password maker** — the same password on every site is how one leak becomes five.

## What did not

Dashboards, streak counters, login walls, anything that needed an account before it did something useful.

The rule I keep: a tool is finished when a tired person can use it in ten seconds.`,
      tags: JSON.stringify(["tools", "study", "habits"]),
      category: "build",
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
