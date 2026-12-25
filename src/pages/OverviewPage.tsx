import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { FacultyRecord, GalleryRecord, OverviewRecord } from '../types/database';
import { SafeImage } from '../components/SafeImage';
import { EmptyDatabaseState } from '../components/EmptyDatabaseState';

const HERO_IMAGE = '/src/assets/images/jmit_campus_hero_1798218039639.jpg';
const LAB_IMAGE = '/src/assets/images/cse_computing_lab_1798218040804.jpg';
const AUDITORIUM_IMAGE = '/src/assets/images/cse_seminar_hall_1798218039696.jpg';

export function OverviewPage() {
  const [overviewItems, setOverviewItems] = useState<OverviewRecord[]>([]);
  const [facultyItems, setFacultyItems] = useState<FacultyRecord[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryRecord[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [facultyError, setFacultyError] = useState<string | null>(null);
  const [galleryError, setGalleryError] = useState<string | null>(null);

  const loadHomepageData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setOverviewError(null);
    setFacultyError(null);
    setGalleryError(null);

    try {
      const [overviewRes, facultyRes, galleryRes] = await Promise.all([
        supabase
          .from('overview')
          .select('id, title, description, created_at')
          .order('id', { ascending: true }),
        supabase
          .from('faculty')
          .select('id, name, designation, qualification, photo_url, created_at')
          .order('id', { ascending: true })
          .limit(4),
        supabase
          .from('gallery')
          .select('id, title, image_url, created_at')
          .order('created_at', { ascending: false })
          .limit(6),
      ]);

      if (overviewRes.error) {
        setOverviewError(overviewRes.error.message);
        setOverviewItems([]);
      } else {
        setOverviewItems((overviewRes.data as OverviewRecord[]) ?? []);
      }

      if (facultyRes.error) {
        setFacultyError(facultyRes.error.message);
        setFacultyItems([]);
      } else {
        setFacultyItems((facultyRes.data as FacultyRecord[]) ?? []);
      }

      if (galleryRes.error) {
        setGalleryError(galleryRes.error.message);
        setGalleryItems([]);
      } else {
        setGalleryItems((galleryRes.data as GalleryRecord[]) ?? []);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to connect to Supabase.';
      setOverviewError(message);
      setFacultyError(message);
      setGalleryError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomepageData();
  }, [loadHomepageData]);

  const leadOverview = overviewItems[0] ?? null;
  const secondaryOverviews = overviewItems.slice(1);

  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0B1F3A]">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="JMIT engineering campus buildings at golden hour in Radaur, Haryana"
            className="h-full w-full object-cover object-center"
            fallbackLabel="JMIT Campus"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/92 via-[#0B1F3A]/78 to-[#0B1F3A]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/70 via-transparent to-transparent" />
        </div>

        <div className="relative mx-auto flex min-h-[540px] max-w-6xl flex-col justify-center px-6 py-20 lg:min-h-[600px] lg:px-8">
          <div className="max-w-2xl animate-fade-rise">
            <p className="text-xs font-medium tracking-widest text-[#D1AA56]">
              JMIT · Radaur, Haryana, India
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Department of Computer Science &amp; Engineering
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Advancing foundational computing, disciplined engineering practice, and collaborative
              research at Seth Jai Parkash Mukand Lal Institute of Engineering &amp; Technology.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/faculty"
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#B88B32] px-6 py-3 text-sm font-semibold text-[#071426] transition-colors duration-150 hover:bg-[#D1AA56] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F3A]"
              >
                <span>Meet the Faculty</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg border border-white/30 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:border-white/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                View Gallery
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Institutional Strip */}
      <section className="border-b border-slate-200 bg-[#F8F9FB]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-4 text-xs text-slate-600 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-[#0B1F3A]">JMIT Radaur</span>
            <span aria-hidden="true">·</span>
            <span>Yamuna Nagar, Haryana 135133</span>
            <span aria-hidden="true">·</span>
            <span>Computer Science &amp; Engineering</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a
              href="mailto:hod.cse@jmit.ac.in"
              className="font-medium text-[#0B1F3A] transition-colors hover:text-[#9F7525]"
            >
              hod.cse@jmit.ac.in
            </a>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">+91 1732 283700</span>
          </div>
        </div>
      </section>

      {/* Overview, Vision & Mission (from Supabase `overview` table) */}
      <section id="overview" className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9F7525]">
              Department Overview
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0B1F3A] sm:text-4xl">
              About, Vision &amp; Mission
            </h2>
          </div>
          <p className="max-w-sm text-sm text-slate-600">
            Academic statements published and maintained by the Head of Department.
          </p>
        </div>

        <div className="mt-12">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin text-[#0B1F3A]" aria-hidden="true" />
              <span>Loading department overview...</span>
            </div>
          ) : overviewItems.length === 0 ? (
            <EmptyDatabaseState
              section="Department overview statements"
              isConfigured={isSupabaseConfigured}
              errorMessage={overviewError}
              onRetry={loadHomepageData}
            />
          ) : (
            <div className="space-y-12">
              {leadOverview && (
                <article className="max-w-3xl">
                  <h3 className="font-serif text-2xl font-semibold text-[#0B1F3A] sm:text-3xl">
                    {leadOverview.title}
                  </h3>
                  {leadOverview.description && (
                    <p className="mt-5 whitespace-pre-line text-base leading-[1.8] text-slate-700 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#0B1F3A]">
                      {leadOverview.description}
                    </p>
                  )}
                </article>
              )}

              {secondaryOverviews.length > 0 && (
                <div className="grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-2">
                  {secondaryOverviews.map((item, idx) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-[#F8F9FB] p-8"
                    >
                      <p className="font-serif text-sm font-medium tabular-nums text-[#9F7525]">
                        {String(idx + 1).padStart(2, '0')}.
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#0B1F3A]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
                          {item.description}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Architectural Academic Spaces Showcase (editorial photography) */}
      <section className="border-y border-slate-200 bg-[#F8F9FB]">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
            <figure className="flex flex-col">
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#0B1F3A]">
                <SafeImage
                  src={LAB_IMAGE}
                  alt="Modern computing laboratory inside the Computer Science & Engineering department"
                  className="h-full w-full object-cover"
                  fallbackLabel="Computing Laboratory"
                />
              </div>
              <figcaption className="mt-3 text-xs italic text-slate-600">
                Fig. 1 — Computing &amp; systems laboratory environment for undergraduate practical
                coursework and project development.
              </figcaption>
            </figure>

            <figure className="flex flex-col">
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#0B1F3A]">
                <SafeImage
                  src={AUDITORIUM_IMAGE}
                  alt="Academic seminar hall with tiered navy blue seating and timber acoustics"
                  className="h-full w-full object-cover"
                  fallbackLabel="Seminar Auditorium"
                />
              </div>
              <figcaption className="mt-3 text-xs italic text-slate-600">
                Fig. 2 — Department seminar hall hosting technical lectures, thesis presentations,
                and faculty colloquia.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Faculty Highlights (from Supabase `faculty` table) */}
      <section className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#9F7525]">Academic Team</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0B1F3A] sm:text-4xl">
              Faculty Highlights
            </h2>
          </div>
          <Link
            to="/faculty"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-medium text-[#0B1F3A] transition-colors hover:text-[#9F7525]"
          >
            <span>View Full Directory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin text-[#0B1F3A]" aria-hidden="true" />
              <span>Loading faculty highlights...</span>
            </div>
          ) : facultyItems.length === 0 ? (
            <EmptyDatabaseState
              section="faculty profiles"
              isConfigured={isSupabaseConfigured}
              errorMessage={facultyError}
              onRetry={loadHomepageData}
              compact
            />
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {facultyItems.map((member) => (
                <article key={member.id} className="group flex flex-col">
                  <div className="aspect-[4/5] overflow-hidden rounded-xl border border-slate-200 bg-[#0B1F3A]">
                    <SafeImage
                      src={member.photo_url}
                      alt={member.name}
                      fallbackLabel={member.name}
                      fallbackIcon="portrait"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4">
                    <h3 className="font-serif text-lg font-semibold text-[#0B1F3A]">
                      {member.name}
                    </h3>
                    <div className="mt-1 space-y-0.5 text-sm text-slate-600">
                      {member.designation && <p>{member.designation}</p>}
                      {member.qualification && (
                        <p className="text-xs text-slate-500">{member.qualification}</p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery Highlights (from Supabase `gallery` table) */}
      <section className="border-t border-slate-200 bg-[#F8F9FB]">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-widest text-[#9F7525]">Campus Archive</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#0B1F3A] sm:text-4xl">
                Photo Gallery
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-medium text-[#0B1F3A] transition-colors hover:text-[#9F7525]"
            >
              <span>Explore Gallery</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10">
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-[#0B1F3A]" aria-hidden="true" />
                <span>Loading gallery images...</span>
              </div>
            ) : galleryItems.length === 0 ? (
              <EmptyDatabaseState
                section="gallery photographs"
                isConfigured={isSupabaseConfigured}
                errorMessage={galleryError}
                onRetry={loadHomepageData}
                compact
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {galleryItems.map((photo) => (
                  <figure key={photo.id} className="group flex flex-col">
                    <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                      <SafeImage
                        src={photo.image_url}
                        alt={photo.title || 'Department gallery photograph'}
                        fallbackLabel={photo.title || 'JMIT CSE'}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    {photo.title && (
                      <figcaption className="mt-3 text-sm font-medium text-[#0B1F3A]">
                        {photo.title}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
