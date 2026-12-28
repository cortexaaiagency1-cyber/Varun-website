import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  allProjects: ProjectItem[];
  onClose: () => void;
  onSelectProject: (id: string) => void;
  onStartSimilar: (projectTitle: string) => void;
}

export function ProjectModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
  onStartSimilar,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;

    const currentIndex = allProjects.findIndex((item) => item.id === project.id);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        const next = allProjects[(currentIndex + 1) % allProjects.length];
        if (next) onSelectProject(next.id);
      }
      if (e.key === 'ArrowLeft') {
        const prev =
          allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
        if (prev) onSelectProject(prev.id);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, allProjects, onClose, onSelectProject]);

  if (!project) return null;

  const currentIndex = allProjects.findIndex((item) => item.id === project.id);
  const prevProject =
    allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/88 p-4 md:items-center md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative my-auto w-full max-w-[1040px] overflow-hidden rounded-2xl border border-[#2A2A2F] bg-[#0F0F11] text-[#F4F4F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#252528] px-6 py-4 md:px-8">
          <div className="flex items-center gap-2 text-xs text-[#A8A8B0] min-w-0">
            <span className="font-mono-index">{project.index}</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{project.discipline}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-index">{project.year}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2E2E34] text-[#F4F4F1] transition-colors hover:bg-[#242429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Hero visual plate */}
        <div className="bg-[#161619]">
          <div className="aspect-[16/9] max-h-[440px] w-full overflow-hidden">
            <SafeImage
              src={project.image}
              alt={project.imageAlt}
              fallbackTitle={project.title}
              darkFallback
              priority
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Editorial content body */}
        <div className="p-6 md:p-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[#252528] pb-8 md:flex-row md:items-end">
            <div>
              <h2
                id="project-modal-title"
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-white md:text-4xl"
              >
                {project.title}{' '}
                <span className="font-editorial font-normal text-[#D4D4CE]">
                  — {project.subtitle}
                </span>
              </h2>
              <p className="mt-3 max-w-[60ch] text-base leading-[1.65] text-[#B8B8C0]">
                {project.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartSimilar(project.title)}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[#F4F4F1] px-5 py-2.5 text-sm font-medium text-[#0B0B0C] transition-colors hover:bg-[#1E40FF] hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
            >
              Discuss a similar idea
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
            <div className="space-y-6 md:col-span-8">
              <div>
                <h3 className="text-xs font-medium text-[#9E9EA6]">Overview</h3>
                <p className="mt-2 text-[15px] leading-[1.7] text-[#D8D8DE]">
                  {project.overview}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#9E9EA6]">
                  Design approach
                </h3>
                <p className="mt-2 text-[15px] leading-[1.7] text-[#D8D8DE]">
                  {project.approach}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#9E9EA6]">
                  Key highlights
                </h3>
                <ul className="mt-3 space-y-2.5 text-[15px] text-[#D8D8DE]">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-0.5 text-[#5E81FF]">
                        –
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-6 border-t border-[#252528] pt-6 md:col-span-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <div>
                <h3 className="text-xs font-medium text-[#9E9EA6]">Category</h3>
                <p className="mt-1.5 text-sm text-white">{project.categoryLabel}</p>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#9E9EA6]">Year</h3>
                <p className="font-mono-index mt-1.5 text-sm text-white">
                  {project.year}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#9E9EA6]">Deliverables</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#C8C8CE]">
                  {project.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Previous / Next navigation footer */}
          <div className="mt-10 flex items-center justify-between gap-4 border-t border-[#252528] pt-6">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject.id)}
              className="group inline-flex min-h-[42px] items-center gap-2 text-sm font-medium text-[#B8B8C0] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] rounded-sm"
            >
              <ArrowLeft
                className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{prevProject.title}</span>
              <span className="sm:hidden">Previous</span>
            </button>

            <span className="font-mono-index text-xs text-[#8E8E96]">
              {project.index} / {String(allProjects.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() => onSelectProject(nextProject.id)}
              className="group inline-flex min-h-[42px] items-center gap-2 text-sm font-medium text-[#B8B8C0] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] rounded-sm"
            >
              <span className="hidden sm:inline">{nextProject.title}</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
