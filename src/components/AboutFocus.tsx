import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FOCUS_AREAS } from '../data/portfolio';

export function AboutFocus() {
  const [expandedIndex, setExpandedIndex] = useState<string>(FOCUS_AREAS[0].index);

  return (
    <section
      id="about"
      className="relative z-10 bg-transparent text-[#F4F4F1] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-12">
        {/* About split floating cleanly over the Act 3 rotating torus knot & living bar wave */}
        <div className="grid grid-cols-1 gap-10 rounded-2xl border border-white/10 bg-[rgba(8,10,16,0.78)] p-7 md:p-10 lg:grid-cols-12 lg:gap-16 lg:p-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-sm text-[#A8B0C6]">
              <span className="font-mono-index">01</span>
              <span aria-hidden="true">·</span>
              <span>A little about me</span>
            </div>
            <h2
              className="font-display mt-4 text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white"
              style={{ textWrap: 'balance' }}
            >
              Curiosity is the beginning.{' '}
              <span className="font-editorial font-normal text-[#7AA2FF]">
                Making it real
              </span>{' '}
              is the fun part.
            </h2>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7 lg:pt-8">
            <p className="max-w-[60ch] text-lg leading-[1.7] text-[#D6DBE8] md:text-[19px]">
              I’m Varun, a builder who enjoys creating AI agents and helping with
              automations. I explore how technology can handle repetitive work, connect
              workflows, and turn useful ideas into things people can actually use.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/12 pt-6 text-sm text-[#AAB2C6]">
              <span>AI agents</span>
              <span aria-hidden="true">·</span>
              <span>Automations</span>
              <span aria-hidden="true">·</span>
              <span>Workflow building</span>
              <span aria-hidden="true">·</span>
              <span>Ideas, always</span>
            </div>
          </div>
        </div>

        {/* Interactive Focus & Capabilities Index floating over the living 3D wave */}
        <div
          id="focus"
          className="mt-12 rounded-2xl border border-white/10 bg-[rgba(8,10,16,0.78)] p-7 md:mt-16 md:p-10 lg:p-12"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="text-sm text-[#A8B0C6]">What I build</div>
              <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.025em] text-white md:text-3xl">
                Focus areas &amp; practical craft
              </h3>
            </div>
            <p className="text-sm text-[#A8B0C6] max-w-[38ch]">
              Select any row to see how each area turns an everyday bottleneck into a
              clear workflow.
            </p>
          </div>

          <div className="mt-8 border-t border-white/12">
            {FOCUS_AREAS.map((area) => {
              const isOpen = expandedIndex === area.index;
              return (
                <div key={area.index} className="border-b border-white/12">
                  <button
                    type="button"
                    onClick={() => setExpandedIndex(isOpen ? '' : area.index)}
                    aria-expanded={isOpen}
                    className="grid w-full grid-cols-12 items-center gap-4 py-6 text-left transition-colors hover:bg-white/[0.04] md:px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
                  >
                    <span className="font-mono-index col-span-2 text-xs text-[#9EA6BA] md:col-span-1">
                      {area.index}
                    </span>
                    <span className="font-display col-span-8 text-xl font-semibold tracking-tight text-white md:col-span-4 md:text-2xl">
                      {area.title}
                    </span>
                    <span className="col-span-10 col-start-3 text-sm text-[#B4BCD0] md:col-span-6 md:col-start-auto md:text-[15px]">
                      {area.summary}
                    </span>
                    <span className="col-span-2 col-start-11 row-start-1 flex justify-end md:col-span-1 md:col-start-auto">
                      <ChevronDown
                        className={`h-5 w-5 text-[#9EA6BA] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#7AA2FF]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="grid grid-cols-1 gap-6 pb-8 pt-1 md:grid-cols-12 md:px-2 animate-rise">
                      <div className="md:col-start-2 md:col-span-5">
                        <p className="text-[15px] leading-[1.68] text-[#D0D6E4]">
                          {area.detail}
                        </p>
                      </div>
                      <div className="md:col-start-8 md:col-span-5">
                        <div className="text-xs font-medium text-[#9EA6BA]">
                          Examples
                        </div>
                        <ul className="mt-2.5 space-y-2 text-sm text-[#E4E8F4]">
                          {area.examples.map((example) => (
                            <li key={example} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-0.5 text-[#7AA2FF]"
                              >
                                –
                              </span>
                              <span>{example}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
