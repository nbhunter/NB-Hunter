import CopyGuard from "@/components/copy-guard";

export const dynamic = "force-dynamic";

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
