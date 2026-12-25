// Friendly, stable addresses for publication files: /publications/<title>.<extension>

type Row = { id: string; title: string; file_path: string; created_at: string };

const slugify = (title: string) =>
  title.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Map of publication id to file name. Two publications with the same title get -2, -3 (oldest keeps the plain name). */
export function publicationNames(rows: Row[]): Map<string, string> {
  const used = new Set<string>();
  const out = new Map<string, string>();
  for (const r of [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const ext = (r.file_path.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
    const base = slugify(r.title) || String(r.id);
    let name = `${base}.${ext}`;
    for (let i = 2; used.has(name); i++) name = `${base}-${i}.${ext}`;
    used.add(name);
    out.set(String(r.id), name);
  }
  return out;
}

export const publicationHref = (name: string) => `/publications/${encodeURIComponent(name)}`;
