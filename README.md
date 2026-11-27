# Kanban Pro · Planificador de sessions

Amb el Kanban de l’AC6 podia veure què tenia pendent i en quin estat estava cada tasca. Amb aquesta versió també puc decidir **què puc fer amb el temps que tinc**. Escric els minuts disponibles, reviso una combinació recomanada i trio quines tasques vull fer abans d’engegar el rellotge.

## Com provo l’aplicació

Obro `index.html` amb Live Server. Les llibreries i els fitxers de llicència són a `libs/`. Per veure les targetes de mostra quan ja tinc un tauler desat, obro la pàgina en una finestra privada.

### Preparar i ajustar una sessió

1. Escric **43** minuts i premo **Mostra les tasques**. El planificador marca les dues tasques de 20 minuts i les dues proves curtes, d’1 i 2 minuts.
2. Intento afegir **Refer el codi del Kanban** amb **+**. L’aplicació m’indica que falten **35 minuts**. Si trec una tasca amb **−**, els minuts lliures s’actualitzen.
3. Premo **Inicia la sessió** quan em convenç la selecció. Puc prémer el nom d’una tasca del pla per localitzar-la al tauler. Quan l’acabo, la passo a **Completat** i desapareix del pla.

### Provar què passa quan s’acaba el temps

1. Escric **1 minut** i premo **Mostra les tasques**. Amb el tauler de mostra, el pla marca **Comprovar el títol del projecte**. Si ja he completat aquesta tasca, en creo una de nova d’1 minut.
2. Premo **Inicia la sessió** i deixo la tasca pendent fins que el rellotge arriba a **00:00**.
3. Comprovo que la pestanya mostra **Temps esgotat** i que l’avís inclou la tasca pendent. Premo **Torna al tauler** i torno a obrir l’avís amb **Veure resum**.
4. Premo **Prepara una altra sessió** i introdueixo els minuts. Puc tancar el selector i recuperar el resum anterior amb **Veure resum**. Quan confirmo amb **Inicia la sessió**, el nou pla substitueix l’anterior. La tasca pendent continua al tauler i la puc tornar a triar.
5. Si acabo la feina després de `00:00`, també veig **Missió complerta!** quan totes les tasques del pla estan completades. El rellotge queda a `00:00` i el resum conserva l’estat que tenien les tasques quan s’ha acabat el temps.

Si passo totes les tasques del pla a **Completat** abans d’hora, veig **«Missió complerta!»** i el temps sobrant.

## Funcionalitat 1 · Recomanar tasques per a una sessió

### 1. Per què he triat javascript-lp-solver?

A l’AC6 podia ordenar les tasques i canviar-ne l’estat. Volia afegir una manera de decidir què podia avançar quan tenia una estona concreta per treballar. Agafar la primera tasca que hi cap pot deixar fora una combinació que permetria fer més feina. He triat **javascript-lp-solver** perquè permet definir aquest problema amb un objecte JavaScript i calcular la selecció al navegador. [javascript-lp-solver](https://github.com/JWally/jsLPSolver)

El criteri que he definit és **fer el màxim nombre de tasques** dins del temps disponible. Si dues combinacions tenen el mateix nombre de tasques, guanya la que aprofita més minuts. La recomanació és editable abans d’iniciar el rellotge.

Amb **43 minuts**, el tauler inicial té aquestes dues possibilitats:

| Combinació | Tasques | Temps ocupat |
| --- | ---: | ---: |
| Refer el codi del Kanban i les dues proves curtes | 3 | 35 + 2 + 1 = 38 min |
| Cercar una llibreria JavaScript, cercar i provar animacions i les dues proves curtes | **4** | 20 + 20 + 2 + 1 = 43 min |

La segona és la recomanació perquè hi caben quatre tasques. Amb **38 minuts**, en canvi, les dues de 20 ja no hi caben juntes. La millor combinació passa a ser la de 35 amb les de 2 i 1 minut.

### 2. Quines funcions i objectes utilitzo?

La funció pròpia `selectSessionTasks(estimated, budget)`, a `planner.js`, prepara el model. Cada variable està lligada a l’ID d’una targeta. Per exemple, `task_102` representa **Cercar una llibreria JavaScript**.

| Funció o objecte | Què hi passo i què en faig |
| --- | --- |
| `model.variables` | Defineixo `time` i `score` per a cada tasca candidata. `time` és la durada en minuts. |
| `model.binaries` | Marco aquestes variables com a binàries. El solver pot assignar `1` a una tasca seleccionada i `0` a una que queda fora. |
| `model.constraints.time.max` | Hi poso el valor de `budget`. La suma del `time` de les tasques seleccionades ha de quedar dins d’aquest límit. |
| `model.optimize` i `model.opType` | Amb `optimize: 'score'` i `opType: 'max'`, demano la puntuació total més alta. La puntuació de cada tasca és `1 + 0.5 * (task.minutes / budget)`. Com que el pla respecta el límit, el temps afegeix com a màxim mig punt al conjunt. Això fa que una tasca més sempre pesi més i que els minuts només decideixin en cas d’empat. |
| `window.solver.Solve(model)` i `result` | La llibreria calcula la combinació. Comprovo `result.feasible` i recupero les tasques que tenen un `1` a la clau corresponent, com ara `result.task_102 === 1`. |

En una sessió de **3 minuts**, només envio les dues proves curtes al solver. Aquest és el mateix model que construeix el codi per a aquestes tasques:

```js
const model = {
  optimize: 'score',
  opType: 'max',
  constraints: { time: { max: 3 } },
  variables: {
    task_106: { time: 1, score: 1 + 0.5 * (1 / 3) },
    task_107: { time: 2, score: 1 + 0.5 * (2 / 3) }
  },
  binaries: { task_106: 1, task_107: 1 }
};

const result = window.solver.Solve(model);
```

En aquest cas, `result.feasible` és `true` i les claus `task_106` i `task_107` tenen valor `1`. Amb aquests ID recupero els títols i les durades de les tasques originals. Al codi, el valor `1` dins de `model.binaries` marca el **tipus** de variable. La selecció apareix al **resultat** que retorna `Solve()`.

### 3. Com ho integro al Kanban de l’AC6?

1. **Llegir les mateixes tasques.** El formulari, la plantilla, els estats, la reordenació, l’acordió i el comptador es conserven. A l’objecte de cada tasca de `state` hi he afegit `minutes`, una durada estimada opcional.
2. **Preparar la recomanació.** Quan premo **Mostra les tasques**, `openPlanChoice()`, a `plan-choice.js`, agafa les tasques pendents amb durada. `selectSessionTasks()` envia al solver les que caben individualment. Les que superen el límit es poden veure al selector amb la seva durada.
3. **Confirmar el pla.** El selector marca les recomanades. Quan canvio la selecció amb **+** o **−**, el codi suma les durades i avisa si hi falten minuts. En iniciar la sessió, `plannedTaskIds` recull els ID de la selecció confirmada.
4. **Actualitzar el tauler i el pla.** Els ID permeten anar des del pla a la targeta mitjançant `data-task-id`. Quan completo una tasca, es mou a **Completat** i surt del pla. El rellotge s’atura si he acabat totes les tasques de la sessió abans d’hora.

`session-timer.js` desa l’hora límit i calcula el temps restant amb `Date.now()`. El resum es basa en les tasques que formaven part del pla en iniciar la sessió. Deso les tasques, l’ordre del tauler, la sessió i els desbloquejos amb `localStorage`. Així els recupero quan recarrego la pàgina al mateix navegador. Quan s’esgota el temps, **Prepara una altra sessió** buida el camp de minuts i deixa el resum disponible. El selector confirma la substitució quan premo **Inicia la sessió**. En els altres estats del rellotge, **Neteja la sessió** descarta la sessió desada. El tauler i les curiositats es mantenen. El desament és una ampliació del projecte final. A l’AC6, en recarregar la pàgina es recuperaven les tasques inicials.

## Funcionalitat 2 · Tutorial amb Driver.js

Obro el mateix tutorial des d’**Ajuda** a la capçalera o des de **Mira el tutorial** al costat del formulari. A `startPlannerTour()` preparo sis passos. Hi indico el control que vull destacar i el missatge que l’acompanya. Amb `tour.drive()` començo el recorregut.

| Pas | Què mostro |
| --- | --- |
| 1. Comença amb una tasca | El formulari on escric el títol i la descripció. |
| 2. Estima quant trigaràs | El camp de durada que necessita una tasca per entrar al pla. |
| 3. Indica el temps disponible | El camp on escric els minuts de la sessió. |
| 4. Tria les tasques i comença | El botó **Mostra les tasques** i com reviso la recomanació amb **+** i **−** abans d’iniciar-la. |
| 5. Què passa quan s’acaba el temps? | La prova d’**1 minut**, com torno al tauler o al resum i com preparo una altra sessió amb les tasques pendents encara al tauler. |
| 6. Una tasca, una curiositat | El botó on puc llegir una curiositat després de completar una tasca. |

Quan tanco l’ajuda, recupero el focus al mateix botó des d’on l’he oberta. [Driver.js](https://driverjs.com/)

## Altres recursos

- **[GSAP](https://gsap.com/)** anima el desplaçament i l’eliminació de les targetes, els canvis de pas del tutorial i l’entrada de les finestres. Els focs apareixen en completar una tasca. En completar el tauler sencer, la finestra final mostra un segell animat amb un vistiplau. Amb moviment reduït, els canvis es mostren directament.
- **[API de MediaWiki](https://www.mediawiki.org/wiki/Extension:TextExtracts)** afegeix context de la Viquipèdia en català a les curiositats. Si la consulta falla, la curiositat, la pregunta i l’enllaç continuen disponibles.

Versions incloses: javascript-lp-solver 1.0.3, Driver.js 1.3.1 i GSAP 3.13.0. GSAP es distribueix sota la seva [llicència estàndard](https://gsap.com/standard-license/), indicada també al fitxer de la llibreria.
