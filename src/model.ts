// Diagram coordinates stay constant as the screen and pixel ratio change.
type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const tau = Math.PI * 2;
const amber = '#ffae43';
const aqua = '#52e7ef';
const white = '#edfffd';
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const unit = (v: number) => Math.min(1, Math.max(0, v));
function smooth(v: number) {
  const x = unit(v);
  return x * x * (3 - 2 * x);
}

function seed(index: number) {
  const s = Math.sin(index * 127.1 + 117.3) * 43758.5453;
  return s - Math.floor(s);
}

// The two close-ups share a qualitative model of the same membrane.
// A stopped respiratory chain can leave a residual gradient for the motor.
export class Respiration {
  time = 0;
  rotation = 0;
  oxygen = true;
  gradient = 1;

  update(seconds: number) {
    this.time += seconds;
    const target = this.oxygen ? 1 : 0;
    this.gradient = mix(this.gradient, target, 1 - Math.exp(-seconds * 1.15));
    if (Math.abs(this.gradient - target) < 0.015) this.gradient = target;
    this.rotation += seconds * 0.34 * this.gradient;
  }
}

// Cache shaded particles so a membrane with thousands of beads stays responsive.
const textures = new Map<string, HTMLCanvasElement>();
function sprite(color: string, sphere: boolean) {
  const key = color + sphere;
  const cached = textures.get(key);
  if (cached) return cached;
  const img = document.createElement('canvas');
  img.width = img.height = 112;
  const c = img.getContext('2d')!;
  const g = c.createRadialGradient(56, 56, 0, 56, 56, 56);
  if (sphere) {
    g.addColorStop(0, color + '80');
    g.addColorStop(0.7, color + '49');
    g.addColorStop(0.9, color + 'ac');
    g.addColorStop(0.975, color);
    g.addColorStop(1, color + '00');
    c.beginPath();
    c.arc(56, 56, 55, 0, tau);
    c.fillStyle = '#03141b';
    c.fill();
  } else {
    g.addColorStop(0, color);
    g.addColorStop(0.09, color + 'c0');
    g.addColorStop(0.35, color + '44');
    g.addColorStop(1, color + '00');
  }
  c.fillStyle = g;
  c.fillRect(0, 0, 112, 112);
  if (sphere) {
    const sheen = c.createRadialGradient(36, 29, 1, 45, 37, 45);
    sheen.addColorStop(0, '#ffffffcf');
    sheen.addColorStop(0.2, color + 'a0');
    sheen.addColorStop(1, color + '00');
    c.fillStyle = sheen;
    c.fillRect(0, 0, 112, 112);
    for (let i = 0; i < 250; i++) {
      const r = Math.sqrt(seed(i)) * 55;
      const a = i * 2.4;
      c.fillStyle = i % 3 ? '#ffffff30' : color;
      c.fillRect(56 + Math.cos(a) * r, 56 + Math.sin(a) * r, 1, 1);
    }
  }
  textures.set(key, img);
  return img;
}

function bead(c: Pen, x: number, y: number, r: number, color: string) {
  c.drawImage(sprite(color, true), x - r, y - r, r * 2, r * 2);
}

function glow(c: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  const old = c.globalAlpha;
  c.globalAlpha *= unit(alpha);
  c.drawImage(sprite(color, false), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = old;
}

function spark(c: Pen, x: number, y: number, r: number, color: string) {
  glow(c, x, y, r * 5, color, 0.65);
  glow(c, x, y, r * 1.8, color);
  c.fillStyle = white;
  c.beginPath();
  c.arc(x, y, r * 0.38, 0, tau);
  c.fill();
}

function line(c: Pen, a: Point, b: Point, width: number, color: string) {
  c.beginPath();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.moveTo(...a);
  c.lineTo(...b);
  c.stroke();
}

function caption(c: Pen, text: string, x: number, y: number, size = 20, color = white) {
  c.save();
  c.font = `600 ${size}px "DM Sans", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.shadowBlur = 10;
  c.shadowColor = '#000';
  c.fillText(text, x, y);
  c.restore();
}

// Animated streams along schematic transport paths.
type Path = [Point, Point, Point, Point];
function stream(c: Pen, points: Path, t: number, color: string, count = 5, size = 4) {
  const [a, b, d, e] = points;
  c.beginPath();
  c.moveTo(...a);
  c.bezierCurveTo(...b, ...d, ...e);
  c.lineWidth = 1.5;
  c.strokeStyle = color + '64';
  c.stroke();
  for (let i = 0; i < count; i++) {
    const f = (i / count + t) % 1;
    const k = 1 - f;
    const point = (n: 0 | 1) => a[n] * k ** 3 + 3 * b[n] * k ** 2 * f + 3 * d[n] * k * f ** 2 + e[n] * f ** 3;
    spark(c, point(0), point(1), size * Math.sin(Math.PI * f) ** 0.45, color);
  }
}

function circulation(c: Pen, t: number) {
  const phase = (t * 1.12) % 1;
  const beat = Math.exp(-phase * 11) + 0.57 * Math.exp(-Math.abs(phase - 0.23) * 18);
  glow(c, 410, 475, 72 + beat * 53, '#ff762b', 0.35 + beat * 0.58);
  glow(c, 326, 432, 148, aqua, 0.19 + Math.sin(t * 1.5) * 0.09);
  glow(c, 482, 421, 137, aqua, 0.19 + Math.sin(t * 1.5) * 0.09);
  glow(c, 384, 668, 91, amber, 0.32);
  // The intake travels down the airway before oxygen crosses into blood.
  const inhale = (0.5 - 0.5 * Math.cos(t * 1.65)) ** 1.4;
  c.globalAlpha = 0.14 + inhale * 0.86;
  for (let i = -1; i <= 1; i++) {
    stream(
      c,
      [
        [53, 110 + i * 34],
        [106, 95 + i * 48],
        [157, 139 + i * 28],
        [261, 124],
      ],
      t * 0.37 + i * 0.08 + 1,
      aqua,
      4,
      4,
    );
  }
  stream(
    c,
    [
      [261, 124],
      [392, 113],
      [356, 261],
      [378, 338],
    ],
    t * 0.36,
    aqua,
    7,
    5,
  );
  for (const x of [295, 475]) {
    stream(
      c,
      [
        [378, 338],
        [374, 389],
        [x, 365],
        [x, 410],
      ],
      t * 0.45,
      aqua,
      4,
      5,
    );
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 28; i++) {
    const x = 420 + 74 * Math.cos(i * 5.1) * seed(i);
    const y = 83 + 58 * Math.sin(i * 5.1) * seed(i + 8);
    glow(c, x, y, 23, amber, Math.sin(t * 1.7 + i * 5) * 0.8);
  }
  stream(
    c,
    [
      [473, 404],
      [433, 399],
      [430, 438],
      [411, 465],
    ],
    t * 0.43,
    aqua,
    4,
    5,
  );
  stream(
    c,
    [
      [316, 417],
      [367, 400],
      [356, 447],
      [403, 469],
    ],
    t * 0.41,
    aqua,
    3,
    5,
  );
  stream(
    c,
    [
      [374, 685],
      [262, 643],
      [382, 554],
      [399, 480],
    ],
    t * 0.28,
    amber,
    6,
    5,
  );
  stream(
    c,
    [
      [409, 471],
      [440, 310],
      [551, 312],
      [617, 470],
    ],
    t * 0.28,
    aqua,
    5,
    5,
  );
  stream(
    c,
    [
      [406, 475],
      [415, 306],
      [590, 277],
      [610, 482],
    ],
    t * 0.27,
    amber,
    6,
    5,
  );
  stream(
    c,
    [
      [410, 462],
      [386, 322],
      [446, 207],
      [412, 104],
    ],
    t * 0.23,
    aqua,
    5,
    4,
  );
}

function glycolysis(c: Pen, t: number) {
  // Track only the carbon skeletons, with separate streams for net ATP.
  const link = (x: number, y: number, n: number, spacing: number, r: number) => {
    const positions: Point[] = [];
    for (let i = 0; i < n; i++) {
      const p: Point = [x + (i - (n - 1) / 2) * spacing, y + Math.sin(i * 2.85 + t * 0.7) * r * 0.42];
      if (i) line(c, positions[i - 1]!, p, r * 0.32, '#ffbd72bd');
      positions.push(p);
    }
    for (const [px, py] of positions) {
      glow(c, px, py, r * 2.8, amber, 0.72);
      bead(c, px, py, r, amber);
      caption(c, 'C', px, py, r * 0.98);
    }
  };
  const progress = (t / 4) % 1;
  const travel = smooth((progress - 0.17) / 0.59);
  c.globalAlpha = 0.3 + 0.7 * (1 - smooth((progress - 0.12) / 0.19) + smooth((progress - 0.82) / 0.18));
  link(400, 205, 6, 66, 27);
  c.globalAlpha = 1;
  for (const side of [-1, 1]) {
    const x = 400 + side * 162;
    stream(
      c,
      [
        [400 + side * 88, 246],
        [400 + side * 88, 363],
        [x, 370],
        [x, 498],
      ],
      t * 0.28,
      amber,
      5,
      6,
    );
    stream(
      c,
      [
        [400 + side * 95, 307],
        [x, 311],
        [x, 362],
        [x, 397],
      ],
      t * 0.52,
      aqua,
      3,
      4,
    );
    glow(c, x, 396, 71, aqua, 0.58);
    bead(c, x, 396, 20, aqua);
    c.globalAlpha = 0.35 + 0.65 * smooth((progress - 0.6) / 0.15);
    link(x, 537, 3, 56, 23);
    if (travel > 0 && travel < 1) {
      c.globalAlpha = Math.sin(travel * Math.PI) ** 0.45;
      link(
        400 + side * mix(99, 162, travel),
        mix(205, 537, travel),
        3,
        mix(66, 56, travel),
        mix(27, 23, travel),
      );
    }
    c.globalAlpha = 1;
    caption(c, '3C', x, 593, 21, '#ffd398');
  }
  caption(c, '6C', 400, 140, 23, '#ffd398');
  caption(c, 'Each C is one carbon atom', 400, 718, 21, '#b3c9ce');
}

function matrix(c: Pen, t: number) {
  const x = 383,
    y = 399,
    r = 104;
  glow(c, x, y, 184, '#001011');
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.strokeStyle = '#ffe3a3b0';
  c.setLineDash([3, 5]);
  c.lineWidth = 2;
  c.stroke();
  c.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const angle = (tau * i) / 8;
    const phase = (t * 0.22 - i / 8 + 1) % 1;
    const radius = 4 + 8 * Math.exp(-phase * 24);
    spark(c, x + Math.cos(angle) * r, y + Math.sin(angle) * r, radius, amber);
  }
  spark(c, x + Math.cos(t * 0.22 * tau) * r, y + Math.sin(t * 0.22 * tau) * r, 10, amber);
  stream(
    c,
    [
      [451, 319],
      [498, 297],
      [524, 253],
      [509, 185],
    ],
    t * 0.39,
    aqua,
    3,
    5,
  );
  stream(
    c,
    [
      [298, 453],
      [253, 499],
      [269, 542],
      [226, 578],
    ],
    t * 0.43,
    aqua,
    3,
    5,
  );
  caption(c, 'CO₂', 268, 212, 26);
  stream(
    c,
    [
      [311, 323],
      [300, 309],
      [269, 287],
      [268, 230],
    ],
    t * 0.37,
    amber,
    2,
    4,
  );
}

function membrane(c: Pen, y: number, t: number, zoom: number) {
  c.save();
  c.translate(400, y);
  c.scale(zoom, zoom);
  c.fillStyle = '#073040dd';
  c.fillRect(-400, -37, 800, 74);
  for (let j = 0; j < 5; j++) {
    c.globalAlpha = 0.18 + j * 0.15;
    for (const dir of [-1, 1]) {
      for (let i = -26; i <= 26; i++) {
        const x = i * 16 + j * 7;
        const dy = dir * (39 + 5 * Math.sin(i * 0.21 + t * 0.4) + (4 - j) * 5 + seed(i + 20 * j) * 6);
        for (const k of [-1, 1]) {
          line(c, [x + k * 3, dy], [x + k * 4 + Math.sin(i + t) * 3, dy * 0.1], 2, '#357d89');
        }
        bead(c, x, dy, 8, '#309bad');
      }
    }
  }
  c.restore();
}

// Irregular protein lobes built from layered spheres with front-to-back shading.
function protein(c: Pen, x: number, y: number, w: number, h: number, tint: string, key: number) {
  glow(c, x, y, Math.max(w, h) * 1.4, tint, 0.28);
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  c.fillStyle = '#0a252b';
  c.beginPath();
  c.arc(0, 0, 0.91, 0, tau);
  c.fill();
  c.restore();
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4;
    const r = Math.sqrt(1 - i / 96);
    const dx = Math.cos(a) * w * r;
    const dy = Math.sin(a) * h * r;
    const radius = Math.min(w, h) * (0.135 + 0.17 * seed(i + key));
    bead(c, x + dx, y + dy, radius, tint);
  }
}

function transport(c: Pen, m: Respiration) {
  const { time: t, gradient, oxygen } = m;
  membrane(c, 399, t, 1);
  const pumps = [180, 393, 601];
  pumps.forEach((x, i) => {
    protein(c, x, 398, 49, 82, ['#488ab9', '#4f9cad', '#347eac'][i]!, i * 31);
    if (!i) protein(c, x - 35, 473, 53, 43, '#488ab9', 73);
    caption(c, ['I', 'III', 'IV'][i]!, x, 400, 29);
    if (oxygen)
      stream(
        c,
        [
          [x + 2, 550],
          [x + 40, 475],
          [x - 24, 338],
          [x, 248],
        ],
        t * 0.48,
        amber,
        4,
        6,
      );
  });
  const steps: Path[] = [
    [
      [64, 608],
      [85, 539],
      [110, 483],
      [158, 462],
    ],
    [
      [190, 450],
      [255, 315],
      [311, 479],
      [382, 377],
    ],
    [
      [407, 357],
      [448, 277],
      [524, 258],
      [590, 342],
    ],
    [
      [610, 362],
      [626, 439],
      [596, 498],
      [621, 544],
    ],
  ];
  steps.forEach((p, i) => {
    if (oxygen) stream(c, p, t * 0.43 + i * 0.2, aqua, 4, 7);
    else line(c, p[0], p[3], 1, '#70daee55');
  });
  caption(c, 'NADH', 96, 637, 24, aqua);
  if (oxygen) {
    caption(c, 'O₂', 719, 455, 23, aqua);
    stream(
      c,
      [
        [724, 473],
        [709, 497],
        [683, 505],
        [624, 530],
      ],
      t * 0.45,
      aqua,
      2,
      6,
    );
    glow(c, 620, 542, 63, aqua, 0.7);
  }
  protons(c, gradient, t, 270);
}

function protons(c: Pen, gradient: number, t: number, low: number) {
  for (let i = 0; i < 36; i++) {
    const x = 88 + seed(i * 7) * 618 + Math.sin(i + t) * 11;
    const side = i % 2 ? 0 : 1 - unit(gradient * 18 - i / 2);
    const y = mix(low - seed(i + 4) * 115, low + 315 + seed(i + 4) * 91, side) + Math.cos(i + t * 0.8) * 14;
    c.globalAlpha = 0.55 + 0.45 * gradient;
    const r = 5 + seed(i * 11) * 5;
    spark(c, x, y, r, amber);
    if (i % 6 === 0) caption(c, 'H⁺', x + 5, y - 21, 18, '#ffcd85');
  }
  c.globalAlpha = 1;
}

function synthase(c: Pen, m: Respiration) {
  const t = m.time,
    a = m.rotation * tau;
  membrane(c, 308, t, 1.42);
  protons(c, m.gradient, t, 187);
  // A fixed peripheral stalk connects the stationary head to the membrane.
  for (let i = 0; i < 26; i++) {
    bead(c, 517 + 22 * Math.sin(i / 8), 310 + i * 10, 13, '#328395');
  }
  protein(c, 502, 306, 39, 68, '#236492', 72);
  for (let i = 0; i < 16; i++) {
    const x = 388 + 11 * Math.cos(a + i * 0.58);
    bead(c, x, 360 + i * 11, 18, amber);
  }
  const rotor = Array.from({ length: 8 }, (_, i) => a + (i * tau) / 8).sort(
    (a, b) => Math.sin(a) - Math.sin(b),
  );
  for (const angle of rotor) {
    const x = 388 + 57 * Math.cos(angle);
    const y = 309 + Math.sin(angle) * 20;
    const tint = Math.sin(angle) > 0.2 ? '#f69937' : '#aa5b21';
    for (let i = -5; i <= 5; i++) bead(c, x + Math.sin(i * 0.32) * 7, y + i * 9, 13, tint);
    glow(c, x, y - 46, 23, amber, 0.75);
  }
  if (m.gradient > 0) {
    c.globalAlpha = unit(m.gradient * 3);
    stream(
      c,
      [
        [539, 115],
        [435, 162],
        [482, 258],
        [452, 296],
      ],
      m.rotation * 1.6,
      amber,
      5,
      7,
    );
    stream(
      c,
      [
        [445, 321],
        [461, 411],
        [481, 409],
        [559, 446],
      ],
      m.rotation * 1.6,
      amber,
      4,
      7,
    );
    c.globalAlpha = 1;
  }
  // Three alternating sites release product in sequence, once per third-turn.
  const sites: Point[] = [
    [307, 540],
    [465, 540],
    [386, 578],
  ];
  protein(c, 383, 510, 91, 56, '#1b6475', 46);
  sites.forEach(([x, y], i) => {
    const cycle = (m.rotation - i / 3 + 1) % 1;
    const activation = Math.exp(-cycle * 7);
    protein(c, x, y, 57, 79, i === 2 ? '#378591' : '#369fa3', i * 6);
    glow(c, x, y, 99, amber, activation);
    if (cycle < 0.32 && m.gradient > 0) {
      const k = cycle / 0.32;
      c.globalAlpha = unit(5 * (1 - k)) * unit(5 * m.gradient);
      const px = x + (i - 1) * 110 * k,
        py = y + 60 + 130 * k;
      glow(c, px, py, 61, aqua, 0.8);
      caption(c, 'ATP', px, py, 27);
      c.globalAlpha = 1;
    }
  });
  if (m.gradient > 0) {
    c.globalAlpha = unit(3 * m.gradient);
    caption(c, 'ADP + Pᵢ', 127, 592, 24, aqua);
    stream(
      c,
      [
        [139, 564],
        [180, 524],
        [200, 548],
        [252, 534],
      ],
      m.rotation * 1.4,
      aqua,
      3,
      5,
    );
    c.globalAlpha = 1;
  }
}

function contract(c: Pen, t: number) {
  const phase = (t * 0.29) % 1;
  const release = smooth((phase - 0.08) / 0.17);
  const reset = smooth((phase - 0.2) / 0.25);
  const attach = smooth((phase - 0.45) / 0.2);
  const pull = smooth((phase - 0.69) / 0.25);
  // Three bead intervals move one half-turn of the two-stranded filament.
  const slide = 108 * pull;
  for (let i = -18; i < 18; i++) {
    const x = 389 + i * 36;
    for (let j = 0; j < 3; j++) {
      bead(c, x + Math.sin(i + j) * 12, 545 + j * 21 + Math.sin(i * 0.3) * 10, 28, '#396481');
    }
  }
  const x = mix(329, 437, reset - pull);
  const y = 324 + 56 * (release - attach);
  // Track a single cross-bridge through detachment, priming, rebinding and pull.
  for (let i = 0; i < 20; i++) {
    const f = i / 19;
    bead(c, mix(380, x, f), mix(543, y, f), 14 + f * 6, '#cf7529');
  }
  protein(c, x, y + 14, 38, 53, '#f89836', 38);
  if (phase < 0.45) {
    const bx = x - 90 + 50 * smooth(phase * 6);
    glow(c, bx, y + 34, 39, aqua);
    caption(c, phase < 0.25 ? 'ATP' : 'ADP + Pᵢ', bx - 40, y + 35, 20, aqua);
  }
  const beads = [];
  for (let i = -16; i < 16; i++) {
    for (let j = 0; j < 2; j++) {
      const a = (i * Math.PI) / 3 + j * Math.PI;
      beads.push({ x: 383 + i * 36 - slide, y: 266 + 19 * Math.sin(a), z: Math.cos(a) });
    }
  }
  for (const p of beads.sort((a, b) => a.z - b.z)) {
    bead(c, p.x, p.y, 25 + 5 * p.z, p.z > 0 ? '#42bcc5' : '#19597b');
  }
  const state =
    phase < 0.2
      ? 'ATP binds'
      : phase < 0.46
        ? 'Head resets'
        : phase < 0.69
          ? 'Myosin reattaches'
          : 'Power stroke';
  caption(c, state, 396, 125, 24);
}

export function paint(c: Pen, chapter: number, model: Respiration) {
  c.clearRect(0, 0, 800, 800);
  if (chapter === 0) circulation(c, model.time);
  if (chapter === 1) glycolysis(c, model.time);
  if (chapter === 2) matrix(c, model.time);
  if (chapter === 3) transport(c, model);
  if (chapter === 4) synthase(c, model);
  if (chapter === 5) contract(c, model.time);
}
