import { useState } from 'react';
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import {
  CATEGORY_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import { SafeImage } from './SafeImage';
import { Tilt3DCard } from './Tilt3DCard';

interface ProjectsShowcaseProps {
  onSelectProject: (projectId: string) => void;
}

export function ProjectsShowcase({ onSelectProject }: ProjectsShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('all');
  const [viewMode, setViewMode] = useState<'gallery' | 'index'>('gallery');

  const filteredProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeFilter);

  const showBentoLayout = activeFilter === 'all' && filteredProjects.length === 3;

  return (
    <section
      id="projects"
      className="relative z-10 bg-transparent text-[#F4F4F1] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-12">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#252528] pb-10 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm text-[#A1A1AA]">
              <span className="font-mono-index">02</span>
              <span aria-hidden="true">·</span>
              <span>Selected concept projects</span>
            </div>
            <h2
              className="font-display mt-4 text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-white"
              style={{ textWrap: 'balance' }}
            >
              A few things{' '}
              <span className="font-editorial font-normal tracking-[-0.015em] text-[#D8D8D2]">
                taking shape.
              </span>
            </h2>
          </div>

          <p className="max-w-[42ch] text-[15px] leading-[1.65] text-[#A8A8B0]">
            Independent design studies across brand identity, mobile discovery, and
            modular editorial systems. Select any project to read the full case note.
          </p>
        </div>

        {/* Interactive controls bar: functional filter buttons + view mode toggle */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="flex flex-wrap items-center gap-1 rounded-full bg-[#151518] p-1 border border-[#26262B]"
          >
            {CATEGORY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`min-h-[38px] rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] ${
                    isActive
                      ? 'bg-[#F4F4F1] text-[#0B0B0C]'
                      : 'text-[#A8A8B0] hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono-index text-xs text-[#9E9EA6] whitespace-nowrap">
              {String(filteredProjects.length).padStart(2, '0')} /{' '}
              {String(PROJECTS.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-1 rounded-full bg-[#151518] p-1 border border-[#26262B]">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                aria-label="Gallery view"
                aria-pressed={viewMode === 'gallery'}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] ${
                  viewMode === 'gallery'
                    ? 'bg-[#26262B] text-white'
                    : 'text-[#9E9EA6] hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                aria-label="Index view"
                aria-pressed={viewMode === 'index'}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] ${
                  viewMode === 'index'
                    ? 'bg-[#26262B] text-white'
                    : 'text-[#9E9EA6] hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Index</span>
              </button>
            </div>
          </div>
        </div>

        {/* Projects display: Gallery bento or editorial Index */}
        {viewMode === 'gallery' ? (
          <div className="mt-10 space-y-12 md:mt-12 md:space-y-14">
            {showBentoLayout ? (
              <>
                {/* Lead spotlight project spanning full width */}
                <FeaturedProjectCard
                  project={filteredProjects[0]}
                  onSelect={onSelectProject}
                />

                {/* Secondary pair side by side */}
                <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8 lg:gap-10">
                  {filteredProjects.slice(1).map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onSelect={onSelectProject}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onSelect={onSelectProject}
                    singleItem={filteredProjects.length === 1}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-10 border-t border-[#252528]">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="group grid w-full grid-cols-1 items-center gap-4 border-b border-[#252528] py-7 text-left transition-colors duration-200 hover:bg-[#141416] md:grid-cols-12 md:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
              >
                <div className="flex items-center gap-5 md:col-span-5">
                  <span className="font-mono-index text-xs text-[#9E9EA6]">
                    {project.index}
                  </span>
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#1A1A1E]">
                    <SafeImage
                      src={project.image}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      darkFallback
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-xl font-semibold tracking-tight text-white">
                      {project.title}
                    </div>
                    <div className="text-sm text-[#A8A8B0] truncate">
                      {project.subtitle}
                    </div>
                  </div>
                </div>

                <div className="text-sm text-[#A8A8B0] md:col-span-4">
                  {project.discipline}
                </div>

                <div className="flex items-center justify-between md:col-span-3 md:justify-end md:gap-8">
                  <span className="font-mono-index text-xs text-[#9E9EA6]">
                    {project.year}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F4F4F1] group-hover:text-[#7AA2FF] transition-colors whitespace-nowrap">
                    Read study
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FeaturedProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (id: string) => void;
}) {
  return (
    <Tilt3DCard maxTilt={4} className="rounded-2xl">
      <article className="group grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-white/12 bg-[rgba(10,12,18,0.84)] p-4 transition-colors duration-200 hover:border-[#4F77FF]/60 md:p-5 lg:grid-cols-12 lg:gap-8">
        <button
          type="button"
          onClick={() => onSelect(project.id)}
          className="relative overflow-hidden rounded-xl bg-[#1A1A1E] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] lg:col-span-8"
          aria-label={`Open case study for ${project.title} — ${project.subtitle}`}
        >
          <div className="aspect-[16/9] w-full overflow-hidden lg:h-full">
            <SafeImage
              src={project.image}
              alt={project.imageAlt}
              fallbackTitle={project.title}
              darkFallback
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </button>

        <div className="flex flex-col justify-between p-2 lg:col-span-4 lg:py-4 lg:pr-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#A8A8B0]">
              <span className="font-mono-index">{project.index}</span>
              <span aria-hidden="true">/</span>
              <span>{project.discipline}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-index">{project.year}</span>
            </div>

            <h3 className="font-display mt-5 text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-white md:text-[34px]">
              {project.title}
            </h3>
            <div className="font-editorial mt-1 text-xl text-[#D0D0CB]">
              {project.subtitle}
            </div>

            <p className="mt-5 text-[15px] leading-[1.68] text-[#B4B4BC]">
              {project.summary}
            </p>

            <ul className="mt-6 space-y-2 border-t border-[#242428] pt-5 text-sm text-[#A8A8B0]">
              {project.deliverables.slice(0, 3).map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-[#5E81FF]">
                    –
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-2">
            <button
              type="button"
              onClick={() => onSelect(project.id)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F4F4F1] px-5 py-2.5 text-sm font-medium text-[#0B0B0C] transition-colors duration-200 hover:bg-[#1E40FF] hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
            >
              View case study
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}

function ProjectCard({
  project,
  onSelect,
  singleItem = false,
}: {
  project: ProjectItem;
  onSelect: (id: string) => void;
  singleItem?: boolean;
}) {
  return (
    <Tilt3DCard
      maxTilt={5.5}
      className={`h-full rounded-2xl ${
        singleItem ? 'md:col-span-2 md:max-w-[760px]' : ''
      }`}
    >
      <article className="group flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[rgba(10,12,18,0.84)] p-4 transition-colors duration-200 hover:border-[#4F77FF]/60 md:p-5">
        <div>
          <button
            type="button"
            onClick={() => onSelect(project.id)}
            className="block w-full overflow-hidden rounded-xl bg-[#1A1A1E] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
            aria-label={`Open case study for ${project.title} — ${project.subtitle}`}
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={project.image}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                darkFallback
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </button>

          <div className="mt-6 px-1">
            <div className="flex items-center gap-2 text-xs text-[#A8A8B0]">
              <span className="font-mono-index">{project.index}</span>
              <span aria-hidden="true">/</span>
              <span>{project.discipline}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-index">{project.year}</span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white md:text-[28px]">
                {project.title}{' '}
                <span className="font-editorial font-normal text-[#C8C8C2]">
                  — {project.subtitle}
                </span>
              </h3>
            </div>

            <p className="mt-3 text-[15px] leading-[1.65] text-[#B4B4BC]">
              {project.summary}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#242428] px-1 pt-5">
          <span className="text-xs text-[#9E9EA6]">{project.categoryLabel}</span>
          <button
            type="button"
            onClick={() => onSelect(project.id)}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#F4F4F1] transition-colors hover:text-[#7AA2FF] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] rounded-sm"
          >
            View study
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </article>
    </Tilt3DCard>
  );
}
