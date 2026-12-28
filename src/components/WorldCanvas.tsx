import { useEffect, useRef } from 'react';
import {
  createWorldScene,
  type SceneActId,
  type SceneCameraPreset,
  type WorldController,
} from '../scene/worldScene';

interface WorldCanvasProps {
  explode: number;
  autoMotion: boolean;
  cameraPreset: SceneCameraPreset;
  onSelectProject: (projectId: string) => void;
  onHoverProject: (projectId: string | null) => void;
  onActChange: (act: SceneActId) => void;
}

export function WorldCanvas({
  explode,
  autoMotion,
  cameraPreset,
  onSelectProject,
  onHoverProject,
  onActChange,
}: WorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<WorldController | null>(null);
  const callbacksRef = useRef({ onSelectProject, onHoverProject, onActChange });

  useEffect(() => {
    callbacksRef.current = { onSelectProject, onHoverProject, onActChange };
  }, [onSelectProject, onHoverProject, onActChange]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = createWorldScene(container, {
      onSelectProject: (id) => callbacksRef.current.onSelectProject(id),
      onHoverProject: (id) => callbacksRef.current.onHoverProject(id),
      onActChange: (act) => callbacksRef.current.onActChange(act),
    });
    controllerRef.current = controller;

    const syncScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      controller.setScrollProgress(window.scrollY / maxScroll);
    };

    const onPointerMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      controller.setPointer(x, y);
    };

    const onPointerLeave = () => {
      controller.setPointer(0, 0);
      callbacksRef.current.onHoverProject(null);
    };

    const onClick = (e: MouseEvent) => {
      // Only raycast clicks hitting open hero space, not UI buttons/links
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, textarea, [role="dialog"], [role="tab"]')) {
        return;
      }
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      controller.handleClick(x, y);
    };

    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick);
    syncScroll();

    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setExplode(explode);
  }, [explode]);

  useEffect(() => {
    controllerRef.current?.setAutoMotion(autoMotion);
  }, [autoMotion]);

  useEffect(() => {
    controllerRef.current?.setCameraPreset(cameraPreset);
  }, [cameraPreset]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  );
}
