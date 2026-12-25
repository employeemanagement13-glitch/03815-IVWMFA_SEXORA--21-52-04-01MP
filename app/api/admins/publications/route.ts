import { refreshSite } from "@/lib/refreshSite";
import { requireAdmin } from "@/lib/adminAuth";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { checkUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { data, error } = await supabaseAdmin.from("publications").select("*").order("created_at", { ascending: false });
  if (error) {
    console.error("GET publications", error.message);
    return NextResponse.json({ success: false, error: "Could not load publications" }, { status: 500 });
  }
  return NextResponse.json({ success: true, data });
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const formData = await req.formData();

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const isEdit = formData.get("isEdit") === "true";
  const id = (formData.get("id") as string) || null;


  // basic validation
  if (!title || !description) {
    return NextResponse.json({ success: false, error: "Title and description required" }, { status: 400 });
  }

  if (isEdit && !id) {
    return NextResponse.json({ success: false, error: "id is required for edit" }, { status: 400 });
  }

  // The files are already in storage. Check what they really are.
  let bannerPath: string | null;
  let pdfPath: string | null;
  try {
    bannerPath = await checkUpload(formData.get("bannerPath"), "publication-banner");
    pdfPath = await checkUpload(formData.get("pdfPath"), "publication-pdf");
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400 });
  }
  // A new publication needs both; an edit may keep what it has.
  if (!isEdit && (!bannerPath || !pdfPath)) {
    return NextResponse.json({ success: false, error: "Banner image and PDF file are required" }, { status: 400 });
  }

  if (isEdit) {
    // Fetch old record
    const { data: old, error: fetchErr } = await supabaseAdmin
      .from("publications")
      .select("*")
      .eq("id", id)
      .single();
    if (fetchErr || !old) {
      return NextResponse.json({ success: false, error: "Publication not found" }, { status: 404 });
    }

    // If new files uploaded — delete old ones
    if (bannerPath && old.banner_image) {
      await supabaseAdmin
        .storage
        .from("publication-images")
        .remove([old.banner_image])
        .catch(() => {});
    }
    if (pdfPath && old.file_path) {
      await supabaseAdmin
        .storage
        .from("publication-files")
        .remove([old.file_path])
        .catch(() => {});
    }

    // Build update object
    const updateObj: any = {
      title,
      description,
    };
    if (bannerPath) updateObj.banner_image = bannerPath;
    if (pdfPath) updateObj.file_path = pdfPath;

    // Perform update
    const { data: updated, error: dbErr } = await supabaseAdmin
      .from("publications")
      .update(updateObj)
      .eq("id", id)
      .select()
      .single();

    if (dbErr) {
      console.error("DB update error:", dbErr);
      return NextResponse.json({ success: false, error: "Failed to update publication" }, { status: 500 });
    }

    refreshSite();
    return NextResponse.json({ success: true, publication: updated });
  } else {
    // New insertion
    const { data, error: dbErr } = await supabaseAdmin
      .from("publications")
      .insert({
        title,
        description,
        banner_image: bannerPath!,
        file_path: pdfPath!,
      })
      .select()
      .single();

    if (dbErr) {
      console.error("DB insert error:", dbErr);
      return NextResponse.json({ success: false, error: "Failed to create publication" }, { status: 500 });
    }

    refreshSite();
    return NextResponse.json({ success: true, publication: data });
  }
}
