import CopyGuard from "@/components/copy-guard";
import "../console.css";

// The console is client-side tools on a static shell — prerender it.
export const revalidate = 3600;

/**
 * The tools live in their own world: no masthead, no ticker, no footer.
 * Just a dark console with a live cursor.
 */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CopyGuard />
      <div className="no-select">{children}</div>
    </>
  );
}
