import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember } from "@/lib/member";
import { joinAction } from "@/lib/community-actions";
import "../../community.css";

export const metadata: Metadata = { title: "Join", robots: { index: false } };

const ERRORS: Record<string, string> = {
  username: "Username: 3–24 characters, letters, numbers, underscore.",
  password: "Password needs at least 8 characters.",
  match: "The two passwords do not match.",
  taken: "That username is taken. Try another.",
  slow: "Too many attempts. Wait a few minutes.",
};

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await currentMember()) redirect("/community");
  const { error } = await searchParams;

  return (
    <div className="auth-wrap">
      <form action={joinAction} className="auth-card">
        <div>
          <span className="kicker">
            <b>Community</b>
          </span>
          <h1>Join the room.</h1>
          <p>Pick a name, and you are in. No email needed.</p>
        </div>

        {error && <p className="alert-error">{ERRORS[error] || "Something went wrong."}</p>}

        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" className="input" autoComplete="username" required minLength={3} maxLength={24} />
        </div>
        <div className="field">
          <label htmlFor="name">Display name</label>
          <input id="name" name="name" className="input" maxLength={40} placeholder="Optional" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input" autoComplete="new-password" required minLength={8} />
        </div>
        <div className="field">
          <label htmlFor="confirm">Repeat password</label>
          <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" required minLength={8} />
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Create account
        </button>
        <p style={{ textAlign: "center" }}>
          Already here? <Link href="/signin">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
