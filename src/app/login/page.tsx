import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { loginAction } from "@/lib/actions";
import { adminExists, currentUser } from "@/lib/auth";
import "../admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await adminExists())) redirect("/setup");
  if (await currentUser()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-mark">
          <span className="brand-mark">NB</span>
          <div>
            <div style={{ fontWeight: 550 }}>NB Hunter</div>
            <div className="mono faint" style={{ fontSize: 10, letterSpacing: "0.12em" }}>ADMIN ACCESS</div>
          </div>
        </div>

        <h1>Sign in to the control room.</h1>
        <p className="lead">Only the site owner needs this page. Visitors never see it.</p>

        {error && (
          <div className="alert alert-error" style={{ marginTop: 20 }}>
            <span>!</span>
            <span>
              {error === "locked"
                ? "Too many attempts. Wait 15 minutes, then try again."
                : "Wrong username or password. Try again."}
            </span>
          </div>
        )}

        <form action={loginAction} className="auth-form">
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" name="username" className="input" autoComplete="username" required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
          </div>
          <button type="submit" className="btn btn-primary btn-block">Sign in</button>
        </form>

        <div className="auth-foot">
          <Link href="/">← Back to the public site</Link>
        </div>
      </div>
    </div>
  );
}
