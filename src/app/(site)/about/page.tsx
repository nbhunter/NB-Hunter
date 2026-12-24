import Link from "next/link";
import type { Metadata } from "next";
import { getProfile, listSkills } from "@/lib/queries";
import { renderMarkdown } from "@/lib/markdown";
import { brandMark } from "@/lib/format";
import "../../library.css";

export const metadata: Metadata = {
  title: "About",
  description: "Who keeps this desk, what it is for, and how to reach me.",
};

export default async function AboutPage() {
  const profile = await getProfile();
  const skills = await listSkills();
  const grouped = skills.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.category || "General"] ||= []).push(s.name);
    return acc;
  }, {});

  const facts = [
    ["Based in", profile.location || "Bangladesh"],
    ["Studying", "Computer Science & Engineering"],
    ["Building", "Free tools for students"],
    ["Languages", "Bangla · English"],
  ];

  return (
    <main className="container lib">
      <header className="lib-head">
        <span className="kicker">{brandMark(profile.brand)} · {profile.headline}</span>
        <h1>{profile.full_name || profile.brand}</h1>
        <p>{profile.tagline || "A student desk: tools, notes and a room where people talk."}</p>
      </header>

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>Why this exists</h2>
        </div>
        <div className="about-prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.bio || "") }} />
      </section>

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>Quick facts</h2>
        </div>
        <div className="about-facts">
          {facts.map(([k, v]) => (
            <div key={k} className="about-fact">
              <span>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </section>

      {Object.keys(grouped).length ? (
        <section className="lib-block">
          <div className="lib-block-head">
            <h2>Stack</h2>
            <Link href="/cv">Full CV</Link>
          </div>
          <div className="about-tags">
            {Object.values(grouped)
              .flat()
              .slice(0, 24)
              .map((name) => (
                <span key={name} className="tag">
                  {name}
                </span>
              ))}
          </div>
        </section>
      ) : null}

      <section className="lib-block">
        <div className="lib-block-head">
          <h2>Say hello</h2>
        </div>
        <div className="lib-actions">
          <Link href="/contact" className="btn btn-primary">
            Contact
          </Link>
          <Link href="/community" className="btn btn-ghost">
            Community
          </Link>
          <Link href="/tools" className="btn btn-ghost">
            Tools
          </Link>
        </div>
      </section>
    </main>
  );
}
