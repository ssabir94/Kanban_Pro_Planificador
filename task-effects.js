// Obtenir GSAP quan la preferència de moviment permet animacions. Les accions del tauler
// continuen funcionant si el navegador demana moviment reduït o la llibreria no s’ha carregat.
function taskMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : window.gsap;
}

// Aturar una animació anterior i retirar els estils temporals abans de tornar a moure la targeta.
function clearCardMotion(card) {
  if (!window.gsap) return;
  window.gsap.killTweensOf(card);
  window.gsap.set(card, { clearProps: 'transform,zIndex' });
}

// Moure la targeta a la columna indicada. Si es pot animar, fer que recorri la distància
// entre la posició antiga i la nova, i que oscil·li breument en arribar.
function moveTaskCard(card, taskList) {
  const motion = taskMotion();
  const moved = card.parentElement !== taskList;
  const collapsed = taskList.classList.contains('collapsed');
  const completed = moved && taskList.id === 'done-list';
  const start = motion && moved && !collapsed ? card.getBoundingClientRect() : null;
  const focusedControl = card.contains(document.activeElement) ? document.activeElement : null;

  clearCardMotion(card);
  // Inserir l’element existent amb appendChild i tornar el focus al control adequat.
  taskList.appendChild(card);
  if (focusedControl) {
    const focusTarget = collapsed ? taskList.previousElementSibling.querySelector('button') : focusedControl;
    focusTarget.focus({ preventScroll: true });
  }

  if (!motion || !moved) return;
  if (collapsed) {
    if (completed) requestAnimationFrame(() => {
      if (card.parentElement === taskList) celebrateTask();
    });
    return;
  }

  // Mesurar la posició final després del canvi al DOM. La diferència respecte de la posició
  // anterior és el desplaçament que cal aplicar a l’inici de l’animació.
  const destination = card.getBoundingClientRect();
  // Encadenar el lliscament amb l’oscil·lació i celebrar el canvi si la tasca continua a Completat.
  const travel = motion.timeline({
    onComplete: () => {
      if (completed && card.parentElement === taskList) celebrateTask();
    }
  });

  // Amb fromTo(), fixar el desplaçament inicial i fer que torni a zero a la nova columna.
  travel.fromTo(card, { x: start.left - destination.left, y: start.top - destination.top, zIndex: 2 }, {
    x: 0, y: 0, duration: .23, ease: 'power2.out'
  });
  travel.to(card, { rotation: 1.6, duration: .06, ease: 'sine.inOut' });
  travel.to(card, { rotation: -1.1, duration: .07, ease: 'sine.inOut' });
  // clearProps retira els estils en línia que GSAP ha escrit durant el moviment.
  travel.to(card, { rotation: 0, duration: .09, clearProps: 'transform,zIndex' });
}

// Fer esclatar els focs al centre de la pantalla, encara que la targeta quedi fora de la vista.
function celebrateTask() {
  const motion = taskMotion();
  if (!motion || state.every(task => task.status === 'done')) return;

  const burst = document.createElement('div');
  burst.className = 'task-firework';
  burst.setAttribute('aria-hidden', 'true');
  burst.inert = true;
  const sparksPerRing = 18;
  const sparks = Array.from({ length: sparksPerRing * 2 }, (_, index) => {
    const spark = document.createElement('span');
    spark.className = 'task-spark';
    if (index >= sparksPerRing) spark.classList.add('task-spark-inner');
    return spark;
  });

  burst.append(...sparks);
  document.body.append(burst);
  // Mantenir els focs visibles per sobre del tauler. No reben clics ni focus.
  if (typeof burst.showPopover === 'function') {
    burst.setAttribute('popover', 'manual');
    burst.showPopover();
  }

  // Ajustar el radi a la pantalla i intercalar les dues corones d’espurnes.
  const radius = Math.min(window.innerWidth, window.innerHeight, 650) * .39;
  const angle = index => (index % sparksPerRing + (index < sparksPerRing ? 0 : .5)) * Math.PI * 2 / sparksPerRing;
  const distance = index => radius * (index < sparksPerRing ? 1 : .62);
  const firework = motion.timeline({ onComplete: () => burst.remove() });
  firework.fromTo(sparks, {
    xPercent: -50, yPercent: -50, scale: .55, opacity: 1,
    rotation: index => angle(index) * 180 / Math.PI + 90
  }, {
    x: index => Math.cos(angle(index)) * distance(index),
    y: index => Math.sin(angle(index)) * distance(index),
    scale: 1, duration: .82, ease: 'power3.out'
  });
  firework.to(sparks, { opacity: 0, duration: .52, ease: 'power1.in' }, .35);
}

// Retirar la targeta de la columna de seguida. Amb animacions actives, acabar l’efecte
// en una posició fixa perquè el recompte i la resta del tauler es puguin actualitzar.
function removeTaskCard(card) {
  const motion = taskMotion();
  const bounds = card.getBoundingClientRect();
  const focusTarget = card.contains(document.activeElement)
    ? (card.nextElementSibling ?? card.previousElementSibling)?.querySelector('.btn-delete')
      ?? card.parentElement.previousElementSibling.querySelector('button')
    : null;

  clearCardMotion(card);
  card.remove();
  focusTarget?.focus({ preventScroll: true });
  if (!motion || !bounds.width) return;

  // Retirar la targeta del tauler de seguida i acabar l’animació fora de la columna.
  card.removeAttribute('data-task-id');
  card.setAttribute('aria-hidden', 'true');
  // Impedir el focus i els clics a la targeta mentre es va esvaint.
  card.inert = true;
  card.classList.add('is-leaving');
  Object.assign(card.style, {
    left: bounds.left + 'px',
    top: bounds.top + 'px',
    width: bounds.width + 'px'
  });
  document.body.append(card);
  // Amb to(), animar des de l’aspecte actual fins a fer-la transparent i retirar-la del DOM.
  motion.to(card, {
    y: -12, scale: .94, opacity: 0, duration: .24, ease: 'power2.in',
    onComplete: () => card.remove()
  });
}
