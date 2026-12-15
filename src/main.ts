import { chapters, references, type Source } from './chapters';
import { paint, Respiration } from './model';

const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const canvas = get<HTMLCanvasElement>('#stage canvas');
const ctx = canvas.getContext('2d')!;
ctx.scale(canvas.width / 800, canvas.height / 800);
const dialog = get<HTMLDialogElement>('dialog');
const panel = get('#panel');
const model = new Respiration();
const nav = get('#chapters');
const heading = get('h1');
const motion = get('#motion');
const oxygen = get('#oxygen');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let current = 0;
const durations = [10, 12, 12, 15, 15, 12];
const rates = [1, 1.5, 2, 0.5];
let speed = 0;
let elapsed = 0;
const stage = get('#stage');
const speedButton = get('#speed');
const ids = ['body', 'glycolysis', 'krebs', 'transport', 'synthase', 'muscle'];
const illustrations = [
  'The lungs take up oxygen, the intestine absorbs glucose, and blood supplies a muscle.',
  'Six carbon atoms in one glucose separate into two groups of three. Net gain of two ATP.',
  'The citric acid cycle takes place inside the folded membrane of the mitochondrion.',
  'Electrons pass from NADH to oxygen, driving protons from the matrix across the membrane.',
  'Returning protons turn the ring and central shaft. The outer head stays still and releases ATP.',
  'A myosin head grips actin, pulls, lets go when ATP binds and resets to pull again.',
];

function showDialog(content: string) {
  panel.innerHTML = content;
  dialog.showModal();
  panel.scrollTop = 0;
  panel.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
}

function reading(keys: Source[]) {
  return `<ul>${keys
    .map((key) => {
      const [publisher, title, url] = references[key];
      return `<li><a href="${url}" target="_blank" rel="noopener"><span><small>${publisher}</small>${title}</span>↗</a></li>`;
    })
    .join('')}</ul>`;
}

get('#references').onclick = () =>
  showDialog(`
  <div class="eyebrow">Further reading</div><h2 tabindex="-1" id="heading">Sources</h2>
  <p>This journey follows one glucose molecule through aerobic respiration in a human muscle cell. The images and moving particles are schematic, with sizes, speeds and counts chosen for clarity.</p>
  ${reading(Object.keys(references) as Source[])}`);

get('#detail').onclick = () => {
  const { location, detail } = chapters[current]!;
  showDialog(`<div class="eyebrow">${location}</div>
    <h2 tabindex="-1" id="heading">${detail.title}</h2>
    ${detail.paragraphs.map((p) => `<p>${p}</p>`).join('')}
    <div class="formula">${detail.equation}</div>
    ${reading(detail.refs)}`);
};

get('.close').onclick = () => dialog.close();
dialog.addEventListener('click', (event) => {
  const box = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom)
  )
    dialog.close();
});

function labelSpecimen() {
  const chapter = chapters[current]!;
  get('figcaption').textContent = illustrations[current]!;
  const labels = get('#labels');
  labels.replaceChildren();
  document.querySelector('#leaders')!.innerHTML = chapter.labels
    .map(({ name, pin, cool, text, ref }) => {
      const [x, y, tx, ty] = pin;
      const color = cool ? 'var(--cyan)' : 'var(--gold)';
      const tag = document.createElement('button');
      tag.style.cssText = `--mark:${color};left:${tx / 8}%;top:${ty / 8}%`;
      tag.setAttribute('aria-haspopup', 'dialog');
      tag.innerHTML = `<i aria-hidden="true">+</i>${name}`;
      tag.onclick = () =>
        showDialog(`<div class="eyebrow">${chapter.location}</div>
       <h2 id="heading" tabindex="-1">${name}</h2><p>${text}</p>${reading([ref])}`);
      labels.append(tag);
      const bend = tx + (x > tx ? 1 : -1) * Math.min(76, Math.abs(tx - x) * 0.47);
      return `<g stroke="${color}" fill="none">
      <path d="M${x} ${y} L${bend} ${ty} H${tx}"/>
      <circle cx="${x}" cy="${y}" r="11"/>
      <circle cx="${x}" cy="${y}" r="4" fill="${color}"/>
    </g>`;
    })
    .join('');
}

function updateExperiment() {
  const on = model.oxygen;
  const synthase = current === 4;
  const flowing = model.gradient > 0;
  const message = on
    ? model.gradient < 0.97
      ? 'Pumping resumes. The gradient rebuilds.'
      : synthase
        ? 'Protons return through the spinning motor.'
        : 'Pumps move protons out of the matrix.'
    : flowing
      ? 'Pumping stops. The stored gradient is draining.'
      : synthase
        ? 'The motor stops making ATP. Glycolysis can still run.'
        : 'Electron flow stops. The gradient has dissipated.';
  const response = get('#response');
  if (response.textContent !== message) response.textContent = message;
}

oxygen.onclick = () => {
  elapsed = 0;
  model.oxygen = !model.oxygen;
  oxygen.setAttribute('aria-checked', String(model.oxygen));
  get('#oxygen strong').textContent = model.oxygen ? 'on' : 'off';
  if (paused) model.gradient = model.oxygen ? 1 : 0;
  updateExperiment();
  paint(ctx, current, model);
};

function setPaused(value: boolean) {
  paused = value;
  document.body.classList.toggle('paused', paused);
  const title = paused ? 'Play animation' : 'Pause animation';
  motion.title = title;
  motion.setAttribute('aria-label', title);
}

setPaused(paused);
reduced.addEventListener('change', () => setPaused(reduced.matches));
motion.onclick = () => setPaused(!paused);
speedButton.onclick = () => {
  speed = (speed + 1) % rates.length;
  speedButton.textContent = `${rates[speed]}×`;
  speedButton.setAttribute('aria-label', `Change playback speed, currently ${rates[speed]}×`);
};

// Miniatures of the actual specimens double as direct, non-linear navigation.
chapters.forEach((chapter, i) => {
  const a = document.createElement('a');
  a.href = '#' + ids[i];
  a.title = chapter.nav;
  a.onclick = (event) => {
    if (event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    select(i);
  };
  a.innerHTML = `<span class="thumb"></span><span class="nav-name">${chapter.nav}</span>`;
  if (i >= 3) {
    const preview = document.createElement('canvas');
    preview.width = preview.height = 140;
    const p = preview.getContext('2d')!;
    p.scale(0.175, 0.175);
    paint(p, i, model);
    a.querySelector('.thumb')!.append(preview);
  }
  nav.append(a);
});

function select(index: number, initial = false) {
  if (dialog.open) dialog.close();
  elapsed = 0;
  current = index;
  model.time = 0;
  if (current !== 3 && current !== 4 && !model.oxygen) {
    model.oxygen = true;
    model.gradient = 1;
    oxygen.setAttribute('aria-checked', 'true');
    get('#oxygen strong').textContent = 'on';
  }
  if (!initial) history.replaceState(null, '', '#' + ids[index]);
  const chapter = chapters[index]!;
  document.body.dataset.scene = ids[index];
  get('#location').textContent = chapter.location;
  heading.innerHTML = `${chapter.heading[0]} <em>${chapter.heading[1]}</em>`;
  get('#summary').textContent = chapter.summary;
  nav.style.setProperty('--played', '0');
  get('#experiment').hidden = !(current === 3 || current === 4);
  updateExperiment();
  const links = nav.querySelectorAll('a');
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  labelSpecimen();
  paint(ctx, current, model);
  if (!initial && !paused) {
    for (const node of [get('.copy'), canvas, get('#labels')])
      node.animate(
        [
          { opacity: 0.12, filter: 'blur(8px)' },
          { opacity: 1, filter: 'blur(0px)' },
        ],
        { duration: 450, easing: 'ease-out' },
      );
  }
}

function fromHash() {
  return Math.max(0, ids.indexOf(location.hash.slice(1)));
}
function move(direction: number) {
  select((current + direction + ids.length) % ids.length);
}
get('#next').onclick = () => move(1);
stage.onclick = (event) => {
  if (!(event.target as Element).closest('button')) move(1);
};
window.addEventListener('hashchange', () => select(fromHash()));
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault();
    if (!e.repeat) setPaused(!paused);
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    move(e.key === 'ArrowRight' ? 1 : -1);
  }
});
select(fromHash(), true);

// Sleeping tabs and open reading panels do not advance the simulation.
let last = performance.now();
function frame(now: number) {
  const dt = now - last;
  if (dt >= 1000 / 40) {
    last = now;
    if (!paused && !document.hidden && !dialog.open) {
      const step = Math.min(0.09, dt / 1000) * rates[speed]!;
      model.update(step);
      elapsed += step;
      if (elapsed >= durations[current]!) move(1);
      nav.style.setProperty('--played', String(elapsed / durations[current]!));
      paint(ctx, current, model);
      if (!get('#experiment').hidden) updateExperiment();
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
