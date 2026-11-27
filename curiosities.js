// Selecció de curiositats en català. article indica el títol a la Viquipèdia.
// El text i la pregunta locals es poden llegir encara que l’API no respongui.
const curiosityTopics = [
  {
    article: 'Paradoxa de Teseu',
    fact: 'Si vas substituint les peces d’un vaixell una per una fins que no en queda cap d’original, tens el mateix vaixell?',
    question: 'I si reescrivim tot el codi del Kanban, continua sent el mateix projecte?'
  },
  {
    article: 'Cinta de Möbius',
    fact: 'Si dones mitja volta a un extrem d’una tira de paper i l’uneixes amb l’altre, obtens una superfície amb una sola cara.',
    question: 'Si hi traces una línia sense aixecar el llapis, què passarà quan tornis al punt de sortida?'
  },
  {
    article: 'Pedra de Rosetta',
    fact: 'La mateixa inscripció apareix en tres escriptures: jeroglífica, demòtica i grega. Comparar-les va ajudar a desxifrar els jeroglífics egipcis.',
    question: 'Què canviaria si, per interpretar un text desconegut, només en tinguessis una traducció?'
  },
  {
    article: 'Càmera estenopeica',
    fact: 'Un forat petit en una habitació fosca pot projectar una imatge invertida del que hi ha a fora.',
    question: 'Què canviaria en la imatge si fessis el forat més gran?'
  },
  {
    article: "Paradoxa d'Olbers",
    fact: 'Que el cel sigui fosc de nit planteja un problema per a la idea d’un univers infinit, etern i ple d’estrelles.',
    question: 'Què ens pot ensenyar allò que no veiem?'
  },
  {
    article: "Mecanisme d'Anticitera",
    fact: 'A l’antiguitat ja existia un mecanisme d’engranatges capaç de representar cicles astronòmics i predir eclipsis.',
    question: 'Què consideraríem un ordinador si mai s’hagués inventat l’electricitat?'
  },
  {
    article: 'Paradoxa de Russell',
    fact: 'Imagina un barber que afaita totes les persones que no s’afaiten elles mateixes, i només aquestes. Si la regla s’aplica a tothom, el barber es pot afaitar?',
    question: 'Què passa quan una regla s’aplica a si mateixa?'
  },
  {
    article: 'Dilema del presoner',
    fact: 'En aquest joc, dos jugadors poden acabar tots dos pitjor quan cadascun només mira pel seu propi resultat.',
    question: 'Canviaria la teva decisió si sabessis que us tornareu a trobar?'
  },
  {
    article: "Navalla d'Occam",
    fact: 'Si dues explicacions encaixen igual de bé amb les dades, la navalla d’Occam afavoreix la que necessita menys suposicions.',
    question: 'Quan diries que una explicació és massa simple?'
  },
  {
    article: 'Fractal',
    fact: 'Una regla senzilla, repetida moltes vegades, pot produir una figura que continua mostrant detalls quan l’amplies.',
    question: 'Quina forma de la natura et recorda aquest patró?'
  },
  {
    article: 'Zero',
    fact: 'El zero permet representar una quantitat buida i, en l’escriptura posicional, distingeix 15 de 105.',
    question: 'Com escriuries nombres grans en un sistema sense posicions?'
  },
  {
    article: 'Conjunt de Cantor',
    fact: 'Si treus sempre el terç central de cada segment, la longitud total que queda tendeix a zero, però el conjunt resultant encara conté infinits punts.',
    question: 'Poden quedar més punts dels que es poden comptar un per un?'
  },
  {
    article: 'Problema de Monty Hall',
    fact: 'En la versió clàssica del joc de les tres portes, si el presentador sap què hi ha darrere de cadascuna i sempre t’ofereix canviar després d’obrir una de les portes perdedores que no has triat, canviar de porta duplica la probabilitat de guanyar.',
    question: 'Què canviaria si el presentador triés una porta a l’atzar?'
  },
  {
    article: 'Paradoxa dels bessons',
    fact: 'D’acord amb la relativitat, el bessó que fa un viatge d’anada i tornada a gran velocitat pot haver envellit menys que el que es queda a la Terra.',
    question: 'Què vol dir que dos rellotges ben ajustats puguin mesurar temps diferents?'
  },
  {
    article: 'Efecte Dunning-Kruger',
    fact: 'En alguns estudis, qui obté pitjors resultats en una prova tendeix a sobreestimar el seu rendiment.',
    question: 'Quina prova et faria canviar d’opinió sobre una habilitat que creus dominar?'
  },
  {
    article: 'Lent gravitatòria',
    fact: 'Una galàxia massiva pot desviar la llum d’un objecte més llunyà i fer que el veiem deformat o fins i tot multiplicat.',
    question: 'Podries deduir que hi ha una cosa invisible a partir de com deforma allò que sí que veus?'
  },
  {
    article: 'Planta carnívora',
    fact: 'Algunes plantes capturen insectes per obtenir nutrients que escassegen al sòl on viuen. Continuen fent la fotosíntesi.',
    question: 'Per què una planta amb prou llum pot necessitar altres fonts de nutrients?'
  },
  {
    article: 'Superfluid',
    fact: 'En determinades condicions, l’heli líquid pot entrar en un estat en què flueix sense viscositat.',
    question: 'Quin experiment et permetria distingir un líquid molt fluid d’un superfluid?'
  },
  {
    article: 'Rellotge atòmic',
    fact: 'Un rellotge atòmic fa servir una freqüència associada als àtoms com a referència per mesurar el temps.',
    question: 'Si tots els rellotges del món s’aturessin, com recuperaries una unitat de temps?'
  },
  {
    article: 'Tardígrads',
    fact: 'Alguns tardígrads poden resistir la dessecació entrant en un estat en què redueixen molt l’activitat metabòlica.',
    question: 'Quina diferència hi ha entre sobreviure en un lloc i poder-hi viure i reproduir-se?'
  },
  {
    article: 'Aerogel',
    fact: 'Un aerogel conserva l’estructura porosa d’un gel després de substituir-ne el líquid per gas. El resultat és un sòlid molt lleuger.',
    question: 'En quin objecte quotidià seria més útil tenir aïllament i poc pes alhora?'
  },
  {
    article: 'Grafè',
    fact: 'El grafè és una làmina de carboni d’un sol àtom de gruix. Els àtoms s’hi ordenen com les cel·les d’un rusc.',
    question: 'Com pot canviar un material si només canvies la manera d’ordenar els seus àtoms?'
  },
  {
    article: 'Calendari gregorià',
    fact: 'Al calendari gregorià, el 1900 no va ser de traspàs i el 2000 sí. Els anys acabats en 00 només ho són si són divisibles per 400.',
    question: 'Per què una regla de calendari necessita excepcions?'
  },
  {
    article: "Biblioteca d'Alexandria",
    fact: 'La Biblioteca d’Alexandria va reunir textos de molts orígens en un dels centres d’estudi més coneguts de l’antiguitat.',
    question: 'Què voldries deixar en una biblioteca que hagués de durar segles?'
  },
  {
    article: 'Paradoxa de Fermi',
    fact: 'Si hi hagués moltes civilitzacions tecnològiques a l’univers, per què encara no n’hem detectat cap senyal inequívoc?',
    question: 'Com sabríem reconèixer un senyal fet per algú que es comunica de manera completament diferent?'
  },
  {
    article: 'Palimpsest',
    fact: 'Hi ha manuscrits fets sobre pergamins reutilitzats. De vegades encara s’hi poden recuperar rastres del text que es va esborrar.',
    question: 'Què podríem descobrir llegint les versions esborrades d’un text?'
  },
  {
    article: 'Disc de Festos',
    fact: 'El disc de Festos té signes impresos en espiral. La seva interpretació continua oberta.',
    question: 'Quines pistes necessitaries per saber si els símbols representen sons, paraules o una altra cosa?'
  },
  {
    article: 'Quipu',
    fact: 'A la regió andina es feien servir cordills amb nusos per portar registres. La posició i el tipus de nus podien codificar nombres.',
    question: 'Quina informació aconseguiries guardar en un cordill sense escriure-hi res?'
  },
  {
    article: 'Propiocepció',
    fact: 'Amb els ulls tancats, normalment encara pots tocar-te el nas perquè el cos detecta la posició dels seus membres.',
    question: 'Quins altres sentits acostumem a deixar fora quan diem que en tenim cinc?'
  },
  {
    article: 'Efecte Mpemba',
    fact: 'En certes condicions, l’aigua que comença més calenta pot arribar a congelar-se abans. El resultat depèn de com es fa l’experiment.',
    question: 'Què hauries de controlar per comparar els dos recipients de manera justa?'
  }
];

const curiosityButton = document.getElementById('curiosity-open');
const curiosityStatus = document.getElementById('curiosity-status');
const celebration = document.getElementById('board-celebration');
const curiosityDialog = document.getElementById('curiosity-dialog');
const curiosityMore = document.getElementById('curiosity-more');
const curiosityToast = document.getElementById('curiosity-toast');
const toastRead = document.getElementById('curiosity-toast-read');
const finishedDialog = document.getElementById('board-finished-dialog');
const finishedRead = document.getElementById('finish-read');
// Recordar els ID que ja han donat una recompensa i el nombre de curiositats pendents de llegir.
const rewardedTasks = new Set();
let unreadCuriosities = 0;
// Guardar els articles que queden a la ronda i el darrer article mostrat.
let shuffledTopics = [];
let lastTopic = null;
let completionControl = null;
let curiosityReturnFocus = null;
let contextRequest = null;

// Preparar les notificacions i les finestres. Marcar les tasques d’exemple ja completades
// com a premiades perquè el botó comenci bloquejat.
function setupCuriosities() {
  for (const task of state) {
    if (task.status === 'done') rewardedTasks.add(task.id);
  }
  updateCuriosities();
  curiosityButton.addEventListener('click', () => showCuriosity());
  toastRead.addEventListener('click', () => showCuriosity(completionControl));
  document.getElementById('curiosity-toast-dismiss').addEventListener('click', () => {
    curiosityToast.hidden = true;
    restoreCuriosityFocus(completionControl);
  });
  // Tancar la celebració abans d’obrir la finestra de la curiositat.
  finishedRead.addEventListener('click', () => {
    finishedDialog.close();
    showCuriosity(completionControl);
  });
  curiosityDialog.addEventListener('close', () => {
    contextRequest?.abort();
    restoreCuriosityFocus(curiosityReturnFocus);
  });
}

// Tornar el focus al control d’origen si encara és visible. Si ha desaparegut, anar
// al botó de curiositats o al missatge de la capçalera.
function restoreCuriosityFocus(control) {
  if (control?.getClientRects().length) {
    control.focus({ preventScroll: true });
  } else {
    (curiosityButton.disabled ? curiosityStatus : curiosityButton).focus();
  }
}

// Actualitzar recompenses després de crear, moure o eliminar una tasca. Si es passa una
// tasca completada per primera vegada, sumar una curiositat per llegir.
function updateCuriosities(task) {
  const newReward = task?.status === 'done' && !rewardedTasks.has(task.id);
  if (newReward) {
    rewardedTasks.add(task.id);
    unreadCuriosities++;
  }

  const boardFinished = state.length > 0 && state.every(item => item.status === 'done');
  // Mostrar la celebració només en passar d’un tauler pendent a un de complet amb una finalització.
  // Eliminar l’última tasca pendent pot actualitzar el missatge del tauler sense obrir la finestra.
  const justFinished = celebration.hidden && boardFinished && task?.status === 'done';
  celebration.hidden = !boardFinished;
  curiosityButton.disabled = unreadCuriosities === 0;
  let message = boardFinished
    ? 'Has llegit totes les curiositats desbloquejades.'
    : 'Completa una tasca per desbloquejar una curiositat.';
  if (unreadCuriosities > 0) {
    message = 'Ja pots llegir una curiositat.';
  }
  if (curiosityStatus.textContent !== message) curiosityStatus.textContent = message;
  if (newReward || justFinished) completionControl = document.activeElement;
  if (justFinished) {
    showBoardCelebration();
  } else if (newReward) {
    notifyCuriosity();
  }
}

// Mostrar una notificació des d’on es pot obrir la curiositat. Tancar la notificació
// deixa la curiositat disponible al botó de la capçalera.
function notifyCuriosity() {
  document.getElementById('curiosity-toast-title').textContent = unreadCuriosities === 1
    ? 'Curiositat desbloquejada!'
    : unreadCuriosities + ' curiositats per llegir';
  toastRead.textContent = unreadCuriosities === 1 ? 'Llegeix-la' : 'Llegeix-ne una';
  curiosityToast.hidden = false;
  taskMotion()?.fromTo(curiosityToast, { opacity: .45, y: 14 }, {
    opacity: 1, y: 0, duration: .28, overwrite: true, clearProps: 'transform,opacity'
  });
}

// Mostrar el recompte final amb una finestra al centre. Oferir accés a una curiositat
// si encara en queda alguna per llegir.
function showBoardCelebration() {
  curiosityToast.hidden = true;
  finishedRead.hidden = unreadCuriosities === 0;
  document.getElementById('finished-count').textContent = state.length === 1
    ? 'Has completat la tasca del tauler.'
    : 'Has completat les ' + state.length + ' tasques del tauler.';
  // Retirar les espurnes que encara quedin d’una tasca anterior abans d’obrir el missatge final.
  document.querySelectorAll('.task-firework').forEach(burst => burst.remove());
  finishedDialog.showModal();

  const motion = taskMotion();
  if (!motion) return;
  const emblem = finishedDialog.querySelector('.finish-emblem');
  const check = emblem.querySelector('span');
  const line = finishedDialog.querySelector('.finish-line');
  const message = finishedDialog.querySelectorAll('#finished-title, #finished-count');
  const reveal = motion.timeline();
  // Fer aparèixer el segell, dibuixar el vistiplau i donar pas al missatge, en aquest ordre.
  reveal.fromTo(emblem, { scale: 1.18, opacity: .25, rotation: -9 }, {
    scale: 1, opacity: 1, rotation: 0, duration: .34, ease: 'back.out(1.4)', clearProps: 'transform,opacity'
  }, 0);
  reveal.fromTo(check, { clipPath: 'inset(0 100% 0 0)' }, {
    clipPath: 'inset(0 0% 0 0)', duration: .24, ease: 'power1.out', clearProps: 'clipPath'
  }, .12);
  reveal.fromTo(line, { scaleX: 0 }, {
    scaleX: 1, duration: .32, ease: 'power2.out', clearProps: 'transform'
  }, .14);
  reveal.fromTo(message, { y: 9, opacity: .4 }, {
    y: 0, opacity: 1, duration: .28, stagger: .06, clearProps: 'transform,opacity'
  }, .19);
}

// Treure un tema de la selecció barrejada. En esgotar-la, preparar una altra ronda
// i evitar que el primer tema sigui el mateix que l’últim de la ronda anterior.
function takeCuriosityTopic() {
  if (!shuffledTopics.length) {
    shuffledTopics = [...curiosityTopics];
    // Barrejar els temes abans de començar cada ronda.
    for (let index = shuffledTopics.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffledTopics[index], shuffledTopics[other]] = [shuffledTopics[other], shuffledTopics[index]];
    }
    if (shuffledTopics.at(-1) === lastTopic) {
      const last = shuffledTopics.length - 1;
      [shuffledTopics[0], shuffledTopics[last]] = [shuffledTopics[last], shuffledTopics[0]];
    }
  }
  lastTopic = shuffledTopics.pop();
  return lastTopic;
}

// Gastar una curiositat pendent, obrir la seva fitxa i demanar context a la Viquipèdia.
function showCuriosity(returnFocus = null) {
  if (!unreadCuriosities || curiosityDialog.open) return;
  const topic = takeCuriosityTopic();
  unreadCuriosities--;
  curiosityToast.hidden = true;
  document.getElementById('curiosity-title').textContent = topic.article;
  document.getElementById('curiosity-fact').textContent = topic.fact;
  document.getElementById('curiosity-question').textContent = topic.question;
  const slug = encodeURIComponent(topic.article.replaceAll(' ', '_'));
  document.getElementById('curiosity-source').href = 'https://ca.wikipedia.org/wiki/' + slug;
  curiosityMore.hidden = true;
  curiosityMore.open = false;

  curiosityDialog.showModal();
  curiosityReturnFocus = returnFocus;
  updateCuriosities();
  saveWorkspace();
  loadCuriosityContext(topic.article);
}

// Consultar amb fetch l’inici de l’article en català. Demanar text pla i cancel·lar la
// petició anterior si se n’obre una altra o es tanca la finestra.
async function loadCuriosityContext(article) {
  contextRequest?.abort();
  const request = new AbortController();
  contextRequest = request;
  // Limitar l’espera de la consulta. El contingut local ja es pot llegir.
  const timeout = window.setTimeout(() => request.abort(), 4500);
  // Construir els paràmetres de MediaWiki. origin=* permet fer aquesta consulta pública
  // des del domini on està publicat el tauler.
  const params = new URLSearchParams({
    action: 'query', prop: 'extracts', exintro: '1', explaintext: '1',
    exsentences: '2', format: 'json', formatversion: '2',
    redirects: '1', origin: '*', titles: article
  });

  try {
    const response = await fetch('https://ca.wikipedia.org/w/api.php?' + params, {
      credentials: 'omit', signal: request.signal
    });
    if (!response.ok) return;
    const payload = await response.json();
    const extract = payload.query?.pages?.[0]?.extract?.trim();
    if (extract && !request.signal.aborted && curiosityDialog.open) {
      // Mostrar l’extracte com a text només si la petició encara és vigent i la finestra és oberta.
      document.getElementById('curiosity-extract').textContent = extract;
      curiosityMore.hidden = false;
    }
  } catch {
    // La pregunta, la curiositat i l’enllaç ja són disponibles a la finestra.
  } finally {
    window.clearTimeout(timeout);
  }
}
