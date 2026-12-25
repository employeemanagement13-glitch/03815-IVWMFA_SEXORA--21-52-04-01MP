import { refreshSite } from "@/lib/refreshSite";
import { requireAdmin } from "@/lib/adminAuth";
// /app/api/admin/blogs/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { checkUpload } from "@/lib/uploads";

export const runtime = "nodejs";  // ensure Node.js runtime

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const formData = await req.formData();

    const isEdit = formData.get("isEdit") === "true";
    const id = (formData.get("id") as string) || null;

    const title = (formData.get("title") as string)?.trim();
    const description = (formData.get("description") as string)?.trim();
    const type = (formData.get("type") as string)?.trim();
    if (!title || !description) {
      return NextResponse.json({ success: false, error: "Title and description required" }, { status: 400 });
    }

    const contentJson = (formData.get("content") as string) || "[]";
    const contentArray: any[] = JSON.parse(contentJson);

    if (contentArray.length === 0) {
      return NextResponse.json({ success: false, error: "content cannot be empty" }, { status: 400 });
    }

    // The pictures are already in storage. Check them and record their paths.
    const bannerPath = await checkUpload(formData.get("bannerPath"), "blog-banner");
    if (!bannerPath && !isEdit) {
      return NextResponse.json({ success: false, error: "banner file required for new blog" }, { status: 400 });
    }
    for (let i = 0; i < contentArray.length; i++) {
      const path = await checkUpload(formData.get(`contentPath_${i}`), "blog-content");
      contentArray[i].referenceImage = path ?? (contentArray[i].referenceImage || "");
    }

    function generateSlug(text: string): string {
      return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    const customSlug = (formData.get("slug") as string)?.trim();
    const slug = customSlug || generateSlug(title);

    if (isEdit && id) {
      const { data: old } = await supabaseAdmin.from("blogs").select("*").eq("id", id).single();

      if (old) {
        // delete old banner if replaced
        if (bannerPath && old.banner_image) {
          await supabaseAdmin.storage.from("blog-images").remove([old.banner_image]).catch(() => {});
        }
        // delete replaced content images
        (old.content || []).forEach((c: any, idx: number) => {
          const newRef = contentArray[idx]?.referenceImage;
          if (c.referenceImage && newRef && c.referenceImage !== newRef) {
            supabaseAdmin.storage.from("blog-images").remove([c.referenceImage]).catch(() => {});
          }
        });
      }

      const { data: updated } = await supabaseAdmin.from("blogs")
        .update({
          title,
          slug: slug || old?.slug,
          description,
          type,
          banner_image: bannerPath || old?.banner_image,
          content: contentArray,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      refreshSite();
      return NextResponse.json({ success: true, blog: updated });
    } else {
      const { data: inserted } = await supabaseAdmin.from("blogs")
        .insert({
          title,
          slug,
          description,
          type,
          banner_image: bannerPath,
          content: contentArray,
        })
        .select()
        .single();

      refreshSite();
      return NextResponse.json({ success: true, blog: inserted });
    }
  } catch (err: any) {
    console.error("BLOG API ERROR:", err);
    return NextResponse.json({ success: false, error: err.message || "Unknown error" }, { status: 500 });
  }
}
