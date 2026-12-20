import Link from "next/link";

export default function NotFound() {
  return (
    <div className="auth-shell">
      <div className="auth-card center" style={{ maxWidth: 480 }}>
        <div className="mono faint" style={{ fontSize: 12, letterSpacing: "0.2em" }}>404</div>
        <h1 style={{ marginTop: 14 }}>This page did not survive the refactor.</h1>
        <p className="lead" style={{ marginTop: 12 }}>
          The link may be old, or I may have moved something. Everything that still exists is one click away.
        </p>
        <div className="hero-actions" style={{ justifyContent: "center" }}>
          <Link href="/" className="btn btn-primary">Back home</Link>
          <Link href="/notes" className="btn btn-ghost">Read the notes</Link>
        </div>
      </div>
    </div>
  );
}
