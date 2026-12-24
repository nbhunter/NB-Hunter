import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember } from "@/lib/member";
import { signinAction } from "@/lib/community-actions";
import "../../community.css";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const ERRORS: Record<string, string> = {
  bad: "Wrong username or password.",
  slow: "Too many attempts. Wait a few minutes.",
};

export default async function SigninPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await currentMember()) redirect("/community");
  const { error } = await searchParams;

  return (
    <div className="auth-wrap">
      <form action={signinAction} className="auth-card">
        <div>
          <span className="kicker">
            <b>Community</b>
          </span>
          <h1>Welcome back.</h1>
        </div>

        {error && <p className="alert-error">{ERRORS[error] || "Something went wrong."}</p>}

        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" className="input" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Sign in
        </button>
        <p style={{ textAlign: "center" }}>
          New here? <Link href="/join">Join</Link>
        </p>
      </form>
    </div>
  );
}
