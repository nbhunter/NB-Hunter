import { getProfile, type Profile } from "@/lib/queries";
import { saveProfileAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

const TEXT_FIELDS: { name: keyof Profile; label: string; help?: string; span?: boolean }[] = [
  { name: "brand", label: "Site brand", help: "Shown in the header and footer." },
  { name: "full_name", label: "Full name" },
  { name: "headline", label: "Headline", help: "Small line under the brand. e.g. Student · Builder · Founder" },
  { name: "location", label: "Location" },
  { name: "email", label: "Public email" },
  { name: "phone", label: "Phone (optional)" },
  { name: "avatar_url", label: "Avatar image URL", help: "Leave empty to show initials." },
  { name: "resume_url", label: "CV link", help: "Defaults to /cv" },
  { name: "github", label: "GitHub URL" },
  { name: "linkedin", label: "LinkedIn URL" },
  { name: "facebook", label: "Facebook URL" },
  { name: "x_url", label: "X / Twitter URL" },
  { name: "website", label: "Website URL" },
];

export default async function ProfileAdmin() {
  const p = await getProfile();

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="admin-crumbs">Site</div>
          <h1>Site &amp; profile</h1>
          <p>Everything in this form appears on the public site. Markdown is supported in long fields.</p>
        </div>
      </div>

      <form action={saveProfileAction} className="stack-lg">
        <div className="panel">
          <div className="panel-head">
            <h2>Identity</h2>
          </div>
          <div className="panel-body form-grid">
            {TEXT_FIELDS.map((f) => (
              <div className="field" key={f.name}>
                <label htmlFor={f.name}>{f.label}</label>
                <input id={f.name} name={f.name} className="input" defaultValue={String(p[f.name] ?? "")} />
                {f.help && <span className="help">{f.help}</span>}
              </div>
            ))}
            <div className="field full">
              <label htmlFor="tagline">Tagline</label>
              <textarea id="tagline" name="tagline" className="textarea" defaultValue={p.tagline} style={{ minHeight: 80 }} />
              <span className="help">Used on the homepage hero and in the SEO description.</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Homepage copy</h2>
          </div>
          <div className="panel-body form-grid">
            <div className="field full">
              <label htmlFor="now">“Right now” strip</label>
              <textarea id="now" name="now" className="textarea" defaultValue={p.now} />
              <span className="help">One or two sentences about what you are doing this month.</span>
            </div>
            <div className="field full">
              <label htmlFor="bio">Bio (Markdown)</label>
              <textarea id="bio" name="bio" className="textarea textarea-markdown" defaultValue={p.bio} />
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Studio</h2>
          </div>
          <div className="panel-body form-grid">
            <div className="field">
              <label htmlFor="company_name">Company name</label>
              <input id="company_name" name="company_name" className="input" defaultValue={p.company_name} />
            </div>
            <div className="field">
              <label htmlFor="company_status">Status line</label>
              <input id="company_status" name="company_status" className="input" defaultValue={p.company_status} />
              <span className="help">e.g. In planning, Private beta, Open for work</span>
            </div>
            <div className="field full">
              <label htmlFor="company_tagline">Company tagline</label>
              <input id="company_tagline" name="company_tagline" className="input" defaultValue={p.company_tagline} />
            </div>
            <div className="field full">
              <label htmlFor="company_vision">Vision (Markdown)</label>
              <textarea
                id="company_vision"
                name="company_vision"
                className="textarea textarea-markdown"
                defaultValue={p.company_vision}
                style={{ minHeight: 220 }}
              />
            </div>
          </div>
        </div>

        <div className="row-between wrap">
          <span className="form-note">The whole site is regenerated on save.</span>
          <button type="submit" className="btn btn-primary">Save profile</button>
        </div>
      </form>
    </>
  );
}
