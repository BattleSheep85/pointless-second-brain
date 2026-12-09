import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { BrainEdge, BrainNode } from '../types';

export interface BrainCanvasProps {
  nodes: BrainNode[];
  edges: BrainEdge[];
  selectedNodeId: string | null;
  searchQuery: string;
  activeCategory: string;
  autoOrbit: boolean;
  overdrive: boolean;
  neuralStorm: boolean;
  cortexDive: boolean;
  bloomStrength: number;
  cpuLoad: number;
  pulseTrigger: { seq: number; nodeId?: string | null };
  activeAgentPing: { seq: number; agentIdx: number };
  wideMode: boolean;
  onSelectNode: (nodeId: string | null) => void;
}

const CATEGORY_COLORS: Record<string, number> = {
  crypto: 0x00f0ff,
  agency: 0x38bdf8,
  dropship: 0xa855f7,
  empire: 0xc084fc,
  mindset: 0x34d399,
  thought: 0xfbbf24,
};

function getCategoryColor(cat: string): number {
  return CATEGORY_COLORS[cat] ?? 0x00f0ff;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function createProceduralBrainGroup(material: THREE.ShaderMaterial): THREE.Group {
  const group = new THREE.Group();
  const buildHemisphere = (side: -1 | 1) => {
    const geo = new THREE.SphereGeometry(1.35, 64, 48);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      v.x = v.x * 0.56 + side * 0.52;
      v.y = v.y * 0.78;
      v.z = v.z * 1.24;
      if (v.y < -0.3) v.y *= 0.75;
      if (side * v.x < 0.14) v.x = side * (0.08 + Math.abs(v.x) * 0.25);
      const folds =
        Math.sin(v.x * 7.5 + v.z * 5.2) * 0.055 +
        Math.cos(v.y * 8.4 - v.z * 6.5) * 0.05 +
        Math.sin((v.x + v.y + v.z) * 11.0) * 0.032;
      v.addScaledVector(v.clone().normalize(), folds);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  };

  group.add(buildHemisphere(-1));
  group.add(buildHemisphere(1));

  const cerebGeo = new THREE.SphereGeometry(0.62, 36, 24);
  const cPos = cerebGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i) * 1.15;
    const y = cPos.getY(i) * 0.68 - 0.72;
    const z = cPos.getZ(i) * 0.78 - 0.85;
    const ridge = Math.sin(y * 32.0) * 0.02;
    cPos.setXYZ(i, x, y + ridge, z);
  }
  cerebGeo.computeVertexNormals();
  group.add(new THREE.Mesh(cerebGeo, material));

  const stemGeo = new THREE.CylinderGeometry(0.24, 0.16, 0.95, 20);
  const stem = new THREE.Mesh(stemGeo, material);
  stem.position.set(0, -1.2, -0.35);
  stem.rotation.x = 0.26;
  group.add(stem);

  return group;
}

function buildGyroRing(radius: number, color: number, tickCount: number, opacity: number): THREE.Group {
  const g = new THREE.Group();
  // Main sleek ring
  const ringGeo = new THREE.TorusGeometry(radius, 0.014, 8, 128);
  const ringMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  g.add(new THREE.Mesh(ringGeo, ringMat));

  // Accent segmented arcs
  for (let a = 0; a < 3; a++) {
    const arcGeo = new THREE.TorusGeometry(radius + 0.08, 0.018, 6, 28, Math.PI * 0.24);
    const arcMesh = new THREE.Mesh(arcGeo, ringMat);
    arcMesh.rotation.z = (a * Math.PI * 2) / 3;
    g.add(arcMesh);
  }

  // Precision radial degree tick marks
  const tickPts: number[] = [];
  for (let i = 0; i < tickCount; i++) {
    const th = (i / tickCount) * Math.PI * 2;
    const len = i % 6 === 0 ? 0.22 : 0.09;
    const r0 = radius - len * 0.5;
    const r1 = radius + len * 0.5;
    tickPts.push(Math.cos(th) * r0, Math.sin(th) * r0, 0, Math.cos(th) * r1, Math.sin(th) * r1, 0);
  }
  const tickGeo = new THREE.BufferGeometry();
  tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
  const tickMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: opacity * 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  g.add(new THREE.LineSegments(tickGeo, tickMat));
  return g;
}

function buildFloorRadarDisc(): { group: THREE.Group; sweep: THREE.Mesh } {
  const group = new THREE.Group();
  group.position.set(0, -5.35, 0);

  const ringRadii = [1.4, 2.7, 4.0, 5.3];
  for (const r of ringRadii) {
    const geo = new THREE.RingGeometry(r - 0.018, r, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: r === 5.3 ? 0xa855f7 : 0x00f0ff,
      transparent: true,
      opacity: r === 5.3 ? 0.26 : 0.16,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    group.add(m);
  }

  // Radial spokes
  const spokePts: number[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    spokePts.push(0, 0, 0, Math.cos(a) * 5.3, 0, Math.sin(a) * 5.3);
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokePts, 3));
  const spMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  group.add(new THREE.LineSegments(spGeo, spMat));

  // Rotating translucent sweep wedge
  const sweepGeo = new THREE.CircleGeometry(5.28, 32, 0, Math.PI * 0.28);
  const sweepMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sweep = new THREE.Mesh(sweepGeo, sweepMat);
  sweep.rotation.x = -Math.PI / 2;
  group.add(sweep);

  return { group, sweep };
}

const HOLOGRAM_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPosition;

  void main() {
    vLocalPosition = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const HOLOGRAM_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uCpuLoad;
  uniform float uOverdrive;
  uniform float uPulseTime;
  uniform vec3 uColorCore;
  uniform vec3 uColorRim;
  uniform vec3 uColorAccent;

  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying vec3 vLocalPosition;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 N = normalize(vNormal);
    float ndotv = abs(dot(N, viewDir));
    float fresnel = pow(1.0 - ndotv, 2.05);

    float foldGlow = 0.5 + 0.5 * sin(vWorldPosition.x * 8.0 + vWorldPosition.y * 6.5 - uTime * 1.6);
    float scan = 0.84 + 0.16 * sin(vWorldPosition.y * 42.0 - uTime * (2.6 + uCpuLoad * 0.03));

    float waveY = mod(uTime * (0.9 + uOverdrive * 1.4), 5.2) - 2.6;
    float waveBand = exp(-pow((vWorldPosition.y - waveY) * 2.8, 2.0));

    float dt = uTime - uPulseTime;
    float shock = 0.0;
    if (dt >= 0.0 && dt < 2.2) {
      float radius = dt * 3.8;
      float dist = length(vWorldPosition);
      shock = exp(-pow((dist - radius) * 3.4, 2.0)) * (1.0 - dt / 2.2);
    }

    vec3 base = mix(uColorCore, uColorRim, fresnel * 0.92 + foldGlow * 0.14);
    base = mix(base, uColorAccent, waveBand * 0.35 + shock * 0.8 + uOverdrive * 0.22 * fresnel);

    float intensity = (0.28 + fresnel * 1.5 + waveBand * 0.48 + shock * 1.75) * scan;
    float alpha = clamp(0.24 + fresnel * 0.72 + waveBand * 0.25 + shock * 0.55, 0.0, 0.98);

    gl_FragColor = vec4(base * intensity, alpha);
  }
`;

export const BrainCanvas: React.FC<BrainCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  searchQuery,
  activeCategory,
  autoOrbit,
  overdrive,
  neuralStorm,
  cortexDive,
  bloomStrength,
  cpuLoad,
  pulseTrigger,
  activeAgentPing,
  wideMode,
  onSelectNode,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelLayerRef = useRef<HTMLDivElement | null>(null);

  const propsRef = useRef({
    selectedNodeId,
    searchQuery,
    activeCategory,
    autoOrbit,
    overdrive,
    neuralStorm,
    cortexDive,
    bloomStrength,
    cpuLoad,
    wideMode,
    onSelectNode,
  });
  propsRef.current = {
    selectedNodeId,
    searchQuery,
    activeCategory,
    autoOrbit,
    overdrive,
    neuralStorm,
    cortexDive,
    bloomStrength,
    cpuLoad,
    wideMode,
    onSelectNode,
  };

  const sceneApiRef = useRef<{
    triggerPulse: (nodeId?: string | null) => void;
    focusNode: (nodeId: string) => void;
    pingAgent: (agentIdx: number) => void;
  } | null>(null);

  useEffect(() => {
    if (pulseTrigger.seq > 0) {
      sceneApiRef.current?.triggerPulse(pulseTrigger.nodeId);
    }
  }, [pulseTrigger]);

  useEffect(() => {
    if (activeAgentPing.seq > 0) {
      sceneApiRef.current?.pingAgent(activeAgentPing.agentIdx);
    }
  }, [activeAgentPing]);

  useEffect(() => {
    if (selectedNodeId) {
      sceneApiRef.current?.focusNode(selectedNodeId);
    }
  }, [selectedNodeId]);

  useEffect(() => {
    const container = containerRef.current;
    const labelLayer = labelLayerRef.current;
    if (!container || !labelLayer) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobileInit = width < 900;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(isMobileInit ? 48 : 42, width / height, 0.1, 120);
    camera.position.set(0, isMobileInit ? 0.35 : 0.65, isMobileInit ? 19.2 : 15.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      propsRef.current.bloomStrength,
      0.55,
      0.18
    );
    composer.addPass(bloomPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = isMobileInit ? 9.0 : 5.5;
    controls.maxDistance = isMobileInit ? 28 : 22;
    controls.autoRotate = propsRef.current.autoOrbit;
    controls.autoRotateSpeed = 0.48;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Deep Space Starfield
    const starCount = 1100;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 14 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
      const isViolet = Math.random() > 0.72;
      starCol[i * 3] = isViolet ? 0.66 : 0.1;
      starCol[i * 3 + 1] = isViolet ? 0.35 : 0.85;
      starCol[i * 3 + 2] = 1.0;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 2. Holographic 3D Brain Core
    const holoUniforms = {
      uTime: { value: 0 },
      uCpuLoad: { value: 15 },
      uOverdrive: { value: 0 },
      uPulseTime: { value: -10 },
      uColorCore: { value: new THREE.Color(0x063970) },
      uColorRim: { value: new THREE.Color(0x00f0ff) },
      uColorAccent: { value: new THREE.Color(0xc084fc) },
    };

    const holoMat = new THREE.ShaderMaterial({
      vertexShader: HOLOGRAM_VERTEX_SHADER,
      fragmentShader: HOLOGRAM_FRAGMENT_SHADER,
      uniforms: holoUniforms,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const brainHolder = new THREE.Group();
    rootGroup.add(brainHolder);

    const coreGlowGeo = new THREE.SphereGeometry(1.15, 24, 24);
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: 0x00c8ff,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    brainHolder.add(new THREE.Mesh(coreGlowGeo, coreGlowMat));

    let activeBrainMesh: THREE.Object3D = createProceduralBrainGroup(holoMat);
    activeBrainMesh.rotation.y = Math.PI * 0.42;
    brainHolder.add(activeBrainMesh);

    let brainSparkles: THREE.Points | null = null;
    const loader = new GLTFLoader();
    let disposed = false;
    loader.load(
      '/models/brain.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 4.35 / maxDim;

        const sparkleCoords: number[] = [];
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.material = holoMat;
            const posAttr = mesh.geometry.attributes.position;
            if (posAttr) {
              const step = Math.max(1, Math.floor(posAttr.count / 1400));
              for (let i = 0; i < posAttr.count; i += step) {
                sparkleCoords.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
              }
            }
          }
        });

        const wrapper = new THREE.Group();
        model.position.sub(center);
        wrapper.add(model);
        wrapper.scale.setScalar(scale);
        wrapper.rotation.y = Math.PI * 0.35;

        if (sparkleCoords.length > 0) {
          const spGeo = new THREE.BufferGeometry();
          spGeo.setAttribute('position', new THREE.Float32BufferAttribute(sparkleCoords, 3));
          const spMat = new THREE.PointsMaterial({
            color: 0x7ef9ff,
            size: 0.04,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          brainSparkles = new THREE.Points(spGeo, spMat);
          brainSparkles.position.copy(model.position);
          wrapper.add(brainSparkles);
        }

        brainHolder.remove(activeBrainMesh);
        activeBrainMesh = wrapper;
        brainHolder.add(activeBrainMesh);
      },
      undefined,
      () => {
        // Keep procedural fallback
      }
    );

    // 3. Three Counter-Rotating Holographic Gyroscope / Astrolabe Rings
    const gyroRing1 = buildGyroRing(3.05, 0x00f0ff, 72, 0.34);
    gyroRing1.rotation.set(Math.PI * 0.38, 0.2, 0);
    rootGroup.add(gyroRing1);

    const gyroRing2 = buildGyroRing(3.7, 0xa855f7, 60, 0.28);
    gyroRing2.rotation.set(-Math.PI * 0.3, Math.PI * 0.25, 0.4);
    rootGroup.add(gyroRing2);

    const gyroRing3 = buildGyroRing(5.32, 0x38bdf8, 96, 0.2);
    gyroRing3.rotation.set(Math.PI * 0.52, -0.15, 0.1);
    rootGroup.add(gyroRing3);

    // 4. 3D Polar Radar Floor Disc beneath the brain
    const floorRadar = buildFloorRadarDisc();
    rootGroup.add(floorRadar.group);

    // 5. Six Orbiting Holographic "Sub-Agent" Drones with Comet Trails
    const droneColors = [0x00f0ff, 0xa855f7, 0x38bdf8, 0xe879f9, 0x34d399, 0xfbbf24];
    const droneGeo = new THREE.OctahedronGeometry(0.11, 0);
    const TRAIL_LEN = 18;
    const drones = droneColors.map((col, idx) => {
      const mat = new THREE.MeshBasicMaterial({ color: col });
      const mesh = new THREE.Mesh(droneGeo, mat);
      rootGroup.add(mesh);

      const trailPts = new Float32Array(TRAIL_LEN * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPts, 3));
      const trailMat = new THREE.LineBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const trail = new THREE.Line(trailGeo, trailMat);
      rootGroup.add(trail);

      return {
        mesh,
        trail,
        trailPts,
        radius: 2.85 + idx * 0.22,
        speed: (idx % 2 === 0 ? 1 : -1) * (0.55 + idx * 0.14),
        inclX: 0.45 + idx * 0.38,
        inclZ: -0.35 + idx * 0.28,
        phase: (idx / 6) * Math.PI * 2,
        pos: new THREE.Vector3(),
      };
    });

    // 6. Outer Geodesic Particle Halo Sphere
    const haloCount = 2400;
    const haloPos = new Float32Array(haloCount * 3);
    const haloCol = new Float32Array(haloCount * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < haloCount; i++) {
      const y = 1 - (i / (haloCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const r = 4.65 + (Math.random() - 0.5) * 0.28;
      haloPos[i * 3] = Math.cos(theta) * radiusAtY * r;
      haloPos[i * 3 + 1] = y * r;
      haloPos[i * 3 + 2] = Math.sin(theta) * radiusAtY * r;
      const mixV = Math.random();
      haloCol[i * 3] = mixV > 0.72 ? 0.68 : 0.0;
      haloCol[i * 3 + 1] = mixV > 0.72 ? 0.35 : 0.92;
      haloCol[i * 3 + 2] = 1.0;
    }
    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
    haloGeo.setAttribute('color', new THREE.BufferAttribute(haloCol, 3));
    const haloMat = new THREE.PointsMaterial({
      size: 0.036,
      vertexColors: true,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSphere = new THREE.Points(haloGeo, haloMat);
    rootGroup.add(haloSphere);

    const outerRingGeo = new THREE.IcosahedronGeometry(4.78, 2);
    const outerRingEdges = new THREE.EdgesGeometry(outerRingGeo);
    const outerRingMat = new THREE.LineBasicMaterial({
      color: 0x00d8ff,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerWire = new THREE.LineSegments(outerRingEdges, outerRingMat);
    rootGroup.add(outerWire);

    // 7. Real Data Constellation Nodes
    const visibleNodes = nodes.filter((n) => n.featuredIn3D);
    const nodePositions = new Map<string, THREE.Vector3>();
    const nodeMeshes: THREE.Mesh[] = [];
    const nodeMeshById = new Map<string, THREE.Mesh>();

    const sphereNodeGeo = new THREE.SphereGeometry(0.048, 14, 14);
    const haloNodeGeo = new THREE.SphereGeometry(0.095, 12, 12);

    const N = Math.max(1, visibleNodes.length);
    visibleNodes.forEach((node, idx) => {
      const y = 1 - ((idx + 0.5) / N) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const jitter = (hashString(node.id) - 0.5) * 0.35;
      const theta = goldenAngle * idx + jitter;
      const shellR = 4.55 + (hashString(node.label) - 0.5) * 0.36;

      const pos = new THREE.Vector3(
        Math.cos(theta) * radiusAtY * shellR,
        y * shellR,
        Math.sin(theta) * radiusAtY * shellR
      );
      nodePositions.set(node.id, pos);

      const colorHex = getCategoryColor(node.category);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      const mesh = new THREE.Mesh(sphereNodeGeo, mat);
      mesh.position.copy(pos);
      const baseScale = 0.72 + Math.min(0.45, node.activityScore * 0.12);
      mesh.scale.setScalar(baseScale);
      mesh.userData = { nodeId: node.id, baseScale, colorHex };

      const glowMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      mesh.add(new THREE.Mesh(haloNodeGeo, glowMat));

      rootGroup.add(mesh);
      nodeMeshes.push(mesh);
      nodeMeshById.set(node.id, mesh);
    });

    // 8. Cyan & Violet Synaptic Laser Lines
    const activeEdges: {
      a: THREE.Vector3;
      b: THREE.Vector3;
      source: string;
      target: string;
      kind: BrainEdge['kind'];
    }[] = [];
    const linePositions: number[] = [];
    const lineColors: number[] = [];
    const cCyan = new THREE.Color(0x00f0ff);
    const cViolet = new THREE.Color(0xa855f7);
    const cMagenta = new THREE.Color(0xe879f9);
    const cGold = new THREE.Color(0xfbbf24);

    for (const edge of edges) {
      const a = nodePositions.get(edge.source);
      const b = nodePositions.get(edge.target);
      if (!a || !b) continue;
      activeEdges.push({ a, b, source: edge.source, target: edge.target, kind: edge.kind });
      linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      const col =
        edge.kind === 'stack'
          ? cViolet
          : edge.kind === 'host'
            ? cMagenta
            : edge.kind === 'assoc'
              ? cGold
              : cCyan;
      lineColors.push(col.r, col.g, col.b, col.r * 0.65, col.g * 0.65, col.b * 0.9);
    }

    for (let i = 0; i < visibleNodes.length; i += 4) {
      const p = nodePositions.get(visibleNodes[i].id);
      if (!p) continue;
      const inner = p.clone().normalize().multiplyScalar(1.95);
      linePositions.push(p.x, p.y, p.z, inner.x, inner.y, inner.z);
      const col = i % 8 === 0 ? cViolet : cCyan;
      lineColors.push(col.r * 0.4, col.g * 0.4, col.b * 0.5, col.r * 0.8, col.g * 0.8, col.b * 0.9);
    }

    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    edgeGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    rootGroup.add(new THREE.LineSegments(edgeGeo, edgeMat));

    // 9. Animated Synapse Signal Pulses
    const pulseCount = Math.min(110, Math.max(28, activeEdges.length));
    const pulsePositions = new Float32Array(pulseCount * 3);
    const pulseColors = new Float32Array(pulseCount * 3);
    const pulseState = Array.from({ length: pulseCount }, (_, i) => ({
      edgeIdx: activeEdges.length > 0 ? i % activeEdges.length : 0,
      t: Math.random(),
      speed: 0.24 + Math.random() * 0.45,
      dir: Math.random() > 0.5 ? 1 : -1,
    }));
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    pulseGeo.setAttribute('color', new THREE.BufferAttribute(pulseColors, 3));
    const pulseMat = new THREE.PointsMaterial({
      size: 0.095,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    rootGroup.add(new THREE.Points(pulseGeo, pulseMat));

    // 10. Dynamic Volumetric Synaptic Lightning Arcs Pool
    const ARC_POOL = 10;
    const ARC_SEGS = 14;
    const lightningPool = Array.from({ length: ARC_POOL }, (_, idx) => {
      const pts = new Float32Array((ARC_SEGS + 1) * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? 0x7ef9ff : 0xe879f9,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      rootGroup.add(line);
      return { line, geo, mat, pts, life: 0, maxLife: 0.42 };
    });

    let nextArcIdx = 0;
    const spawnLightning = (from: THREE.Vector3, to: THREE.Vector3, magenta = false) => {
      const slot = lightningPool[nextArcIdx % ARC_POOL];
      nextArcIdx++;
      slot.life = 0.45;
      slot.maxLife = 0.45;
      slot.mat.color.setHex(magenta ? 0xe879f9 : 0x7ef9ff);
      const mid = from.clone().add(to).multiplyScalar(0.5);
      const perp = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
        .normalize()
        .multiplyScalar(0.55 + Math.random() * 0.65);
      mid.add(perp);

      const tmp = new THREE.Vector3();
      for (let i = 0; i <= ARC_SEGS; i++) {
        const t = i / ARC_SEGS;
        const it = 1 - t;
        // Quadratic Bezier + jagged electric displacement
        tmp.set(
          it * it * from.x + 2 * it * t * mid.x + t * t * to.x,
          it * it * from.y + 2 * it * t * mid.y + t * t * to.y,
          it * it * from.z + 2 * it * t * mid.z + t * t * to.z
        );
        if (i > 0 && i < ARC_SEGS) {
          const jag = 0.16;
          tmp.x += (Math.random() - 0.5) * jag;
          tmp.y += (Math.random() - 0.5) * jag;
          tmp.z += (Math.random() - 0.5) * jag;
        }
        slot.pts[i * 3] = tmp.x;
        slot.pts[i * 3 + 1] = tmp.y;
        slot.pts[i * 3 + 2] = tmp.z;
      }
      (slot.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    };

    // 11. Expanding 3D Holographic Shockwave Ring Mesh
    const shockGeo = new THREE.TorusGeometry(1.0, 0.032, 12, 96);
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(shockGeo, shockMat);
    shockRing.rotation.x = Math.PI / 2;
    rootGroup.add(shockRing);
    let shockAge = 99;

    // 12. 3D Target Lock Reticle + Core Laser Tether on Selected Node
    const reticleGroup = new THREE.Group();
    const retOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.255, 32),
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const retInner = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.165, 6),
      new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    reticleGroup.add(retOuter, retInner);
    reticleGroup.visible = false;
    rootGroup.add(reticleGroup);

    const tetherPts = new Float32Array(6);
    const tetherGeo = new THREE.BufferGeometry();
    tetherGeo.setAttribute('position', new THREE.BufferAttribute(tetherPts, 3));
    const tetherMat = new THREE.LineBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tetherLine = new THREE.Line(tetherGeo, tetherMat);
    tetherLine.visible = false;
    rootGroup.add(tetherLine);

    // 13. Lightweight DOM Labels Overlay
    labelLayer.innerHTML = '';
    const labelEls = new Map<string, HTMLButtonElement>();
    visibleNodes.forEach((node) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `brain-node-label kind-${node.kind}`;
      btn.textContent = node.label;
      btn.dataset.nodeId = node.id;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        propsRef.current.onSelectNode(node.id);
      });
      labelLayer.appendChild(btn);
      labelEls.set(node.id, btn);
    });

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.nodeId as string;
        propsRef.current.onSelectNode(hitId);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    let focusTargetDir: THREE.Vector3 | null = null;
    let focusLerpFrames = 0;
    const originVec = new THREE.Vector3(0, 0, 0);

    sceneApiRef.current = {
      triggerPulse: (nodeId) => {
        holoUniforms.uPulseTime.value = holoUniforms.uTime.value;
        shockAge = 0;
        const allPos = Array.from(nodePositions.values());
        const sourcePos = (nodeId && nodePositions.get(nodeId)) || originVec;
        for (let i = 0; i < Math.min(7, allPos.length); i++) {
          const target = allPos[Math.floor(Math.random() * allPos.length)];
          spawnLightning(sourcePos, target, i % 2 === 1);
        }
        pulseState.forEach((p) => {
          p.speed = 0.95 + Math.random() * 1.1;
        });
        setTimeout(() => {
          pulseState.forEach((p) => {
            p.speed = 0.24 + Math.random() * 0.45;
          });
        }, 1800);
      },
      focusNode: (nodeId: string) => {
        const pos = nodePositions.get(nodeId);
        if (!pos) return;
        spawnLightning(originVec, pos, false);
        const worldPos = pos.clone().applyMatrix4(rootGroup.matrixWorld);
        const isMob = (container.clientWidth || window.innerWidth) < 900;
        focusTargetDir = worldPos.normalize().multiplyScalar(isMob ? 16.5 : 13.2);
        focusLerpFrames = 38;
      },
      pingAgent: (agentIdx: number) => {
        const d = drones[agentIdx % drones.length];
        if (!d) return;
        spawnLightning(originVec, d.pos, true);
        const allPos = Array.from(nodePositions.values());
        if (allPos.length > 0) {
          spawnLightning(d.pos, allPos[Math.floor(Math.random() * allPos.length)], false);
        }
      },
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const isMob = w < 900;
      camera.fov = isMob ? 48 : 42;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      controls.minDistance = isMob ? 9.0 : 5.5;
      controls.maxDistance = isMob ? 28 : 22;
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 60fps Animation Loop
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    const worldVec = new THREE.Vector3();
    const nodePosList = Array.from(nodePositions.values());
    let stormTimer = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const {
        selectedNodeId: selId,
        searchQuery: q,
        activeCategory: cat,
        autoOrbit: orbit,
        overdrive: od,
        neuralStorm: storm,
        cortexDive: dive,
        bloomStrength: bloom,
        cpuLoad: cpu,
      } = propsRef.current;

      const chaosMult = storm ? 2.4 : od ? 1.7 : 1.0;

      holoUniforms.uTime.value = elapsed;
      holoUniforms.uCpuLoad.value = cpu;
      holoUniforms.uOverdrive.value = od || storm ? 1.0 : 0.0;
      bloomPass.strength = storm
        ? Math.min(1.25, bloom + 0.35)
        : od
          ? Math.min(1.1, bloom + 0.22)
          : bloom;

      controls.autoRotate = orbit && !dive && focusLerpFrames === 0;
      controls.autoRotateSpeed = 0.45 * chaosMult;

      // Brain breathing & rotation
      const breath = 1 + Math.sin(elapsed * (1.4 * chaosMult)) * 0.018;
      brainHolder.scale.setScalar(breath);
      brainHolder.rotation.y += dt * 0.09 * chaosMult;
      haloSphere.rotation.y -= dt * 0.025 * chaosMult;
      haloSphere.rotation.x += dt * 0.008;
      starField.rotation.y += dt * 0.006;

      // Counter-rotating Gyroscope Astrolabe Rings
      gyroRing1.rotation.z += dt * 0.28 * chaosMult;
      gyroRing1.rotation.x += dt * 0.09 * chaosMult;
      gyroRing2.rotation.z -= dt * 0.21 * chaosMult;
      gyroRing2.rotation.y += dt * 0.14 * chaosMult;
      gyroRing3.rotation.z += dt * 0.11 * chaosMult;
      floorRadar.sweep.rotation.z -= dt * 0.9 * chaosMult;

      // Orbiting Sub-Agent Drones + Comet Trails
      for (const d of drones) {
        const a = elapsed * d.speed * (storm ? 1.85 : 1.0) + d.phase;
        const x0 = Math.cos(a) * d.radius;
        const z0 = Math.sin(a) * d.radius;
        const y0 = Math.sin(a * 2 + d.inclX) * 1.15;
        d.pos.set(
          x0 * Math.cos(d.inclZ) - y0 * Math.sin(d.inclZ),
          x0 * Math.sin(d.inclZ) + y0 * Math.cos(d.inclZ),
          z0
        );
        d.mesh.position.copy(d.pos);
        d.mesh.rotation.y += dt * 2.5;
        d.mesh.rotation.x += dt * 1.8;

        // Shift comet trail
        for (let i = TRAIL_LEN - 1; i > 0; i--) {
          d.trailPts[i * 3] = d.trailPts[(i - 1) * 3];
          d.trailPts[i * 3 + 1] = d.trailPts[(i - 1) * 3 + 1];
          d.trailPts[i * 3 + 2] = d.trailPts[(i - 1) * 3 + 2];
        }
        d.trailPts[0] = d.pos.x;
        d.trailPts[1] = d.pos.y;
        d.trailPts[2] = d.pos.z;
        (d.trail.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }

      // Neural Storm continuous lightning bolts
      if (storm && nodePosList.length > 0) {
        stormTimer += dt;
        if (stormTimer > 0.16) {
          stormTimer = 0;
          const target = nodePosList[Math.floor(Math.random() * nodePosList.length)];
          const start = Math.random() > 0.4 ? originVec : nodePosList[Math.floor(Math.random() * nodePosList.length)];
          spawnLightning(start, target, Math.random() > 0.45);
        }
      }

      // Fade active lightning arcs
      for (const slot of lightningPool) {
        if (slot.life > 0) {
          slot.life -= dt;
          slot.mat.opacity = Math.max(0, (slot.life / slot.maxLife) * 0.95);
        } else {
          slot.mat.opacity = 0;
        }
      }

      // Expanding 3D Shockwave Ring
      if (shockAge < 1.5) {
        shockAge += dt;
        const p = shockAge / 1.5;
        shockRing.scale.setScalar(1 + p * 6.8);
        shockMat.opacity = (1 - p) * 0.78;
      } else {
        shockMat.opacity = 0;
      }

      // 3D Target Lock Reticle + Core Tether
      if (selId && nodePositions.has(selId)) {
        const sp = nodePositions.get(selId)!;
        reticleGroup.visible = true;
        reticleGroup.position.copy(sp);
        reticleGroup.lookAt(camera.position);
        retOuter.rotation.z += dt * 1.4;
        retInner.rotation.z -= dt * 2.2;

        tetherLine.visible = true;
        tetherPts[0] = 0;
        tetherPts[1] = 0;
        tetherPts[2] = 0;
        tetherPts[3] = sp.x;
        tetherPts[4] = sp.y;
        tetherPts[5] = sp.z;
        (tetherGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      } else {
        reticleGroup.visible = false;
        tetherLine.visible = false;
      }

      // Cinematic Cortex Dive camera fly-through
      if (dive) {
        const r = 11.4 + Math.sin(elapsed * 0.55) * 4.4;
        const theta = elapsed * 0.42;
        const yCam = Math.sin(elapsed * 0.78) * 3.6;
        camera.position.lerp(
          new THREE.Vector3(Math.cos(theta) * r, yCam, Math.sin(theta) * r),
          0.045
        );
        camera.lookAt(0, 0, 0);
      } else if (focusTargetDir && focusLerpFrames > 0) {
        camera.position.lerp(focusTargetDir, 0.08);
        focusLerpFrames--;
      }

      controls.update();

      // Update synapse signal pulses
      if (activeEdges.length > 0) {
        const pAttr = pulseGeo.attributes.position as THREE.BufferAttribute;
        const cAttr = pulseGeo.attributes.color as THREE.BufferAttribute;
        for (let i = 0; i < pulseState.length; i++) {
          const st = pulseState[i];
          st.t += dt * st.speed * chaosMult * st.dir;
          if (st.t > 1) {
            st.t = 0;
            st.edgeIdx = (st.edgeIdx + 7) % activeEdges.length;
          } else if (st.t < 0) {
            st.t = 1;
            st.edgeIdx = (st.edgeIdx + 5) % activeEdges.length;
          }
          const e = activeEdges[st.edgeIdx];
          pAttr.setXYZ(
            i,
            e.a.x + (e.b.x - e.a.x) * st.t,
            e.a.y + (e.b.y - e.a.y) * st.t,
            e.a.z + (e.b.z - e.a.z) * st.t
          );
          const isViolet = e.kind === 'stack' || e.kind === 'host';
          cAttr.setXYZ(i, isViolet ? 0.92 : 0.4, isViolet ? 0.45 : 0.98, 1.0);
        }
        pAttr.needsUpdate = true;
        cAttr.needsUpdate = true;
      }

      // Project 2D labels safely inside the center area
      const queryLower = q.trim().toLowerCase();
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;

      const labelCandidates: {
        id: string;
        x: number;
        y: number;
        priority: number;
        matched: boolean;
      }[] = [];

      for (const node of visibleNodes) {
        const mesh = nodeMeshById.get(node.id);
        if (!mesh) continue;
        const baseScale = mesh.userData.baseScale as number;
        const isSelected = node.id === selId;
        const matchesCat =
          cat === 'all' ||
          node.category === cat ||
          (cat === 'agency' && node.category === 'empire');
        const matchesQuery =
          !queryLower ||
          node.label.toLowerCase().includes(queryLower) ||
          node.summary.toLowerCase().includes(queryLower) ||
          node.category.toLowerCase().includes(queryLower);

        const targetScale = isSelected
          ? baseScale * 2.0
          : matchesQuery && queryLower
            ? baseScale * 1.55
            : matchesCat
              ? baseScale
              : baseScale * 0.42;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);

        worldVec.copy(mesh.position).applyMatrix4(rootGroup.matrixWorld);
        projVec.copy(worldVec).project(camera);

        if (projVec.z < 1 && projVec.z > -1) {
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          const isMob = w < 900;
          const sideMargin = isMob ? 16 : propsRef.current.wideMode ? 36 : 336;
          const topMargin = isMob ? 156 : 86;
          const bottomMargin = isMob ? 126 : 78;
          const inViewport = sx > sideMargin && sx < w - sideMargin && sy > topMargin && sy < h - bottomMargin;
          const distFromCenter = Math.hypot(sx - w * 0.5, sy - h * 0.5);
          const minCenterClear = Math.min(w, h) * (isMob ? 0.14 : 0.15);
          const isFront = worldVec.clone().sub(camera.position).length() < camera.position.length() + 1.2;

          if (
            inViewport &&
            (isSelected ||
              (matchesQuery && queryLower) ||
              (matchesCat && isFront && distFromCenter > minCenterClear))
          ) {
            labelCandidates.push({
              id: node.id,
              x: sx,
              y: sy,
              priority:
                (isSelected ? 100 : 0) +
                (queryLower && matchesQuery ? 40 : 0) +
                node.activityScore +
                (node.kind === 'thought' ? 2.5 : 0),
              matched: isSelected || Boolean(queryLower && matchesQuery),
            });
          }
        }
      }

      labelCandidates.sort((a, b) => b.priority - a.priority);
      const placed: { x: number; y: number }[] = [];
      const shownIds = new Set<string>();
      const isMobFrame = w < 900;
      const maxLabels = isMobFrame ? (queryLower ? 12 : 9) : queryLower ? 26 : 20;
      const collideX = isMobFrame ? 88 : 108;

      for (const cand of labelCandidates) {
        if (shownIds.size >= maxLabels && !cand.matched) continue;
        const collides =
          !cand.matched &&
          placed.some((p) => Math.abs(p.x - cand.x) < collideX && Math.abs(p.y - cand.y) < 26);
        if (collides) continue;
        placed.push({ x: cand.x, y: cand.y });
        shownIds.add(cand.id);
        const el = labelEls.get(cand.id);
        if (el) {
          el.style.opacity = cand.matched ? '1' : '0.86';
          el.style.pointerEvents = 'auto';
          el.style.transform = `translate3d(${cand.x.toFixed(1)}px, ${(cand.y - 14).toFixed(1)}px, 0) translate(-50%, -100%)`;
          el.classList.toggle('is-selected', cand.id === selId);
        }
      }

      for (const [id, el] of labelEls.entries()) {
        if (!shownIds.has(id)) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }

      composer.render();
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();
      renderer.dispose();
    };
  }, [nodes, edges]);

  return (
    <div className={`brain-stage ${wideMode ? 'is-wide' : ''}`}>
      <div ref={containerRef} className="brain-webgl" />
      <div ref={labelLayerRef} className="brain-label-layer" />
    </div>
  );
};
