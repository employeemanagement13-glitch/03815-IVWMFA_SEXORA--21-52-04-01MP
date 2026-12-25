import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { isPageEnabled } from "@/lib/siteSettings";
import { publicationNames } from "@/lib/publicationUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });

/** Serves a publication under its title. Only files listed in the publications table can be reached. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await isPageEnabled("publications"))) return notFound();
  const { file } = await params;
  let wanted = file;
  try {
    wanted = decodeURIComponent(file);
  } catch {}

  const { data } = await supabaseAdmin.from("publications").select("id, title, file_path, created_at");
  const names = publicationNames(data ?? []);
  const row = (data ?? []).find((r) => names.get(String(r.id)) === wanted);
  // The path always comes from the database, never from the address.
  if (!row || !/\.pdf$/i.test(row.file_path)) return notFound();

  const { data: blob, error } = await supabaseAdmin.storage.from("publication-files").download(row.file_path);
  if (error || !blob) return notFound();

  return new Response(blob.stream(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(blob.size),
      "Content-Disposition": `inline; filename="publication.pdf"; filename*=UTF-8''${encodeURIComponent(wanted)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
