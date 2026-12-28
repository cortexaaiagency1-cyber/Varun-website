const RIBBON_ITEMS = [
  'Selected projects',
  'Aster botanical skincare',
  'Pulse live music finder',
  'Form / Field design journal',
  'AI agents',
  'Workflow automations',
];

export function MarqueeRibbon() {
  return (
    <div
      className="marquee-container relative z-10 overflow-hidden border-y border-white/10 bg-[rgba(7,8,12,0.6)] py-4 select-none"
      aria-hidden="true"
    >
      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-10 pr-10">
            {RIBBON_ITEMS.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="flex items-center gap-10 text-xs font-medium tracking-[0.06em] text-[#9E9EA4] whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-[#4A4A50]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
