import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/admin/delete-button";
import { FieldControl } from "@/components/admin/fields";
import { all } from "@/lib/db";
import { getCollection } from "@/lib/collections";
import { saveItemAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const META_FIELDS = ["category", "status", "year", "start_year", "published", "visible", "issuer", "kind", "level"];

export default async function CollectionList({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { collection: slug } = await params;
  const { saved, deleted } = await searchParams;
  const coll = getCollection(slug);
  if (!coll) notFound();

  const rows = await all<Record<string, string | number>>(`SELECT * FROM ${coll.table} ORDER BY ${coll.orderBy}`);
  const metaFields = META_FIELDS.filter((name) => coll.fields.some((f) => f.name === name)).slice(0, 3);

  const displayValue = (row: Record<string, string | number>, name: string) => {
    const field = coll.fields.find((f) => f.name === name)!;
    const raw = row[name];
    if (field.type === "checkbox") return raw ? "yes" : "no";
    if (field.type === "select") return field.options?.find((o) => o.value === String(raw))?.label || String(raw ?? "");
    return String(raw ?? "");
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Content</div>
          <h1>{coll.label}</h1>
          <p>{coll.description}</p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {saved && <span className="saved-pill">✓ Saved</span>}
          {deleted && <span className="saved-pill">Deleted</span>}
          {coll.publicPath && (
            <Link href={coll.publicPath} target="_blank" className="btn btn-ghost btn-sm">
              Public page ↗
            </Link>
          )}
        </div>
      </div>

      <details className="new-panel">
        <summary>Add a new {coll.singular.toLowerCase()}</summary>
        <div className="panel-body">
          <form action={saveItemAction} className="form-grid">
            <input type="hidden" name="__collection" value={coll.slug} />
            {coll.fields.map((f) => (
              <FieldControl
                key={f.name}
                field={f}
                value={
                  f.name === "published" || f.name === "visible" || f.name === "featured"
                    ? 1
                    : f.type === "number"
                      ? 0
                      : f.type === "select"
                        ? f.options?.[0]?.value
                        : f.name === "level"
                          ? 60
                          : ""
                }
              />
            ))}
            <div className="full row-between wrap">
              <span className="form-note">Saved straight to the database — no publish step.</span>
              <button type="submit" className="btn btn-primary">
                Create {coll.singular.toLowerCase()}
              </button>
            </div>
          </form>
        </div>
      </details>

      <div className="panel">
        <div className="panel-head">
          <h2>
            {rows.length} {rows.length === 1 ? coll.singular.toLowerCase() : coll.label.toLowerCase()}
          </h2>
          <span className="mono faint" style={{ fontSize: 10.5 }}>table: {coll.table}</span>
        </div>
        <div className="panel-body-flush table-wrap">
          {rows.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  {metaFields.map((m) => (
                    <th key={m}>{coll.fields.find((f) => f.name === m)?.label}</th>
                  ))}
                  <th>Updated</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const id = Number(row.id);
                  const publicHref =
                    coll.slug === "notes"
                      ? `/notes/${row.slug}`
                      : coll.slug === "projects"
                        ? `/projects/${row.slug}`
                        : null;
                  return (
                    <tr key={id}>
                      <td>
                        <div className="cell-title">
                          {String(row[coll.titleField] || "Untitled")}
                        </div>
                        {coll.subtitleField && row[coll.subtitleField] ? (
                          <div className="faint" style={{ fontSize: 11.5 }}>
                            {String(row[coll.subtitleField])}
                          </div>
                        ) : null}
                      </td>
                      {metaFields.map((m) => (
                        <td key={m}>
                          {m === "published" || m === "visible" ? (
                            <span className={`badge ${row[m] ? "badge-mint" : "badge-amber"}`}>
                              {row[m] ? (m === "published" ? "Published" : "Visible") : m === "published" ? "Draft" : "Hidden"}
                            </span>
                          ) : (
                            displayValue(row, m)
                          )}
                        </td>
                      ))}
                      <td className="mono faint" style={{ fontSize: 11.5 }}>
                        {formatDate(String(row.updated_at || row.created_at || ""))}
                      </td>
                      <td className="cell-actions-cell">
                        <div className="cell-actions">
                          {publicHref && (
                            <Link href={publicHref} target="_blank" className="btn btn-ghost btn-sm">
                              View
                            </Link>
                          )}
                          <Link href={`/admin/${coll.slug}/${id}`} className="btn btn-sm">
                            Edit
                          </Link>
                          <DeleteButton collection={coll.slug} id={id} label="Delete" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="empty" style={{ margin: 18 }}>
              Nothing here yet. Use “Add a new {coll.singular.toLowerCase()}” above.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
