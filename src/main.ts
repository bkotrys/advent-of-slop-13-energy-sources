import { questions, topics } from './topics';

const map = document.querySelector<HTMLElement>('.map')!;
const dialog = document.querySelector('dialog')!;
const panel = document.querySelector<HTMLElement>('#panel')!;
const motion = document.querySelector<HTMLButtonElement>('#motion')!;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setPaused(paused: boolean) {
  document.body.classList.toggle('paused', paused);
  const label = paused ? 'Play motion' : 'Pause motion';
  motion.setAttribute('aria-label', label);
  motion.querySelector('span')!.textContent = label;
}

setPaused(reduceMotion.matches);
reduceMotion.addEventListener('change', () => setPaused(reduceMotion.matches));
motion.onclick = () => setPaused(!document.body.classList.contains('paused'));

// One curved path per topic, in reading order. Portrait screens need more vertical space.
const wide = [
  'M248 62 Q282 49 319 89',
  'M753 62 Q719 45 675 72',
  'M143 228 C196 188 269 254 234 260 C204 264 265 197 342 229',
  'M852 226 C795 200 751 259 707 241 Q686 232 659 233',
  'M258 400 Q306 411 351 369',
  'M742 404 Q707 415 678 382',
];
const narrow = [
  'M121 60 Q164 61 174 111',
  'M279 60 Q236 58 234 111',
  'M91 210 Q108 199 126 211',
  'M309 210 Q291 199 274 211',
  'M124 369 Q159 363 173 297',
  'M276 369 Q242 363 220 296',
];

function drawLines(paths: string[], viewBox: string, layout: string) {
  const size = layout === 'narrow' ? 13 : 18;
  return `<svg class="lines ${layout}" aria-hidden="true" viewBox="${viewBox}">
    <defs>
      <marker id="arrow-${layout}" markerUnits="userSpaceOnUse" orient="auto" viewBox="0 0 16 18"
        markerWidth="${size}" markerHeight="${size}" refX="13" refY="9">
        <path d="M2 2 Q7 7 14 9 Q7 10 2 16" />
      </marker>
    </defs>
    ${paths.map((d, index) => `<path class="route route-${index}" d="${d}" marker-end="url(#arrow-${layout})"/>`).join('')}
  </svg>`;
}

const arrow = `<svg class="line" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12H20M13 5L20 12L13 19"/></svg>`;
const external = `<svg class="line" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19L19 5M6 5H19V18"/></svg>`;

function illustration(index: number) {
  return `<span class="art" style="background-position: ${topics[index]!.sprite}" aria-hidden="true"></span>`;
}

map.insertAdjacentHTML('beforeend', drawLines(wide, '0 0 1000 500', 'wide') + drawLines(narrow, '0 0 400 450', 'narrow'));
topics.forEach(({ name, color }, index) => {
  const button = document.createElement('button');
  button.className = 'topic';
  button.style.setProperty('--color', color);
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = `${illustration(index)}<span class="label">${name}
    <svg aria-hidden="true" viewBox="0 0 22 22">
      <circle cx="11" cy="11" r="9.5"/>
      <path class="plus" d="M6.5 11H15.5M11 6.5V15.5"/>
      <path class="check" d="M6.5 11L10 14.5L16 8"/>
    </svg>
  </span>`;
  button.onclick = () => showTopic(index);
  function highlight(on: boolean) {
    map.querySelectorAll(`.route-${index}`).forEach(path => path.classList.toggle('lit', on));
  }
  button.onpointerenter = () => highlight(true);
  button.onpointerleave = () => highlight(false);
  button.onfocus = () => highlight(button.matches(':focus-visible'));
  button.onblur = () => highlight(false);
  map.append(button);
});

const buttons = map.querySelectorAll<HTMLButtonElement>('.topic');

function display(content: string) {
  panel.innerHTML = content;
  if (!dialog.open) dialog.showModal();
  const heading = panel.querySelector<HTMLElement>('h2')!;
  heading.id = 'heading';
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  panel.scrollTop = 0;
}

document.querySelector<HTMLButtonElement>('.close')!.onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  if (x < rect.left || y < rect.top || x > rect.right || y > rect.bottom) dialog.close();
});

function showTopic(index: number) {
  const topic = topics[index]!;
  const next = (index + 1) % topics.length;
  const prev = (index + topics.length - 1) % topics.length;
  buttons[index]!.classList.add('seen');
  buttons[index]!.setAttribute('aria-label', topic.name + ', explored');
  display(`<article class="lesson" style="--color: ${topic.color}">
    <div class="count">${index + 1} / ${topics.length}</div>
    ${illustration(index)}
    <h2>${topic.name}</h2>
    <p>${topic.text}</p>
    <div class="tip"><strong>Try this</strong> ${topic.tip}</div>
    <a class="source" href="${topic.url}" target="_blank" rel="noopener">${topic.source} ${external}</a>
    <div class="actions">
      <button class="prev" aria-label="Previous topic, ${topics[prev]!.name}">${arrow}</button>
      <button class="next pill">${topics[next]!.name} ${arrow}</button>
    </div>
  </article>`);
  panel.querySelector<HTMLButtonElement>('.prev')!.onclick = () => showTopic(prev);
  panel.querySelector<HTMLButtonElement>('.next')!.onclick = () => showTopic(next);
}

document.querySelector<HTMLButtonElement>('#references')!.onclick = () => {
  display(`<article class="references">
    <h2>References</h2>
    <p>Food supplies <a href="https://www.nal.usda.gov/programs/fnic" target="_blank" rel="noopener">energy measured in calories</a>. The other five topics explore what helps you feel awake, rested and ready to move.</p>
    <ul>${topics.map(({ url, source, title }, i) => `<li><a href="${url}" target="_blank" rel="noopener">
      ${illustration(i)}<span><small>${source}</small>${title}</span>${external}
    </a></li>`).join('')}</ul>
    <p class="note">If fatigue lasts for weeks without a clear reason or affects everyday life,
      <a href="https://www.nhs.uk/symptoms/tiredness-and-fatigue/" target="_blank" rel="noopener">talk with a healthcare professional</a>.</p>
  </article>`);
};

function startQuiz() {
  let score = 0;

  function ask(index: number) {
    const { prompt, answers, correct, why } = questions[index]!;
    const last = index === questions.length - 1;
    display(`<article class="quiz">
      <div class="count">Quick quiz · ${index + 1} / ${questions.length}</div>
      <h2>${prompt}</h2>
      <div class="answers">${answers.map((answer, i) => `<button><b>${'ABC'[i]}</b>${answer}</button>`).join('')}</div>
      <p class="feedback" role="status"></p>
      <button class="next pill" hidden>${last ? 'See results' : 'Next question'} ${arrow}</button>
    </article>`);
    const options = panel.querySelectorAll<HTMLButtonElement>('.answers button');
    const next = panel.querySelector<HTMLButtonElement>('.next')!;
    options.forEach((option, i) => {
      option.onclick = () => {
        if (i === correct) score++;
        options.forEach(button => { button.disabled = true; });
        options[correct]!.classList.add('correct');
        if (i !== correct) option.classList.add('wrong');
        panel.querySelector('.feedback')!.textContent =
          (i === correct ? 'That’s right! ' : `The correct answer is ${'ABC'[correct]}. `) + why;
        next.hidden = false;
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      };
    });
    next.onclick = () => last ? finish() : ask(index + 1);
  }

  function finish() {
    display(`<article class="results">
      ${illustration(4)}
      <h2>${score} out of ${questions.length}</h2>
      <p>${score === questions.length ? 'You got them all! ' : ''}Food fuels your cells. How energetic you feel also depends on sleep, hydration, movement, daylight and connection.</p>
      <div class="actions"><button class="retry">Try again</button><button class="done pill">Back to map ${arrow}</button></div>
    </article>`);
    panel.querySelector<HTMLButtonElement>('.retry')!.onclick = startQuiz;
    panel.querySelector<HTMLButtonElement>('.done')!.onclick = () => dialog.close();
  }

  ask(0);
}

document.querySelector<HTMLButtonElement>('#quiz')!.onclick = startQuiz;
