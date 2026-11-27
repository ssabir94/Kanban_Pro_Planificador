// Preparar una selecció provisional. L’aplicació conserva la sessió anterior fins que es confirma la nova.
const planChoice = document.getElementById('plan-choice');
const choiceIntro = document.getElementById('plan-choice-intro');
const choiceTime = document.getElementById('plan-choice-time');
const choiceList = document.getElementById('plan-choice-tasks');
const choiceNote = document.getElementById('plan-choice-note');
const choiceStart = document.getElementById('plan-choice-start');
let choiceBudget = 0;
let choiceCandidates = [];
let choiceSelected = new Set();

// Connectar els botons del selector i tornar el focus al punt on continua el recorregut.
function setupPlanChoice() {
  planChoice.addEventListener('close', () => {
    if (planChoice.returnValue === 'start') timerToggle.focus();
    else sessionMinutes.focus();
  });

  choiceList.addEventListener('click', event => {
    const button = event.target.closest('button[data-task-id]');
    if (!button) return;
    const task = choiceCandidates.find(item => item.id === button.dataset.taskId);

    if (choiceSelected.has(task.id)) {
      choiceSelected.delete(task.id);
    } else {
      // Comprovar el límit abans de sumar la tasca. La proposta es conserva si falten minuts.
      const extra = choiceMinutesUsed() + task.minutes - choiceBudget;
      if (extra > 0) {
        const amount = extra === 1 ? '1 minut' : extra + ' minuts';
        updateChoiceTime((extra === 1 ? 'Et falta ' : 'Et falten ') + amount + '. Treu una tasca del pla o canvia els minuts.');
        return;
      }
      choiceSelected.add(task.id);
    }

    updateChoiceRow(button, task);
    updateChoiceTime();
  });

  choiceStart.addEventListener('click', () => {
    if (!choiceSelected.size) return;
    sessionBudget = choiceBudget;
    plannedTaskIds = new Set(choiceSelected);
    keepCurrentPlan = true;
    clearSessionClockState();
    refreshSessionPlan();
    planChoice.close('start');
    timerToggle.click();
  });
}

// Calcular la recomanació inicial amb el solver i mostrar també les altres tasques amb durada.
function openPlanChoice(minutes) {
  choiceBudget = minutes;
  const pending = state.filter(task => task.status !== 'done');
  choiceCandidates = pending.filter(task => task.minutes > 0);
  let suggested = [];
  let solverFailed = false;
  try {
    suggested = selectSessionTasks(choiceCandidates, minutes);
  } catch {
    solverFailed = true;
  }
  choiceSelected = new Set(suggested.map(task => task.id));

  choiceIntro.textContent = 'Afegeix o treu tasques abans de començar.';
  if (solverFailed) {
    choiceIntro.textContent = 'La recomanació automàtica no està disponible. Pots preparar el pla manualment.';
  } else if (suggested.length) {
    choiceIntro.textContent = 'Les tasques recomanades ja són al pla. Pots afegir-ne o treure’n abans de començar.';
  }
  if (expiredSession) {
    choiceIntro.textContent += ' El resum anterior es conserva fins que iniciïs la nova sessió.';
  } else if (timerDeadline !== null || (remainingMilliseconds > 0 && !sessionFinished)) {
    choiceIntro.textContent += ' Si comences una sessió nova, el rellotge partirà dels minuts nous.';
  }

  const withoutEstimate = pending.length - choiceCandidates.length;
  const notes = [];
  if (!pending.length) notes.push('El tauler no té tasques pendents.');
  if (withoutEstimate === 1) notes.push('Hi ha una tasca pendent sense durada. Indica-la al tauler per poder-la triar.');
  else if (withoutEstimate > 1) notes.push('Hi ha ' + withoutEstimate + ' tasques pendents sense durada. Indica-la al tauler per poder-les triar.');
  if (choiceCandidates.length && !choiceCandidates.some(task => task.minutes <= minutes)) {
    notes.push('Cap tasca amb durada hi cap. Pots augmentar el temps disponible.');
  }
  choiceNote.hidden = notes.length === 0;
  choiceNote.textContent = notes.join(' ');

  choiceList.replaceChildren(...choiceCandidates.map(task => createChoiceRow(task, choiceSelected.has(task.id))));
  updateChoiceTime();
  planChoice.showModal();
  taskMotion()?.fromTo(planChoice, { opacity: .5, y: 12 }, {
    opacity: 1, y: 0, duration: .24, overwrite: true, clearProps: 'transform,opacity'
  });
}

// Crear la fila amb la durada i un botó que indica si la tasca està inclosa.
function createChoiceRow(task, recommended) {
  const row = document.createElement('li');
  const label = document.createElement('div');
  const title = document.createElement('strong');
  const detail = document.createElement('span');
  const button = document.createElement('button');
  title.textContent = task.title;
  detail.textContent = task.minutes + ' min' + (recommended ? ' · Recomanada' : '');
  const selectedLabel = document.createElement('span');
  selectedLabel.className = 'choice-state';
  selectedLabel.textContent = 'Inclosa al pla';
  detail.append(selectedLabel);
  label.append(title, detail);
  button.type = 'button';
  button.dataset.taskId = task.id;
  button.setAttribute('aria-label', 'Inclou al pla: ' + task.title + ', ' + task.minutes + ' minuts');
  row.append(label, button);
  updateChoiceRow(button, task);
  return row;
}

// Actualitzar la mateixa fila per conservar el focus quan es fa servir el teclat.
function updateChoiceRow(button, task) {
  const selected = choiceSelected.has(task.id);
  const row = button.closest('li');
  row.classList.toggle('choice-selected', selected);
  row.querySelector('.choice-state').hidden = !selected;
  button.setAttribute('aria-pressed', String(selected));
  button.textContent = selected ? '−' : '+';
}

// Sumar només els minuts de les tasques marcades.
function choiceMinutesUsed() {
  return choiceCandidates.reduce((total, task) => total + (choiceSelected.has(task.id) ? task.minutes : 0), 0);
}

// Mostrar tant el total seleccionat com els minuts lliures. Anunciar també els intents que superen el límit.
function updateChoiceTime(message = '') {
  const used = choiceMinutesUsed();
  choiceTime.textContent = used + ' de ' + choiceBudget + ' min seleccionats · '
    + (choiceBudget - used) + ' min lliures' + (message ? '. ' + message : '');
  choiceTime.classList.toggle('time-warning', Boolean(message));
  choiceStart.disabled = choiceSelected.size === 0;
}
