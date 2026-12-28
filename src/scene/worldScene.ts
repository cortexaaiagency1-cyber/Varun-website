import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneCameraPreset = 'overview' | 'aster' | 'pulse' | 'form-field';
export type SceneActId = 'core' | 'tunnel' | 'wave' | 'portal';

export interface WorldCallbacks {
  onSelectProject: (projectId: string) => void;
  onHoverProject: (projectId: string | null) => void;
  onActChange?: (act: SceneActId) => void;
}

export interface WorldController {
  setExplode: (value: number) => void;
  setAutoMotion: (enabled: boolean) => void;
  setCameraPreset: (preset: SceneCameraPreset) => void;
  setPointer: (ndcX: number, ndcY: number) => void;
  handleClick: (ndcX: number, ndcY: number) => boolean;
  setScrollProgress: (progress: number) => void;
  dispose: () => void;
}

// Reusable scratch math objects (zero allocations per frame)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _ndc = new THREE.Vector2(999, 999);

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createBrushedTexture(baseHex: string, streakAlpha: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      const shade = Math.random() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${(
        Math.random() * streakAlpha
      ).toFixed(3)})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGlowDiscTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(60, 108, 255, 0.34)');
    grad.addColorStop(0.45, 'rgba(30, 64, 255, 0.12)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOctagonShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function getActFromScroll(p: number): SceneActId {
  if (p < 0.24) return 'core';
  if (p < 0.56) return 'tunnel';
  if (p < 0.82) return 'wave';
  return 'portal';
}

export function createWorldScene(
  container: HTMLElement,
  callbacks: WorldCallbacks
): WorldController {
  const isSoftwareGl = detectSoftwareGl();
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#07080B');
  scene.fog = new THREE.FogExp2('#07080B', 0.042);

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
  camera.position.set(0.3, 0.6, 8.2);

  // Zero-lag WebGLRenderer configuration
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    stencil: false,
    depth: true,
    alpha: false,
  });
  renderer.setSize(width, height);
  // Cap DPR at 1.75 for crisp edges with rock-solid 60 FPS
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = false; // Zero shadow-map overhead for silky scrolling
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Studio IBL reflections via RoomEnvironment (lightweight & razor sharp!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  // Warm/Cool 3-point studio lighting (zero shadow passes -> zero lag!)
  const hemiLight = new THREE.HemisphereLight('#8DB2FF', '#0D0E14', 1.25);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFF1DC', 2.8);
  keyLight.position.set(6, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#2B5BFF', 3.2);
  rimLight.position.set(-7, 2.5, -5);
  scene.add(rimLight);

  const warmBounce = new THREE.PointLight('#FF9E64', 16, 22, 2);
  warmBounce.position.set(-5, -4, 4);
  scene.add(warmBounce);

  const cobaltGlowLight = new THREE.PointLight('#3B6EFF', 26, 26, 2);
  cobaltGlowLight.position.set(3.2, 1.2, 3.5);
  scene.add(cobaltGlowLight);

  // Lightweight procedural textures
  const brushedTitaniumTex = createBrushedTexture('#CFD5E0', 0.1);
  brushedTitaniumTex.anisotropy = maxAniso;
  const brushedObsidianTex = createBrushedTexture('#1A1C22', 0.09);
  brushedObsidianTex.anisotropy = maxAniso;
  const glowTex = createGlowDiscTexture();

  // High-performance PBR Materials (zero transmission multi-pass -> locked 60 FPS!)
  const matObsidian = new THREE.MeshStandardMaterial({
    color: '#171920',
    map: brushedObsidianTex,
    roughness: 0.56,
    metalness: 0.42,
  });

  const matTitanium = new THREE.MeshPhysicalMaterial({
    color: '#D2D8E4',
    map: brushedTitaniumTex,
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.35,
  });

  const matFastGlass = new THREE.MeshPhysicalMaterial({
    color: '#5C88FF',
    metalness: 0.18,
    roughness: 0.08,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.9,
    depthWrite: false,
  });

  const matCobalt = new THREE.MeshPhysicalMaterial({
    color: '#2048FF',
    metalness: 0.78,
    roughness: 0.22,
    clearcoat: 0.75,
    emissive: '#1028A8',
    emissiveIntensity: 0.7,
  });

  const matSageCeramic = new THREE.MeshPhysicalMaterial({
    color: '#BCCAB9',
    metalness: 0.08,
    roughness: 0.3,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
  });

  const matAlabaster = new THREE.MeshStandardMaterial({
    color: '#EFECE5',
    metalness: 0.08,
    roughness: 0.52,
  });

  const matWire = new THREE.MeshBasicMaterial({
    color: '#3154CC',
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });

  // =========================================================================
  // ACT 1: Kinetic Architectural Astrolabe Core (Hero centerpiece)
  // =========================================================================
  const coreGroup = new THREE.Group();
  coreGroup.position.set(1.65, 0.1, 0);
  scene.add(coreGroup);

  // Ambient soft cobalt halo glow behind core
  const haloMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 11),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    })
  );
  haloMesh.position.set(0, 0, -2.2);
  coreGroup.add(haloMesh);

  // Central beveled octagonal monolith
  const coreGeo = new THREE.ExtrudeGeometry(createOctagonShape(0.82), {
    depth: 0.9,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.13,
    bevelThickness: 0.13,
  });
  coreGeo.center();
  const coreMesh = new THREE.Mesh(coreGeo, matObsidian);
  coreGroup.add(coreMesh);

  // Inner faceted wireframe shell around core for depth richness
  const coreShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.24, 1),
    matWire
  );
  coreGroup.add(coreShell);

  // Recessed glowing cobalt waist band
  const waistRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.036, 16, 64),
    matCobalt
  );
  waistRing.rotation.x = Math.PI / 2;
  coreGroup.add(waistRing);

  // Top & bottom axial titanium thruster caps
  const capGeo = new THREE.CylinderGeometry(0.19, 0.26, 0.3, 28);
  const capTop = new THREE.Mesh(capGeo, matTitanium);
  capTop.position.y = 0.84;
  const capBot = new THREE.Mesh(capGeo, matTitanium);
  capBot.rotation.x = Math.PI;
  capBot.position.y = -0.84;
  coreGroup.add(capTop, capBot);

  // Outer machined titanium gimbal gyro + 6 cardinal lugs
  const gimbalOuter = new THREE.Group();
  gimbalOuter.add(
    new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.072, 20, 88), matTitanium)
  );
  const lugGeo = new THREE.BoxGeometry(0.18, 0.12, 0.24);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, matObsidian);
    lug.position.set(Math.cos(angle) * 1.92, Math.sin(angle) * 1.92, 0);
    lug.rotation.z = angle;
    gimbalOuter.add(lug);
  }
  coreGroup.add(gimbalOuter);

  // Sleek counter-rotating fast-glass cobalt ring
  const glassOrbit = new THREE.Group();
  glassOrbit.add(
    new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.115, 22, 88), matFastGlass)
  );
  glassOrbit.add(
    new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.014, 12, 88), matCobalt)
  );
  coreGroup.add(glassOrbit);

  // Inner angled chrome meridian ring
  const meridianRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.024, 14, 72),
    matTitanium
  );
  meridianRing.rotation.set(Math.PI / 3.1, Math.PI / 5, 0);
  coreGroup.add(meridianRing);

  // 3 Interactive satellite project nodes (hover & click!)
  const interactiveProxies: THREE.Mesh[] = [];
  const projectNodes: {
    id: string;
    group: THREE.Group;
    basePos: THREE.Vector3;
    explodeDir: THREE.Vector3;
    ring: THREE.Mesh;
    bobOffset: number;
  }[] = [];

  // Aster node
  const asterGroup = new THREE.Group();
  const asterGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -0.34),
      new THREE.Vector2(0.24, -0.34),
      new THREE.Vector2(0.26, -0.24),
      new THREE.Vector2(0.26, 0.16),
      new THREE.Vector2(0.14, 0.22),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.01, 0.34),
    ],
    28
  );
  asterGroup.add(new THREE.Mesh(asterGeo, matSageCeramic));
  const asterCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.15, 24),
    matObsidian
  );
  asterCap.position.y = 0.29;
  asterGroup.add(asterCap);
  const asterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.018, 12, 42),
    matCobalt
  );
  asterRing.rotation.x = Math.PI / 2.2;
  asterGroup.add(asterRing);
  const asterProxy = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  asterProxy.userData.projectId = 'aster';
  asterGroup.add(asterProxy);
  asterGroup.position.set(2.25, 0.95, 0.55);
  coreGroup.add(asterGroup);
  interactiveProxies.push(asterProxy);
  projectNodes.push({
    id: 'aster',
    group: asterGroup,
    basePos: asterGroup.position.clone(),
    explodeDir: new THREE.Vector3(1.15, 0.72, 0.65),
    ring: asterRing,
    bobOffset: 0,
  });

  // Pulse node
  const pulseGroup = new THREE.Group();
  const pulseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.11, 32),
    matCobalt
  );
  pulseDisc.rotation.x = Math.PI / 2;
  pulseGroup.add(pulseDisc);
  pulseGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), matTitanium));
  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.02, 12, 42),
    matTitanium
  );
  pulseGroup.add(pulseRing);
  const pulseProxy = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  pulseProxy.userData.projectId = 'pulse';
  pulseGroup.add(pulseProxy);
  pulseGroup.position.set(-2.15, -0.78, 1.15);
  coreGroup.add(pulseGroup);
  interactiveProxies.push(pulseProxy);
  projectNodes.push({
    id: 'pulse',
    group: pulseGroup,
    basePos: pulseGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.2, -0.6, 0.85),
    ring: pulseRing,
    bobOffset: 2.1,
  });

  // Form / Field node
  const formGroup = new THREE.Group();
  const plateGeo = new THREE.BoxGeometry(0.58, 0.74, 0.06);
  const pFront = new THREE.Mesh(plateGeo, matAlabaster);
  pFront.position.set(-0.06, 0, 0.05);
  pFront.rotation.y = -0.15;
  const pBack = new THREE.Mesh(plateGeo, matObsidian);
  pBack.position.set(0.06, -0.02, -0.05);
  pBack.rotation.y = 0.09;
  formGroup.add(pFront, pBack);
  const formRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.016, 12, 42),
    matCobalt
  );
  formRing.rotation.set(0.55, 0.35, 0);
  formGroup.add(formRing);
  const formProxy = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  formProxy.userData.projectId = 'form-field';
  formGroup.add(formProxy);
  formGroup.position.set(1.35, -1.25, -1.1);
  coreGroup.add(formGroup);
  interactiveProxies.push(formProxy);
  projectNodes.push({
    id: 'form-field',
    group: formGroup,
    basePos: formGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.7, -0.88, -0.95),
    ring: formRing,
    bobOffset: 4.1,
  });

  // =========================================================================
  // ACT 2: 3D Fly-Through Depth Tunnel (18 Instanced Hexagonal Arches)
  // =========================================================================
  const archCount = 18;
  const archGeo = new THREE.TorusGeometry(6.8, 0.048, 8, 6);
  const archMat = new THREE.MeshStandardMaterial({
    color: '#4F77FF',
    metalness: 0.8,
    roughness: 0.25,
    emissive: '#0B1D6E',
    emissiveIntensity: 0.5,
  });
  const tunnelMesh = new THREE.InstancedMesh(archGeo, archMat, archCount);
  tunnelMesh.frustumCulled = false;
  for (let i = 0; i < archCount; i++) {
    const z = -2 - i * 3.1;
    _dummy.position.set(0, 0, z);
    _dummy.rotation.set(0, 0, i * 0.14);
    _dummy.scale.setScalar(1 + Math.sin(i * 0.45) * 0.14);
    _dummy.updateMatrix();
    tunnelMesh.setMatrixAt(i, _dummy.matrix);
    _color.set(i % 3 === 0 ? '#6C92FF' : '#252A3C');
    tunnelMesh.setColorAt(i, _color);
  }
  tunnelMesh.instanceMatrix.needsUpdate = true;
  if (tunnelMesh.instanceColor) tunnelMesh.instanceColor.needsUpdate = true;
  scene.add(tunnelMesh);

  // =========================================================================
  // ACT 3: Living 3D Wave Matrix + Sculptural Chrome Torus Knot
  // =========================================================================
  const waveGroup = new THREE.Group();
  waveGroup.position.set(0, -14, -6);
  scene.add(waveGroup);

  const torusKnotGeo = new THREE.TorusKnotGeometry(2.1, 0.46, 128, 22, 2, 3);
  const torusKnotMesh = new THREE.Mesh(torusKnotGeo, matTitanium);
  torusKnotMesh.position.set(3.2, 0.6, 0.5);
  waveGroup.add(torusKnotMesh);

  const knotWire = new THREE.Mesh(
    new THREE.TorusKnotGeometry(2.38, 0.52, 80, 14, 2, 3),
    matWire
  );
  knotWire.position.copy(torusKnotMesh.position);
  waveGroup.add(knotWire);

  // Instanced undulating architectural bar wave (10x10 = 100 bars, 1 draw call!)
  const gridSide = 10;
  const barCount = gridSide * gridSide;
  const barGeo = new THREE.BoxGeometry(0.32, 1, 0.32);
  const barMat = new THREE.MeshStandardMaterial({
    color: '#2B51CC',
    metalness: 0.72,
    roughness: 0.28,
  });
  const waveBars = new THREE.InstancedMesh(barGeo, barMat, barCount);
  waveBars.position.set(0, -3.2, 1.5);
  waveBars.frustumCulled = false;
  waveGroup.add(waveBars);

  for (let i = 0; i < barCount; i++) {
    const gx = (i % gridSide) - gridSide / 2 + 0.5;
    const gz = Math.floor(i / gridSide) - gridSide / 2 + 0.5;
    _color.set(
      (gx * gx + gz * gz) % 4 < 1.5 ? '#6B92FF' : '#202638'
    );
    waveBars.setColorAt(i, _color);
  }
  if (waveBars.instanceColor) waveBars.instanceColor.needsUpdate = true;

  // =========================================================================
  // ACT 4: Converging Horizon Portal (Contact section finale)
  // =========================================================================
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, -24.5, -5);
  scene.add(portalGroup);

  const portalRingA = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.09, 20, 96),
    matCobalt
  );
  const portalRingB = new THREE.Mesh(
    new THREE.TorusGeometry(4.65, 0.04, 16, 96),
    matTitanium
  );
  const portalRingC = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.14, 20, 88),
    matFastGlass
  );
  const portalHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.7,
    })
  );
  portalHalo.position.z = -0.8;
  portalGroup.add(portalRingA, portalRingB, portalRingC, portalHalo);

  // =========================================================================
  // Persistent Instanced Depth Starfield (220 floating micro-crystals)
  // =========================================================================
  const starCount = 220;
  const starGeo = new THREE.OctahedronGeometry(0.048, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const starField = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starField.frustumCulled = false;

  for (let i = 0; i < starCount; i++) {
    const x = (Math.random() - 0.5) * 28;
    const y = 6 - Math.random() * 40;
    const z = (Math.random() - 0.5) * 24 - 4;
    const s = 0.4 + Math.random() * 1.4;
    _dummy.position.set(x, y, z);
    _dummy.scale.setScalar(s);
    _dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    _dummy.updateMatrix();
    starField.setMatrixAt(i, _dummy.matrix);
    _color.set(i % 4 === 0 ? '#6C94FF' : i % 7 === 0 ? '#9DA8C2' : '#555E78');
    starField.setColorAt(i, _color);
  }
  starField.instanceMatrix.needsUpdate = true;
  if (starField.instanceColor) starField.instanceColor.needsUpdate = true;
  scene.add(starField);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable interactive state (zero React churn!)
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetScroll = 0;
  let scrollProgress = 0;
  let targetExplode = 0;
  let currentExplode = 0;
  let autoMotion = !prefersReducedMotion;
  let activePreset: SceneCameraPreset = 'overview';
  let currentAct: SceneActId = 'core';
  let hoveredProjectId: string | null = null;
  let frameId = 0;
  let disposed = false;
  let lastRaycast = 0;

  const currentLook = new THREE.Vector3(0.15, 0.1, 0);
  const targetLook = new THREE.Vector3(0.15, 0.1, 0);
  const desiredCam = new THREE.Vector3(0.3, 0.6, 8.2);
  const raycaster = new THREE.Raycaster();

  const updateResponsiveCoreOffset = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    coreGroup.position.x = w < 960 ? 0 : 1.75;
    torusKnotMesh.position.x = w < 960 ? 0 : 3.2;
    knotWire.position.x = torusKnotMesh.position.x;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  updateResponsiveCoreOffset();
  window.addEventListener('resize', updateResponsiveCoreOffset);

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  let lastTime = performance.now();
  let elapsed = 0;
  let waveTick = 0;

  const tick = () => {
    if (disposed) return;
    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (autoMotion) elapsed += delta;

    // Smooth exponential damping
    pointerX = THREE.MathUtils.damp(pointerX, targetPointerX, 4.5, delta);
    pointerY = THREE.MathUtils.damp(pointerY, targetPointerY, 4.5, delta);
    scrollProgress = THREE.MathUtils.damp(scrollProgress, targetScroll, 4.8, delta);
    currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 5.2, delta);

    const act = getActFromScroll(scrollProgress);
    if (act !== currentAct) {
      currentAct = act;
      callbacks.onActChange?.(act);
    }

    // ---------------------------------------------------------
    // 1. Animate Act 1 Core + Satellite Nodes
    // ---------------------------------------------------------
    const heroFactor = THREE.MathUtils.clamp(scrollProgress / 0.28, 0, 1);
    coreGroup.rotation.y = elapsed * 0.24 + pointerX * 0.48 + scrollProgress * 3.4;
    coreGroup.rotation.x =
      Math.sin(elapsed * 0.36) * 0.09 - pointerY * 0.28 + heroFactor * 0.4;
    coreGroup.position.y =
      0.1 + Math.sin(elapsed * 0.85) * 0.1 + heroFactor * 1.1;

    coreMesh.rotation.y = -elapsed * 0.38;
    coreShell.rotation.x = elapsed * 0.16;
    coreShell.rotation.z = -elapsed * 0.2;
    coreShell.scale.setScalar(1 + currentExplode * 0.45);

    capTop.position.y = 0.84 + currentExplode * 0.72;
    capBot.position.y = -0.84 - currentExplode * 0.72;
    waistRing.scale.setScalar(1 + currentExplode * 0.35);

    gimbalOuter.rotation.x = elapsed * 0.32 + scrollProgress * 1.5;
    gimbalOuter.rotation.y = elapsed * 0.18;
    gimbalOuter.scale.setScalar(1 + currentExplode * 0.3 + heroFactor * 0.32);

    glassOrbit.rotation.y = -elapsed * 0.28;
    glassOrbit.rotation.z = elapsed * 0.19 + Math.PI / 5;
    glassOrbit.scale.setScalar(1 + currentExplode * 0.48 + heroFactor * 0.55);

    meridianRing.rotation.z = elapsed * 0.28;
    meridianRing.scale.setScalar(1 + currentExplode * 0.24);

    for (let i = 0; i < projectNodes.length; i++) {
      const node = projectNodes[i];
      const isFocused = hoveredProjectId === node.id || activePreset === node.id;
      _vec3A
        .copy(node.basePos)
        .addScaledVector(node.explodeDir, currentExplode * 0.92 + heroFactor * 0.45);
      _vec3A.y += Math.sin(elapsed * 1.2 + node.bobOffset) * 0.09;
      node.group.position.copy(_vec3A);
      node.group.rotation.y = elapsed * 0.42 + node.bobOffset;
      node.ring.rotation.z = elapsed * 0.55;

      const s = THREE.MathUtils.damp(
        node.group.scale.x,
        isFocused ? 1.28 : 1.0,
        7.5,
        delta
      );
      node.group.scale.setScalar(s);
    }

    // ---------------------------------------------------------
    // 2. Animate Act 2 Tunnel Arches (fly-through depth feel!)
    // ---------------------------------------------------------
    tunnelMesh.position.y = -scrollProgress * 22 + 6;
    tunnelMesh.rotation.z = elapsed * 0.045 + scrollProgress * 1.2 + pointerX * 0.08;
    tunnelMesh.position.z = (scrollProgress * 32) % 6.2;

    // ---------------------------------------------------------
    // 3. Animate Act 3 Torus Knot + Living Wave Matrix
    // ---------------------------------------------------------
    torusKnotMesh.rotation.y = elapsed * 0.28 + pointerX * 0.35;
    torusKnotMesh.rotation.x = elapsed * 0.16 - pointerY * 0.22;
    knotWire.rotation.copy(torusKnotMesh.rotation);
    knotWire.scale.setScalar(1 + Math.sin(elapsed * 0.9) * 0.03);

    // Update bar wave instances only when near Act 3 for extra FPS efficiency
    waveTick++;
    if (scrollProgress > 0.35 && scrollProgress < 0.95 && (waveTick % 1 === 0)) {
      for (let i = 0; i < barCount; i++) {
        const gx = (i % gridSide) - gridSide / 2 + 0.5;
        const gz = Math.floor(i / gridSide) - gridSide / 2 + 0.5;
        const dist = Math.hypot(gx, gz);
        const h =
          0.35 +
          Math.max(
            0,
            Math.sin(dist * 0.8 - elapsed * 1.8) * 1.1 +
              Math.cos(gx * 0.55 + elapsed * 1.2) * 0.45
          );
        _dummy.position.set(gx * 1.18, h * 0.5, gz * 1.18);
        _dummy.scale.set(1, h, 1);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        waveBars.setMatrixAt(i, _dummy.matrix);
      }
      waveBars.instanceMatrix.needsUpdate = true;
    }

    // ---------------------------------------------------------
    // 4. Animate Act 4 Horizon Portal
    // ---------------------------------------------------------
    portalRingA.rotation.z = elapsed * 0.18;
    portalRingB.rotation.x = Math.sin(elapsed * 0.35) * 0.22 + pointerY * 0.15;
    portalRingB.rotation.y = elapsed * 0.14 + pointerX * 0.2;
    portalRingC.rotation.z = -elapsed * 0.24;

    // Gentle starfield drift
    starField.rotation.y = elapsed * 0.015 + pointerX * 0.04;

    // ---------------------------------------------------------
    // Camera Choreography across the full 4-Act Scroll Journey
    // ---------------------------------------------------------
    if (activePreset !== 'overview' && scrollProgress < 0.18) {
      const focused = projectNodes.find((n) => n.id === activePreset);
      if (focused) {
        focused.group.getWorldPosition(_vec3B);
        targetLook.copy(_vec3B);
        desiredCam.set(_vec3B.x + 1.15, _vec3B.y + 0.45, _vec3B.z + 3.25);
      }
    } else {
      // Continuous vertical fly-through along Y mapped smoothly to full page scroll
      const camY = 0.55 - scrollProgress * 25.0;
      const camZ =
        8.2 -
        Math.sin(scrollProgress * Math.PI) * 1.45 +
        (scrollProgress > 0.7 ? (scrollProgress - 0.7) * 3.0 : 0);
      const camX =
        Math.sin(scrollProgress * Math.PI * 2) * 1.15 +
        pointerX * 0.75 +
        (container.clientWidth < 960 ? 0 : 0.25);

      desiredCam.set(camX, camY + pointerY * 0.38, camZ);
      targetLook.set(
        container.clientWidth < 960 ? 0 : -0.15 + pointerX * 0.35,
        camY - 0.35 - pointerY * 0.22,
        -2.5
      );
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCam.x, 4.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCam.y, 4.2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCam.z, 4.2, delta);

    currentLook.x = THREE.MathUtils.damp(currentLook.x, targetLook.x, 4.8, delta);
    currentLook.y = THREE.MathUtils.damp(currentLook.y, targetLook.y, 4.8, delta);
    currentLook.z = THREE.MathUtils.damp(currentLook.z, targetLook.z, 4.8, delta);
    camera.lookAt(currentLook);

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  tick();

  return {
    setExplode(value: number) {
      targetExplode = THREE.MathUtils.clamp(value, 0, 1);
    },
    setAutoMotion(enabled: boolean) {
      autoMotion = enabled;
    },
    setCameraPreset(preset: SceneCameraPreset) {
      activePreset = preset;
    },
    setScrollProgress(progress: number) {
      targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
    },
    setPointer(ndcX: number, ndcY: number) {
      _ndc.set(ndcX, ndcY);
      targetPointerX = THREE.MathUtils.clamp(ndcX, -1, 1);
      targetPointerY = THREE.MathUtils.clamp(ndcY, -1, 1);

      const now = performance.now();
      if (now - lastRaycast < 55 || scrollProgress > 0.22) {
        if (scrollProgress > 0.22 && hoveredProjectId) {
          hoveredProjectId = null;
          callbacks.onHoverProject(null);
        }
        return;
      }
      lastRaycast = now;

      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(interactiveProxies, false);
      const hitId = (hits[0]?.object.userData?.projectId as string | undefined) ?? null;
      if (hitId !== hoveredProjectId) {
        hoveredProjectId = hitId;
        callbacks.onHoverProject(hitId);
      }
    },
    handleClick(ndcX: number, ndcY: number) {
      if (scrollProgress > 0.22) return false;
      _ndc.set(ndcX, ndcY);
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(interactiveProxies, false);
      const hitId = hits[0]?.object.userData?.projectId as string | undefined;
      if (hitId) {
        callbacks.onSelectProject(hitId);
        return true;
      }
      return false;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', updateResponsiveCoreOffset);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });

      brushedTitaniumTex.dispose();
      brushedObsidianTex.dispose();
      glowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
