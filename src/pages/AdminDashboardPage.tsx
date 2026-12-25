import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { OverviewManager } from '../components/admin/OverviewManager';
import { FacultyManager } from '../components/admin/FacultyManager';
import { GalleryManager } from '../components/admin/GalleryManager';

type AdminTab = 'overview' | 'faculty' | 'gallery';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Overview Management' },
  { id: 'faculty', label: 'Faculty Management' },
  { id: 'gallery', label: 'Gallery Management' },
];

export function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  async function handleSignOut() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <div className="min-h-[calc(100vh-12rem)] bg-[#F8F9FB]">
      <section className="bg-[#0B1F3A] text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 py-10 sm:flex-row sm:items-end lg:px-8">
          <div>
            <p className="text-xs font-medium tracking-widest text-[#D1AA56]">
              HOD Administration
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Department Content Dashboard
            </h1>
            {user?.email && (
              <p className="mt-2 text-sm text-slate-300">Signed in as {user.email}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:self-auto"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Content management sections"
            className="flex gap-1 overflow-x-auto py-3"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A] ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-10 lg:px-8 lg:py-12">
        {activeTab === 'overview' && <OverviewManager />}
        {activeTab === 'faculty' && <FacultyManager />}
        {activeTab === 'gallery' && <GalleryManager />}
      </section>
    </div>
  );
}
