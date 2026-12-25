"use client";
import { Smooth, motion, smoothItem } from "@/Components/admin/Motion";

import { useAdmin, PageHeader } from "@/Components/admin/ui";
import FileDrop from "@/Components/admin/FileDrop";
import { uploadDocument } from "@/Components/admin/upload";
import React, { useEffect, useState } from "react";
import { Search, Plus, Trash2, Edit2, X, ImageIcon } from "lucide-react";

type ContentBlock = {
  title?: string;
  description: string;
  referenceImage?: string;
};

type BlogRow = {
  id: string;
  title: string;
  description: string;
  banner_image: string;
  content: ContentBlock[];
  type?: string;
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
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) => (
  <div className="flex flex-col gap-1 w-full">
    <FieldLabel>{label}</FieldLabel>
    <input
      type={type}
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

export default function AdminBlogsPage() {
  const { toast, confirm: askConfirm } = useAdmin();
  const notify = (msg: string) => toast(msg, /^(saved|success|deleted)/i.test(msg) ? "success" : "error");
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const [content, setContent] = useState<ContentBlock[]>([{ title: "", description: "" }]);
  const [contentFiles, setContentFiles] = useState<Map<number, File>>(new Map());

  const [typeField, setTypeField] = useState("");

  const [uploadProgress, setUploadProgress] = useState(0);

  async function fetchBlogs() {
    try {
      const res = await fetch('/api/admins/blogs-get', { cache: "no-store" });
      const json = await res.json();
      setBlogs((json?.data) || []);
    } catch (err) {
      console.error('fetchBlogs error:', err);
      setBlogs([]);
    }
  }

  useEffect(() => {
    fetchBlogs();
  }, []);

  function addContentBlock() {
    setContent(prev => [...prev, { title: "", description: "" }]);
  }
  function removeContentBlock(index: number) {
    setContent(prev => prev.filter((_, i) => i !== index));
    setContentFiles(prev => {
      const m = new Map(prev);
      m.delete(index);
      return m;
    });
  }
  function updateContentField(index: number, key: keyof ContentBlock, value: string) {
    setContent(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [key]: value };
      return copy;
    });
  }
  function handleContentFileChange(index: number, file: File | null) {
    setContentFiles(prev => {
      const m = new Map(prev);
      if (file) m.set(index, file);
      else m.delete(index);
      return m;
    });
  }

  function openAdd() {
    setIsEdit(false);
    setEditingId(null);
    setTitle("");
    setDescription("");
    setBannerFile(null);
    setBannerPreview(null);
    setContent([{ title: "", description: "" }]);
    setContentFiles(new Map());
    setTypeField("");
    setOpen(true);
  }

  function openEdit(blog: BlogRow) {
    setIsEdit(true);
    setEditingId(blog.id);
    setTitle(blog.title);
    setDescription(blog.description);
    setTypeField(blog.type || "");
    setBannerFile(null);
    setBannerPreview(
      blog.banner_image
        ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/blog-images/${blog.banner_image}`
        : null
    );
    setContent(
      (blog.content || []).map(c => ({
        title: c.title || "",
        description: c.description || "",
        referenceImage: c.referenceImage || "",
      }))
    );
    setContentFiles(new Map());
    setOpen(true);
  }

  async function submitForm() {
    if (uploadProgress > 0) return; // already saving
    if (!title.trim() || !description.trim()) {
      notify("Title & description required");
      return;
    }
    if (!bannerFile && !bannerPreview) {
      notify("Add a banner image");
      return;
    }
    if (!content.length || content.some(c => !c.description.trim())) {
      notify("Please fill description for all content blocks");
      return;
    }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description);
    fd.append("isEdit", String(isEdit));
    fd.append("type", typeField);
    if (isEdit && editingId) fd.append("id", editingId);
    fd.append("content", JSON.stringify(content));

    setUploadProgress(10);
    try {
      if (bannerFile) fd.append("bannerPath", await uploadDocument(bannerFile, "blog-banner"));
      let done = 0;
      for (const [idx, file] of contentFiles) {
        fd.append(`contentPath_${idx}`, await uploadDocument(file, "blog-content"));
        setUploadProgress(10 + Math.round((++done / contentFiles.size) * 70));
      }
    } catch (e: any) {
      setUploadProgress(0);
      notify(e?.message || "Upload failed");
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admins/blogs");
    xhr.setRequestHeader("Accept", "application/json");

    xhr.onload = () => {
      setUploadProgress(0);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        if (res.success) {
          notify("Saved");
          setOpen(false);
          fetchBlogs();
        } else {
          notify("Error: " + (res.error || "Unknown"));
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
      notify("Network error");
    };
    xhr.send(fd);
  }

  async function handleDelete(blog: BlogRow) {
    if (!(await askConfirm({ title: "Delete blog?", text: "This cannot be undone.", confirmLabel: "Delete", danger: true }))) return;
    const resp = await fetch("/api/admins/blogs-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: blog.id }),
    });
    const json = await resp.json();
    if (json.success) fetchBlogs();
    else notify("Delete failed: " + (json.error || ""));
  }

  const filteredBlogs = blogs.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="adminSearchbar">
      <PageHeader
        title="Blogs"
        subtitle="Articles shown on the public Blog page."
        actions={
          <button onClick={openAdd} className="buttonstyles flex items-center gap-2 text-sm">
            <Plus size={16} /> Add blog
          </button>
        }
      />

      {/* Top Bar */}
      <div className="adminSearchbarParent">
        <div className="searchparent">
          <Search size={16} className="text-ink/60 shrink-0" />
          <input
            className="search"
            placeholder="Search blogs by title..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="text-xs text-ink/70 font-medium px-2">
          Showing {filteredBlogs.length} of {blogs.length}
        </span>
      </div>

      {/* Blog List */}
      <div className="admin-list">
        {filteredBlogs.length === 0 ? (
          <div className="text-center text-ink/70 py-16 bg-soft border border-line rounded-xl">
            No blogs found matching your search.
          </div>
        ) : (
          <Smooth>{filteredBlogs.map(b => (
            <motion.div
              key={b.id}
              {...smoothItem}
              className="admin-row"
            >
              <div className="flex items-center gap-4 min-w-0">
                {/* Banner thumbnail */}
                <div className="shrink-0 w-24 h-16 rounded-lg overflow-hidden bg-surface border border-line flex items-center justify-center shadow-sm">
                  {b.banner_image ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/blog-images/${b.banner_image}`}
                      alt={b.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <ImageIcon size={20} className="text-ink/40" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-ink truncate text-base">{b.title}</div>
                  <div className="text-sm text-ink/75 mt-0.5 line-clamp-1">{b.description}</div>
                  <div className="text-xs text-ink/60 mt-1 flex items-center gap-2">
                    <span>{new Date(b.created_at).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{b.content?.length || 0} Content Blocks</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  onClick={() => openEdit(b)}
                  className="px-3.5 py-1.5 rounded-lg border border-line hover:border-brand text-ink hover:text-brand-ink bg-surface transition-colors text-xs font-medium flex items-center gap-1.5 shadow-sm"
                >
                  <Edit2 size={13} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(b)}
                  className="px-3.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:!bg-red-500/10 hover:border-red-300 transition-colors text-xs font-medium flex items-center gap-1.5 shadow-sm"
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
          <div className="admin-drawer max-w-3xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-line sticky top-0 bg-surface/95 backdrop-blur-md z-10">
              <h2 className="text-lg font-bold text-ink">
                {isEdit ? "Edit Blog" : "Add New Blog"}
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
              {/* Basic fields */}
              <FormInput
                label="Title *"
                value={title}
                onChange={setTitle}
                placeholder="Blog post title"
              />
              <FormTextarea
                label="Description *"
                value={description}
                onChange={setDescription}
                placeholder="Short summary of the blog"
                rows={3}
              />
              <FormInput
                label="Type / Category"
                value={typeField}
                onChange={setTypeField}
                placeholder="e.g. AI, Security, Engineering"
              />

              {/* Banner Image */}
              <div className="border border-line rounded-xl p-4 space-y-3 bg-soft">
                <p className="text-sm font-semibold text-ink">Banner Image</p>
                <div>
                  <FieldLabel>{isEdit ? "Replace banner (optional)" : "Upload banner *"}</FieldLabel>
                  <FileDrop
                    accept="image/*"
                    value={bannerPreview && !bannerFile ? bannerPreview : bannerFile}
                    onRemove={() => {
                      setBannerFile(null);
                      setBannerPreview(null);
                    }}
                    title="Drag and drop the banner image here"
                    onFile={f => {
                      setBannerFile(f);
                      setBannerPreview(URL.createObjectURL(f));
                    }}
                  />
                </div>
              </div>

              {/* Content Blocks */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink">Content Blocks</p>
                  <button
                    className="buttonstyles flex items-center gap-1.5 px-3 py-1.5 text-xs"
                    onClick={addContentBlock}
                  >
                    <Plus size={14} /> Add Block
                  </button>
                </div>

                {content.map((c, i) => (
                  <div key={i} className="border border-line rounded-xl p-4 space-y-3 bg-soft">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink/80 uppercase tracking-wider">
                        Block {i + 1}
                      </span>
                      <button
                        onClick={() => removeContentBlock(i)}
                        className="px-2.5 py-1 rounded-md border border-red-200 text-red-600 hover:!bg-red-500/10 text-xs flex items-center gap-1 transition-colors cursor-pointer bg-surface"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                    <FormInput
                      label="Block Title (optional)"
                      value={c.title || ""}
                      onChange={v => updateContentField(i, "title", v)}
                      placeholder="Section heading"
                    />
                    <FormTextarea
                      label="Block Description *"
                      value={c.description}
                      onChange={v => updateContentField(i, "description", v)}
                      placeholder="Content for this section"
                      rows={4}
                    />
                    <div>
                      <FieldLabel>Reference Image (optional)</FieldLabel>
                      <FileDrop compact accept="image/*" title="Drag and drop an image" value={contentFiles.get(i) ?? (c.referenceImage ? (c.referenceImage.startsWith("http") ? c.referenceImage : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/blog-images/${c.referenceImage}`) : null)} onFile={f => handleContentFileChange(i, f)} onRemove={() => { handleContentFileChange(i, null); updateContentField(i, "referenceImage", ""); }} />
                    </div>
                  </div>
                ))}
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
