// The hero animation: a rotating 3D network in which one attack path advances hop by hop.
// Reaching each labelled host moves the stage list under it forward.
type Node = { x: number; y: number; z: number; sx: number; sy: number; depth: number };
type Route = { hops: number[]; reached: number[]; labels: Map<number, string>; end: number };

const HOSTS = ['internet', 'web-01', 'app-02', 'fs-01', 'dc-01'];
const HOP = 0.42;
const DWELL = 0.8;
const HOLD = 4.5;
const FADE = 0.7;

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildNetwork(count: number) {
  const next = random(23);
  const nodes: Node[] = [];
  while (nodes.length < count) {
    const [x, y, z] = [next() * 2 - 1, next() * 2 - 1, next() * 2 - 1];
    if (x * x + y * y + z * z > 1) continue;
    const node = { x: x * 1.3, y: y * 0.95, z, sx: 0, sy: 0, depth: 0 };
    if (nodes.every((n) => distance(n, node) > 0.15)) nodes.push(node);
  }
  const links: Set<number>[] = nodes.map(() => new Set());
  const connect = (a: number, b: number) => (links[a].add(b), links[b].add(a));
  nodes.forEach((node, i) => {
    const near = nodes.map((other, j) => [distance(node, other), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]);
    connect(i, near[0][1]);
    connect(i, near[1][1]);
  });
  // Join any separate islands by their closest pair, so a route always exists.
  for (;;) {
    const from = walk(links, 0);
    const outside = nodes.findIndex((_, i) => from[i] === undefined);
    if (outside < 0) break;
    let best = [Infinity, 0, 0];
    nodes.forEach((a, i) => {
      if (from[i] === undefined) return;
      nodes.forEach((b, j) => {
        if (from[j] === undefined && distance(a, b) < best[0]) best = [distance(a, b), i, j];
      });
    });
    connect(best[1], best[2]);
  }
  const edges: [number, number][] = [];
  links.forEach((set, a) => set.forEach((b) => a < b && edges.push([a, b])));
  return { nodes, links, edges };
}

function distance(a: Pick<Node, 'x' | 'y' | 'z'>, b: Pick<Node, 'x' | 'y' | 'z'>) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/** Breadth-first search. Returns each node's parent; unreachable nodes have none. */
function walk(links: Set<number>[], start: number) {
  const parent: (number | undefined)[] = [];
  parent[start] = -1;
  const queue = [start];
  for (const at of queue) {
    for (const to of links[at]) {
      if (parent[to] !== undefined) continue;
      parent[to] = at;
      queue.push(to);
    }
  }
  return parent;
}

function buildRoute(links: Set<number>[], nodes: Node[], entry: number): Route {
  const parent = walk(links, entry);
  // Aim for the node furthest to the other side.
  const target = nodes.reduce((best, n, i) => (distance(n, nodes[entry]) > distance(nodes[best], nodes[entry]) ? i : best), entry);
  const hops: number[] = [];
  for (let at = target; at !== -1; at = parent[at]!) hops.unshift(at);
  const stops = HOSTS.map((_, i) => Math.round((i / (HOSTS.length - 1)) * (hops.length - 1)));
  const reached: number[] = [];
  let time = 0.4;
  hops.forEach((_, i) => {
    if (i) time += HOP + (stops.includes(i - 1) ? DWELL : 0);
    reached.push(time);
  });
  return { hops, reached, labels: new Map(stops.map((stop, i) => [stop, HOSTS[i]])), end: time + HOLD };
}

export function startNetwork(hero: HTMLElement) {
  const canvas = hero.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx: CanvasRenderingContext2D = context;
  const stages = [...hero.querySelectorAll<HTMLElement>('[data-stage]')];
  const pause = hero.querySelector<HTMLButtonElement>('[data-pause]')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { nodes, links, edges } = buildNetwork(innerWidth < 720 ? 80 : 160);
  const extreme = (score: (n: Node) => number) => nodes.reduce((best, n, i) => (score(n) > score(nodes[best]) ? i : best), 0);
  const entries = [extreme((n) => -n.x), extreme((n) => n.y - n.x), extreme((n) => n.x), extreme((n) => -n.y - n.x)];

  let turn = 0;
  let route = buildRoute(links, nodes, entries[0]);
  let time = still ? route.end - 1 : 0;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let paused = false;
  let width = 0;
  let height = 0;
  let lean = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  let colors = { ink: '', accent: '', alert: '', bg: '' };

  function readColors() {
    const style = getComputedStyle(canvas);
    colors = { ink: style.color, accent: style.outlineColor, alert: style.columnRuleColor, bg: getComputedStyle(document.body).backgroundColor };
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function project() {
    const narrow = width < 720;
    const yaw = Math.sin(clock * 0.09) * 0.55 + lean.x * 0.25;
    const pitch = Math.sin(clock * 0.07) * 0.12 + lean.y * 0.15;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const size = narrow ? Math.min(width * 0.36, height * 0.52) : Math.min(width * 0.185, height * 0.5);
    const centerX = narrow ? width / 2 : width * 0.72;
    const centerY = height * (narrow ? 0.52 : 0.5);
    for (const n of nodes) {
      const x = n.x * cy + n.z * sy;
      const z = n.z * cy - n.x * sy;
      const y = n.y * cp - z * sp;
      const depth = z * cp + n.y * sp;
      const near = 3.2 / (3.2 + depth);
      n.sx = centerX + x * size * near;
      n.sy = centerY + y * size * near;
      n.depth = Math.max(0, Math.min(1, (1.2 - depth) / 2.4));
    }
  }

  function line(a: Node, b: Node, part = 1) {
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(a.sx + (b.sx - a.sx) * part, a.sy + (b.sy - a.sy) * part);
    ctx.stroke();
  }
  function dot(x: number, y: number, radius: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    project();
    ctx.clearRect(0, 0, width, height);
    const { hops, reached, labels, end } = route;
    const fade = still ? 1 : Math.max(0, Math.min(1, (end - time) / FADE));
    const owned = new Set(hops.filter((_, i) => time >= reached[i]));
    const done = time >= reached[hops.length - 1];

    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      const touched = owned.has(a) || owned.has(b);
      const depth = (nodes[a].depth + nodes[b].depth) / 2;
      ctx.strokeStyle = touched ? colors.accent : colors.ink;
      ctx.globalAlpha = touched ? 0.12 + 0.3 * depth * fade : 0.06 + depth * 0.2;
      line(nodes[a], nodes[b]);
    }
    ctx.fillStyle = colors.ink;
    for (const n of nodes) {
      ctx.globalAlpha = 0.18 + n.depth * 0.6;
      dot(n.sx, n.sy, 1.1 + n.depth * 1.7);
    }

    ctx.strokeStyle = colors.accent;
    ctx.lineCap = 'round';
    let head: [number, number] | undefined;
    for (let i = 1; i < hops.length; i++) {
      const part = Math.max(0, Math.min(1, 1 - (reached[i] - time) / HOP));
      if (!part) break;
      const [a, b] = [nodes[hops[i - 1]], nodes[hops[i]]];
      ctx.globalAlpha = 0.16 * fade;
      ctx.lineWidth = 9;
      line(a, b, part);
      ctx.globalAlpha = fade;
      ctx.lineWidth = 2;
      line(a, b, part);
      if (part < 1) head = [a.sx + (b.sx - a.sx) * part, a.sy + (b.sy - a.sy) * part];
    }
    ctx.globalAlpha = fade;
    if (head) {
      ctx.fillStyle = colors.accent;
      dot(head[0], head[1], 3.5);
    }

    ctx.font = `500 ${width < 720 ? 11 : 13}px 'JetBrains Mono Variable', monospace`;
    hops.forEach((id, i) => {
      if (time < reached[i]) return;
      const n = nodes[id];
      const label = labels.get(i);
      const goal = i === hops.length - 1;
      const color = goal ? colors.alert : colors.accent;
      const since = time - reached[i];
      ctx.fillStyle = color;
      ctx.globalAlpha = fade;
      dot(n.sx, n.sy, label ? 5.5 : 3);
      if (!label) return;
      const pulse = goal && !still ? (since % 1.5) / 1.5 : Math.min(1, since / 0.9);
      if (pulse < 1) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = (1 - pulse) * fade;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, 6 + pulse * (goal ? 38 : 22), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = fade * Math.min(1, since / 0.25);
      const flip = n.sx + 14 + ctx.measureText(label).width > width - 8;
      ctx.textAlign = flip ? 'right' : 'left';
      const x = n.sx + (flip ? -13 : 13);
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = colors.bg;
      ctx.strokeText(label, x, n.sy + 4);
      ctx.fillStyle = goal ? colors.alert : colors.ink;
      ctx.fillText(label, x, n.sy + 4);
    });
    ctx.globalAlpha = 1;

    const stops = [...labels.keys()];
    stages.forEach((stage, i) => {
      const from = i ? reached[stops[i - 1]] : 0;
      const part = done ? 1 : Math.max(0, Math.min(1, (time - from) / (reached[stops[i]] - from)));
      stage.style.setProperty('--part', String(part));
      stage.classList.toggle('now', !done && part > 0 && part < 1);
      stage.classList.toggle('done', part >= 1);
    });
  }

  function tick(now: number) {
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += delta;
    time += delta;
    lean = { x: lean.x + (pointer.x - lean.x) * 0.05, y: lean.y + (pointer.y - lean.y) * 0.05 };
    if (time >= route.end) {
      turn = (turn + 1) % entries.length;
      route = buildRoute(links, nodes, entries[turn]);
      time = 0;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (still || paused || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  readColors();
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(() => (readColors(), draw())).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.fonts.ready.then(draw);
  if (still) return;

  pause.hidden = false;
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'Resume' : 'Pause';
    update();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = (event.clientX / innerWidth) * 2 - 1;
    pointer.y = (event.clientY / innerHeight) * 2 - 1;
  });
}
