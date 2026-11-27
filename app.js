// Treballar amb les tasques a state i recuperar el tauler desat si ja s’ha fet servir.
// Les targetes inicials serveixen per provar el planificador amb els passos del projecte.
let state = [
  {
    id: '101', title: 'Refer el codi del Kanban', status: 'todo', minutes: 35,
    description: 'Integrar el planificador al tauler de l’AC6.'
  },
  {
    id: '102', title: 'Cercar una llibreria JavaScript', status: 'in-progress', minutes: 20,
    description: 'Triar una llibreria per combinar tasques segons el temps disponible.'
  },
  {
    id: '103', title: 'Cercar i provar animacions', status: 'todo', minutes: 20,
    description: 'Provar amb GSAP el canvi de columna, la celebració i l’eliminació.'
  },
  {
    id: '104', title: 'Llegir l’enunciat del projecte final', status: 'done', minutes: 10,
    description: 'Revisar els requisits i la rúbrica d’avaluació.'
  },
  {
    id: '105', title: 'Preparar la base de l’AC6', status: 'done', minutes: 15,
    description: 'Comprovar la creació de tasques, els estats i el recompte.'
  },
  {
    id: '106', title: 'Comprovar el títol del projecte', status: 'todo', minutes: 1,
    description: 'Obrir la pàgina i comprovar el nom que apareix a la pestanya.'
  },
  {
    id: '107', title: 'Revisar els enllaços del README', status: 'todo', minutes: 2,
    description: 'Obrir els enllaços de les llibreries i comprovar que funcionen.'
  }
];

// Començar després de l’últim ID de la mostra i avançar el comptador amb cada tasca nova.
let nextTaskId = 108;

const board = document.getElementById('board');
const form = document.getElementById('new-task-form');
const template = document.getElementById('task-card-template');

// Esperar que el navegador hagi llegit l’HTML abans d’iniciar el tauler.
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

// Pintar les tasques i iniciar els esdeveniments, el comptador i les funcions del projecte final.
function initApp() {
  restoreWorkspace();
  renderAllTasks();
  setupEventListeners();
  updateTaskCount();
  setupPlanner();
  setupCuriosities();
  restoreSessionView();
  workspaceReady = true;
  saveWorkspace();
}

// Crear una targeta a partir d’un objecte de state. Retornar el fragment perquè qui crida la
// funció pugui inserir-lo a la columna corresponent.
function createTaskCard(task) {
  // Clonar el contingut del template. El true indica que també se’n copien els elements fills.
  const clone = template.content.cloneNode(true);
  const card = clone.querySelector('.task-card');
  // Enllaçar l’article amb les dades originals. dataset.taskId correspon a data-task-id a l’HTML.
  card.dataset.taskId = task.id;
  card.setAttribute('aria-label', task.title);
  // Mostrar amb textContent el que ha escrit l’usuari, de manera que s’interpreti com a text.
  clone.querySelector('.task-title').textContent = task.title;
  clone.querySelector('.task-desc').textContent = task.description;

  // Deixar el camp buit si la tasca no té cap estimació.
  clone.querySelector('.task-minutes').value = task.minutes ?? '';
  card.querySelector('.task-status-select').value = task.status;
  if (task.status === 'done') {
    card.classList.add('completed');
  }
  return clone;
}

// Buidar les columnes i dibuixar totes les tasques de state. S’utilitza per muntar el tauler inicial.
function renderAllTasks() {
  document.getElementById('todo-list').innerHTML = '';
  document.getElementById('in-progress-list').innerHTML = '';
  document.getElementById('done-list').innerHTML = '';
  state.forEach((currentTask) => {

    const taskCard = createTaskCard(currentTask);

    // Localitzar la columna amb l’estat: per exemple, todo dona l’ID todo-list.
    const taskList = document.getElementById(currentTask.status + '-list');
    taskList.appendChild(taskCard);
  });
}

// Configurar l’alta de tasques i centralitzar els canvis i clics de les targetes al tauler.
// Amb la delegació, els mateixos listeners també serveixen per a les targetes creades després.
function setupEventListeners() {
  form.addEventListener('submit', (e) => {
    // Evitar que l’enviament del formulari recarregui la pàgina i es perdi l’estat en memòria.
    e.preventDefault();
    // Llegir el formulari. trim() retira els espais dels extrems abans de validar els camps de text.
    const title = document.getElementById('task-title-input').value.trim();
    const description = document.getElementById('task-desc-input').value.trim();

    const status = document.getElementById('task-status-select').value;
    const minutes = document.getElementById('task-minutes-input').valueAsNumber;

    if (title === '' || description === '') return;

    // Construir l’objecte amb l’ID en format de text, com els ID que es llegeixen del DOM.
    // Desar null quan no s’ha indicat una durada entera positiva.
    const newTask = {
      id: String(nextTaskId),
      title: title,
      description: description,
      status: status,
      minutes: Number.isSafeInteger(minutes) && minutes > 0 ? minutes : null
    };
    nextTaskId++;

    // Guardar la tasca i afegir només la targeta nova per conservar la posició de les altres.
    state.push(newTask);

    const taskCard = createTaskCard(newTask);

    const taskList = document.getElementById(newTask.status + '-list');

    taskList.appendChild(taskCard);

    form.reset();

    // Actualitzar la proposta i els indicadors que poden canviar quan entra una tasca nova.
    refreshSessionPlan();
    updateCuriosities(newTask);
    updateTaskCount();
    saveWorkspace();

  });
  // Detectar canvis d’estat. matches() identifica el control i closest() en localitza la targeta.
  board.addEventListener('change', (e) => {
    if (e.target.matches('.task-status-select')) {
      const card = e.target.closest('.task-card');
      const taskId = card.dataset.taskId;
      const newStatus = e.target.value;
      // Buscar a state l’objecte amb l’ID de la targeta per canviar-hi l’estat.
      const selectedTask = state.find((task) => task.id === taskId);

      selectedTask.status = newStatus;

      const taskList = document.getElementById(newStatus + '-list');

      // Moure la mateixa targeta amb l’efecte visual i conservar els seus controls i el focus.
      moveTaskCard(card, taskList);

      // Aplicar l’estil de completada i actualitzar la proposta i les curiositats amb el nou estat.
      card.classList.toggle('completed', newStatus === 'done');
      refreshSessionPlan(newStatus === 'done' ? taskId : undefined);
      updateCuriosities(selectedTask);
      if (newStatus === 'done') finishSessionTimer(taskId);
      saveWorkspace();
    }
  });

  board.addEventListener('click', (e) => {
    const target = e.target;
    // Plegar o desplegar la llista adjacent a la capçalera. aria-expanded comunica l’estat del botó.
    const header = target.closest('.column-header');

    if (header) {
      const content = header.parentElement.nextElementSibling;
      const isCollapsed = content.classList.toggle('collapsed');
      header.setAttribute('aria-expanded', String(!isCollapsed));
    }
    if (target.matches('.btn-delete')) {
      const card = target.closest('.task-card');

      const taskId = card.dataset.taskId;

      // Conservar a state totes les tasques amb un ID diferent del que s’acaba d’eliminar.
      state = state.filter((task) => task.id !== taskId);

      removeTaskCard(card);

      updateCuriosities();
      updateTaskCount();
      refreshSessionPlan();
      saveWorkspace();
    };
    // Pujar una posició situant la targeta davant del seu germà anterior.
    if (target.matches('.btn-up')) {
      const card = target.closest('.task-card');
      const previousCard = card.previousElementSibling;
      if (previousCard) {
        card.parentElement.insertBefore(card, previousCard);
        saveWorkspace();
      }
    }

    // Baixar una posició situant el germà següent davant de la targeta actual.
    if (target.matches('.btn-down')) {
      const card = target.closest('.task-card');
      const nextCard = card.nextElementSibling;
      if (nextCard) {
        card.parentElement.insertBefore(nextCard, card);
        saveWorkspace();
      }
    }
  });
}
// Definir el component del recompte de tasques. El Shadow DOM aïlla la seva estructura i els estils.
class TaskBadge extends HTMLElement {
  // Inicialitzar HTMLElement i crear un Shadow DOM accessible amb this.shadowRoot.
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // Dibuixar el comptador quan el component passa a formar part del document.
  connectedCallback() {
    this.render();
  }

  // Indicar al navegador que ha d’observar l’atribut count.
  static get observedAttributes() {
    return ['count'];
  }

  // Redibuixar el comptador si el navegador informa que count ha canviat de valor.
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.render();
    }
  }

  // Llegir count i actualitzar el contingut del component amb el singular o el plural corresponent.
  render() {
    const count = this.getAttribute('count') || '0';
    this.shadowRoot.innerHTML = `
      <style>
        .badge {
          display: inline-block;
          background-color: #e8ece5;
          color: #25382c;
          border: 1px solid #66766a;
          padding: 7px 12px;
          border-radius: 20px;
          font-family: system-ui, sans-serif;
          font-size: 14px;
          font-weight: 700;
        }
      </style>

      <span class="badge">${count} ${count === '1' ? 'tasca' : 'tasques'}</span>
    `;
  }
}
// Registrar el nom que fa servir l’etiqueta a l’HTML.
customElements.define('task-badge', TaskBadge);
// Comptar les targetes dins del tauler i passar el total al component mitjançant count.
function updateTaskCount() {
  const totalTasks = board.querySelectorAll('.task-card').length;
  const badge = document.getElementById('global-badge');
  badge.setAttribute('count', String(totalTasks));
}