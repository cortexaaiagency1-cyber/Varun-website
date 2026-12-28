import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Pause, Play } from 'lucide-react';
import type { SceneActId, SceneCameraPreset } from '../scene/worldScene';

interface SceneDockProps {
  activeAct: SceneActId;
  activePreset: SceneCameraPreset;
  explode: number;
  autoMotion: boolean;
  onPresetChange: (preset: SceneCameraPreset) => void;
  onExplodeChange: (value: number) => void;
  onToggleMotion: () => void;
  onOpenProject: (projectId: string) => void;
}

const ACT_LABELS: Record<SceneActId, string> = {
  core: '01 Core',
  tunnel: '02 Tunnel',
  wave: '03 Wave',
  portal: '04 Portal',
};

const PRESETS: { id: SceneCameraPreset; label: string }[] = [
  { id: 'overview', label: 'Orbit' },
  { id: 'aster', label: 'Aster' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'form-field', label: 'Form / Field' },
];

export function SceneDock({
  activeAct,
  activePreset,
  explode,
  autoMotion,
  onPresetChange,
  onExplodeChange,
  onToggleMotion,
  onOpenProject,
}: SceneDockProps) {
  const [open, setOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth >= 768
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') setOpen((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex flex-col items-center px-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#2C3040] bg-[rgba(10,11,16,0.94)] px-3.5 py-1 text-[11px] font-medium text-[#D4D8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
      >
        <span className="font-mono-index text-[#7AA2FF]">{ACT_LABELS[activeAct]}</span>
        <span aria-hidden="true" className="text-[#4A4E60]">
          ·
        </span>
        {open ? (
          <>
            <span>Hide 3D</span>
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          </>
        ) : (
          <>
            <span>3D controls</span>
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
          </>
        )}
      </button>

      {open && (
        <div className="pointer-events-auto flex max-w-[min(900px,94vw)] flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl border border-[#2C3040] bg-[rgba(10,11,16,0.94)] px-4 py-2 shadow-2xl">
          <div className="flex flex-wrap items-center gap-1">
            {PRESETS.map((btn) => {
              const isActive = activePreset === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onPresetChange(btn.id)}
                  className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF] ${
                    isActive
                      ? 'bg-[#F4F4F1] text-[#0B0B0C]'
                      : 'text-[#B0B6C8] hover:bg-[#1B1E2A] hover:text-white'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="hidden h-5 w-px bg-[#2A2E3D] sm:block" aria-hidden="true" />

          <label className="flex items-center gap-2 text-xs text-[#C8CEDE]">
            <span className="whitespace-nowrap">Explode</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explode}
              onChange={(e) => onExplodeChange(Number(e.target.value))}
              aria-label="Explode 3D scene layers"
              className="h-1.5 w-24 cursor-pointer appearance-none rounded-full bg-[#2A2E3D] accent-[#5E81FF]"
            />
          </label>

          <div className="hidden h-5 w-px bg-[#2A2E3D] sm:block" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleMotion}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#2E3242] px-3 py-1 text-xs font-medium text-[#E4E8F4] transition-colors hover:bg-[#1B1E2A] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E81FF]"
          >
            {autoMotion ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          {activePreset !== 'overview' && (
            <button
              type="button"
              onClick={() => onOpenProject(activePreset)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#1E40FF] px-3.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#3154FF] whitespace-nowrap"
            >
              <span>Open</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
