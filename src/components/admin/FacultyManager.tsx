import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import {
  deleteDepartmentImage,
  formatRecordDate,
  supabase,
  uploadDepartmentImage,
  validateImageFile,
} from '../../lib/supabase';
import type { FacultyRecord } from '../../types/database';
import { SafeImage } from '../SafeImage';
import { NoticeBanner, type NoticeMessage } from '../NoticeBanner';
import { ConfirmDialog } from '../ConfirmDialog';

export function FacultyManager() {
  const [items, setItems] = useState<FacultyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const [editingRecord, setEditingRecord] = useState<FacultyRecord | null>(null);
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [qualification, setQualification] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<FacultyRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchItems = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('faculty')
        .select('id, name, designation, qualification, photo_url, created_at')
        .order('id', { ascending: true });

      if (error) {
        setNotice({ type: 'error', text: error.message });
        return;
      }
      setItems((data as FacultyRecord[]) ?? []);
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
    setName('');
    setDesignation('');
    setQualification('');
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function startEdit(record: FacultyRecord) {
    setEditingRecord(record);
    setName(record.name);
    setDesignation(record.designation ?? '');
    setQualification(record.qualification ?? '');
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

    const cleanName = name.trim();
    if (!cleanName) {
      setNotice({ type: 'error', text: 'Faculty name is required.' });
      return;
    }

    setSaving(true);
    let uploadedUrl: string | null = null;
    try {
      let nextPhotoUrl = editingRecord?.photo_url ?? null;

      if (selectedFile) {
        uploadedUrl = await uploadDepartmentImage(selectedFile, 'faculty');
        nextPhotoUrl = uploadedUrl;
      }

      if (editingRecord) {
        const { error } = await supabase
          .from('faculty')
          .update({
            name: cleanName,
            designation: designation.trim() || null,
            qualification: qualification.trim() || null,
            photo_url: nextPhotoUrl,
          })
          .eq('id', editingRecord.id);

        if (error) {
          if (uploadedUrl) await deleteDepartmentImage(uploadedUrl);
          setNotice({ type: 'error', text: error.message });
          return;
        }

        if (uploadedUrl && editingRecord.photo_url && editingRecord.photo_url !== uploadedUrl) {
          await deleteDepartmentImage(editingRecord.photo_url);
        }

        setNotice({ type: 'success', text: 'Faculty record updated.' });
      } else {
        const { error } = await supabase.from('faculty').insert({
          name: cleanName,
          designation: designation.trim() || null,
          qualification: qualification.trim() || null,
          photo_url: nextPhotoUrl,
        });

        if (error) {
          if (uploadedUrl) await deleteDepartmentImage(uploadedUrl);
          setNotice({ type: 'error', text: error.message });
          return;
        }

        setNotice({ type: 'success', text: 'Faculty member added.' });
      }

      resetForm();
      await fetchItems();
    } catch (err) {
      if (uploadedUrl) await deleteDepartmentImage(uploadedUrl);
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save faculty member.',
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
      const { error } = await supabase.from('faculty').delete().eq('id', deleteTarget.id);
      if (error) {
        setNotice({ type: 'error', text: error.message });
        return;
      }

      if (deleteTarget.photo_url) {
        await deleteDepartmentImage(deleteTarget.photo_url);
      }

      if (editingRecord?.id === deleteTarget.id) {
        resetForm();
      }
      setDeleteTarget(null);
      setNotice({ type: 'success', text: 'Faculty member deleted.' });
      await fetchItems();
    } finally {
      setDeleting(false);
    }
  }

  const displayedPreview = previewUrl ?? editingRecord?.photo_url ?? null;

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
            {editingRecord ? 'Edit Faculty Member' : 'Add Faculty Member'}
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
          Photographs upload securely to the <code className="text-xs font-medium text-[#0B1F3A]">department-gallery</code> bucket.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div>
              <label htmlFor="faculty-name" className="block text-sm font-medium text-[#0B1F3A]">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="faculty-name"
                type="text"
                required
                maxLength={140}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g., Dr. Rajesh Sharma"
                disabled={saving}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="faculty-designation"
                  className="block text-sm font-medium text-[#0B1F3A]"
                >
                  Designation
                </label>
                <input
                  id="faculty-designation"
                  type="text"
                  maxLength={140}
                  value={designation}
                  onChange={(event) => setDesignation(event.target.value)}
                  placeholder="e.g., Professor & HOD"
                  disabled={saving}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="faculty-qualification"
                  className="block text-sm font-medium text-[#0B1F3A]"
                >
                  Qualification
                </label>
                <input
                  id="faculty-qualification"
                  type="text"
                  maxLength={180}
                  value={qualification}
                  onChange={(event) => setQualification(event.target.value)}
                  placeholder="e.g., Ph.D. (CSE), M.Tech"
                  disabled={saving}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="faculty-photo" className="block text-sm font-medium text-[#0B1F3A]">
                Photograph (JPEG, PNG, WebP · max 5 MB)
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  id="faculty-photo"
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
                  <span>{selectedFile ? 'Change Photo' : 'Choose Photo'}</span>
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
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {saving
                    ? 'Saving...'
                    : editingRecord
                      ? 'Save Changes'
                      : 'Add Faculty Member'}
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="mb-1.5 text-sm font-medium text-[#0B1F3A]">Photo Preview</p>
            <div className="aspect-[4/5] max-w-[220px] overflow-hidden rounded-xl border border-slate-200 bg-[#0B1F3A]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected faculty portrait preview"
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <SafeImage
                  src={displayedPreview}
                  alt={name || 'Faculty portrait preview'}
                  fallbackLabel={name || 'CS'}
                  fallbackIcon="portrait"
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>
          </div>
        </div>
      </form>

      {/* Faculty List */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="font-serif text-xl font-semibold text-[#0B1F3A]">Faculty Directory</h3>
          <span className="text-xs tabular-nums text-slate-500">{items.length} records</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-12 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#0B1F3A]" aria-hidden="true" />
            <span>Loading faculty members...</span>
          </div>
        ) : items.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            No faculty members have been added yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3">Faculty Member</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Qualification</th>
                  <th className="px-4 py-3">Added</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((member) => (
                  <tr key={member.id} className="hover:bg-[#F8F9FB]/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-[#0B1F3A]">
                          <SafeImage
                            src={member.photo_url}
                            alt={member.name}
                            fallbackLabel={member.name}
                            fallbackIcon="portrait"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <span className="font-medium text-[#0B1F3A]">{member.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{member.designation || '—'}</td>
                    <td className="px-4 py-4 text-slate-600">{member.qualification || '—'}</td>
                    <td className="px-4 py-4 tabular-nums text-xs text-slate-500">
                      {formatRecordDate(member.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(member)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] transition-colors hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(member)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete faculty member?"
        description={`This will permanently remove "${deleteTarget?.name ?? ''}" and delete their uploaded photograph from storage.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
