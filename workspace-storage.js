// Conservar les dades del tauler i de la sessió al navegador, sense cap compte.
const workspaceKey = 'kanban-pro-workspace-v1';
let workspaceReady = false;

function restoreWorkspace() {
  try {
    const saved = JSON.parse(localStorage.getItem(workspaceKey));
    if (!saved || !Array.isArray(saved.tasks)) return;

    state = saved.tasks;
    nextTaskId = saved.nextTaskId;
    sessionBudget = saved.budget;
    plannedTaskIds = new Set(saved.plannedIds);
    keepCurrentPlan = saved.keepPlan;
    plannedMilliseconds = saved.clockDuration;
    remainingMilliseconds = saved.clockRemaining;
    timerDeadline = saved.clockDeadline;
    sessionFinished = saved.clockFinished;
    activeSessionIds = saved.activeSessionIds ?? [];
    expiredSession = saved.expiredSession ?? null;
    for (const id of saved.rewardedIds) rewardedTasks.add(id);
    unreadCuriosities = saved.unread;
    shuffledTopics = saved.unseenTopics.map(article => curiosityTopics.find(topic => topic.article === article)).filter(Boolean);
    lastTopic = curiosityTopics.find(topic => topic.article === saved.lastTopic) ?? null;
  } catch {
    // El tauler de mostra també es pot fer servir si el navegador no permet llegir el desament.
  }
}

function saveWorkspace() {
  if (!workspaceReady) return;
  const tasksById = new Map(state.map(task => [task.id, task]));
  // Llegir l’ordre visible perquè les fletxes de reordenació es conservin quan es recarrega.
  const tasks = Array.from(board.querySelectorAll('.task-card'), card => tasksById.get(card.dataset.taskId));
  try {
    localStorage.setItem(workspaceKey, JSON.stringify({
      tasks, nextTaskId, budget: sessionBudget, plannedIds: [...plannedTaskIds], keepPlan: keepCurrentPlan,
      clockDuration: plannedMilliseconds, clockRemaining: remainingMilliseconds,
      clockDeadline: timerDeadline, clockFinished: sessionFinished, activeSessionIds, expiredSession,
      rewardedIds: [...rewardedTasks], unread: unreadCuriosities,
      unseenTopics: shuffledTopics.map(topic => topic.article), lastTopic: lastTopic?.article
    }));
  } catch {
    document.getElementById('save-status').textContent = 'El navegador no permet desar els canvis. Mantén aquesta pestanya oberta.';
  }
}

function restoreSessionView() {
  if (sessionBudget !== null) {
    sessionMinutes.value = sessionBudget;
    const keepPlan = keepCurrentPlan;
    keepCurrentPlan = keepPlan || plannedTaskIds.size > 0;
    refreshSessionPlan();
    keepCurrentPlan = keepPlan;
  }
  restoreSessionTimer();
}
