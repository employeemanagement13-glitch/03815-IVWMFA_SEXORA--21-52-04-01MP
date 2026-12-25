"use client";
import { Smooth, motion, smoothItem } from "@/Components/admin/Motion";

import { useAdmin, PageHeader, api } from "@/Components/admin/ui";
import FileDrop from "@/Components/admin/FileDrop";
import { uploadDocument } from "@/Components/admin/upload";
import React, { useEffect, useState } from "react";
import { publicationHref, publicationNames } from "@/lib/publicationUrl";
import { Search, Plus, Trash2, Edit2, X, Download, FileText } from "lucide-react";

type Publication = {
  id: string;
  title: string;
  description: string;
  banner_image: string;
  file_path: string;
  created_at: string;
};

// ---- Styled form sub-components ----
const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/80 mb-1.5">{children}</label>
);

const FormInput = ({
  label,
  value,
  onChange,
  placeholder = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) => (
  <div className="flex flex-col gap-1 w-full">
    <FieldLabel>{label}</FieldLabel>
    <input
      type="text"
      className="border border-line p-2.5 rounded-lg w-full bg-surface text-ink placeholder-ink/40 focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all text-sm shadow-sm"
      value={value || ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

const FormTextarea = ({
  label,
  value,
  onChange,
  placeholder = "",
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) => (
  <div className="flex flex-col gap-1 w-full">
    <FieldLabel>{label}</FieldLabel>
    <textarea
      className="border border-line p-2.5 rounded-lg w-full bg-surface text-ink placeholder-ink/40 focus:border-brand focus:ring-1 focus:ring-brand outline-none resize-y transition-all text-sm leading-relaxed shadow-sm"
      value={value || ""}
      placeholder={placeholder}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export default function AdminPublicationsPage() {
  const { toast, confirm: askConfirm } = useAdmin();
  const notify = (msg: string) => toast(msg, /^(saved|success|deleted)/i.test(msg) ? "success" : "error");
  const [publications, setPublications] = useState<Publication[]>([]);
  const [search, setSearch] = useState("");

  // form state
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  // progress (optional)
  const [uploadProgress, setUploadProgress] = useState(0);

  async function fetchPublications() {
    const r = await api<Publication[]>("/api/admins/publications", { cache: "no-store" });
    if (r.ok && Array.isArray(r.data)) setPublications(r.data);
    else toast(r.error || "Could not load publications.", "error");
  }

  useEffect(() => {
    fetchPublications();
  }, []);

  function openAdd() {
    setIsEdit(false);
    setEditingId(null);
    setTitle("");
    setDescription("");
    setBannerFile(null);
    setPdfFile(null);
    setBannerPreview(null);
    setOpen(true);
  }

  function openEdit(pub: Publication) {
    setIsEdit(true);
    setEditingId(pub.id);
    setTitle(pub.title);
    setDescription(pub.description);
    setBannerFile(null);
    setPdfFile(null);
    setBannerPreview(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/publication-images/${pub.banner_image}`
    );
    setOpen(true);
  }

  async function submitForm() {
    if (uploadProgress > 0) return; // already saving
    if (!title.trim() || !description.trim()) {
      notify("Title & description required");
      return;
    }
    if (!bannerFile && !isEdit) {
      notify("Banner image is required for new publication");
      return;
    }
    if (!bannerFile && !bannerPreview) {
      notify("Add a banner image");
      return;
    }
    if (!pdfFile && !isEdit) {
      notify("PDF file is required for new publication");
      return;
    }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description);
    fd.append("isEdit", String(isEdit));
    if (isEdit && editingId) fd.append("id", editingId);
    setUploadProgress(10);
    try {
      if (bannerFile) fd.append("bannerPath", await uploadDocument(bannerFile, "publication-banner"));
      setUploadProgress(40);
      if (pdfFile) fd.append("pdfPath", await uploadDocument(pdfFile, "publication-pdf"));
      setUploadProgress(80);
    } catch (e: any) {
      setUploadProgress(0);
      notify(e?.message || "Upload failed");
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admins/publications");
    xhr.setRequestHeader("Accept", "application/json");
    xhr.onload = async () => {
      setUploadProgress(0);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        if (res.success) {
          notify("Saved successfully");
          setOpen(false);
          fetchPublications();
        } else {
          notify("Server error: " + (res.error || "Unknown"));
          console.error(res);
        }
      } else {
        let reason = xhr.statusText;
        try {
          reason = JSON.parse(xhr.responseText).error || reason;
        } catch {}
        notify("Save failed: " + reason);
      }
    };
    xhr.onerror = () => {
      setUploadProgress(0);
      notify("Upload request failed");
    };
    xhr.send(fd);
  }

  async function handleDelete(pub: Publication) {
    if (!(await askConfirm({ title: "Delete this publication?", text: "This cannot be undone.", confirmLabel: "Delete", danger: true }))) return;
    const resp = await fetch("/api/admins/publications-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pub.id }),
    });
    const json = await resp.json();
    if (json.success) {
      fetchPublications();
    } else {
      notify("Delete failed: " + (json.error || ""));
    }
  }

  const filteredPublications = publications.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="adminSearchbar">
      <PageHeader
        title="Publications"
        subtitle="Papers and reports shown on the public Publications page."
        actions={
          <button onClick={openAdd} className="buttonstyles flex items-center gap-2 text-sm">
            <Plus size={16} /> Add publication
          </button>
        }
      />

      {/* Top Bar */}
      <div className="adminSearchbarParent">
        <div className="searchparent">
          <Search size={16} className="text-ink/60 shrink-0" />
          <input
            placeholder="Search publications by title..."
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-xs text-ink/70 font-medium px-2">
          Showing {filteredPublications.length} of {publications.length}
        </span>
      </div>

      {/* Publications List */}
      <div className="admin-list">
        {filteredPublications.length === 0 ? (
          <div className="text-center text-ink/70 py-16 bg-soft border border-line rounded-xl">
            No publications found matching your search.
          </div>
        ) : (
          <Smooth>{filteredPublications.map((p) => (
            <motion.div
              key={p.id}
              {...smoothItem}
              className="admin-row"
            >
              <div className="flex items-center gap-4 min-w-0">
                {/* Banner thumbnail */}
                <div className="shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-surface border border-line flex items-center justify-center shadow-sm">
                  {p.banner_image ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/publication-images/${p.banner_image}`}
                      alt={p.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <FileText size={20} className="text-ink/40" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-ink text-base truncate">{p.title}</div>
                  <div className="text-sm text-ink/75 mt-0.5 line-clamp-1">{p.description}</div>
                  <div className="text-xs text-ink/60 mt-1">
                    {new Date(p.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  className="px-3.5 py-1.5 rounded-lg border border-line hover:border-brand text-ink hover:text-brand-ink bg-surface transition-colors text-xs font-medium flex items-center gap-1.5 shadow-sm"
                  onClick={() => openEdit(p)}
                >
                  <Edit2 size={13} /> Edit
                </button>
                <a
                  href={publicationHref(publicationNames(publications).get(String(p.id))!)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg border border-brand/30 bg-brand/10 text-brand-ink hover:bg-brand hover:text-white transition-all text-xs font-medium flex items-center gap-1.5 shadow-sm"
                >
                  <Download size={13} /> PDF
                </a>
                <button
                  className="px-3.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:!bg-red-500/10 hover:border-red-300 transition-colors text-xs font-medium flex items-center gap-1.5 shadow-sm"
                  onClick={() => handleDelete(p)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </motion.div>
          ))}</Smooth>
        )}
      </div>

      {/* Add/Edit Modal */}
      {open && (
        <div className="admin-overlay">
          <div className="admin-drawer max-w-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-line sticky top-0 bg-surface/95 backdrop-blur-md z-10">
              <h2 className="text-lg font-bold text-ink">
                {isEdit ? "Edit Publication" : "Add New Publication"}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-ink/60 hover:text-ink p-1.5 rounded-lg hover:bg-soft transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form Body */}
            <div className="p-6 space-y-5">
              <FormInput
                label="Title *"
                value={title}
                onChange={setTitle}
                placeholder="Publication title"
              />
              <FormTextarea
                label="Description *"
                value={description}
                onChange={setDescription}
                placeholder="Brief description of this publication"
                rows={3}
              />

              {/* Banner Image */}
              <div className="border border-line rounded-xl p-4 space-y-3 bg-soft">
                <p className="text-sm font-semibold text-ink">Banner Image{!isEdit && " *"}</p>
                <div>
                  <FileDrop
                    accept="image/*"
                    value={bannerFile ?? bannerPreview}
                    onRemove={() => {
                      setBannerFile(null);
                      setBannerPreview(null);
                    }}
                    title="Drag and drop the banner image here"
                    onFile={(f) => {
                      setBannerFile(f);
                      setBannerPreview(URL.createObjectURL(f));
                    }}
                  />
                  {isEdit && (
                    <p className="text-xs text-ink/60 mt-1.5">Leave empty to keep current image</p>
                  )}
                </div>
              </div>

              {/* PDF Upload */}
              <div className="border border-line rounded-xl p-4 space-y-3 bg-soft">
                <p className="text-sm font-semibold text-ink">Publication PDF{!isEdit && " *"}</p>
                <div>
                  {isEdit && editingId && publicationNames(publications).get(String(editingId)) && (
                    <a href={publicationHref(publicationNames(publications).get(String(editingId))!)} target="_blank" rel="noopener noreferrer" className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink hover:underline">
                      <FileText size={15} /> View the current PDF
                    </a>
                  )}
                  <FileDrop accept="application/pdf" title="Drag and drop the PDF here" value={pdfFile} onFile={(f) => setPdfFile(f)} onRemove={() => setPdfFile(null)} />
                  {isEdit && (
                    <p className="text-xs text-ink/60 mt-1.5">Leave empty to keep current PDF</p>
                  )}
                </div>
              </div>

              {/* Upload Progress */}
              {uploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-ink/70">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-line h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand rounded-full transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="admin-drawer-footer">
                <button
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-lg border border-line text-ink hover:bg-soft transition-colors cursor-pointer text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={submitForm}
                  className="buttonstyles px-6 py-2 text-sm font-medium"
                >
                  {isEdit ? "Update" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
