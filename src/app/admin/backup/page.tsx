import fs from "node:fs";
import path from "node:path";
import { all } from "@/lib/db";
import { collections } from "@/lib/collections";

export const dynamic = "force-dynamic";

export default function BackupPage() {
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), "data", "nbhunter.db");
  let size = "—";
  try {
    size = `${(fs.statSync(dbPath).size / 1024).toFixed(1)} KB`;
  } catch {
    size = "not created yet";
  }

  const rows = [
    { name: "notes", n: all("SELECT id FROM notes").length },
    { name: "projects", n: all("SELECT id FROM projects").length },
    { name: "education", n: all("SELECT id FROM education").length },
    { name: "certifications", n: all("SELECT id FROM certifications").length },
    { name: "skills", n: all("SELECT id FROM skills").length },
    { name: "services", n: all("SELECT id FROM services").length },
    { name: "milestones", n: all("SELECT id FROM milestones").length },
    { name: "messages", n: all("SELECT id FROM messages").length },
  ];

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Maintenance</div>
          <h1>Backup &amp; data</h1>
          <p>Everything you have written lives in one SQLite file. Download a JSON copy before any big change.</p>
        </div>
        <a href="/admin/backup/export" className="btn btn-primary btn-sm">
          Download JSON backup
        </a>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div className="panel">
          <div className="panel-head">
            <h2>Database</h2>
          </div>
          <div className="panel-body stack" style={{ gap: 12, fontSize: 13.5 }}>
            <div className="row-between">
              <span className="faint">File</span>
              <span className="mono" style={{ fontSize: 11.5 }}>{dbPath}</span>
            </div>
            <div className="row-between">
              <span className="faint">Size</span>
              <span>{size}</span>
            </div>
            <div className="row-between">
              <span className="faint">Engine</span>
              <span>SQLite (WAL)</span>
            </div>
            <div className="row-between">
              <span className="faint">Content types</span>
              <span>{collections.length}</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Row counts</h2>
          </div>
          <div className="panel-body stack" style={{ gap: 8, fontSize: 13.5 }}>
            {rows.map((r) => (
              <div key={r.name} className="row-between">
                <span className="faint mono" style={{ fontSize: 11.5 }}>{r.name}</span>
                <span>{r.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel mt-3">
        <div className="panel-head">
          <h2>How to back up on the server</h2>
        </div>
        <div className="panel-body">
          <pre
            className="mono"
            style={{
              margin: 0,
              padding: 16,
              background: "var(--bg-soft)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              fontSize: 12.5,
              overflowX: "auto",
              lineHeight: 1.7,
            }}
          >{`# copy the database somewhere safe
cp data/nbhunter.db ~/backups/nbhunter-$(date +%F).db

# or pull the JSON export
curl -b "nb_session=<your cookie>" \\
  https://nbhunter.2bd.net/admin/backup/export > backup.json`}</pre>
        </div>
      </div>
    </>
  );
}
