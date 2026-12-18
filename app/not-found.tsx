import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <Navbar />
      <main className="atmospheric-bg flex flex-1 items-center justify-center px-6 py-24">
        <div className="glass-card-elevated max-w-lg rounded-2xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF5FE] text-[#1274C0]">
            <Compass className="h-7 w-7" />
          </div>
          <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#FF6C00]">
            Error 404
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#002060]">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
            The page you requested may have moved, been archived in our CMS, or
            entered a different URL. Explore our live services, portfolio, or
            request a custom quote below.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="btn-orange-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Homepage</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-lg border border-[#DCE7F5] bg-white px-5 py-2.5 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
