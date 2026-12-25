import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, X, ZoomIn } from 'lucide-react';
import { formatRecordDate, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { GalleryRecord } from '../types/database';
import { SafeImage } from '../components/SafeImage';
import { EmptyDatabaseState } from '../components/EmptyDatabaseState';

export function GalleryPage() {
  const [photos, setPhotos] = useState<GalleryRecord[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const loadGallery = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('id, title, image_url, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setErrorMessage(error.message);
        setPhotos([]);
        return;
      }
      setPhotos((data as GalleryRecord[]) ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load gallery photographs.');
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null || photos.length === 0 ? null : (prev - 1 + photos.length) % photos.length,
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null || photos.length === 0 ? null : (prev + 1) % photos.length,
    );
  }, [photos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrevious();
      if (event.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, closeLightbox, showPrevious, showNext]);

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] ?? null : null;

  return (
    <div className="bg-white">
      <section className="bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8 lg:py-20">
          <p className="text-xs font-medium tracking-widest text-[#D1AA56]">
            Department of Computer Science &amp; Engineering
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Photo Gallery
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Photographs from academic seminars, laboratories, student milestones, and campus life at
            JMIT Radaur.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:px-8 lg:py-20">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-[#0B1F3A]" aria-hidden="true" />
            <span>Loading department gallery...</span>
          </div>
        ) : photos.length === 0 ? (
          <EmptyDatabaseState
            section="gallery photographs"
            isConfigured={isSupabaseConfigured}
            errorMessage={errorMessage}
            onRetry={loadGallery}
          />
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, index) => (
              <figure key={photo.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A] focus-visible:ring-offset-2"
                  aria-label={`Open photograph: ${photo.title || 'Untitled department photograph'}`}
                >
                  <SafeImage
                    src={photo.image_url}
                    alt={photo.title || 'Department gallery photograph'}
                    fallbackLabel={photo.title || 'JMIT CSE'}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-[#071426]/40 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-[#0B1F3A]">
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
                <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-[#0B1F3A]">
                    {photo.title || 'Department Photograph'}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-slate-500">
                    {formatRecordDate(photo.created_at)}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/92 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.title || 'Department photograph'}
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous photograph"
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next photograph"
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          <div
            className="flex max-h-[88vh] w-full max-w-4xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <SafeImage
              src={selectedPhoto.image_url}
              alt={selectedPhoto.title || 'Department gallery photograph'}
              className="max-h-[76vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
              fallbackLabel={selectedPhoto.title || 'JMIT CSE'}
            />
            <div className="mt-4 flex w-full items-center justify-between gap-4 text-sm text-slate-200">
              <p className="font-medium">{selectedPhoto.title || 'Department Photograph'}</p>
              <p className="shrink-0 text-xs tabular-nums text-slate-400">
                {(selectedIndex ?? 0) + 1} / {photos.length} ·{' '}
                {formatRecordDate(selectedPhoto.created_at)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
