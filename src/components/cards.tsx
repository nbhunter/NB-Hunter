import Link from "next/link";
import type { Note, Project } from "@/lib/queries";
import { parseTags } from "@/lib/db";
import { readingMinutes } from "@/lib/markdown";
import { categoryLabel, formatDate, statusLabel, statusTone } from "@/lib/format";

export function NoteCard({ note }: { note: Note }) {
  return (
    <Link href={`/notes/${note.slug}`} className="card card-hover card-link">
      <div className="card-meta">
        <span className={`badge badge-${note.category === "academic" ? "accent" : note.category === "company" ? "mint" : "plain"}`}>
          {categoryLabel(note.category)}
        </span>
        <span>{formatDate(note.published_at)}</span>
        <span>·</span>
        <span>{readingMinutes(note.body)} min</span>
      </div>
      <h3 className="card-title">{note.title}</h3>
      <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65 }}>
        {note.excerpt || note.body.slice(0, 150)}
      </p>
      <div className="chips" style={{ marginTop: "auto", paddingTop: 6 }}>
        {parseTags(note.tags).slice(0, 3).map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
    </Link>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const tone = statusTone(project.status);
  return (
    <Link href={`/projects/${project.slug}`} className="card card-hover card-link">
      <div className="card-meta">
        <span className={`badge badge-${tone}`}>
          <span className="badge-dot" />
          {statusLabel(project.status)}
        </span>
        {project.year && <span>{project.year}</span>}
      </div>
      <h3 className="card-title">{project.title}</h3>
      <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65 }}>
        {project.summary}
      </p>
      {project.stack && (
        <div className="mono faint" style={{ fontSize: 11.5, letterSpacing: "0.04em" }}>
          {project.stack}
        </div>
      )}
      <div className="chips" style={{ marginTop: "auto", paddingTop: 6 }}>
        {parseTags(project.tags).slice(0, 3).map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
    </Link>
  );
}
