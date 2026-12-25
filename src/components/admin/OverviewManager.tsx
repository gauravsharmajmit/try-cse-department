import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatRecordDate, supabase } from '../../lib/supabase';
import type { OverviewRecord } from '../../types/database';
import { NoticeBanner, type NoticeMessage } from '../NoticeBanner';
import { ConfirmDialog } from '../ConfirmDialog';

export function OverviewManager() {
  const [items, setItems] = useState<OverviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<OverviewRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('overview')
        .select('id, title, description, created_at')
        .order('id', { ascending: true });

      if (error) {
        setNotice({ type: 'error', text: error.message });
        return;
      }
      setItems((data as OverviewRecord[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setDescription('');
  }

  function startEdit(record: OverviewRecord) {
    setEditingId(record.id);
    setTitle(record.title);
    setDescription(record.description ?? '');
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setNotice(null);

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!cleanTitle) {
      setNotice({ type: 'error', text: 'Title is required for an overview section.' });
      return;
    }

    setSaving(true);
    try {
      if (editingId !== null) {
        const { error } = await supabase
          .from('overview')
          .update({ title: cleanTitle, description: cleanDescription || null })
          .eq('id', editingId);

        if (error) {
          setNotice({ type: 'error', text: error.message });
          return;
        }
        setNotice({ type: 'success', text: 'Overview section updated.' });
      } else {
        const { error } = await supabase
          .from('overview')
          .insert({ title: cleanTitle, description: cleanDescription || null });

        if (error) {
          setNotice({ type: 'error', text: error.message });
          return;
        }
        setNotice({ type: 'success', text: 'Overview section added.' });
      }

      resetForm();
      await fetchItems();
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!supabase || !deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      const { error } = await supabase.from('overview').delete().eq('id', deleteTarget.id);
      if (error) {
        setNotice({ type: 'error', text: error.message });
        return;
      }
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      setDeleteTarget(null);
      setNotice({ type: 'success', text: 'Overview section deleted.' });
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
            {editingId !== null ? 'Edit Overview Section' : 'Add Overview Section'}
          </h2>
          {editingId !== null && (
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
          Create records such as About Department, Vision, or Mission.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="overview-title" className="block text-sm font-medium text-[#0B1F3A]">
              Title <span className="text-red-600">*</span>
            </label>
            <input
              id="overview-title"
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., About the Department, Vision, Mission"
              disabled={saving}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
            />
          </div>

          <div>
            <label
              htmlFor="overview-description"
              className="block text-sm font-medium text-[#0B1F3A]"
            >
              Description
            </label>
            <textarea
              id="overview-description"
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Write the section prose displayed on the department homepage..."
              disabled={saving}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
                  : editingId !== null
                    ? 'Save Changes'
                    : 'Add Section'}
              </span>
            </button>
          </div>
        </div>
      </form>

      {/* List */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="font-serif text-xl font-semibold text-[#0B1F3A]">Published Sections</h3>
          <span className="text-xs tabular-nums text-slate-500">{items.length} records</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-12 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#0B1F3A]" aria-hidden="true" />
            <span>Loading overview records...</span>
          </div>
        ) : items.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            No overview sections have been added yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-start"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-serif text-lg font-semibold text-[#0B1F3A]">{item.title}</h4>
                  {item.description && (
                    <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  )}
                  <p className="mt-2 text-xs tabular-nums text-slate-400">
                    Added {formatRecordDate(item.created_at)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] transition-colors hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete overview section?"
        description={`This will permanently remove "${deleteTarget?.title ?? ''}" from the website.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
