import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Loader2, Pencil, Trash2, Upload } from 'lucide-react';
import {
  deleteDepartmentImage,
  formatRecordDate,
  supabase,
  uploadDepartmentImage,
  validateImageFile,
} from '../../lib/supabase';
import type { GalleryRecord } from '../../types/database';
import { SafeImage } from '../SafeImage';
import { NoticeBanner, type NoticeMessage } from '../NoticeBanner';
import { ConfirmDialog } from '../ConfirmDialog';

export function GalleryManager() {
  const [items, setItems] = useState<GalleryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const [editingRecord, setEditingRecord] = useState<GalleryRecord | null>(null);
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<GalleryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchItems = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('id, title, image_url, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setNotice({ type: 'error', text: error.message });
        return;
      }
      setItems((data as GalleryRecord[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function resetForm() {
    setEditingRecord(null);
    setTitle('');
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function startEdit(record: GalleryRecord) {
    setEditingRecord(record);
    setTitle(record.title ?? '');
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setNotice(null);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setNotice({ type: 'error', text: validationError });
      event.target.value = '';
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setNotice(null);

    if (!editingRecord && !selectedFile) {
      setNotice({ type: 'error', text: 'Please select an image file to upload.' });
      return;
    }

    setSaving(true);
    let uploadedUrl: string | null = null;
    try {
      const cleanTitle = title.trim() || null;

      if (editingRecord) {
        let nextImageUrl = editingRecord.image_url;
        if (selectedFile) {
          uploadedUrl = await uploadDepartmentImage(selectedFile, 'gallery');
          nextImageUrl = uploadedUrl;
        }

        const { error } = await supabase
          .from('gallery')
          .update({ title: cleanTitle, image_url: nextImageUrl })
          .eq('id', editingRecord.id);

        if (error) {
          if (uploadedUrl) await deleteDepartmentImage(uploadedUrl);
          setNotice({ type: 'error', text: error.message });
          return;
        }

        if (uploadedUrl && editingRecord.image_url !== uploadedUrl) {
          await deleteDepartmentImage(editingRecord.image_url);
        }

        setNotice({ type: 'success', text: 'Gallery photograph updated.' });
      } else {
        uploadedUrl = await uploadDepartmentImage(selectedFile!, 'gallery');

        const { error } = await supabase.from('gallery').insert({
          title: cleanTitle,
          image_url: uploadedUrl,
        });

        if (error) {
          await deleteDepartmentImage(uploadedUrl);
          setNotice({ type: 'error', text: error.message });
          return;
        }

        setNotice({ type: 'success', text: 'Photograph uploaded to gallery.' });
      }

      resetForm();
      await fetchItems();
    } catch (err) {
      if (uploadedUrl) await deleteDepartmentImage(uploadedUrl);
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save gallery photograph.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!supabase || !deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      const { error } = await supabase.from('gallery').delete().eq('id', deleteTarget.id);
      if (error) {
        setNotice({ type: 'error', text: error.message });
        return;
      }

      await deleteDepartmentImage(deleteTarget.image_url);

      if (editingRecord?.id === deleteTarget.id) {
        resetForm();
      }
      setDeleteTarget(null);
      setNotice({ type: 'success', text: 'Photograph deleted from gallery and storage.' });
      await fetchItems();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        noValidate
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold text-[#0B1F3A]">
            {editingRecord ? 'Edit Gallery Photograph' : 'Upload Gallery Photograph'}
          </h2>
          {editingRecord && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0B1F3A]"
            >
              Cancel Edit
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Images upload directly to the <code className="text-xs font-medium text-[#0B1F3A]">department-gallery</code> bucket.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <label htmlFor="gallery-title" className="block text-sm font-medium text-[#0B1F3A]">
                Photo Title
              </label>
              <input
                id="gallery-title"
                type="text"
                maxLength={160}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., Annual Technical Symposium 2026"
                disabled={saving}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              />
            </div>

            <div>
              <label htmlFor="gallery-file" className="block text-sm font-medium text-[#0B1F3A]">
                Image File {!editingRecord && <span className="text-red-600">*</span>}{' '}
                <span className="font-normal text-slate-500">(JPEG, PNG, WebP · max 5 MB)</span>
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  id="gallery-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={saving}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0B1F3A] transition-colors hover:bg-slate-50"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{selectedFile ? 'Change Image' : editingRecord ? 'Replace Image' : 'Select Image'}</span>
                </button>
                {selectedFile && (
                  <span className="truncate text-xs text-slate-600">{selectedFile.name}</span>
                )}
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B88B32] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {saving
                    ? 'Uploading...'
                    : editingRecord
                      ? 'Save Changes'
                      : 'Upload Photograph'}
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="mb-1.5 text-sm font-medium text-[#0B1F3A]">Image Preview</p>
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-[#F8F9FB]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected gallery image preview"
                  className="h-full w-full object-cover"
                />
              ) : editingRecord ? (
                <SafeImage
                  src={editingRecord.image_url}
                  alt={editingRecord.title || 'Current gallery image'}
                  fallbackLabel={editingRecord.title || 'JMIT CSE'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center text-xs text-slate-500">
                  Select a photograph to preview it before uploading.
                </div>
              )}
            </div>
          </div>
        </div>
      </form>

      {/* Gallery Grid */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="font-serif text-xl font-semibold text-[#0B1F3A]">Gallery Archive</h3>
          <span className="text-xs tabular-nums text-slate-500">{items.length} photos</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-12 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#0B1F3A]" aria-hidden="true" />
            <span>Loading gallery photographs...</span>
          </div>
        ) : items.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            No gallery photographs have been uploaded yet.
          </p>
        ) : (
          <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((photo) => (
              <div
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  <SafeImage
                    src={photo.image_url}
                    alt={photo.title || 'Department gallery photograph'}
                    fallbackLabel={photo.title || 'JMIT CSE'}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium text-[#0B1F3A]">
                      {photo.title || 'Untitled Photograph'}
                    </p>
                    <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                      {formatRecordDate(photo.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(photo)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] transition-colors hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(photo)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete gallery photograph?"
        description={`This will permanently remove "${deleteTarget?.title || 'this photograph'}" from both the gallery and Supabase Storage.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
