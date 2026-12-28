import { useCallback, useMemo, useState } from 'react';
import { AboutFocus } from './components/AboutFocus';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero3DStage } from './components/Hero3DStage';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { SceneDock } from './components/SceneDock';
import { WorldCanvas } from './components/WorldCanvas';
import { PROJECTS } from './data/portfolio';
import type { SceneActId, SceneCameraPreset } from './scene/worldScene';

export default function App() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [prefilledIdea, setPrefilledIdea] = useState('');
  const [activeAct, setActiveAct] = useState<SceneActId>('core');
  const [activePreset, setActivePreset] = useState<SceneCameraPreset>('overview');
  const [explode, setExplode] = useState(0);
  const [autoMotion, setAutoMotion] = useState(true);

  const selectedProject = useMemo(
    () => PROJECTS.find((item) => item.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  const handleCloseModal = useCallback(() => {
    setSelectedProjectId(null);
  }, []);

  const handleStartSimilar = useCallback((projectTitle: string) => {
    setSelectedProjectId(null);
    setPrefilledIdea(
      `I liked the ${projectTitle} concept and would love to talk about a similar project or workflow idea.`
    );
    window.setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const handleClearPrefill = useCallback(() => {
    setPrefilledIdea('');
  }, []);

  const handlePresetChange = useCallback((preset: SceneCameraPreset) => {
    setActivePreset(preset);
    if (window.scrollY > 140) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleMotion = useCallback(() => {
    setAutoMotion((prev) => !prev);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#07080B] text-[#F4F4F1]">
      {/* Single unified, persistent zero-lag 3D WebGL world behind the entire site */}
      <WorldCanvas
        explode={explode}
        autoMotion={autoMotion}
        cameraPreset={activePreset}
        onSelectProject={setSelectedProjectId}
        onHoverProject={setHoveredProjectId}
        onActChange={setActiveAct}
      />

      <div className="relative z-10">
        <Header />

        <main>
          <Hero3DStage hoveredProjectId={hoveredProjectId} />
          <MarqueeRibbon />
          <ProjectsShowcase onSelectProject={setSelectedProjectId} />
          <AboutFocus />
          <ContactSection
            prefilledIdea={prefilledIdea}
            onClearPrefill={handleClearPrefill}
          />
        </main>

        <Footer />
      </div>

      {/* Persistent collapsible 3D scene dock */}
      <SceneDock
        activeAct={activeAct}
        activePreset={activePreset}
        explode={explode}
        autoMotion={autoMotion}
        onPresetChange={handlePresetChange}
        onExplodeChange={setExplode}
        onToggleMotion={handleToggleMotion}
        onOpenProject={setSelectedProjectId}
      />

      <ProjectModal
        project={selectedProject}
        allProjects={PROJECTS}
        onClose={handleCloseModal}
        onSelectProject={setSelectedProjectId}
        onStartSimilar={handleStartSimilar}
      />
    </div>
  );
}
