import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { FacultyRecord } from '../types/database';
import { SafeImage } from '../components/SafeImage';
import { EmptyDatabaseState } from '../components/EmptyDatabaseState';

export function FacultyPage() {
  const [faculty, setFaculty] = useState<FacultyRecord[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const loadFaculty = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase
        .from('faculty')
        .select('id, name, designation, qualification, photo_url, created_at')
        .order('id', { ascending: true });

      if (error) {
        setErrorMessage(error.message);
        setFaculty([]);
        return;
      }
      setFaculty((data as FacultyRecord[]) ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load faculty directory.');
      setFaculty([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFaculty();
  }, [loadFaculty]);

  const filteredFaculty = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return faculty;
    return faculty.filter(
      (member) =>
        member.name.toLowerCase().includes(trimmed) ||
        (member.designation ?? '').toLowerCase().includes(trimmed) ||
        (member.qualification ?? '').toLowerCase().includes(trimmed),
    );
  }, [faculty, query]);

  return (
    <div className="bg-white">
      <section className="bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8 lg:py-20">
          <p className="text-xs font-medium tracking-widest text-[#D1AA56]">
            Department of Computer Science &amp; Engineering
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Faculty Directory
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Educators, researchers, and mentors shaping undergraduate and postgraduate computing
            studies at JMIT Radaur.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:px-8 lg:py-20">
        {faculty.length > 0 && (
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-600 tabular-nums">
              Showing {filteredFaculty.length} of {faculty.length} faculty members
            </p>
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or designation"
                aria-label="Search faculty"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20"
              />
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-[#0B1F3A]" aria-hidden="true" />
            <span>Loading faculty directory...</span>
          </div>
        ) : faculty.length === 0 ? (
          <EmptyDatabaseState
            section="faculty profiles"
            isConfigured={isSupabaseConfigured}
            errorMessage={errorMessage}
            onRetry={loadFaculty}
          />
        ) : filteredFaculty.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-6 py-14 text-center">
            <p className="font-serif text-xl font-semibold text-[#0B1F3A]">
              No matching faculty found
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing your search term to view the complete directory.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0B1F3A] transition-colors hover:bg-slate-50"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFaculty.map((member) => (
              <article key={member.id} className="group flex flex-col">
                <div className="aspect-[4/5] overflow-hidden rounded-xl border border-slate-200 bg-[#0B1F3A]">
                  <SafeImage
                    src={member.photo_url}
                    alt={member.name}
                    fallbackLabel={member.name}
                    fallbackIcon="portrait"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-4 border-t border-slate-200 pt-4">
                  <h2 className="font-serif text-xl font-semibold text-[#0B1F3A]">
                    {member.name}
                  </h2>
                  {member.designation && (
                    <p className="mt-1 text-sm font-medium text-[#9F7525]">{member.designation}</p>
                  )}
                  {member.qualification && (
                    <p className="mt-1.5 text-sm text-slate-600">{member.qualification}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
