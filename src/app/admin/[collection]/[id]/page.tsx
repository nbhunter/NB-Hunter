import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/admin/delete-button";
import { FieldControl } from "@/components/admin/fields";
import { all, get } from "@/lib/db";
import { getCollection } from "@/lib/collections";
import { reorderAction, saveItemAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CollectionEdit({
  params,
}: {
  params: Promise<{ collection: string; id: string }>;
}) {
  const { collection: slug, id } = await params;
  const coll = getCollection(slug);
  const rowId = Number(id);
  if (!coll || !Number.isFinite(rowId)) notFound();

  const row = await get<Record<string, string | number>>(`SELECT * FROM ${coll.table} WHERE id = ?`, rowId);
  if (!row) notFound();

  const publicHref =
    coll.slug === "notes" ? `/notes/${row.slug}` : coll.slug === "projects" ? `/projects/${row.slug}` : null;

  const siblings = await all<{ id: number }>(`SELECT id FROM ${coll.table} ORDER BY ${coll.orderBy}`);
  const position = siblings.findIndex((s) => s.id === rowId) + 1;

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">
            <Link href="/admin">Admin</Link> / <Link href={`/admin/${coll.slug}`}>{coll.label}</Link> / Edit
          </div>
          <h1>{String(row[coll.titleField] || "Untitled")}</h1>
          <p>
            Created {formatDate(String(row.created_at || ""))} · position {position} of {siblings.length}
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {publicHref && (
            <Link href={publicHref} target="_blank" className="btn btn-ghost btn-sm">
              View on site ↗
            </Link>
          )}
          <Link href={`/admin/${coll.slug}`} className="btn btn-ghost btn-sm">
            ← Back to list
          </Link>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Edit {coll.singular.toLowerCase()}</h2>
          <div className="row" style={{ gap: 6 }}>
            {["up", "down"].map((dir) => (
              <form key={dir} action={reorderAction}>
                <input type="hidden" name="__collection" value={coll.slug} />
                <input type="hidden" name="__id" value={rowId} />
                <input type="hidden" name="direction" value={dir} />
                <button type="submit" className="btn btn-ghost btn-sm" aria-label={`Move ${dir}`}>
                  {dir === "up" ? "↑" : "↓"}
                </button>
              </form>
            ))}
          </div>
        </div>

        <div className="panel-body">
          <form action={saveItemAction} className="form-grid">
            <input type="hidden" name="__collection" value={coll.slug} />
            <input type="hidden" name="__id" value={rowId} />
            {coll.fields.map((f) => (
              <FieldControl key={f.name} field={f} value={row[f.name]} />
            ))}

            <div className="full row-between wrap" style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 6 }}>
              <span className="form-note">Changes appear on the public site immediately after saving.</span>
              <div className="row" style={{ gap: 8 }}>
                <DeleteButton collection={coll.slug} id={rowId} label="Delete" small={false} />
                <button type="submit" className="btn btn-primary">Save changes</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
