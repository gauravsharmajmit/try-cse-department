import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS = [
  { label: 'Overview', to: '/' },
  { label: 'Faculty', to: '/faculty' },
  { label: 'Gallery', to: '/gallery' },
];

export function Navbar() {
  const { user, isHodAuthorized } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const adminTarget = user && isHodAuthorized ? '/admin' : '/admin/login';
  const adminLabel = user && isHodAuthorized ? 'Admin Panel' : 'Admin Login';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        <Link
          to="/"
          className="font-serif text-xl font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A]"
          onClick={() => setMobileOpen(false)}
        >
          JMIT CSE
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A] ${
                  isActive
                    ? 'text-[#0B1F3A] after:absolute after:inset-x-0 after:-bottom-[21px] after:h-[2px] after:bg-[#B88B32]'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center shrink-0 md:flex">
          <Link
            to={adminTarget}
            className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#193B68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B88B32] focus-visible:ring-offset-2"
          >
            {adminLabel}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#0B1F3A] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F8F9FB] text-[#0B1F3A]'
                      : 'text-slate-700 hover:bg-[#F8F9FB] hover:text-[#0B1F3A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 border-t border-slate-100 pt-3">
              <Link
                to={adminTarget}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0B1F3A] px-4 text-sm font-medium text-white transition-colors hover:bg-[#193B68]"
              >
                {adminLabel}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
