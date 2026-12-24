// The demo stage: five small simulations that run in the visitor's browser.
// Nothing here scans, sends or stores anything.
type Demo = { play(): void; stop(): void; still(): void };

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const HEX = '0123456789abcdef';
const hex = (length: number) => Array.from({ length }, () => HEX[Math.floor(Math.random() * 16)]).join('');

function el(tag: string, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

/** Runs draw(seconds) on every frame until stopped. */
function loop(draw: (time: number) => void) {
  let frame = 0;
  return {
    start() {
      cancelAnimationFrame(frame);
      const from = performance.now();
      const tick = (now: number) => {
        draw((now - from) / 1000);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

/** Text that settles out of noise, left to right. */
function reveal(text: string, progress: number, noise = '01<>/\\[]{}#$%&*+=?') {
  const shown = Math.floor(clamp(progress) * text.length);
  return [...text].map((c, i) => (i < shown || c === ' ' ? c : noise[Math.floor(Math.random() * noise.length)])).join('');
}

/** How far the page is scaled up on a large screen; 1 on most. */
const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

function surface(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const fit = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const style = getComputedStyle(canvas);
    return { w, h, ink: style.color, hot: style.outlineColor };
  };
  return { ctx, fit };
}

/* 1. What this browser gives away -------------------------------------------------- */
function browserDemo(root: HTMLElement): Demo {
  const list = root.querySelector<HTMLElement>('[data-rows]')!;
  const print = root.querySelector<HTMLElement>('[data-print]')!;
  const ua = navigator.userAgent;
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { platform: string } };
  const browser = ([['Edge', /Edg\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Firefox', /Firefox\/(\d+)/], ['Chrome', /Chrome\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/]] as const)
    .map(([name, rule]) => [name, ua.match(rule)?.[1]]).find(([, version]) => version);
  const system = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : nav.userAgentData?.platform ?? 'Unknown';
  function graphics() {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return name.replace(/^ANGLE \([^,]+, /, '').replace(/ \(0x.*$|,? Direct3D.*$|, OpenGL.*$/, '').slice(0, 44) || 'Hidden by your browser';
  }
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const facts: [string, string][] = [
    ['Browser', browser ? browser.join(' ') : 'Unknown'],
    ['System', system],
    ['Graphics card', graphics()],
    ['Processor', `${nav.hardwareConcurrency ?? '?'} threads${nav.deviceMemory ? `, ${nav.deviceMemory} GB or more memory` : ''}`],
    ['Screen', `${screen.width} by ${screen.height}, ${devicePixelRatio.toFixed(2).replace(/\.?0+$/, '')}x density`],
    ['Location hint', zone.replaceAll('_', ' ')],
    ['Languages', navigator.languages.slice(0, 4).join(', ')],
    ['You came from', document.referrer ? new URL(document.referrer).hostname : 'A typed address or a private link'],
  ];
  const rows = facts.map(([label, value]) => {
    const row = el('div');
    row.append(el('dt', '', label), el('dd'));
    list.append(row);
    return { row, value, cell: row.lastElementChild as HTMLElement };
  });
  let code = hex(32);
  crypto.subtle?.digest('SHA-256', new TextEncoder().encode(facts.slice(0, 7).join('|'))).then((bytes) => {
    code = [...new Uint8Array(bytes)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
  });
  const draw = (time: number) => {
    rows.forEach(({ row, value, cell }, i) => {
      const part = (time - 0.3 - i * 0.42) / 0.75;
      row.classList.toggle('on', part > 0);
      const text = part <= 0 ? '' : reveal(value, part);
      if (cell.textContent !== text) cell.textContent = text;
    });
    const part = (time - 4.4) / 1.8;
    const text = part <= 0 ? hex(32) : reveal(code, part, HEX);
    if (print.textContent !== text) print.textContent = text;
  };
  const run = loop(draw);
  return { play: run.start, stop: run.stop, still: () => draw(99) };
}

/* 2. Stack overflow, with the real offsets of CVE-2019-25362 ----------------------- */
function memoryDemo(root: HTMLElement): Demo {
  const { ctx, fit } = surface(root.querySelector('canvas')!);
  const regs = [...root.querySelectorAll<HTMLElement>('[data-reg]')];
  const notes = [...root.querySelectorAll<HTMLElement>('[data-note]')];
  const COUNT = 384;
  const SEH = 252; // cell holding offset 780
  const before = Array.from({ length: COUNT }, () => hex(2));
  const stub = '54 58 2d 54 54 54 54 2d 37 63 54 54 2d 25 31 57 57 50 5c 25 4a 4d 4e 55 25 35 32 31 2a 2d 53 2a 52 25 2d 53 2a 52 25 2d 55 2a 52 25 50'.split(' ');
  const after = Array.from({ length: COUNT }, (_, i) => {
    if (i < SEH) return '41';
    const at = i - SEH;
    if (at < 4) return ['90', '90', 'eb', '08'][at];
    if (at < 8) return ['09', '9a', '01', '10'][at - 4];
    if (at < 12) return '41';
    return stub[(at - 12) % stub.length];
  });
  const draw = (time: number) => {
    const { w, h, ink, hot } = fit();
    const cols = w < 560 ? 16 : 24;
    const rows = Math.ceil(COUNT / cols);
    const left = w < 560 ? 0 : 58 * rem;
    const [cw, ch] = [(w - left) / cols, h / rows];
    ctx.font = `500 ${Math.min(15 * rem, cw * 0.62, ch * 0.72)}px 'JetBrains Mono Variable', monospace`;
    ctx.textBaseline = 'middle';
    const filled = smooth(clamp((time - 0.7) / 4.6)) * COUNT;
    const jump = clamp((time - 6.4) / 0.5);
    const run = clamp((time - 7) / 2.4) * (COUNT - SEH - 12);
    if (left) {
      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      for (let r = 0; r < rows; r++) {
        ctx.globalAlpha = 0.38;
        ctx.fillText('+' + (780 - SEH + r * cols).toString().padStart(4, '0'), 0, (r + 0.5) * ch);
      }
    }
    ctx.textAlign = 'center';
    for (let i = 0; i < COUNT; i++) {
      const [x, y] = [left + (i % cols) * cw, Math.floor(i / cols) * ch];
      const age = filled - i;
      const record = i >= SEH && i < SEH + 8;
      const running = jump >= 1 && i >= SEH + 12 && i < SEH + 12 + run;
      if (age > 0) {
        const fresh = Math.max(0, 1 - age / 26);
        ctx.globalAlpha = running ? 0.85 : record ? 0.5 + 0.5 * Math.abs(Math.sin(time * 5)) : 0.1 + fresh * 0.8;
        ctx.fillStyle = hot;
        ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      } else if (record) {
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
      }
      ctx.globalAlpha = age > 0 ? 1 : 0.34;
      ctx.fillStyle = age > 0 && !running && !record && age > 26 ? hot : ink;
      ctx.fillText(age > 0 ? after[i] : before[i], x + cw / 2, y + ch / 2 + 1);
    }
    ctx.globalAlpha = 1;
    const values = [
      time > 5.4 ? '10019a09' : '00' + hex(6),
      time > 5.4 ? '0012' + 'f880' : '0012f880',
      time > 7 ? '90098105' : time > 5.2 ? '41414141' : '00000000',
    ];
    regs.forEach((reg, i) => {
      const text = i === 0 && time < 5.4 && time > 0.7 ? '7c' + hex(6) : values[i];
      reg.textContent = '0x' + text;
      reg.classList.toggle('hit', (i === 0 && time > 5.4) || (i === 2 && time > 5.2));
    });
    [0.7, 5.2, 5.8, 6.4, 7, 9.4].forEach((at, i) => notes[i]?.classList.toggle('on', time > at));
  };
  const run = loop(draw);
  return { play: run.start, stop: run.stop, still: () => draw(99) };
}

/* 3. A red team console ------------------------------------------------------------ */
const SCRIPT: { at: number; say?: string; out?: string; tone?: string; host?: [string, string, string] }[] = [
  { at: 0.4, say: 'scope load signed-rules.txt' },
  { at: 1.5, out: '214 hosts in scope, 9 excluded' },
  { at: 2, say: 'discover external' },
  { at: 3, out: '31 services answer, 1 looks forgotten', tone: 'warn' },
  { at: 3.5, say: 'foothold customer-portal' },
  { at: 4.7, out: 'session 1 open', tone: 'hot', host: ['PORTAL', 'web service', 'low'] },
  { at: 5.3, say: 'harvest 1' },
  { at: 6.3, out: '1 service account, password reused', tone: 'warn' },
  { at: 6.8, say: 'move 1 app-server' },
  { at: 7.8, out: 'session 2 open', tone: 'hot', host: ['APP SERVER', 'local admin', 'high'] },
  { at: 8.4, say: 'move 2 file-server' },
  { at: 9.3, out: 'session 3 open', tone: 'hot', host: ['FILE SERVER', 'local admin', 'high'] },
  { at: 9.9, say: 'certificates find weak' },
  { at: 11, out: '1 template lets anyone become admin', tone: 'warn' },
  { at: 11.5, say: 'take domain' },
  { at: 12.8, out: 'DOMAIN ADMIN. Stopping here and writing it up.', tone: 'win', host: ['DOMAIN CONTROLLER', 'domain admin', 'full'] },
];
function consoleDemo(root: HTMLElement): Demo {
  const out = root.querySelector<HTMLElement>('[data-out]')!;
  const hosts = root.querySelector<HTMLElement>('[data-hosts]')!;
  let shown = 0;
  let typing: { line: HTMLElement; text: string; at: number } | undefined;
  const draw = (time: number) => {
    if (time < 0.1 && shown) {
      out.replaceChildren();
      hosts.replaceChildren();
      shown = 0;
      typing = undefined;
    }
    while (shown < SCRIPT.length && time >= SCRIPT[shown].at) {
      const step = SCRIPT[shown++];
      if (typing) typing.line.textContent = typing.text;
      typing = undefined;
      const line = el('p', step.say ? 'say' : step.tone ?? '', step.out ?? '');
      out.append(line);
      if (step.say) typing = { line, text: step.say, at: step.at };
      if (step.host) {
        const row = el('li', step.host[2]);
        row.append(el('i'), el('strong', '', step.host[0]), el('span', '', step.host[1]));
        hosts.append(row);
      }
      out.scrollTop = out.scrollHeight;
    }
    if (typing) typing.line.textContent = typing.text.slice(0, Math.ceil((time - typing.at) * 34));
  };
  const run = loop(draw);
  return {
    play() {
      shown = 1;
      draw(0);
      run.start();
    },
    stop: run.stop,
    still: () => draw(99),
  };
}

/* 4. Password cracking -------------------------------------------------------------- */
const ACCOUNTS: [string, string, number][] = [
  ['reception', 'Welcome1', 1.2],
  ['finance.lead', 'Summer2026!', 2.4],
  ['j.tran', 'Hanoi@123', 3.5],
  ['backup-svc', 'Backup2019', 4.8],
  ['it.admin', 'P@ssw0rd!23', 6.9],
  ['ceo', 'Ferrari458!', 9],
  ['security', 'four quiet otters repaint the harbour', Infinity],
];
function passwordDemo(root: HTMLElement): Demo {
  const table = root.querySelector<HTMLElement>('[data-accounts]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  const tried = root.querySelector<HTMLElement>('[data-tried]')!;
  const chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$';
  const rows = ACCOUNTS.map(([name, secret, at]) => {
    const row = el('li');
    row.append(el('strong', '', name), el('code', '', hex(32)), el('b'));
    table.append(row);
    return { row, secret, at, cell: row.lastElementChild as HTMLElement };
  });
  const draw = (time: number) => {
    let found = 0;
    rows.forEach(({ row, secret, at, cell }) => {
      const done = time >= at;
      if (done) found++;
      row.classList.toggle('done', done);
      const held = at === Infinity;
      row.classList.toggle('held', held && time > 10.5);
      const text = done ? secret : held && time > 10.5 ? 'Not found' : Array.from({ length: 11 }, () => pick([...chars])).join('');
      if (cell.textContent !== text) cell.textContent = text;
    });
    count.textContent = `${found} of ${rows.length}`;
    tried.textContent = Math.round(Math.min(time, 11) * 41.7e9).toLocaleString('en-GB');
  };
  const run = loop(draw);
  return { play: run.start, stop: run.stop, still: () => draw(99) };
}

/* 5. Attack surface radar ------------------------------------------------------------ */
function radarDemo(root: HTMLElement): Demo {
  const { ctx, fit } = surface(root.querySelector('canvas')!);
  const found = [...root.querySelectorAll<HTMLElement>('[data-found]')];
  const scatter = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;
  const blips = Array.from({ length: 58 }, (_, i) => ({ angle: scatter(i + 1) * Math.PI * 2, far: 0.14 + Math.sqrt(scatter(i + 91)) * 0.8, risk: -1 }));
  // One exposed system in each fifth of the circle, so a single turn finds them all.
  for (let n = 0; n < 5; n++) Object.assign(blips[n], { angle: ((n + 0.25 + scatter(n + 7) * 0.5) / 5) * Math.PI * 2, far: 0.35 + scatter(n + 40) * 0.5, risk: n });
  const hits = blips.filter((b) => b.risk >= 0).sort((a, b) => a.angle - b.angle);
  hits.forEach((b, n) => (b.risk = n));
  const SPIN = 1.5;
  const draw = (time: number) => {
    const { w, h, ink, hot } = fit();
    const [cx, cy, size] = [w / 2, h / 2, Math.min(w, h) / 2 - 10];
    const beam = time * SPIN;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) {
      ctx.globalAlpha = 0.13;
      ctx.beginPath();
      ctx.arc(cx, cy, (size * r) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let a = 0; a < 12; a++) {
      ctx.globalAlpha = 0.07;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos((a * Math.PI) / 6) * size, cy + Math.sin((a * Math.PI) / 6) * size);
      ctx.stroke();
    }
    ctx.fillStyle = hot;
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.012 * (1 - i / 60) * 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, size, beam - (i + 1) * 0.018, beam - i * 0.018);
      ctx.fill();
    }
    ctx.strokeStyle = hot;
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(beam) * size, cy + Math.sin(beam) * size);
    ctx.stroke();
    for (const { angle, far, risk } of blips) {
      const [x, y] = [cx + Math.cos(angle) * far * size, cy + Math.sin(angle) * far * size];
      const turns = (beam - angle) / (Math.PI * 2);
      if (turns < 0) continue;
      const since = ((turns % 1) * Math.PI * 2) / SPIN;
      const glow = Math.exp(-since * 0.9);
      ctx.fillStyle = risk >= 0 ? hot : ink;
      ctx.globalAlpha = risk >= 0 ? 0.65 + glow * 0.35 : 0.14 + glow * 0.7;
      ctx.beginPath();
      ctx.arc(x, y, (risk >= 0 ? 4.5 : 2.2) * rem, 0, Math.PI * 2);
      ctx.fill();
      if (risk >= 0) {
        const wave = (time * 0.7 + risk * 0.21) % 1;
        ctx.globalAlpha = (1 - wave) * 0.8;
        ctx.beginPath();
        ctx.arc(x, y, (6 + wave * 26) * rem, 0, Math.PI * 2);
        ctx.stroke();
        found[risk]?.classList.add('on');
      }
    }
    if (time < 0.1) found.forEach((item) => item.classList.remove('on'));
    ctx.globalAlpha = 1;
  };
  const run = loop(draw);
  return { play: run.start, stop: run.stop, still: () => draw(9) };
}

/* Stage: tabs, automatic turns and pausing ------------------------------------------- */
export function startDemos(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role=tabpanel]')];
  const makers = [browserDemo, memoryDemo, consoleDemo, passwordDemo, radarDemo];
  const demos: (Demo | undefined)[] = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let at = 0;
  let visible = false;
  let chosen = false;
  let timer = 0;

  function show(next: number, focus = false) {
    demos[at]?.stop();
    at = next;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === at));
      tab.tabIndex = i === at ? 0 : -1;
      panels[i].hidden = i !== at;
    });
    if (focus) tabs[at].focus();
    clearTimeout(timer);
    root.classList.toggle('auto', visible && !chosen && !still);
    if (!visible) return;
    demos[at] ??= makers[at](panels[at]);
    if (still) return demos[at]!.still();
    demos[at]!.play();
    // Take turns until the visitor picks one.
    if (!chosen) timer = window.setTimeout(() => show((at + 1) % tabs.length), 14000);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      chosen = true;
      show(i);
    });
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      chosen = true;
      show((at + step + tabs.length) % tabs.length, true);
    });
  });
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      if (visible) show(at);
      else {
        clearTimeout(timer);
        demos[at]?.stop();
      }
    },
    { threshold: 0.25 },
  ).observe(root);
}
