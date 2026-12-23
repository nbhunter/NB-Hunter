import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { setupAction } from "@/lib/actions";
import { adminExists } from "@/lib/auth";
import "../admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "First-time setup", robots: { index: false } };

const ERRORS: Record<string, string> = {
  username: "Username must be 3–32 characters: lowercase letters, numbers, dots, dashes or underscores.",
  short: "Password must be at least 8 characters.",
  match: "The two passwords do not match.",
};

export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await adminExists()) redirect("/login");
  const { error } = await searchParams;

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div className="auth-mark">
          <span className="brand-mark">NB</span>
          <div>
            <div style={{ fontWeight: 550 }}>NB Hunter</div>
            <div className="mono faint" style={{ fontSize: 10, letterSpacing: "0.12em" }}>FIRST-RUN SETUP</div>
          </div>
        </div>

        <h1>Create your owner account.</h1>
        <p className="lead">
          This page is only available while no admin exists. Once you create the account it locks itself and can never
          be used again — the only way in is the login page.
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginTop: 20 }}>
            <span>!</span>
            <span>{ERRORS[error] || "Please check the form and try again."}</span>
          </div>
        )}

        <form action={setupAction} className="auth-form">
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input id="name" name="name" className="input" placeholder="Shown in the admin panel" required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" name="username" className="input" placeholder="nbhunter" autoComplete="username" required />
            <span className="help">Lowercase letters, numbers, dot, dash or underscore.</span>
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" autoComplete="new-password" minLength={8} required />
            <span className="help">At least 8 characters. Stored as a scrypt hash — not recoverable, so save it.</span>
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" minLength={8} required />
          </div>
          <button type="submit" className="btn btn-primary btn-block">Create account &amp; sign in</button>
        </form>

        <div className="auth-foot">
          <Link href="/">← Back to the public site</Link>
        </div>
      </div>
    </div>
  );
}
