// Guardar les referències als controls i al resultat per poder actualitzar-los des del planificador.
const plannerForm = document.getElementById('planner-form');
const sessionMinutes = document.getElementById('session-minutes');
const plannerSummary = document.getElementById('planner-summary');
const plannerUsage = document.getElementById('planner-usage');
const plannerTimeline = document.getElementById('planner-timeline');
const plannerFree = document.getElementById('planner-free');
const plannerTasks = document.getElementById('planner-tasks');
const plannerNote = document.getElementById('planner-note');
// Recordar els minuts de l’última proposta. null indica que encara no hi ha cap proposta activa.
let sessionBudget = null;
// Recordar les tasques proposades per conservar la selecció quan se’n completa una.
let plannedTaskIds = new Set();
let keepCurrentPlan = false;
let highlightedPlanCard = null;

// Connectar el formulari, els canvis de durada, els enllaços a les targetes i el botó d’ajuda.
function setupPlanner() {
  // Centrar el formulari i donar el focus al títol sense desplaçar la pàgina una segona vegada.
  document.getElementById('go-to-task-form').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const entry = document.getElementById('task-entry');
    const block = entry.offsetHeight < window.innerHeight - 32 ? 'center' : 'start';
    entry.scrollIntoView({ block });
    document.getElementById('task-title-input').focus({ preventScroll: true });
  });

  plannerForm.addEventListener('submit', event => {
    event.preventDefault();
    const minutes = sessionMinutes.valueAsNumber;
    if (minutes < 1 || !Number.isSafeInteger(minutes) || !Number.isSafeInteger(Date.now() + minutes * 60000)) {
      sessionMinutes.setCustomValidity('Introdueix una quantitat vàlida de minuts enters.');
      sessionMinutes.reportValidity();
      sessionMinutes.setCustomValidity('');
      return;
    }
    openPlanChoice(minutes);
  });

  // Llegir les estimacions des de les targetes i desar-les a state. Si l’entrada és incorrecta,
  // recuperar la durada anterior. Si s’esborra el valor, deixar la tasca sense estimació.
  board.addEventListener('change', event => {
    if (!event.target.matches('.task-minutes')) return;
    const input = event.target;
    const task = state.find(item => item.id === input.closest('.task-card').dataset.taskId);
    const minutes = input.valueAsNumber;
    if (!input.validity.badInput && input.value === '') {
      task.minutes = null;
    } else if (Number.isSafeInteger(minutes) && minutes > 0) {
      task.minutes = minutes;
    } else {
      input.setCustomValidity('Escriu un nombre enter de minuts superior a zero.');
      input.reportValidity();
      input.value = task.minutes ?? '';
      input.setCustomValidity('');
      return;
    }
    refreshSessionPlan();
    saveWorkspace();
  });

  // Localitzar la targeta que correspon al resultat. Si la seva columna està plegada,
  // obrir-la i dirigir el focus a la targeta sencera per poder-la identificar.
  plannerTasks.addEventListener('click', event => {
    const button = event.target.closest('button[data-task-id]');
    if (!button) return;
    const card = [...board.querySelectorAll('.task-card')].find(item => item.dataset.taskId === button.dataset.taskId);
    if (!card) return;
    const column = card.parentElement;
    if (column.classList.contains('collapsed')) column.previousElementSibling.querySelector('.column-header').click();
    setHighlightedPlanCard(card);
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: 'nearest' });
  });

  setupPlanChoice();
  setupSessionTimer();
  // Els dos accessos obren el mateix recorregut i recuperen el focus en tancar-lo.
  document.querySelectorAll('[data-start-tour]').forEach(button => {
    button.addEventListener('click', startPlannerTour);
  });
}

// Mantenir un sol ressaltat. En canviar de targeta o perdre-la del pla, retirar l’etiqueta anterior.
function setHighlightedPlanCard(card = null) {
  if (highlightedPlanCard) {
    highlightedPlanCard.classList.remove('is-plan-target');
    highlightedPlanCard.querySelector('.plan-card-tag').hidden = true;
  }
  highlightedPlanCard = card;
  if (card) {
    card.classList.add('is-plan-target');
    card.querySelector('.plan-card-tag').hidden = false;
  }
}

// Buidar el resultat anterior i mostrar el missatge que explica per què encara no hi ha proposta.
function resetSessionResult(message) {
  plannedTaskIds.clear();
  setHighlightedPlanCard();
  keepCurrentPlan = false;
  plannerSummary.textContent = message;
  plannerUsage.hidden = true;
  plannerNote.hidden = true;
  plannerTimeline.replaceChildren();
  plannerTasks.replaceChildren();
  setTimerPlan(null);
}

// Preparar el model de javascript-lp-solver amb les tasques que caben individualment.
// Separar la construcció del model de la manera com es mostra la proposta.
function selectSessionTasks(estimated, budget) {
  const candidates = estimated.filter(task => task.minutes <= budget);
  if (!candidates.length) return [];

  // Una variable binària per tasca. El valor 1 indica que entra al pla.
  // El temps ocupat aporta com a màxim mig punt i serveix per desfer empats.
  // Limitar la suma de durades amb constraints.time.max i maximitzar la puntuació amb opType.
  const model = {
    optimize: 'score',
    opType: 'max',
    constraints: { time: { max: budget } },
    variables: {},
    binaries: {}
  };

  // Afegir els minuts i la puntuació de cada tasca a la seva variable del model.
  for (const task of candidates) {
    const key = 'task_' + task.id;
    model.variables[key] = { time: task.minutes, score: 1 + 0.5 * (task.minutes / budget) };
    model.binaries[key] = 1;
  }

  // Fer que la llibreria busqui la millor combinació. Recuperar només les tasques seleccionades
  // a partir de l’ID que s’ha utilitzat com a clau.
  const result = window.solver.Solve(model);
  if (!result.feasible) throw new Error('No es pot resoldre el model de la sessió.');
  return candidates.filter(task => result['task_' + task.id] === 1);
}

// Actualitzar la proposta quan canvia el tauler, amb les tasques del pla que continuen pendents.
function refreshSessionPlan(completedTaskId) {
  if (sessionBudget === null) return;
  const pending = state.filter(task => task.status !== 'done');
  const estimated = pending.filter(task => task.minutes > 0);
  const completedPlannedTask = plannedTaskIds.has(completedTaskId);
  if (completedPlannedTask) keepCurrentPlan = true;
  const candidates = keepCurrentPlan
    ? estimated.filter(task => plannedTaskIds.has(task.id))
    : estimated;

  let selected;
  try {
    // La selecció manual es manté si encara cap en el temps disponible.
    const fits = candidates.reduce((sum, task) => sum + task.minutes, 0) <= sessionBudget;
    selected = keepCurrentPlan && fits ? candidates : selectSessionTasks(candidates, sessionBudget);
  } catch {
    resetSessionResult('No s’ha pogut calcular el pla de sessió.');
    return;
  }

  plannedTaskIds = new Set(selected.map(task => task.id));
  if (highlightedPlanCard && !plannedTaskIds.has(highlightedPlanCard.dataset.taskId)) {
    setHighlightedPlanCard();
  }

  // Preparar el rellotge amb tot el temps disponible si hi ha alguna tasca al pla.
  setTimerPlan(selected.length ? sessionBudget : null);
  // Si el temps s’ha esgotat, comprovar si les targetes del pla ja estan totes fetes.
  if (expiredSession) renderExpiredClock();
  const used = selected.reduce((total, task) => total + task.minutes, 0);
  plannerTasks.replaceChildren();
  plannerUsage.hidden = selected.length === 0;
  drawSessionTimeline(selected, sessionBudget - used);
  plannerFree.textContent = (sessionBudget - used) + ' min lliures';

  if (selected.length) {
    plannerSummary.textContent = used + ' de ' + sessionBudget + ' min planificats';
  } else if (keepCurrentPlan) {
    plannerSummary.textContent = 'No queda cap tasca en aquest pla.';
  } else if (estimated.length) {
    plannerSummary.textContent = 'Amb aquests minuts no n’hi ha prou per a cap tasca amb durada estimada.';
  } else {
    plannerSummary.textContent = pending.length
      ? 'Afegeix minuts a alguna tasca pendent per calcular el pla.'
      : 'El tauler no té tasques pendents.';
  }

  for (const [index, task] of selected.entries()) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const duration = document.createElement('span');
    button.type = 'button';
    button.dataset.taskId = task.id;
    button.textContent = task.title;
    duration.textContent = task.minutes + ' min';
    duration.dataset.tone = index % 3;
    item.append(button, duration);
    plannerTasks.append(item);
  }

  // Indicar quantes tasques pendents encara no es poden incloure perquè no tenen durada.
  const missing = pending.length - estimated.length;
  plannerNote.hidden = missing === 0;
  plannerNote.textContent = missing === 1
    ? '1 tasca pendent sense durada estimada.'
    : missing + ' tasques pendents sense durada estimada.';
}

// Dibuixar un bloc per tasca i un tram de temps lliure. flexGrow reparteix l’espai
// segons els minuts i data-tone relaciona el color de cada bloc amb la llista de tasques.
function drawSessionTimeline(selected, freeMinutes) {
  plannerTimeline.replaceChildren();
  const blocks = selected.map(task => task.minutes);
  if (freeMinutes > 0) blocks.push(freeMinutes);

  for (const [index, minutes] of blocks.entries()) {
    const block = document.createElement('span');
    block.style.flexGrow = minutes;
    block.dataset.tone = index < selected.length ? index % 3 : 'free';
    plannerTimeline.append(block);
  }

  const motion = taskMotion();
  if (motion && selected.length) {
    motion.fromTo(plannerTimeline.children, { opacity: 0.35 }, {
      opacity: 1, duration: 0.28, clearProps: 'opacity'
    });
  }
}

// Obrir el recorregut de Driver.js i tornar el focus al botó que l’ha obert.
function startPlannerTour(event) {
  const trigger = event.currentTarget;
  if (typeof window.driver?.js?.driver !== 'function') {
    trigger.textContent = 'Ajuda no disponible';
    return;
  }

  const visibleEstimate = [...board.querySelectorAll('.task-duration')]
    .find(label => label.getClientRects().length);
  let previousStepIndex = -1;
  // Passar a driver() els selectors que ha de destacar i els missatges de cada pas.
  const tour = window.driver.js.driver({
    animate: false,
    popoverClass: 'kanban-tour',
    showProgress: true,
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Següent',
    prevBtnText: 'Anterior',
    doneBtnText: 'Acabar',
    disableActiveInteraction: true,
    onDestroyed: () => trigger.focus(),
    // Desplaçar el text segons el sentit del recorregut i fer avançar la franja del pas.
    onPopoverRender: (popover, { config, state: tourState }) => {
      const stepIndex = tourState.activeIndex ?? 0;
      const stepCount = config.steps.length;
      let progress = popover.wrapper.querySelector('.tutorial-step-line');
      if (!progress) {
        progress = document.createElement('span');
        progress.className = 'tutorial-step-line';
        progress.setAttribute('aria-hidden', 'true');
        popover.wrapper.prepend(progress);
      }
      progress.style.setProperty('--step-progress', (stepIndex + 1) / stepCount);

      const motion = taskMotion();
      if (motion) {
        const direction = stepIndex < previousStepIndex ? -1 : 1;
        motion.fromTo([popover.title, popover.description], { x: 9 * direction, opacity: .45 }, {
          x: 0, opacity: 1, duration: .24, stagger: .035, ease: 'power2.out',
          overwrite: true, clearProps: 'transform,opacity'
        });
        motion.fromTo(progress, { scaleX: (previousStepIndex + 1) / stepCount }, {
          scaleX: (stepIndex + 1) / stepCount, duration: .28, ease: 'power2.out', overwrite: true,
          clearProps: 'transform'
        });
      }
      previousStepIndex = stepIndex;
    },
    steps: [
      {
        element: '#new-task-form',
        popover: {
          title: 'Comença amb una tasca',
          description: 'Escriu el títol i la descripció i prem <strong>Afegir tasca</strong>. Per exemple, pots crear «Revisar l’entrega» i deixar-la a «Per fer».'
        }
      },
      {
        element: visibleEstimate ?? '#task-minutes-input',
        popover: {
          title: 'Estima quant trigaràs',
          description: 'Anota quant creus que trigaràs a fer la tasca. Pots indicar-ho en crear-la o editar-ne la durada a la targeta.'
        }
      },
      {
        element: '#session-minutes',
        popover: {
          title: 'Indica el temps disponible',
          description: 'Escriu quants minuts tens disponibles i prem <strong>Mostra les tasques</strong>.'
        }
      },
      {
        element: '#planner-form button[type=submit]',
        popover: {
          title: 'Tria les tasques i comença',
          description: 'A la finestra, el planificador marca les tasques recomanades. Amb <strong>+</strong> i <strong>−</strong> pots ajustar la selecció. Prem <strong>Inicia la sessió</strong> per engegar el rellotge. Podràs pausar-lo quan vulguis.'
        }
      },
      {
        element: '#session-timer',
        popover: {
          title: 'Què passa quan s’acaba el temps?',
          description: 'Per provar l’avís, inicia una sessió d’<strong>1 minut</strong> amb una tasca d’1 minut i deixa-la pendent fins a <strong>00:00</strong>.<br><br>Prem <strong>Torna al tauler</strong> per continuar. Si acabes totes les tasques del pla, veuràs <strong>Missió complerta!</strong>. Amb <strong>Veure resum</strong> recuperes l’avís. <strong>Prepara una altra sessió</strong> et porta als minuts i conserva el resum fins que iniciïs el pla nou.'
        }
      },
      {
        element: '#curiosity-panel',
        popover: {
          title: 'Una tasca, una curiositat',
          description: 'En completar una tasca per primer cop, rebràs una notificació amb el botó per llegir una curiositat. Quan acabis tot el tauler, veuràs <strong>T’has guanyat un descans!</strong>'
        }
      }
    ]
  });
  // Iniciar el recorregut un cop preparada la configuració.
  tour.drive();
}
