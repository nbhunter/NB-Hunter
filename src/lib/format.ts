export function formatDate(value?: string, opts: Intl.DateTimeFormatOptions = {}): string {
  if (!value) return "";
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function initials(name: string): string {
  const words = String(name || "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "NB";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function statusTone(status: string): "accent" | "mint" | "amber" | "plain" {
  switch ((status || "").toLowerCase()) {
    case "live":
      return "mint";
    case "building":
      return "accent";
    case "planned":
      return "amber";
    default:
      return "plain";
  }
}

export function statusLabel(status: string): string {
  switch ((status || "").toLowerCase()) {
    case "live":
      return "Live";
    case "building":
      return "Building";
    case "planned":
      return "Planned";
    case "archived":
      return "Archived";
    default:
      return status || "—";
  }
}

export function categoryLabel(category: string): string {
  const map: Record<string, string> = {
    academic: "Academic",
    personal: "Personal",
    company: "Studio",
  };
  return map[category] || category;
}

export function yearRange(start?: string, end?: string): string {
  if (start && end) return `${start} — ${end}`;
  return start || end || "";
}

/**
 * Short mark for logos/avatars.
 * "NB Hunter" -> "NB" · "Nurul Bashar" -> "NB" · "Studio" -> "ST"
 */
export function brandMark(name: string): string {
  const words = String(name || "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "NB";
  if (words[0].length <= 3) return words[0].toUpperCase();
  return initials(name);
}
