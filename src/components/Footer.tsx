import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-white">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-2xl font-semibold tracking-tight text-white">
              Department of Computer Science &amp; Engineering
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              Seth Jai Parkash Mukand Lal Institute of Engineering &amp; Technology (JMIT),
              dedicated to computing education, engineering discipline, and applied research in
              Haryana.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#D1AA56]">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/faculty" className="transition-colors hover:text-white">
                  Faculty
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition-colors hover:text-white">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition-colors hover:text-white">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#D1AA56]">Contact Information</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D1AA56]" aria-hidden="true" />
                <span>
                  JMIT Campus, Chhota Bans, Radaur, Yamuna Nagar, Haryana 135133, India
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D1AA56]" aria-hidden="true" />
                <a href="tel:+911732283700" className="tabular-nums transition-colors hover:text-white">
                  +91 1732 283700
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D1AA56]" aria-hidden="true" />
                <a
                  href="mailto:hod.cse@jmit.ac.in"
                  className="transition-colors hover:text-white"
                >
                  hod.cse@jmit.ac.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} Department of Computer Science &amp; Engineering,
            JMIT Radaur. All rights reserved.
          </p>
          <p>Radaur, Haryana, India</p>
        </div>
      </div>
    </footer>
  );
}
