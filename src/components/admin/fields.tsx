import type { FieldDef } from "@/lib/collections";
import { parseTags } from "@/lib/db";

export function FieldControl({ field, value }: { field: FieldDef; value?: string | number | null }) {
  const id = `f_${field.name}`;
  const v = value ?? "";

  if (field.type === "checkbox") {
    return (
      <div className={field.full ? "full" : ""}>
        <label className="checkbox-row" htmlFor={id}>
          <input id={id} type="checkbox" name={field.name} defaultChecked={Number(v) === 1} />
          {field.label}
        </label>
        {field.help && <div className="help" style={{ marginTop: 4 }}>{field.help}</div>}
      </div>
    );
  }

  const control = (() => {
    switch (field.type) {
      case "textarea":
        return <textarea id={id} name={field.name} className="textarea" defaultValue={String(v)} placeholder={field.placeholder} required={field.required} />;
      case "markdown":
        return (
          <>
            <textarea
              id={id}
              name={field.name}
              className="textarea textarea-markdown"
              defaultValue={String(v)}
              placeholder={field.placeholder || "## Heading\n\nWrite in Markdown. **Bold**, *italic*, `code`, lists and links all work."}
              required={field.required}
            />
            <div className="md-toolbar">
              <span># heading</span>
              <span>**bold**</span>
              <span>- list</span>
              <span>`code`</span>
              <span>[link](https://…)</span>
            </div>
          </>
        );
      case "number":
        return <input id={id} type="number" name={field.name} className="input" defaultValue={String(v)} />;
      case "url":
        return <input id={id} type="url" name={field.name} className="input" defaultValue={String(v)} placeholder="https://…" />;
      case "tags":
        return <input id={id} type="text" name={field.name} className="input" defaultValue={parseTags(String(v)).join(", ")} placeholder="design, nextjs, notes" />;
      case "select":
        return (
          <select id={id} name={field.name} className="select" defaultValue={String(v)}>
            {(field.options ?? []).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <input
            id={id}
            type="text"
            name={field.name}
            className="input"
            defaultValue={String(v)}
            placeholder={field.placeholder}
            required={field.required}
          />
        );
    }
  })();

  return (
    <div className={`field ${field.full || field.type === "markdown" || field.type === "textarea" ? "full" : ""}`}>
      <label htmlFor={id}>{field.label}</label>
      {control}
      {field.help && <span className="help">{field.help}</span>}
    </div>
  );
}
