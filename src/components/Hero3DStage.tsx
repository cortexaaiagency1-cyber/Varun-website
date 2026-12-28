import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS, SITE_CONTACT } from '../data/portfolio';

interface Hero3DStageProps {
  hoveredProjectId: string | null;
}

export function Hero3DStage({ hoveredProjectId }: Hero3DStageProps) {
  const hoveredProject = hoveredProjectId
    ? PROJECTS.find((p) => p.id === hoveredProjectId) ?? null
    : null;

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-72px)] flex-col justify-center overflow-x-clip bg-transparent text-[#F4F4F1]"
    >
      {/* Subtle left-side reading scrim leaving the central & right 3D sculpture 100% open */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-[780px] bg-gradient-to-r from-[#07080B]/78 via-[#07080B]/35 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 pt-12 pb-32 md:px-10 lg:px-12">
        <div className="max-w-[540px] animate-rise">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#B4BCD2]">
            <span>AI agents</span>
            <span aria-hidden="true">·</span>
            <span>Automations</span>
            <span aria-hidden="true">·</span>
            <span>Interactive 3D concepts</span>
          </div>

          <h1
            className="font-display mt-5 text-[clamp(3rem,6.4vw,5.5rem)] font-semibold leading-[0.96] tracking-[-0.04em] text-white"
            style={{ textWrap: 'balance' }}
          >
            Ideas with{' '}
            <span className="font-editorial font-normal tracking-[-0.02em] text-[#7AA2FF]">
              dimension.
            </span>
          </h1>

          <p className="mt-6 max-w-[44ch] text-base leading-[1.68] text-[#CED3E0] md:text-[17px]">
            I’m Varun, an independent builder. I help with automations and build AI
            agents that make everyday tasks easier—inside a living 3D showcase of my
            projects.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href="#projects"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#F4F4F1] px-6 py-3 text-sm font-medium text-[#0B0B0C] transition-colors duration-200 hover:bg-[#1E40FF] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
            >
              Explore projects
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={SITE_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[44px] items-center gap-2 border-b border-white/35 pb-0.5 text-sm font-medium text-white transition-colors duration-200 hover:border-[#25D366] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 fill-[#25D366]"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.31-1.95 1.39-.5.07-1.13.11-1.82-.11-.42-.13-.96-.31-1.64-.61-2.89-1.25-4.78-4.17-4.92-4.36-.14-.19-1.17-1.56-1.17-2.97 0-1.42.74-2.11 1.01-2.4.26-.29.58-.36.77-.36.19 0 .38 0 .55.01.18.01.41-.07.65.49.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
              </svg>
              <span>WhatsApp</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <p className="mt-8 text-xs text-[#9EA6BA]">
            Scroll to fly through the 3D scene · Click any floating node to open its study
          </p>
        </div>

        {/* Live hovered 3D node label */}
        {hoveredProject && (
          <div className="pointer-events-none absolute right-6 top-10 z-20 hidden rounded-xl border border-[#2F354A] bg-[rgba(10,12,18,0.92)] px-4 py-3 md:block lg:right-12">
            <div className="font-mono-index text-[11px] text-[#7AA2FF]">
              {hoveredProject.index} · {hoveredProject.categoryLabel}
            </div>
            <div className="mt-0.5 font-display text-base font-semibold text-white">
              {hoveredProject.title} — {hoveredProject.subtitle}
            </div>
            <div className="mt-0.5 text-xs text-[#AAB2C6]">Click to open case study</div>
          </div>
        )}
      </div>
    </section>
  );
}
