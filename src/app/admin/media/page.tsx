import CopyButton from "@/components/admin/copy-button";
import MediaUpload from "@/components/admin/media-upload";
import { all } from "@/lib/db";
import { deleteMediaAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

type MediaRow = {
  id: number;
  filename: string;
  mime: string;
  size: number;
  alt: string;
  created_at: string;
};

function prettySize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function MediaAdmin({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  const items = await all<MediaRow>(
    "SELECT id, filename, mime, size, alt, created_at FROM media ORDER BY id DESC"
  );
  const total = items.reduce((sum, item) => sum + (item.size || 0), 0);

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Content</div>
          <h1>Media</h1>
          <p>
            ছবি আপলোড করুন, তারপর নিচের URL কপি করে যেকোনো জায়গায় বসান — profile-এর avatar, project বা note-এর
            cover। ছবিগুলো ডেটাবেসেই থাকে, তাই Vercel-এ আলাদা স্টোরেজ লাগে না।
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {deleted && <span className="saved-pill">Deleted</span>}
          <span className="mono faint" style={{ fontSize: 11 }}>
            {items.length} files · {prettySize(total)}
          </span>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-body">
          <MediaUpload />
        </div>
      </div>

      {items.length ? (
        <div className="media-grid">
          {items.map((item) => (
            <figure key={item.id} className="media-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${item.id}`} alt={item.alt || item.filename} loading="lazy" />
              <figcaption>
                <div className="media-name" title={item.filename}>
                  {item.filename || `image-${item.id}`}
                </div>
                <div className="mono faint" style={{ fontSize: 10.5, letterSpacing: "0.08em" }}>
                  {prettySize(item.size)} · {formatDate(item.created_at)} · /media/{item.id}
                </div>
                <div className="media-actions">
                  <CopyButton value={`/media/${item.id}`} />
                  <CopyButton value={`${process.env.NEXT_PUBLIC_SITE_URL || "https://nbhunter.dpdns.org"}/media/${item.id}`} label="Full URL" />
                  <form
                    action={deleteMediaAction}
                    style={{ display: "inline" }}
                    className="media-delete"
                  >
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
              এখনো কোনো ছবি নেই — উপরে <strong>Upload a photo</strong> চেপে ফোনের গ্যালারি থেকে বেছে নিন।
            </p>
          </div>
        </div>
      )}
    </>
  );
}
