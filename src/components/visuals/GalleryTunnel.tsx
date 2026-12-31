/* eslint-disable */
// Exact Originkit Gallery Tunnel (Three.js) with original multi-color slabs and faint matte-black aesthetic
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const DEFAULT_COLORS = ['#FF6A00', '#AB54F7', '#EA3737', '#0072E3', '#00AA3C', '#FFB200'];
const TUNNEL_WIDTH = 2;
const TUNNEL_HEIGHT = 1.8;
const SEGMENT_DEPTH = 1;
const NUM_SEGMENTS = 15;
const LINE_RADIUS = 0.003;
const SCROLL_TO_Z = 0.05;
const CAMERA_CHASE = 0.1;
const FOG_FAR = NUM_SEGMENTS * SEGMENT_DEPTH * 0.95;

export interface GalleryTunnelProps {
  className?: string;
  colors?: string[];
  lineColor?: string;
  lineOpacity?: number;
  slabOpacity?: number;
  grid?: number;
  speed?: number;
  fade?: number;
}

/**
 * Exact Originkit Gallery Tunnel Three.js scene keeping the original #B0B0B0 grid tubes
 * and vibrant multi-color slabs (#FF6A00, #AB54F7, #EA3737, #0072E3, #00AA3C, #FFB200)
 * rendered softly/faintly behind the hero BloomingFlower.
 */
export function GalleryTunnel({
  className = '',
  colors = DEFAULT_COLORS,
  lineColor = '#B0B0B0',
  lineOpacity = 42,
  slabOpacity = 0.24,
  grid = 4,
  speed = 46,
  fade = 100,
}: GalleryTunnelProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const palette = useMemo(() => (colors.length ? colors : DEFAULT_COLORS), [colors]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;

    const prefersReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-reduced-motion');

    const isDark = () => document.documentElement.classList.contains('dark');
    const getBgHex = () => (isDark() ? '#000000' : '#EAEAE2');
    const getLineHex = () => (isDark() ? lineColor : '#64748B');
    const getLineAlpha = () => {
      const base = Math.min(100, Math.max(0, lineOpacity)) / 100;
      return isDark() ? base : Math.min(0.45, base * 0.86);
    };
    const getSlabAlpha = () => (isDark() ? slabOpacity : Math.min(0.26, slabOpacity * 0.68));

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(getBgHex());
    scene.background = bgColor;

    const fogNear = Math.min(FOG_FAR * (1 - Math.min(100, Math.max(0, fade)) / 100), FOG_FAR - 0.01);
    const fog = new THREE.Fog(bgColor.clone(), fogNear, FOG_FAR);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const lineMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(getLineHex()),
      transparent: true,
      opacity: getLineAlpha(),
    });

    const hw = TUNNEL_WIDTH / 2;
    const hh = TUNNEL_HEIGHT / 2;
    const cols = Math.max(1, Math.round(grid));
    const rows = Math.max(1, Math.round(grid));
    const colW = TUNNEL_WIDTH / cols;
    const rowH = TUNNEL_HEIGHT / rows;

    const geoFloor = new THREE.PlaneGeometry(colW, SEGMENT_DEPTH);
    const geoWall = new THREE.PlaneGeometry(SEGMENT_DEPTH, rowH);

    const geoTubeZ = new THREE.TubeGeometry(
      new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -SEGMENT_DEPTH)),
      1,
      LINE_RADIUS,
      8,
    );
    const geoTubeX = new THREE.TubeGeometry(
      new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(TUNNEL_WIDTH, 0, 0)),
      1,
      LINE_RADIUS,
      8,
    );
    const geoTubeY = new THREE.TubeGeometry(
      new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, TUNNEL_HEIGHT, 0)),
      1,
      LINE_RADIUS,
      8,
    );

    const colorMats = palette.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex),
          transparent: true,
          opacity: getSlabAlpha(),
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
    );

    const tube = (geo: THREE.BufferGeometry, x: number, y: number, z = 0) => {
      const m = new THREE.Mesh(geo, lineMaterial);
      m.position.set(x, y, z);
      return m;
    };

    const SLOTS: Array<{ geo: THREE.BufferGeometry; pos: THREE.Vector3; rot: THREE.Euler }> = [];
    {
      const z = -SEGMENT_DEPTH / 2;
      for (let i = 0; i < cols; i++) {
        const x = -hw + i * colW + colW / 2;
        SLOTS.push({ geo: geoFloor, pos: new THREE.Vector3(x, -hh, z), rot: new THREE.Euler(-Math.PI / 2, 0, 0) });
        SLOTS.push({ geo: geoFloor, pos: new THREE.Vector3(x, hh, z), rot: new THREE.Euler(Math.PI / 2, 0, 0) });
      }
      for (let i = 0; i < rows; i++) {
        const y = -hh + i * rowH + rowH / 2;
        SLOTS.push({ geo: geoWall, pos: new THREE.Vector3(-hw, y, z), rot: new THREE.Euler(0, Math.PI / 2, 0) });
        SLOTS.push({ geo: geoWall, pos: new THREE.Vector3(hw, y, z), rot: new THREE.Euler(0, -Math.PI / 2, 0) });
      }
    }

    let colorIndex = 0;
    let populateIndex = 0;
    let scrollPos = 0;
    let raf = 0;
    let alive = true;
    let visible = true;

    function populate(group: THREE.Group) {
      const takesSlabs = populateIndex % 2 === 0;
      populateIndex++;
      const slabs = group.userData.slabs as THREE.Mesh[];
      for (const slab of slabs) {
        if (!takesSlabs || Math.random() > 0.62) {
          slab.visible = false;
          continue;
        }
        slab.visible = true;
        slab.material = colorMats[(5 * colorIndex) % colorMats.length];
        colorIndex++;
      }
    }

    function createSegment(z: number) {
      const group = new THREE.Group();
      group.position.z = z;
      for (let i = 0; i <= cols; i++) {
        const x = -hw + i * colW;
        group.add(tube(geoTubeZ, x, -hh));
        group.add(tube(geoTubeZ, x, hh));
      }
      for (let i = 1; i < rows; i++) {
        const y = -hh + i * rowH;
        group.add(tube(geoTubeZ, -hw, y));
        group.add(tube(geoTubeZ, hw, y));
      }
      group.add(tube(geoTubeX, -hw, -hh));
      group.add(tube(geoTubeX, -hw, hh));
      group.add(tube(geoTubeY, -hw, -hh));
      group.add(tube(geoTubeY, hw, -hh));

      const slabs: THREE.Mesh[] = SLOTS.map((slot) => {
        const m = new THREE.Mesh(slot.geo, colorMats[0]);
        m.position.copy(slot.pos);
        m.rotation.copy(slot.rot);
        m.visible = false;
        group.add(m);
        return m;
      });
      group.userData.slabs = slabs;
      populate(group);
      return group;
    }

    const segments: THREE.Group[] = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const g = createSegment(-i * SEGMENT_DEPTH);
      scene.add(g);
      segments.push(g);
    }

    const themeObs = new MutationObserver(() => {
      const bg = new THREE.Color(getBgHex());
      scene.background = bg;
      fog.color.copy(bg);
      lineMaterial.color.set(getLineHex());
      lineMaterial.opacity = getLineAlpha();
      const sa = getSlabAlpha();
      for (const m of colorMats) m.opacity = sa;
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.02 });
    io.observe(frame);

    const resize = () => {
      const w = Math.max(1, frame.clientWidth);
      const h = Math.max(1, frame.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(frame);
    resize();

    const animate = () => {
      if (!alive) return;
      if (visible && !document.hidden) {
        if (!prefersReduced) {
          scrollPos += Math.max(0, speed) / 100;
          const want = -SCROLL_TO_Z * scrollPos;
          camera.position.z += CAMERA_CHASE * (want - camera.position.z);

          const z = camera.position.z;
          for (const seg of segments) {
            if (seg.position.z > z + SEGMENT_DEPTH) {
              let min = 0;
              for (const s of segments) min = Math.min(min, s.position.z);
              seg.position.z = min - SEGMENT_DEPTH;
              populate(seg);
            }
          }
        }
        renderer.render(scene, camera);
      }
      if (!prefersReduced) raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      io.disconnect();
      ro.disconnect();
      geoFloor.dispose();
      geoWall.dispose();
      geoTubeZ.dispose();
      geoTubeX.dispose();
      geoTubeY.dispose();
      for (const m of colorMats) m.dispose();
      lineMaterial.dispose();
      renderer.dispose();
    };
  }, [palette, lineColor, lineOpacity, slabOpacity, grid, speed, fade]);

  return (
    <div ref={frameRef} className={`relative w-full h-full overflow-hidden pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
