import Link from "next/link";

export default function NotFound() {
  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="row-between">
          <span className="kicker">
            <b>404</b> Missing file
          </span>
          <span className="meta">No such entry</span>
        </div>
        <h1 className="display" style={{ fontSize: "clamp(2.4rem, 7vw, 3.6rem)", marginTop: 22 }}>
          This page did not survive the <em className="serif">refactor</em>.
        </h1>
        <p className="lead" style={{ marginTop: 16, fontSize: 14 }}>
          The link may be old, or I may have moved something. Everything that still exists is one click away.
        </p>
        <div className="row wrap" style={{ gap: 10, marginTop: 26 }}>
          <Link href="/" className="btn btn-primary">Back to the index</Link>
          <Link href="/notes" className="btn btn-ghost">Writing</Link>
        </div>
      </div>
    </div>
  );
}
