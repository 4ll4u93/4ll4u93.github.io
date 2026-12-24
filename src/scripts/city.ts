// The hero scene: an enterprise network drawn as a server city at night (plain WebGL 2, no library).
// One attack path runs through the streets, lighting what it passes. When it reaches the domain
// controller, the alarm spreads outwards over every block.
// At the top of the page the attack plays by itself. Scrolling through the steps takes over: the
// camera comes down to the street and follows the attack at the reader's pace.

type Vec3 = [number, number, number];
type Host = { name: string; x: number; z: number; size: number; height: number };

const BLOCK = 5;
const HOSTS: Host[] = [
  { name: 'Web server', x: 13.5, z: -6.5, size: 1.8, height: 2.4 },
  { name: 'App server', x: -1.5, z: -1.5, size: 1.8, height: 2.9 },
  { name: 'File server', x: -11.5, z: -6.5, size: 1.8, height: 2.6 },
  { name: 'Domain controller', x: 7.5, z: -12.5, size: 2.7, height: 5.2 },
];
// Corners of the route. Streets run along every fifth unit. "host" marks arrival at that host.
const ROUTE: { x: number; z: number; host?: number }[] = [
  { x: 32, z: -5 },
  { x: 15, z: -5, host: 0 },
  { x: 15, z: 0 },
  { x: 0, z: 0, host: 1 },
  { x: -10, z: 0 },
  { x: -10, z: -5, host: 2 },
  { x: -10, z: -10 },
  { x: 7.5, z: -10, host: 3 },
];
const SPEED = 9;
const DWELL = 0.9;
const RECON = 1.6;
const HOLD = 6;
const RESET = 1.2;

const COLORS = {
  accent: [1, 0.07, 0.06] as Vec3,
  alert: [1, 0.2, 0.13] as Vec3,
  fog: [0.0125, 0.0175, 0.022] as Vec3,
};

const SHARED = `#version 300 es
precision highp float;
uniform vec3 uEye, uFog, uAccent, uAlert, uHead;
uniform vec4 uSegments[${ROUTE.length - 1}];
uniform vec2 uTarget;
uniform float uTime, uWave, uAlarm, uTrail;
uniform vec2 uScan; /* radius and strength of the reconnaissance sweep */

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
/* Nearest point of the travelled route, on the ground. */
vec2 nearest(vec2 p) {
  vec2 best = uSegments[0].xy;
  float d = 1e6;
  for (int i = 0; i < ${ROUTE.length - 1}; i++) {
    vec2 a = uSegments[i].xy, ab = uSegments[i].zw - a;
    vec2 q = a + ab * clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    float e = distance(p, q);
    if (e < d) { d = e; best = q; }
  }
  return best;
}
float ring(vec2 p) {
  float r = distance(p, uTarget) - uWave;
  return exp(-r * r * 0.35) * uAlarm;
}
float inside(vec2 p) {
  return smoothstep(uWave + 0.5, uWave - 2.5, distance(p, uTarget)) * uAlarm;
}
const vec3 SCAN = vec3(0.5, 0.82, 1.0);
float sweep(vec2 p) {
  float r = distance(p, vec2(26.0, -5.0)) - uScan.x;
  return (exp(-r * r * 0.8) + 0.16 * smoothstep(-9.0, 0.0, r) * step(r, 0.0)) * uScan.y;
}
vec4 finish(vec3 color, vec3 world, vec2 pixel) {
  float far = distance(world, uEye);
  color = mix(uFog, color, exp(-pow(max(far - 30.0, 0.0) * 0.03, 1.7)));
  color = 1.0 - exp(-color * 2.1);
  color = pow(color, vec3(0.4545));
  return vec4(color + (hash(pixel) - 0.5) / 200.0, 1.0);
}`;

const BOX_VERTEX = `#version 300 es
in vec3 aPosition, aNormal;
in vec4 aLot;
in vec3 aInfo;
uniform mat4 uCamera;
uniform float uRise;
out vec3 vWorld, vNormal, vLocal;
flat out vec3 vSize;
flat out vec2 vInfo;
void main() {
  float wait = length(aLot.xy) * 0.018;
  float rise = clamp((uRise - wait) / 0.45, 0.0, 1.0);
  rise = 1.0 - pow(1.0 - rise, 4.0);
  vSize = vec3(aLot.z, aInfo.x * rise + 0.001, aLot.w);
  vLocal = aPosition * vSize;
  vWorld = vLocal + vec3(aLot.x, 0.0, aLot.y);
  vNormal = aNormal;
  vInfo = aInfo.yz;
  gl_Position = uCamera * vec4(vWorld, 1.0);
}`;

const BOX_FRAGMENT = `${SHARED}
in vec3 vWorld, vNormal, vLocal;
flat in vec3 vSize;
flat in vec2 vInfo;
uniform float uOwned, uFound;
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  float seed = vInfo.x;
  bool top = n.y > 0.5;
  bool goal = vInfo.y > ${(HOSTS.length - 1).toFixed(1)} - 0.5;
  float owned = vInfo.y > -0.5 && uOwned > vInfo.y + 0.5 ? 1.0 : 0.0;
  vec3 state = goal ? uAlert : uAccent;
  float alarm = inside(vWorld.xz);

  /* Moonlight from behind, plus a little sky. */
  vec3 color = vec3(0.0055, 0.0075, 0.0095) * (0.6 + seed * 0.8);
  color += vec3(0.021, 0.033, 0.044) * (0.55 + seed * 0.9) * max(dot(n, normalize(vec3(-0.75, 0.5, -0.3))), 0.0);
  color *= mix(0.35, 1.0, clamp(vWorld.y * 0.7, 0.0, 1.0));
  /* Behind the wave the city loses power. */
  color *= 1.0 - 0.6 * alarm * (1.0 - owned);

  /* Rack units and status lights on the walls. */
  vec2 wall = abs(n.x) > 0.5 ? vLocal.zy : vLocal.xy;
  if (!top) {
    vec2 unit = vec2(0.155, 0.17);
    vec2 cell = floor(wall / unit), at = fract(wall / unit) - 0.5;
    float blur = max(fwidth(wall.x), fwidth(wall.y)) / 0.155;
    float sharp = clamp(1.15 - blur * 1.4, 0.0, 1.0);
    float slat = smoothstep(0.5, 0.42, abs(at.y));
    color *= mix(0.86, mix(0.55, 1.0, slat), sharp);
    float pick = hash(cell + seed * 91.7 + n.xz * 13.0);
    float lit = step(0.8, pick) * step(0.25, seed);
    lit *= 1.0 - alarm * (1.0 - owned) * step(pick, 0.965);
    float blink = 0.65 + 0.35 * step(0.0, sin(uTime * (1.0 + pick * 5.0) + pick * 80.0));
    float lamp = smoothstep(0.34 + blur, 0.2, abs(at.x)) * smoothstep(0.17 + blur, 0.07, abs(at.y));
    vec3 tint = mix(vec3(0.3, 0.46, 0.58), vec3(0.8, 0.6, 0.34), step(0.955, pick));
    tint = mix(tint, uAlert * 1.5, alarm);
    tint = mix(tint, state * 1.8, owned);
    float share = mix(0.06, lamp, sharp);
    color += tint * lit * blink * share * (0.55 + owned * 0.9);
    color += state * owned * share * 0.35;
  }

  /* Edges catch the light. */
  vec2 extent = top ? vSize.xz * 0.5 : vec2(abs(n.x) > 0.5 ? vSize.z : vSize.x, 0.0) * 0.5;
  vec2 point2 = top ? vLocal.xz : wall;
  float edge = top ? min(extent.x - abs(point2.x), extent.y - abs(point2.y)) : min(extent.x - abs(point2.x), vSize.y - vLocal.y);
  float line = 1.0 - smoothstep(0.0, max(fwidth(edge) * 1.3, 0.012), edge);
  color += line * mix(vec3(0.045, 0.07, 0.088), uAlert * 0.5, alarm);
  color += line * state * owned * 1.5;
  if (top) color += state * owned * 0.22;

  /* Light thrown by the route and by its moving head. */
  vec2 street = nearest(vWorld.xz);
  vec3 to = vec3(street.x, 0.12, street.y) - vWorld;
  float d2 = dot(to, to);
  color += uAccent * uTrail * (0.12 + max(dot(n, to / sqrt(d2)), 0.0)) * 0.34 / (0.35 + d2 * 1.5);
  to = uHead - vWorld;
  d2 = dot(to, to);
  color += mix(uAccent, vec3(1.0), 0.25) * uTrail * (0.1 + max(dot(n, to / sqrt(d2)), 0.0)) * 1.5 / (0.5 + d2);

  float scan = sweep(vWorld.xz);
  color += SCAN * scan * (0.05 + line * 0.55 + (top ? 0.07 : 0.0));
  /* The first host on the route is the one the sweep finds exposed. */
  float found = abs(vInfo.y) < 0.5 ? (1.0 - owned) * uFound : 0.0;
  color += SCAN * found * (line * 1.3 + (top ? 0.16 : 0.05));
  color += uAlert * ring(vWorld.xz) * (0.1 + line * 0.9 + (top ? 0.12 : 0.0));
  outColor = finish(color, vWorld, gl_FragCoord.xy);
}`;

const GROUND_VERTEX = `#version 300 es
in vec2 aCorner;
uniform mat4 uCamera;
out vec3 vWorld;
void main() {
  vWorld = vec3(aCorner.x, 0.0, aCorner.y);
  gl_Position = uCamera * vec4(vWorld, 1.0);
}`;

const GROUND_FRAGMENT = `${SHARED}
in vec3 vWorld;
out vec4 outColor;
void main() {
  vec2 p = vWorld.xz;
  vec3 color = vec3(0.0085, 0.0115, 0.0145);
  /* Kerbs along each street. */
  vec2 street = abs(fract(p / ${BLOCK.toFixed(1)} + 0.5) - 0.5) * ${BLOCK.toFixed(1)};
  float kerb = min(abs(street.x - 0.5), abs(street.y - 0.5));
  color += vec3(0.02, 0.029, 0.036) * (1.0 - smoothstep(0.0, max(fwidth(kerb) * 1.4, 0.015), kerb));

  float d = distance(p, nearest(p));
  float soft = max(fwidth(d), 0.004);
  color += uTrail * uAccent * (1.0 - smoothstep(0.045, 0.045 + soft * 1.5, d)) * 2.2;
  color += uTrail * uAccent * (0.55 * exp(-d * 4.5) + 0.07 * exp(-d * 1.2));
  float h = distance(p, uHead.xz);
  color += uTrail * mix(uAccent, vec3(1.0), 0.6) * exp(-h * 5.0) * 3.0;
  color += uTrail * uAccent * exp(-h * 1.1) * 0.5;

  color += SCAN * sweep(p) * 0.16;
  color += uAlert * (ring(p) * 0.55 + inside(p) * 0.012);
  outColor = finish(color, vWorld, gl_FragCoord.xy);
}`;

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toRoute(x: number, z: number) {
  return Math.min(
    ...ROUTE.slice(1).map((b, i) => {
      const a = ROUTE[i];
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(a.x + dx * t - x, a.z + dz * t - z);
    }),
  );
}

/** Seven numbers per building: x, z, width, depth, height, seed, host index (or -1). */
function buildCity() {
  const next = random(11);
  const data: number[] = [];
  for (let bx = -9; bx < 9; bx++) {
    for (let bz = -11; bz < 7; bz++) {
      const [cx, cz] = [bx * BLOCK + BLOCK / 2, bz * BLOCK + BLOCK / 2];
      const goal = HOSTS.length - 1;
      if (cx === HOSTS[goal].x && cz === HOSTS[goal].z) {
        data.push(cx, cz, 3.9, 3.9, 0.7, 0.9, -1);
        data.push(cx, cz, HOSTS[goal].size, HOSTS[goal].size, HOSTS[goal].height, 0.95, goal);
        continue;
      }
      for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const [x, z] = [cx + qx, cz + qz];
        const host = HOSTS.findIndex((h) => h.x === x && h.z === z);
        if (host >= 0) {
          data.push(x, z, HOSTS[host].size, HOSTS[host].size, HOSTS[host].height, 0.9, host);
          continue;
        }
        const centre = Math.exp(-((x - 4) ** 2 + (z + 18) ** 2) / 300);
        // Low roofs beside the route keep the street in view.
        const room = Math.min(1, Math.max(0.16, (toRoute(x, z) - 1.2) / 4));
        const tall = () => 0.35 + next() ** 2.4 * (1.4 + centre * 4) * room;
        if (next() < 0.42) {
          data.push(x, z, 1.82, 1.82, tall() * 1.15, next(), -1);
        } else {
          for (const [sx, sz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
            if (next() < 0.06) continue;
            data.push(x + sx, z + sz, 0.84, 0.84, tall(), next(), -1);
          }
        }
      }
    }
  }
  return new Float32Array(data);
}

function cube() {
  const out: number[] = [];
  const faces: [Vec3, Vec3, Vec3][] = [
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
    [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  ];
  for (const [n, u, v] of faces) {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      const p = [0, 1, 2].map((i) => (n[i] + u[i] * a + v[i] * b) / 2);
      out.push(p[0], p[1] + 0.5, p[2], ...n);
    }
  }
  return new Float32Array(out);
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Projection times view, column by column. "shift" slides the picture without turning the camera. */
function camera(eye: Vec3, at: Vec3, fov: number, aspect: number, shift: [number, number]) {
  const back = unit(sub(eye, at));
  const right = unit(cross([0, 1, 0], back));
  const up = cross(back, right);
  const view = [
    right[0], up[0], back[0], 0,
    right[1], up[1], back[1], 0,
    right[2], up[2], back[2], 0,
    -dot(right, eye), -dot(up, eye), -dot(back, eye), 1,
  ];
  const [near, far, f] = [1, 160, 1 / Math.tan(fov / 2)];
  const lens = [f / aspect, 0, 0, 0, 0, f, 0, 0, -shift[0], -shift[1], (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] += lens[k * 4 + r] * view[c * 4 + k];
  return out;
}

/** When the head leaves and arrives at each corner. */
function schedule() {
  let time = RECON;
  const legs = ROUTE.slice(1).map((to, i) => {
    const from = ROUTE[i];
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    const leg = { from, to, start: time, end: time + length / SPEED };
    time = leg.end + (to.host === undefined ? 0 : DWELL);
    return leg;
  });
  const arrivals = legs.filter((leg) => leg.to.host !== undefined).map((leg) => leg.end);
  return { legs, arrivals, breach: arrivals[arrivals.length - 1] };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => t * t * (3 - 2 * t);

export function startCity(hero: HTMLElement, steps: HTMLElement[] = []) {
  const canvas = hero.querySelector('canvas')!;
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!context) return;
  const gl = context;
  const stages = [...hero.querySelectorAll<HTMLElement>('[data-stage]')];
  const tags = [...hero.querySelectorAll<HTMLElement>('[data-host]')];
  const pause = hero.querySelector<HTMLButtonElement>('[data-pause]');
  const front = hero.querySelector<HTMLElement>('[data-front]') ?? document.createElement('div');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { legs, arrivals, breach } = schedule();
  const cycle = breach + HOLD + RESET;

  function program(vertex: string, fragment: string) {
    const made = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    const names = new Map<string, WebGLUniformLocation | null>();
    return { made, at: (name: string) => (names.has(name) || names.set(name, gl.getUniformLocation(made, name)), names.get(name)!) };
  }
  function attribute(from: { made: WebGLProgram }, name: string, size: number, stride: number, offset: number, each = 0) {
    const at = gl.getAttribLocation(from.made, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(at, each);
  }
  function upload(data: Float32Array) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  const boxes = program(BOX_VERTEX, BOX_FRAGMENT);
  const ground = program(GROUND_VERTEX, GROUND_FRAGMENT);
  const city = buildCity();
  const boxShape = gl.createVertexArray();
  gl.bindVertexArray(boxShape);
  upload(cube());
  attribute(boxes, 'aPosition', 3, 6, 0);
  attribute(boxes, 'aNormal', 3, 6, 3);
  upload(city);
  attribute(boxes, 'aLot', 4, 7, 0, 1);
  attribute(boxes, 'aInfo', 3, 7, 4, 1);
  const groundShape = gl.createVertexArray();
  gl.bindVertexArray(groundShape);
  upload(new Float32Array([-90, -110, 90, -110, 90, 70, -90, -110, 90, 70, -90, 70]));
  attribute(ground, 'aCorner', 2, 2, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 1);

  let clock = still ? 20 : 0;
  let time = still ? breach + 2.1 : -1.2;
  let last = 0;
  let frame = 0;
  let visible = true;
  let paused = false;
  let sharpness = 1.75;
  let slow = 0;
  // 0 while the attack plays by itself, 1 once the reader is scrolling through it.
  let walk = 0;
  let focus = { x: 6, z: -5 };
  let lean = [0, 0];
  const pointer = [0, 0];

  const marks = [0, RECON, ...arrivals];
  /** Position in the story: 0 to 1 is the first step, 1 to 2 the second, and so on. */
  function chapter() {
    if (!steps.length) return 0;
    // Steps differ in height, so measure within the one crossing the reading line.
    const line = innerHeight * 0.68;
    const boxes = steps.map((step) => step.getBoundingClientRect());
    const i = Math.max(0, boxes.findLastIndex((box) => box.top <= line));
    return i + (line - boxes[i].top) / boxes[i].height;
  }
  function storyTime(at: number) {
    const i = Math.min(marks.length - 2, Math.max(0, Math.floor(at)));
    const part = Math.max(0, at - i);
    const time = mix(marks[i], marks[i + 1], ease(clamp(part / 0.55)));
    return i === marks.length - 2 && part > 0.55 ? breach + Math.min(HOLD - 0.5, (part - 0.55) * 5) : time;
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, sharpness);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw();
  }

  function headAt(moment: number) {
    let head = { x: legs[0].from.x, z: legs[0].from.z };
    for (const { from, to, start, end } of legs) {
      const part = clamp((moment - start) / (end - start));
      if (part > 0) head = { x: mix(from.x, to.x, part), z: mix(from.z, to.z, part) };
    }
    return head;
  }

  function draw() {
    const [width, height] = [canvas.width, canvas.height];
    if (!width || !height) return;
    const aspect = width / height;
    const narrow = aspect < 0.9;
    const arrive = 1 - (1 - Math.min(1, clock / 2.6)) ** 3;

    const turn = 0.5 + Math.sin(clock * 0.06) * 0.1 + lean[0] * 0.05 - (1 - arrive) * 0.35 + walk * 0.12;
    const tilt = 0.56 + Math.sin(clock * 0.045) * 0.02 - lean[1] * 0.03 + (1 - arrive) * 0.25 + walk * 0.02;
    const away = (narrow ? 66 : 47) + (1 - arrive) * 14;
    const finale = ease(clamp((time - breach) / 1.6)) * walk;
    const recon = 1 - ease(clamp((time - RECON) / 1.3));
    const near = mix(mix(narrow ? 30 : 21, narrow ? 44 : 34, recon), narrow ? 48 : 36, finale);
    const wide: Vec3 = narrow ? [1, 0, -6] : [3, 0, -4];
    const at: Vec3 = [mix(wide[0], focus.x, walk), mix(0, 1.2, walk), mix(wide[2], focus.z, walk)];
    const reach = mix(away, near, walk);
    const eye: Vec3 = [at[0] + Math.sin(turn) * Math.cos(tilt) * reach, at[1] + Math.sin(tilt) * reach, at[2] + Math.cos(turn) * Math.cos(tilt) * reach];
    const matrix = camera(eye, at, narrow ? 0.62 : 0.56, aspect, narrow ? [mix(0.04, 0, walk), mix(steps.length ? 0.5 : 0.72, 0.42, walk)] : [mix(0.1, 0.34, walk), mix(steps.length ? 0.2 : 0.38, 0, walk)]);

    const live = Math.max(0, time);
    const segments = new Float32Array(legs.length * 4);
    let head = legs[0].from;
    legs.forEach((leg, i) => {
      const part = Math.max(0, Math.min(1, (live - leg.start) / (leg.end - leg.start)));
      const x = leg.from.x + (leg.to.x - leg.from.x) * part;
      const z = leg.from.z + (leg.to.z - leg.from.z) * part;
      // A leg that has not begun collapses onto the current head, so it adds nothing.
      if (part > 0) head = { x, z };
      segments.set(part > 0 ? [leg.from.x, leg.from.z, x, z] : [head.x, head.z, head.x, head.z], i * 4);
    });
    const fade = Math.max(0, Math.min(1, (cycle - time) / RESET));
    const owned = arrivals.filter((t) => live >= t).length * (fade > 0.35 ? 1 : 0);
    const since = live - breach;
    const alarm = since > 0 ? Math.min(1, since * 4) * fade : 0;

    // Sweeps repeat for as long as reconnaissance lasts.
    const beat = (clock * 0.42) % 1;
    const scanning = still || clock < 1.6 ? 0 : clamp((RECON + 0.5 - time) * 3);
    const found = still ? 0 : clamp((time - RECON * 0.55) * 3) * clamp((arrivals[0] + 0.4 - time) * 3);

    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const { made, at: spot } of [boxes, ground]) {
      gl.useProgram(made);
      gl.uniformMatrix4fv(spot('uCamera'), false, matrix);
      gl.uniform3fv(spot('uEye'), eye);
      gl.uniform3fv(spot('uFog'), COLORS.fog);
      gl.uniform3fv(spot('uAccent'), COLORS.accent);
      gl.uniform3fv(spot('uAlert'), COLORS.alert);
      gl.uniform3f(spot('uHead'), head.x, 0.35, head.z);
      gl.uniform4fv(spot('uSegments'), segments);
      gl.uniform2f(spot('uTarget'), HOSTS[HOSTS.length - 1].x, HOSTS[HOSTS.length - 1].z);
      gl.uniform1f(spot('uTime'), clock);
      gl.uniform2f(spot('uScan'), beat * 52, scanning * (1 - beat ** 3));
      gl.uniform1f(spot('uWave'), Math.max(0, since) * 13);
      gl.uniform1f(spot('uAlarm'), alarm);
      gl.uniform1f(spot('uTrail'), fade * Math.min(1, Math.max(0, live - RECON) * 3));
    }
    gl.useProgram(boxes.made);
    gl.uniform1f(boxes.at('uRise'), still ? 9 : clock * 0.55);
    gl.uniform1f(boxes.at('uOwned'), owned);
    gl.uniform1f(boxes.at('uFound'), found);
    gl.bindVertexArray(boxShape);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, city.length / 7);
    gl.useProgram(ground.made);
    gl.bindVertexArray(groundShape);
    gl.disable(gl.CULL_FACE);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.enable(gl.CULL_FACE);

    tags.forEach((tag, i) => {
      const host = HOSTS[i];
      const p = [host.x, host.height, host.z, 1];
      const [x, y, , w] = [0, 1, 2, 3].map((r) => p.reduce((sum, v, c) => sum + v * matrix[c * 4 + r], 0));
      tag.style.transform = `translate(${((x / w) * 0.5 + 0.5) * canvas.clientWidth}px, ${(0.5 - (y / w) * 0.5) * canvas.clientHeight}px)`;
      // On wide screens the left side belongs to the text.
      const clear = narrow || walk < 0.5 || x / w > -0.15;
      tag.classList.toggle('on', clear && (i < owned || (i === 0 && found > 0.5)));
      tag.classList.toggle('seen', i === 0 && !owned);
    });
    stages.forEach((stage, i) => {
      const part = Math.max(0, Math.min(1, (live - marks[i]) / (marks[i + 1] - marks[i])));
      stage.style.setProperty('--part', String(part));
      stage.classList.toggle('now', part > 0 && part < 1);
      stage.classList.toggle('done', part >= 1);
    });
  }

  function tick(now: number) {
    // Trade sharpness for smoothness on slower graphics hardware. Longer gaps mean the window
    // was covered and the browser held frames back, which says nothing about the hardware.
    const gap = now - last;
    if (gap < 250) slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 25 && sharpness > 0.8) {
      sharpness = Math.max(0.8, Math.min(devicePixelRatio, sharpness) * 0.7);
      slow = 0;
      resize();
    }
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    const at = chapter();
    const reading = steps.length > 0 && scrollY > 8;
    walk = reading ? ease(clamp((at + 0.75) / 0.6)) : walk * 0.9;
    hero.style.setProperty('--walk', walk.toFixed(3));
    front.inert = walk > 0.5;
    if (reading && walk > 0.02) time = Math.abs(storyTime(at) - time) > 0.01 ? mix(time, storyTime(at), 0.12) : storyTime(at);
    else if (!paused) time += delta;
    if (time > cycle) time = 0;
    if (!paused) clock += delta;
    // The camera trails the head of the route, then settles on the domain controller.
    const goal = HOSTS[HOSTS.length - 1];
    const wanted = time > breach ? goal : time < RECON + 0.2 ? { x: 9, z: -6 } : headAt(time);
    focus = { x: mix(focus.x, wanted.x, 0.07), z: mix(focus.z, wanted.z, 0.07) };
    lean = lean.map((v, i) => v + (pointer[i] - v) * 0.04);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (still || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // The route takes its colour from the stylesheet, so the scene always matches the page.
  function readColour() {
    const scene = getComputedStyle(hero).getPropertyValue('--scene').trim().split(/\s+/).map(Number);
    if (scene.length === 3 && scene.every(Number.isFinite)) COLORS.accent = scene as Vec3;
    const shade = getComputedStyle(hero).getPropertyValue('--shade').trim().split(/\s+/).map(Number);
    if (shade.length === 3 && shade.every(Number.isFinite)) COLORS.fog = shade.map((v) => (v / Math.max(...shade)) * 0.022) as Vec3;
  }
  readColour();
  new MutationObserver(() => (readColour(), draw())).observe(document.documentElement, { attributeFilter: ['data-tone'] });
  new ResizeObserver(resize).observe(canvas);
  hero.classList.add('live');
  if (still) return;

  if (pause) pause.hidden = false;
  pause?.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'Resume' : 'Pause';
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer[0] = (event.clientX / innerWidth) * 2 - 1;
    pointer[1] = (event.clientY / innerHeight) * 2 - 1;
  });
}
