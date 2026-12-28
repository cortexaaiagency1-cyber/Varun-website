import { ArrowUp } from 'lucide-react';
import { SITE_CONTACT } from '../data/portfolio';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[rgba(7,8,12,0.75)] pb-24 text-[#A8A8B0]">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center md:px-10 lg:px-12">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <a
            href="#home"
            className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap"
          >
            {SITE_CONTACT.wordmark}
          </a>
          <span className="hidden text-[#3E3E44] sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-sm text-[#9E9EA6]">
            Building AI agents and useful automations.
          </span>
        </div>

        <div className="flex items-center gap-6">
          <span className="text-xs text-[#9E9EA6] whitespace-nowrap">
            © 2026 {SITE_CONTACT.name}
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:text-[#7AA2FF] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] rounded-sm"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
