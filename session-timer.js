// Guardar els controls del compte enrere i distingir els minuts del pla del temps d’una sessió activa.
const timerDisplay = document.getElementById('timer-display');
const timerStatus = document.getElementById('timer-status');
const timerToggle = document.getElementById('timer-toggle');
const timerClear = document.getElementById('timer-clear');
let plannedMilliseconds = null;
let remainingMilliseconds = null;
// Desar l’instant de final de la sessió. El valor null significa que el rellotge està aturat.
let timerDeadline = null;
let timerInterval = null;
let sessionFinished = false;
let activeSessionIds = [];
let expiredSession = null;
const sessionEndDialog = document.getElementById('session-end-dialog');
const planCompleted = document.getElementById('plan-completed');
const tabTitle = document.title;
const tabIcon = document.getElementById('tab-icon');
const normalTabIcon = tabIcon.getAttribute('href');
const expiredTabIcon = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAhElEQVR42mNkwAIWa+r+Z6ABiL1+mRFdjJEeFuNzCBO9LUe3i4nelqM7golhgAHjQPgeGVAUAjHXLjHEXLs0MA5AtpgSRwx4Ghh1wKgDRh0w6oBRB5DtgCVaeljZI6s6HnXAaINkeGTDgeoXwHpIgyMKsHUa6dU/ZMLXc6VH55RxoLvnAMfaODt1yMmSAAAAAElFTkSuQmCC';

// Connectar el botó que inicia, pausa i reprèn el rellotge, la neteja i el retorn a la pestanya.
function setupSessionTimer() {
  timerToggle.addEventListener('click', () => {
    if (expiredSession) {
      showSessionEnd();
      return;
    }
    if (timerDeadline !== null) {
      updateSessionTimer();
      if (timerDeadline === null) return;
      stopSessionClock();
      timerStatus.textContent = 'Sessió en pausa.';
      timerToggle.textContent = 'Continua';
      saveWorkspace();
      return;
    }

    // En reprendre, partir del temps que quedava. En un inici, agafar la durada de la proposta.
    const duration = remainingMilliseconds ?? plannedMilliseconds;
    if (!duration) return;
    // Fixar les tasques de la sessió perquè el resum només expliqui el progrés d’aquest pla.
    if (remainingMilliseconds === null) {
      activeSessionIds = [...plannedTaskIds];
      keepCurrentPlan = true;
    }
    timerDeadline = Date.now() + duration;
    timerStatus.textContent = 'Sessió en marxa.';
    timerToggle.textContent = 'Pausa';
    timerClear.hidden = false;
    // Demanar actualitzacions periòdiques de la pantalla. El temps es calcula amb Date.now().
    timerInterval = window.setInterval(updateSessionTimer, 250);
    updateSessionTimer();
    saveWorkspace();
  });

  timerClear.addEventListener('click', () => {
    if (expiredSession) prepareNextSession();
    else clearCurrentSession();
  });

  // Quan torna a ser visible, recalcular el temps a partir de l’hora límit.
  document.addEventListener('visibilitychange', () => {
    updateSessionTimer();
    if (!expiredSession?.acknowledged) showSessionEnd();
  });

  document.getElementById('session-plan-again').addEventListener('click', () => {
    sessionEndDialog.close('plan');
  });
  sessionEndDialog.addEventListener('close', () => {
    if (expiredSession) expiredSession.acknowledged = true;
    updateSessionTab();
    saveWorkspace();
    if (sessionEndDialog.returnValue === 'plan') prepareNextSession();
    else board.focus();
  });
  // Esperar que es tanqui una curiositat o una altra celebració abans de mostrar el resum.
  document.addEventListener('close', event => {
    if (event.target !== sessionEndDialog && !expiredSession?.acknowledged) showSessionEnd();
  }, true);
}

// Buidar només el camp d’entrada. El selector substitueix la sessió quan se’n confirma una de nova.
function prepareNextSession() {
  sessionMinutes.value = '';
  sessionMinutes.focus();
}

// Esborrar el pla i el temps desats sense tocar les tasques, l’ordre del tauler ni les curiositats.
function clearCurrentSession() {
  clearSessionClockState();
  sessionBudget = null;
  sessionMinutes.value = '';
  resetSessionResult('Indica els minuts disponibles per preparar un pla nou.');
  saveWorkspace();
  sessionMinutes.focus();
}

// Preparar els minuts del rellotge quan hi ha un pla disponible.
function setTimerPlan(minutes) {
  const duration = minutes === null ? null : minutes * 60000;
  plannedMilliseconds = Number.isSafeInteger(Date.now() + duration) ? duration : null;
  if (remainingMilliseconds === null && timerDeadline === null) renderTimerReady();
}

// Aturar la sessió iniciada quan s’acaba l’última tasca del pla i mostrar el temps que ha sobrat.
function finishSessionTimer(taskId) {
  if (expiredSession || !activeSessionIds.includes(taskId) || !areSessionTasksDone()) return;
  if (timerDeadline !== null) updateSessionTimer();
  if (!(remainingMilliseconds > 0)) return;

  stopSessionClock();
  sessionFinished = true;
  renderFinishedClock();
}

// Comptar només les tasques originals del pla. Si se n’ha eliminat una, el pla queda incomplet.
function areSessionTasksDone() {
  return activeSessionIds.length > 0 && activeSessionIds.every(id =>
    state.some(task => task.id === id && task.status === 'done')
  );
}

// Mostrar el temps sobrant i mantenir a mà la neteja de la sessió.
function renderFinishedClock() {
  planCompleted.hidden = false;
  displayRemainingTime(remainingMilliseconds);
  timerToggle.hidden = true;
  timerClear.hidden = false;
  timerStatus.textContent = 'Sessió completada. Temps sobrant:';
}

// Actualitzar el missatge, els botons i la xifra abans d’iniciar una sessió.
function renderTimerReady() {
  const ready = plannedMilliseconds !== null;
  timerToggle.hidden = false;
  timerToggle.disabled = !ready;
  timerToggle.textContent = 'Inicia la sessió';
  timerClear.textContent = 'Neteja la sessió';
  timerClear.hidden = !ready;
  timerStatus.textContent = ready
    ? 'Quan estiguis a punt, inicia el compte enrere.'
    : 'Calcula una proposta per preparar el compte enrere.';
  displayRemainingTime(plannedMilliseconds);
}

// Netejar el rellotge anterior abans de preparar una altra sessió.
function clearSessionClockState() {
  planCompleted.hidden = true;
  stopSessionClock();
  remainingMilliseconds = null;
  sessionFinished = false;
  activeSessionIds = [];
  expiredSession = null;
  updateSessionTab();
}

// Fer visible l’avís a la pestanya fins que l’usuari tanqui el resum.
function updateSessionTab() {
  const alert = expiredSession && !expiredSession.acknowledged;
  document.title = alert ? 'Temps esgotat · Kanban Pro' : tabTitle;
  tabIcon.setAttribute('href', alert ? expiredTabIcon : normalTabIcon);
}

// Aturar les actualitzacions periòdiques i esborrar l’hora límit. El temps restant es conserva.
function stopSessionClock() {
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerDeadline = null;
}

// Restar l’hora actual de l’hora límit a cada actualització. Això manté el temps correcte
// si el navegador fa menys actualitzacions mentre la pestanya és al darrere.
function updateSessionTimer() {
  if (timerDeadline === null) return;
  remainingMilliseconds = Math.max(0, timerDeadline - Date.now());
  displayRemainingTime(remainingMilliseconds);
  // Anunciar la fi en arribar a zero i aturar el rellotge. L’estat de les tasques es decideix al tauler.
  if (remainingMilliseconds > 0) return;

  stopSessionClock();
  sessionFinished = true;
  const sessionTasks = state.filter(task => activeSessionIds.includes(task.id));
  expiredSession = {
    total: activeSessionIds.length,
    completed: sessionTasks.filter(task => task.status === 'done').length,
    pending: sessionTasks.filter(task => task.status !== 'done').map(task => task.title),
    removed: activeSessionIds.length - sessionTasks.length,
    acknowledged: false
  };
  renderExpiredClock();
  saveWorkspace();
  showSessionEnd();
}

// Recuperar el compte enrere a partir de l’hora límit desada, fins i tot després d’una recàrrega.
function restoreSessionTimer() {
  if (timerDeadline !== null) {
    timerStatus.textContent = 'Sessió en marxa.';
    timerToggle.textContent = 'Pausa';
    timerToggle.disabled = false;
    timerClear.hidden = false;
    timerInterval = window.setInterval(updateSessionTimer, 250);
    updateSessionTimer();
  } else if (expiredSession) {
    renderExpiredClock();
    if (!expiredSession.acknowledged) showSessionEnd();
  } else if (sessionFinished) {
    renderFinishedClock();
  } else if (remainingMilliseconds !== null) {
    displayRemainingTime(remainingMilliseconds);
    timerClear.hidden = false;
    timerToggle.disabled = false;
    timerToggle.textContent = 'Continua';
    timerStatus.textContent = 'Sessió en pausa.';
  }
}

// Permetre consultar el resum o preparar un altre pla un cop s’ha esgotat el temps.
function renderExpiredClock() {
  updateSessionTab();
  displayRemainingTime(0);
  planCompleted.hidden = !areSessionTasksDone();
  timerStatus.textContent = planCompleted.hidden
    ? 'S’ha acabat el temps de la sessió.'
    : 'Has completat el pla després d’esgotar el temps.';
  timerToggle.hidden = false;
  timerToggle.textContent = 'Veure resum';
  timerToggle.disabled = false;
  timerClear.textContent = 'Prepara una altra sessió';
  timerClear.hidden = false;
}

function showSessionEnd() {
  if (!expiredSession || document.hidden || document.querySelector('dialog[open]')) return;
  const { completed, total, pending, removed } = expiredSession;
  const summary = document.getElementById('session-end-summary');
  const progress = total === 1
    ? (completed ? 'la tasca del pla ja estava feta.' : (removed ? 'la tasca del pla s’havia eliminat.' : 'la tasca del pla estava pendent.'))
    : 'havies completat ' + completed + ' de les ' + total + ' tasques del pla.';
  summary.textContent = 'En arribar a 00:00, ' + progress
    + (removed && total > 1 ? ' Tasques eliminades durant la sessió: ' + removed + '.' : '');
  const list = document.getElementById('session-end-pending');
  list.replaceChildren(...pending.map(title => {
    const row = document.createElement('li');
    row.textContent = title;
    return row;
  }));
  list.hidden = pending.length === 0;
  document.getElementById('session-end-board-note').hidden = list.hidden;
  sessionEndDialog.returnValue = '';
  sessionEndDialog.showModal();
  taskMotion()?.fromTo(sessionEndDialog, { opacity: .5, y: 14, scale: .96 }, {
    opacity: 1, y: 0, scale: 1, duration: .32, ease: 'power2.out', clearProps: 'transform,opacity'
  });
}

// Mostrar el temps en minuts i segons, amb hores si en calen i zeros davant quan toca.
function displayRemainingTime(milliseconds) {
  if (milliseconds === null) {
    timerDisplay.textContent = '--:--';
    return;
  }
  // Arrodonir cap amunt per mostrar 00:00 només quan s’ha esgotat el temps.
  const seconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const parts = [minutes, seconds % 60].map(value => String(value).padStart(2, '0'));
  if (hours > 0) parts.unshift(String(hours));
  const time = parts.join(':');
  if (timerDisplay.textContent !== time) timerDisplay.textContent = time;
}
