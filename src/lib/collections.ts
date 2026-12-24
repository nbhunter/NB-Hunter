export type FieldType =
  | "text"
  | "textarea"
  | "markdown"
  | "number"
  | "url"
  | "tags"
  | "checkbox"
  | "select";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
};

export type Collection = {
  slug: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  icon: string;
  fields: FieldDef[];
  orderBy: string;
  titleField: string;
  subtitleField?: string;
  publicPath?: string;
  slugField?: string;
};

const statusOptions = [
  { value: "live", label: "Live" },
  { value: "building", label: "Building" },
  { value: "planned", label: "Planned" },
  { value: "archived", label: "Archived" },
];

export const collections: Collection[] = [
  {
    slug: "notes",
    table: "notes",
    label: "Writing",
    singular: "Note",
    description: "Academic write-ups, personal logs and company thinking.",
    icon: "✎",
    orderBy: "COALESCE(published_at, created_at) DESC, id DESC",
    titleField: "title",
    subtitleField: "category",
    publicPath: "/notes",
    slugField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true },
      {
        name: "slug",
        label: "URL slug",
        type: "text",
        help: "Leave blank to generate it from the title.",
        placeholder: "my-note-title",
      },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "academic", label: "Academic" },
          { value: "personal", label: "Personal" },
          { value: "build", label: "Build" },
        ],
      },
      {
        name: "published_at",
        label: "Publish date",
        type: "text",
        placeholder: "2026-12-20",
        help: "YYYY-MM-DD (a time is optional).",
      },
      {
        name: "cover_url",
        label: "Cover image",
        type: "text",
        full: true,
        help: "Media পেজ থেকে আপলোড করে URL কপি করুন (যেমন /media/3), অথবা যেকোনো https ছবির লিংক দিন।",
        placeholder: "/media/3",
      },
      { name: "excerpt", label: "Excerpt", type: "textarea", full: true, help: "Shown on cards and in search results." },
      { name: "body", label: "Body (Markdown)", type: "markdown", full: true },
      { name: "tags", label: "Tags", type: "tags", help: "Comma separated." },
      { name: "published", label: "Published", type: "checkbox", help: "Uncheck to keep it as a private draft." },
    ],
  },
  {
    slug: "education",
    table: "education",
    label: "Education",
    singular: "Degree",
    description: "Schools, colleges, universities and results.",
    icon: "🎓",
    orderBy: "sort ASC, id ASC",
    titleField: "institution",
    subtitleField: "degree",
    publicPath: "/academics",
    fields: [
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "degree", label: "Degree / certificate", type: "text" },
      { name: "field", label: "Field of study", type: "text" },
      { name: "start_year", label: "Start year", type: "text", placeholder: "2024" },
      { name: "end_year", label: "End year", type: "text", placeholder: "2028 or Present" },
      { name: "grade", label: "Result", type: "text", placeholder: "CGPA 3.62 / 4.00" },
      { name: "description", label: "Highlights", type: "textarea", full: true },
      { name: "sort", label: "Order", type: "number" },
      { name: "visible", label: "Show publicly", type: "checkbox" },
    ],
  },
  {
    slug: "certifications",
    table: "certifications",
    label: "Certificates",
    singular: "Certificate",
    description: "Courses, credentials and competition results.",
    icon: "✦",
    orderBy: "sort ASC, id DESC",
    titleField: "title",
    subtitleField: "issuer",
    publicPath: "/academics",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text" },
      { name: "year", label: "Year", type: "text" },
      { name: "credential_id", label: "Credential ID", type: "text" },
      { name: "url", label: "Verification URL", type: "url" },
      { name: "sort", label: "Order", type: "number" },
    ],
  },
  {
    slug: "skills",
    table: "skills",
    label: "Skills",
    singular: "Skill",
    description: "Grouped by area, rendered as a proficiency list.",
    icon: "◈",
    orderBy: "sort ASC, id ASC",
    titleField: "name",
    subtitleField: "category",
    publicPath: "/academics",
    fields: [
      { name: "name", label: "Skill", type: "text", required: true },
      { name: "category", label: "Category", type: "text", placeholder: "Engineering" },
      { name: "level", label: "Level (0–100)", type: "number" },
      { name: "sort", label: "Order", type: "number" },
    ],
  },
];

export function getCollection(slug: string): Collection | undefined {
  return collections.find((c) => c.slug === slug);
}

export function slugify(input: string): string {
  return String(input)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/^-|-$/g, "") || "item";
}
