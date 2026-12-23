import CopyButton from "@/components/admin/copy-button";
import MediaUpload from "@/components/admin/media-upload";
import { all } from "@/lib/db";
import { deleteMediaAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";
import { kindOf, labelFor, labelForKind, prettyBytes, type MediaKind } from "@/lib/media";

export const dynamic = "force-dynamic";

type MediaRow = {
  id: number;
  filename: string;
  mime: string;
  size: number;
  alt: string;
  created_at: string;
};

const TABS: { key: string; label: string }[] = [
  { key: "all", label: "Everything" },
  { key: "image", label: "Images" },
  { key: "pdf", label: "PDF" },
  { key: "doc", label: "Documents" },
  { key: "sheet", label: "Sheets" },
  { key: "slide", label: "Slides" },
  { key: "video", label: "Video" },
  { key: "audio", label: "Audio" },
  { key: "archive", label: "Archives" },
];

function Preview({ item, kind }: { item: MediaRow; kind: MediaKind }) {
  const src = `/media/${item.id}`;
  if (kind === "image") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={item.alt || item.filename} loading="lazy" />;
  }
  if (kind === "video") {
    return (
      <video src={src} controls preload="metadata" playsInline className="media-video">
        <track kind="captions" />
      </video>
    );
  }
  if (kind === "audio") {
    return (
      <div className="media-audio">
        <span className="media-file-label">{labelFor(item.filename, item.mime)}</span>
        <audio src={src} controls preload="metadata" />
      </div>
    );
  }
  return (
    <div className="media-file" data-kind={kind}>
      <span className="media-file-label">{labelFor(item.filename, item.mime)}</span>
      <span className="media-file-hint">{labelForKind(kind)}</span>
    </div>
  );
}

export default async function MediaAdmin({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; type?: string }>;
}) {
  const { deleted, type } = await searchParams;
  const items = await all<MediaRow>(
    "SELECT id, filename, mime, size, alt, created_at FROM media ORDER BY id DESC"
  );
  const typed = items.map((item) => ({ ...item, kind: kindOf(item.mime, item.filename) }));
  const active = type && type !== "all" ? type : "all";
  const visible = active === "all" ? typed : typed.filter((item) => item.kind === active);
  const total = items.reduce((sum, item) => sum + (item.size || 0), 0);
  const counts = typed.reduce<Record<string, number>>((acc, item) => {
    acc[item.kind] = (acc[item.kind] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Content</div>
          <h1>Media</h1>
          <p>
            ছবি, PDF, ডকুমেন্ট, স্লাইড, ভিডিও, অডিও, ZIP — যেকোনো ফাইল এখানে রাখুন। নিচের URL কপি করে বসান:
            avatar, project বা note-এর cover, CV-র PDF, demo ভিডিও। ফাইলগুলো ডেটাবেসেই থাকে, তাই Vercel-এ আলাদা
            স্টোরেজ লাগে না।
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {deleted && <span className="saved-pill">Deleted</span>}
          <span className="mono faint" style={{ fontSize: 11 }}>
            {items.length} files · {prettyBytes(total)}
          </span>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-body">
          <MediaUpload />
        </div>
      </div>

      <div className="media-tabs" role="tablist" aria-label="Filter media">
        {TABS.map((tab) => {
          const count = tab.key === "all" ? items.length : counts[tab.key] || 0;
          return (
            <a
              key={tab.key}
              role="tab"
              aria-selected={active === tab.key}
              data-active={active === tab.key}
              className="media-tab"
              href={tab.key === "all" ? "/admin/media" : `/admin/media?type=${tab.key}`}
            >
              {tab.label}
              <span>{count}</span>
            </a>
          );
        })}
      </div>

      {visible.length ? (
        <div className="media-grid">
          {visible.map((item) => (
            <figure key={item.id} className="media-card" data-kind={item.kind}>
              <a className="media-thumb" href={`/media/${item.id}`} target="_blank" rel="noreferrer">
                <Preview item={item} kind={item.kind} />
              </a>
              <figcaption>
                <div className="media-name" title={item.filename}>
                  {item.filename || `file-${item.id}`}
                </div>
                <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.08em" }}>
                  {labelForKind(item.kind)} · {prettyBytes(item.size)} · {formatDate(item.created_at)} · /media/{item.id}
                </div>
                <div className="media-actions">
                  <CopyButton value={`/media/${item.id}`} />
                  <CopyButton
                    value={`${process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org"}/media/${item.id}`}
                    label="Full URL"
                  />
                  <a className="btn btn-ghost btn-sm" href={`/media/${item.id}`} target="_blank" rel="noreferrer">
                    Open
                  </a>
                  <a className="btn btn-ghost btn-sm" href={`/media/${item.id}?download=1`}>
                    Save
                  </a>
                  <form action={deleteMediaAction} style={{ display: "inline" }} className="media-delete">
                    <input type="hidden" name="id" value={item.id} />
                    <button type="submit" className="btn btn-danger btn-sm">
                      Delete
                    </button>
                  </form>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="panel">
          <div className="panel-body">
            <p className="faint" style={{ margin: 0 }}>
              {active === "all"
                ? "এখনো কিছু নেই — উপরে Choose files চেপে (বা ফাইল ড্র্যাগ করে) শুরু করুন।"
                : "এই ধরনের কোনো ফাইল এখনো আপলোড করা হয়নি।"}{" "}
              <a href="/admin/media">সব ফাইল দেখুন</a>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
