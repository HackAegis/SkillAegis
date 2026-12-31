/* eslint-disable */
// Exact Originkit Balloon Zinnia (WebGL2 3D balloon flower) with the exact 13-color preset palette
import { useEffect, useRef, useState } from 'react';

export interface BalloonZinniaBand {
  color?: string;
  width?: number;
}

const PRESET_COLORS: Required<BalloonZinniaBand>[] = [
  { color: '#371251', width: 9.4 },
  { color: '#704496', width: 6.2 },
  { color: '#CEACB7', width: 3.1 },
  { color: '#F3ABCE', width: 14.8 },
  { color: '#FB3B66', width: 2.3 },
  { color: '#EA0444', width: 4.7 },
  { color: '#842643', width: 2.3 },
  { color: '#1A1B2C', width: 6.3 },
  { color: '#243A86', width: 10.2 },
  { color: '#3955DA', width: 12.5 },
  { color: '#698AFD', width: 4.7 },
  { color: '#B2BCE4', width: 0.8 },
  { color: '#E7D4CA', width: 22.7 },
];

const DEFAULT_STEM = { show: true, curve: 100, thickness: 100 };
const DEFAULT_BANDS = 5;
const DEFAULT_GRAIN = 2;
const DEFAULT_SCALE = 100;
const DEFAULT_PLACEMENT = { x: 0, y: 0, angle: 0, tilt: 0 };
const DEFAULT_ENTRANCE = { animate: false, delay: 0, stagger: 5 };
const DEFAULT_RESPONSE = { reach: 5, swell: 5, follow: 5, bounce: 5 };
const DEFAULT_MOTION = { sway: 5, breathe: 5, speed: 5, flow: 5, pulse: 5 };
const PRESET_ADVANCED = {
  cup: 25,
  lean: 48,
  lens: 12,
  ribs: 10,
  phase: 60,
  twist: 0,
  swayYaw: 29,
  bandAxis: 48,
  bloomTime: 0.9,
  followEase: 0.3,
  pulseDepth: 36,
  swayPeriod: 14,
  breatheAngle: 35,
  nodAngle: 0,
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const REF_ASPECT = 720 / 1280;
const UNIT = 0.226;
const HEAD_UP = 0.098;
const BAND_K = 0.71;
const R_HINGE = 0.16;
const PIVOT = 0.5;
const PET_A = 0.42;
const PET_B = 0.2;
const PET_C = 0.22;
const PET_EGG = 0.35;
const RIB_R = 0.17;
const RIB_LEN = 0.09;
const RIB_W = 0.072;
const RIB_MID = 47;
const RIB_SWING = 38;
const REC_Z = -0.24;
const REC_R = 0.19;
const REC_C = 0.17;
const FLOOR_Z = -0.04;
const FLOOR_R = 0.25;
const FLOOR_C = 0.155;
const BREATHE_PER_LOOP = 8;
const BREATHE_AT = 1.56 / 14;
const BOB = 0.14;
const BOB_AT = 0.25 / 14;
const HEAD_SURGE = 0.18;
const SURGE_AT = 0.3 / 14;
const FLOW_PER_LOOP = 8;
const PULSE_PER_LOOP = 6;
const PULSE_AT = 1.38 / 14;
const BAND_ORIGIN = 0.45;
const STEM_R = 0.13;
const STEM_X = 0.12;
const STEM_DEPTH = 0.71;
const STEM_WAVE = 3.0;
const STEM_BEND = 1.2;
const LEAN_REF = 48;
const STEM_LEN = 17;
const STEM_NS = 220;
const STEM_NR = [24, 40, 64];
const LODS: [number, number][] = [
  [24, 12],
  [48, 24],
  [96, 48],
  [160, 80],
];
const TESS_TOL = 0.35;
const TESS_TOL_SOFT = 1.0;
const MAX_ELL = 64;
const PAL_W = 512;
const GRAIN_K = 0.012;
const SWELL_MAX = 0.22;
const FOLLOW_YAW = 20 * DEG;
const FOLLOW_PITCH = 14 * DEG;
const BOUNCE_HZ = 1.6;
const BOUNCE_ZETA = 0.16;
const BOUNCE_KICK = 2.2;
const NEAR = 0.5;
const FAR = 120;
const ZA = (FAR + NEAR) / (FAR - NEAR);
const ZB = (-2 * FAR * NEAR) / (FAR - NEAR);

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v;
}
function num(v: unknown, d: number) {
  return typeof v === 'number' && isFinite(v) ? v : d;
}

function parseColor(input: unknown, fb: [number, number, number]): [number, number, number] {
  if (typeof input !== 'string') return fb;
  const s = input.trim();
  const hex = s.match(/#([0-9a-f]{3,8})\b/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length === 6 || h.length === 8) {
      const n = parseInt(h.slice(0, 6), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
  }
  return fb;
}

function buildPalette(list: BalloonZinniaBand[], out: Uint8Array) {
  const n = list.length;
  const cols: [number, number, number][] = [];
  const pos: number[] = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const b = list[i] || {};
    const fb = PRESET_COLORS[i % PRESET_COLORS.length];
    cols.push(parseColor(b.color, parseColor(fb.color, [0, 0, 0])));
    pos.push(total);
    total += clamp(num(b.width, fb.width), 0.1, 100);
  }
  let k = 0;
  for (let x = 0; x < PAL_W; x++) {
    const u = ((x + 0.5) / PAL_W) * total;
    while (k < n - 1 && pos[k + 1] <= u) k++;
    const w = (k < n - 1 ? pos[k + 1] : total) - pos[k];
    const f = w > 0 ? clamp((u - pos[k]) / w, 0, 1) : 0;
    const a = cols[k];
    const b = cols[(k + 1) % n];
    for (let c = 0; c < 3; c++) out[x * 4 + c] = Math.round((a[c] + (b[c] - a[c]) * f) * 255);
    out[x * 4 + 3] = 255;
  }
}

function rotX(a: number, o: Float64Array) {
  const c = Math.cos(a), s = Math.sin(a);
  o.set([1, 0, 0, 0, c, -s, 0, s, c]);
}
function rotY(a: number, o: Float64Array) {
  const c = Math.cos(a), s = Math.sin(a);
  o.set([c, 0, s, 0, 1, 0, -s, 0, c]);
}
function mul3(a: Float64Array, b: Float64Array, o: Float64Array) {
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
}

function buildStem(curve: number, pos: Float64Array, nrm: Float64Array, bin: Float64Array) {
  const w: number[] = [0, -0.21, -0.22, STEM_X, -0.62, -0.52 * curve - 0.1 * (1 - curve), STEM_X, -1.0, -STEM_DEPTH * curve * 0.99];
  for (let d = STEM_BEND; d <= STEM_LEN + 2; d += 0.3) w.push(STEM_X, -d, -STEM_DEPTH * curve * Math.cos((TAU * (d - STEM_BEND)) / STEM_WAVE));
  const c = Math.cos(LEAN_REF * DEG), sn = Math.sin(LEAN_REF * DEG);
  const pts: number[] = [];
  for (let i = 0; i < w.length; i += 3) pts.push(w[i], c * w[i + 1] - sn * w[i + 2], sn * w[i + 1] + c * w[i + 2]);
  const np = pts.length / 3;
  const dense: number[] = [];
  const SUB = 16;
  for (let i = 0; i < np - 1; i++) {
    const i0 = Math.max(0, i - 1), i2 = i + 1, i3 = Math.min(np - 1, i + 2);
    for (let k = 0; k < SUB; k++) {
      const t = k / SUB, t2 = t * t, t3 = t2 * t;
      for (let ch = 0; ch < 3; ch++) {
        const p0 = pts[i0 * 3 + ch], p1 = pts[i * 3 + ch], p2 = pts[i2 * 3 + ch], p3 = pts[i3 * 3 + ch];
        dense.push(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3));
      }
    }
  }
  const nd = dense.length / 3;
  const acc = new Float64Array(nd);
  for (let i = 1; i < nd; i++)
    acc[i] = acc[i - 1] + Math.hypot(dense[i * 3] - dense[i * 3 - 3], dense[i * 3 + 1] - dense[i * 3 - 2], dense[i * 3 + 2] - dense[i * 3 - 1]);
  const len = Math.min(acc[nd - 1], STEM_LEN);
  let j = 0;
  for (let i = 0; i < STEM_NS; i++) {
    const want = (i / (STEM_NS - 1)) * len;
    while (j < nd - 2 && acc[j + 1] < want) j++;
    const f = clamp((want - acc[j]) / Math.max(1e-9, acc[j + 1] - acc[j]), 0, 1);
    for (let ch = 0; ch < 3; ch++) pos[i * 3 + ch] = dense[j * 3 + ch] + (dense[j * 3 + 3 + ch] - dense[j * 3 + ch]) * f;
  }
  let nx = 1, ny = 0, nz = 0;
  for (let i = 0; i < STEM_NS; i++) {
    const a = Math.max(0, i - 1), b = Math.min(STEM_NS - 1, i + 1);
    let tx = pos[b * 3] - pos[a * 3], ty = pos[b * 3 + 1] - pos[a * 3 + 1], tz = pos[b * 3 + 2] - pos[a * 3 + 2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;
    const d = nx * tx + ny * ty + nz * tz;
    nx -= d * tx; ny -= d * ty; nz -= d * tz;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    nrm[i * 3] = nx; nrm[i * 3 + 1] = ny; nrm[i * 3 + 2] = nz;
    bin[i * 3] = ty * nz - tz * ny;
    bin[i * 3 + 1] = tz * nx - tx * nz;
    bin[i * 3 + 2] = tx * ny - ty * nx;
  }
}

const PROJECT = `
uniform vec2 uCenter;
uniform vec2 uRes;
uniform float uFocal;
uniform vec2 uRoll;
uniform vec2 uShift;
vec4 project(vec3 P) {
    float dep = -P.z;
    vec2 uv = uFocal * P.xy / dep + uShift;
    vec2 px = uCenter + vec2(uRoll.x * uv.x + uRoll.y * uv.y, -uRoll.y * uv.x + uRoll.x * uv.y);
    return vec4((px / uRes * 2.0 - 1.0) * dep, dep * ${ZA.toFixed(6)} + ${ZB.toFixed(6)}, dep);
}`;

const VS_ELL = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uData;
uniform int uBase;
uniform int uLon;
uniform int uLat;
${PROJECT}
out vec3 vN;
flat out vec3 vC;
flat out vec3 vU;
flat out vec3 vV;
flat out vec3 vW;
flat out float vE;
void main() {
    int row = uBase + gl_InstanceID;
    vec4 ce = texelFetch(uData, ivec2(0, row), 0);
    vec3 c = ce.xyz;
    vec3 u = texelFetch(uData, ivec2(1, row), 0).xyz;
    vec3 v = texelFetch(uData, ivec2(2, row), 0).xyz;
    vec3 w = texelFetch(uData, ivec2(3, row), 0).xyz;
    int i = gl_VertexID % uLon;
    int j = gl_VertexID / uLon;
    float th = float(i) * 6.2831853 / float(uLon);
    float ph = float(j) * 3.14159265 / float(uLat);
    vec3 n = vec3(sin(ph) * cos(th), sin(ph) * sin(th), cos(ph));
    vN = n; vC = c; vU = u; vV = v; vW = w; vE = ce.w;
    gl_Position = project(c + n.x * u + (1.0 + ce.w * n.x) * (n.y * v + n.z * w));
}`;

const VS_STEM = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uStem;
uniform int uRound;
${PROJECT}
out vec3 vC;
out vec3 vD;
out float vR;
void main() {
    int i = gl_VertexID / uRound;
    int j = gl_VertexID % uRound;
    vec4 cr = texelFetch(uStem, ivec2(0, i), 0);
    vec3 nn = texelFetch(uStem, ivec2(1, i), 0).xyz;
    vec3 bn = texelFetch(uStem, ivec2(2, i), 0).xyz;
    float a = float(j) * 6.2831853 / float(uRound);
    vec3 d = cos(a) * nn + sin(a) * bn;
    vC = cr.xyz; vD = d; vR = cr.w;
    gl_Position = project(cr.xyz + cr.w * d);
}`;

const FS = (stem: boolean) => `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uPal;
uniform vec3 uG;
uniform float uPhase;
uniform vec3 uHead;
uniform float uGrain;
uniform float uGrainPx;
uniform int uSeed;
uvec3 pcg3(uvec3 v) {
    v = v * 1664525u + 1013904223u;
    v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
    v ^= v >> 16u;
    v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
    return v;
}
${stem ? `in vec3 vC; in vec3 vD; in float vR;` : `in vec3 vN; flat in vec3 vC; flat in vec3 vU; flat in vec3 vV; flat in vec3 vW; flat in float vE;`}
out vec4 outColor;
void main() {
${stem ? `vec3 P = vC + vR * normalize(vD);` : `vec3 n = normalize(vN); vec3 P = vC + n.x * vU + (1.0 + vE * n.x) * (n.y * vV + n.z * vW);`}
    float t = dot(P - uHead, uG) + uPhase;
    float fw = fwidth(t) * ${PAL_W.toFixed(1)};
    vec3 c = textureLod(uPal, vec2(t, 0.5), log2(max(fw, 1.0))).rgb;
    uvec3 hv = pcg3(uvec3(uvec2(gl_FragCoord.xy / uGrainPx), uint(uSeed)));
    vec3 u = vec3(hv & 0xffffu) / 65535.0;
    float grain = (u.x + u.y - 1.0) * uGrain;
    float h = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    outColor = vec4(clamp(c + grain + (h - 0.5) / 255.0, 0.0, 1.0), 1.0);
}`;

interface Prog {
  p: WebGLProgram;
  loc: Map<string, WebGLUniformLocation | null>;
  cache: Map<string, Float64Array>;
  sh: WebGLShader[];
  ok: boolean | null;
}

function startProgram(gl: WebGL2RenderingContext, vs: string, fs: string): Prog | null {
  const p = gl.createProgram();
  if (!p) return null;
  const sh: WebGLShader[] = [];
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as [number, string][]) {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
    sh.push(s);
  }
  gl.linkProgram(p);
  return { p, loc: new Map(), cache: new Map(), sh, ok: null };
}

function settle(gl: WebGL2RenderingContext, pr: Prog, parallel: boolean): boolean {
  if (pr.ok !== null) return true;
  if (parallel && !gl.getProgramParameter(pr.p, 0x91b1)) return false;
  pr.ok = !!gl.getProgramParameter(pr.p, gl.LINK_STATUS);
  for (const s of pr.sh) gl.deleteShader(s);
  pr.sh.length = 0;
  return true;
}

function makeUniforms(gl: WebGL2RenderingContext) {
  const where = (pr: Prog, n: string) => {
    let l = pr.loc.get(n);
    if (l === undefined) {
      l = gl.getUniformLocation(pr.p, n);
      pr.loc.set(n, l);
    }
    return l;
  };
  const changed = (pr: Prog, n: string, a: number, b: number, c: number) => {
    let k = pr.cache.get(n);
    if (!k) {
      k = new Float64Array([NaN, NaN, NaN]);
      pr.cache.set(n, k);
    }
    if (k[0] === a && k[1] === b && k[2] === c) return false;
    k[0] = a; k[1] = b; k[2] = c;
    return true;
  };
  return {
    f1(pr: Prog, n: string, a: number) { if (changed(pr, n, a, 0, 0)) gl.uniform1f(where(pr, n), a); },
    f2(pr: Prog, n: string, a: number, b: number) { if (changed(pr, n, a, b, 0)) gl.uniform2f(where(pr, n), a, b); },
    f3(pr: Prog, n: string, a: number, b: number, c: number) { if (changed(pr, n, a, b, c)) gl.uniform3f(where(pr, n), a, b, c); },
    i1(pr: Prog, n: string, a: number) { if (changed(pr, n, a, 0, 0)) gl.uniform1i(where(pr, n), a); },
  };
}

export interface BalloonZinniaProps {
  className?: string;
}

/**
 * Exact Originkit BalloonZinnia WebGL2 3D multi-color balloon flower using all 13 preset stops
 * and the exact breathing/flowing loop. Uses transparent canvas so the Matte Dark Black background
 * shows seamlessly behind it.
 */
export function BalloonZinnia({ className = '' }: BalloonZinniaProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const prefersReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-reduced-motion');

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: true,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    const parallel = !!gl.getExtension('KHR_parallel_shader_compile');
    const ell = startProgram(gl, VS_ELL, FS(false));
    const st = startProgram(gl, VS_STEM, FS(true));
    if (!ell || !st) {
      setFallback(true);
      return;
    }
    const progs = { ell, stem: st };
    const U = makeUniforms(gl);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    let total = 0;
    for (const [lon, lat] of LODS) total += lon * lat * 6;
    for (const nr of STEM_NR) total += (STEM_NS - 1) * nr * 6;
    const parts = new Uint32Array(total);
    let at = 0;
    const ellDraw: number[][] = [];
    for (const [lon, lat] of LODS) {
      const off = at;
      for (let j = 0; j < lat; j++)
        for (let i = 0; i < lon; i++) {
          const a = j * lon + i, b = j * lon + ((i + 1) % lon), c = (j + 1) * lon + i, d = (j + 1) * lon + ((i + 1) % lon);
          parts[at++] = a; parts[at++] = b; parts[at++] = c;
          parts[at++] = b; parts[at++] = d; parts[at++] = c;
        }
      ellDraw.push([off * 4, at - off]);
    }
    const stemDraw: number[][] = [];
    for (const nr of STEM_NR) {
      const off = at;
      for (let i = 0; i < STEM_NS - 1; i++)
        for (let j = 0; j < nr; j++) {
          const a = i * nr + j, b = i * nr + ((j + 1) % nr), c = (i + 1) * nr + j, d = (i + 1) * nr + ((j + 1) % nr);
          parts[at++] = a; parts[at++] = c; parts[at++] = b;
          parts[at++] = b; parts[at++] = c; parts[at++] = d;
        }
      stemDraw.push([off * 4, at - off]);
    }
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, parts, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    const dataTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, dataTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 4, MAX_ELL);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const stemTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, stemTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 3, STEM_NS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const palTex = gl.createTexture();
    const palData = new Uint8Array(PAL_W * 4);
    buildPalette(PRESET_COLORS, palData);
    gl.bindTexture(gl.TEXTURE_2D, palTex);
    gl.texStorage2D(gl.TEXTURE_2D, Math.log2(PAL_W) + 1, gl.RGBA8, PAL_W, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, PAL_W, 1, gl.RGBA, gl.UNSIGNED_BYTE, palData);
    gl.generateMipmap(gl.TEXTURE_2D);

    const stemPos = new Float64Array(STEM_NS * 3);
    const stemNrm = new Float64Array(STEM_NS * 3);
    const stemBin = new Float64Array(STEM_NS * 3);
    const stemData = new Float32Array(STEM_NS * 12);
    buildStem(1, stemPos, stemNrm, stemBin);

    const ellF = new Float64Array(MAX_ELL * 12);
    const crown = new Float64Array(24 * 3);
    const ellEgg = new Float64Array(MAX_ELL);
    const ellLod = new Int32Array(MAX_ELL);
    const ellData = new Float32Array(MAX_ELL * 16);
    const lodCount = new Int32Array(LODS.length);
    const lodBase = new Int32Array(LODS.length);
    const lodFill = new Int32Array(LODS.length);

    const Rf = new Float64Array(9);
    const Rh = new Float64Array(9);
    const Ra = new Float64Array(9);
    const Rb = new Float64Array(9);
    const Rc = new Float64Array(9);

    let cssW = 0;
    let cssH = 0;
    let bufW = 0;
    let bufH = 0;
    let ready = false;
    let tau = 0;
    let flow = 0;
    let seed = 0;
    const lean = { x: 0, y: 0 };
    const pointerTarget = { x: 0, y: 0 };

    const onPointer = (e: PointerEvent) => {
      const ux = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const uy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerTarget.x = clamp(ux, -1, 1) * FOLLOW_YAW * 0.5;
      pointerTarget.y = clamp(uy, -1, 1) * FOLLOW_PITCH * 0.5;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const resize = () => {
      cssW = root.clientWidth || window.innerWidth;
      cssH = root.clientHeight || window.innerHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);

    let nEll = 0;
    const putEll = (cx: number, cy: number, cz: number, ux: number, uy: number, uz: number, vx: number, vy: number, vz: number, a: number, b: number, c: number, egg = 0) => {
      if (nEll >= MAX_ELL) return;
      ellEgg[nEll] = egg;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const o = nEll * 12;
      ellF[o] = cx; ellF[o + 1] = cy; ellF[o + 2] = cz;
      ellF[o + 3] = ux * a; ellF[o + 4] = uy * a; ellF[o + 5] = uz * a;
      ellF[o + 6] = vx * b; ellF[o + 7] = vy * b; ellF[o + 8] = vz * b;
      ellF[o + 9] = wx * c; ellF[o + 10] = wy * c; ellF[o + 11] = wz * c;
      nEll++;
    };

    let raf = 0;
    let last = performance.now();
    let alive = true;

    const draw = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!document.hidden && cssW > 2 && cssH > 2) {
        if (!ready) {
          const a = settle(gl, progs.ell, parallel);
          const b = settle(gl, progs.stem, parallel);
          if (!a || !b) {
            if (!prefersReduced) raf = requestAnimationFrame(draw);
            return;
          }
          if (!progs.ell.ok || !progs.stem.ok) {
            setFallback(true);
            return;
          }
          ready = true;
        }

        const sc = Math.min(window.devicePixelRatio || 1, 1.25);
        const wantW = Math.max(1, Math.round(cssW * sc));
        const wantH = Math.max(1, Math.round(cssH * sc));
        if (wantW !== bufW || wantH !== bufH) {
          canvas.width = bufW = wantW;
          canvas.height = bufH = wantH;
        }
        const pxs = bufW / cssW;

        const period = PRESET_ADVANCED.swayPeriod;
        if (!prefersReduced) {
          tau = (tau + dt) % period;
          flow = (flow + (dt * FLOW_PER_LOOP) / period) % 1;
          seed = (seed + 1) & 0xffff;
          lean.x += (pointerTarget.x - lean.x) * 0.05;
          lean.y += (pointerTarget.y - lean.y) * 0.05;
        }
        const loop = tau / period;

        const S = Math.max(cssH, cssW * 0.72);
        const zoom = 1.02;
        const lensDeg = PRESET_ADVANCED.lens;
        const viewD = 1 / (2 * UNIT * Math.tan((lensDeg * DEG) / 2));
        const viewF = UNIT * S * zoom * viewD;
        const viewSy = HEAD_UP * S * zoom * 0.35;
        const viewCx = cssW / 2;
        const viewCy = cssH * 0.56;

        const restLean = PRESET_ADVANCED.lean * DEG;
        const swing = -PRESET_ADVANCED.swayYaw * DEG * Math.cos(TAU * loop);
        rotX(-restLean, Ra);
        rotX(lean.y, Rb);
        mul3(Rb, Ra, Rc);
        rotY(swing + lean.x, Ra);
        mul3(Ra, Rc, Rf);
        Rh.set(Rf);

        const pulseDepth = PRESET_ADVANCED.pulseDepth / 100;
        const bandK = BAND_K * (1 + pulseDepth * Math.cos(TAU * PULSE_PER_LOOP * (loop - PULSE_AT)));
        const bAxis = PRESET_ADVANCED.bandAxis * DEG;
        const bs = Math.sin(bAxis), bc = Math.cos(bAxis), ws = Math.sin(swing), wc = Math.cos(swing);
        const gx = bc * ws * bandK, gy = bs * bandK, gz = bc * wc * bandK;
        const ox = -BAND_ORIGIN * bc * ws, oy = -BAND_ORIGIN * bs, oz = -viewD - BAND_ORIGIN * bc * wc;
        const phase = PRESET_ADVANCED.phase / 100 - flow;
        const surge = HEAD_SURGE * Math.cos(TAU * BREATHE_PER_LOOP * (loop - SURGE_AT));

        const N = 22;
        const A = PET_A * 2.0;
        const B = Math.min(PET_B * (15 / N), 0.7);
        const C = PET_C * 1.34;
        const breath = Math.cos(TAU * BREATHE_PER_LOOP * (loop - BREATHE_AT));
        const cupRest = PRESET_ADVANCED.cup * DEG;
        const cup = cupRest + breath * PRESET_ADVANCED.breatheAngle * DEG;
        const sink = -A * (1 - 2 * PIVOT) * (Math.sin(cup) - Math.sin(cupRest)) - BOB * Math.cos(TAU * BREATHE_PER_LOOP * (loop - BOB_AT));

        nEll = 0;
        for (let i = 0; i < N; i++) {
          const th = Math.PI / 2 + (TAU * i) / N;
          const ex = Math.cos(th), ey = Math.sin(th);
          const cc = Math.cos(cup), cs = Math.sin(cup);
          const ux = ex * cc, uy = ey * cc, uz = cs;
          const vx = -ey, vy = ex, vz = 0;
          const hl = A;
          const pr = R_HINGE + 2 * A * PIVOT, off = hl * (1 - 2 * PIVOT);
          const cx = ex * pr + ux * off, cy = ey * pr + uy * off, cz = uz * off + sink;
          putEll(cx, cy, cz, ux, uy, uz, vx, vy, vz, hl, B, C, PET_EGG);
          crown[i * 3] = cx;
        }
        const ribs = PRESET_ADVANCED.ribs;
        const rise = clamp(RIB_MID + RIB_SWING * breath, 0, 89) * DEG;
        for (let j = 0; j < ribs; j++) {
          const th = Math.PI / 2 + (TAU * (j + 0.5)) / ribs;
          const ex = Math.cos(th), ey = Math.sin(th);
          const ux = -ex * Math.cos(rise), uy = -ey * Math.cos(rise), uz = Math.sin(rise);
          putEll(ex * RIB_R + ux * RIB_LEN, ey * RIB_R + uy * RIB_LEN, uz * RIB_LEN + sink, ux, uy, uz, -ey, ex, 0, RIB_LEN, RIB_W, RIB_W);
        }
        putEll(0, 0, REC_Z, 1, 0, 0, 0, 1, 0, REC_R, REC_R, REC_C);
        putEll(0, 0, FLOOR_Z + sink, 1, 0, 0, 0, 1, 0, FLOOR_R, FLOOR_R, FLOOR_C);

        lodCount.fill(0);
        for (let e = 0; e < nEll; e++) {
          const o = e * 12;
          const cz = Rh[6] * ellF[o] + Rh[7] * ellF[o + 1] + Rh[8] * ellF[o + 2] - viewD;
          const big = Math.max(Math.hypot(ellF[o + 3], ellF[o + 4], ellF[o + 5]), Math.hypot(ellF[o + 6], ellF[o + 7], ellF[o + 8]), Math.hypot(ellF[o + 9], ellF[o + 10], ellF[o + 11]));
          const rho = (viewF * pxs * big) / Math.max(NEAR, -cz - big);
          const want = Math.PI * Math.sqrt(rho / (2 * TESS_TOL));
          let li = 0;
          while (li < LODS.length - 1 && LODS[li][0] < want) li++;
          ellLod[e] = li;
          lodCount[li]++;
        }
        let acc = 0;
        for (let li = 0; li < LODS.length; li++) {
          lodBase[li] = acc;
          acc += lodCount[li];
        }
        lodFill.set(lodBase);
        for (let e = 0; e < nEll; e++) {
          const o = e * 12;
          const r = lodFill[ellLod[e]]++;
          const q = r * 16;
          for (let k = 0; k < 4; k++) {
            const x = ellF[o + k * 3], y = ellF[o + k * 3 + 1], z = ellF[o + k * 3 + 2];
            ellData[q + k * 4] = Rh[0] * x + Rh[1] * y + Rh[2] * z;
            ellData[q + k * 4 + 1] = Rh[3] * x + Rh[4] * y + Rh[5] * z;
            ellData[q + k * 4 + 2] = Rh[6] * x + Rh[7] * y + Rh[8] * z - (k === 0 ? viewD : 0);
            ellData[q + k * 4 + 3] = k === 0 ? ellEgg[e] : 0;
          }
        }

        for (let i = 0; i < STEM_NS; i++) {
          const o = i * 3, q = i * 12;
          const x = stemPos[o], y = stemPos[o + 1], z = stemPos[o + 2];
          stemData[q] = Rf[0] * x + Rf[1] * y + Rf[2] * z;
          stemData[q + 1] = Rf[3] * x + Rf[4] * y + Rf[5] * z;
          stemData[q + 2] = Rf[6] * x + Rf[7] * y + Rf[8] * z - viewD;
          stemData[q + 3] = STEM_R;
          for (let k = 0; k < 2; k++) {
            const src = k === 0 ? stemNrm : stemBin;
            const a = src[o], b = src[o + 1], c = src[o + 2];
            stemData[q + 4 + k * 4] = Rf[0] * a + Rf[1] * b + Rf[2] * c;
            stemData[q + 5 + k * 4] = Rf[3] * a + Rf[4] * b + Rf[5] * c;
            stemData[q + 6 + k * 4] = Rf[6] * a + Rf[7] * b + Rf[8] * c;
            stemData[q + 7 + k * 4] = 0;
          }
        }
        const rpx = (viewF * pxs * STEM_R) / (viewD - 3);
        const wantSt = Math.PI * Math.sqrt(rpx / (2 * TESS_TOL_SOFT));
        let stemRound = 0;
        while (stemRound < STEM_NR.length - 1 && STEM_NR[stemRound] < wantSt) stemRound++;

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, bufW, bufH);
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(true);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.clearColor(0, 0, 0, 0);
        gl.clearDepth(1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, dataTex);
        if (nEll > 0) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, nEll, gl.RGBA, gl.FLOAT, ellData, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, stemTex);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, STEM_NS, gl.RGBA, gl.FLOAT, stemData, 0);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, palTex);

        for (const pr of [progs.ell, progs.stem]) {
          gl.useProgram(pr.p);
          U.i1(pr, pr === progs.ell ? 'uData' : 'uStem', pr === progs.ell ? 0 : 1);
          U.i1(pr, 'uPal', 2);
          U.f2(pr, 'uCenter', viewCx * pxs, (cssH - viewCy) * pxs);
          U.f2(pr, 'uRes', bufW, bufH);
          U.f1(pr, 'uFocal', viewF * pxs);
          U.f2(pr, 'uRoll', 1, 0);
          U.f2(pr, 'uShift', 0, viewSy * pxs);
          U.f3(pr, 'uG', gx, gy, gz);
          U.f1(pr, 'uPhase', pr === progs.ell ? phase + surge : phase);
          U.f3(pr, 'uHead', ox, oy, oz);
          U.f1(pr, 'uGrain', DEFAULT_GRAIN * GRAIN_K);
          U.f1(pr, 'uGrainPx', pxs);
          U.i1(pr, 'uSeed', seed);
        }

        gl.useProgram(progs.ell.p);
        for (let li = 0; li < LODS.length; li++) {
          if (lodCount[li] === 0) continue;
          U.i1(progs.ell, 'uBase', lodBase[li]);
          U.i1(progs.ell, 'uLon', LODS[li][0]);
          U.i1(progs.ell, 'uLat', LODS[li][1]);
          gl.drawElementsInstanced(gl.TRIANGLES, ellDraw[li][1], gl.UNSIGNED_INT, ellDraw[li][0], lodCount[li]);
        }

        gl.useProgram(progs.stem.p);
        U.i1(progs.stem, 'uRound', STEM_NR[stemRound]);
        gl.drawElements(gl.TRIANGLES, stemDraw[stemRound][1], gl.UNSIGNED_INT, stemDraw[stemRound][0]);
        gl.bindVertexArray(null);
      }

      if (!prefersReduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      gl.deleteProgram(progs.ell.p);
      gl.deleteProgram(progs.stem.p);
      gl.deleteTexture(dataTex);
      gl.deleteTexture(stemTex);
      gl.deleteTexture(palTex);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
    };
  }, []);

  if (fallback) {
    return (
      <div
        className={`pointer-events-none ${className}`}
        style={{
          background:
            'radial-gradient(45% 45% at 50% 45%, rgba(112,68,150,0.38), rgba(234,4,68,0.18) 38%, rgba(57,85,218,0.14) 68%, transparent 88%)',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div ref={rootRef} className={`relative w-full h-full overflow-hidden pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}
