import { gcd, lcm, roundTo } from '../lib/math'
import { ask, densUpTo, expression, frac, knobNum, L, n, scene, shuffleNotSorted, textChoice, type Ctx } from './shared'
import { fractionQuestion } from './bank4'
import { equation } from './algebra'

export function g6rp(ctx: Ctx) {
  const top = knobNum(ctx, 'max', 8)
  const a = ctx.rng.int(2, Math.max(2, top - 2))
  const b = ctx.rng.int(2, Math.max(2, top))
  if (ctx.mode === 'odds') {
    const pairs = [
      { p1: 1, q1: 4, p2: 2, q2: 7, s1: 180, s2: 60 },   // 180/720 vs 120/420
      { p1: 1, q1: 4, p2: 3, q2: 10, s1: 150, s2: 40 },  // 150/600 vs 120/400
      { p1: 1, q1: 5, p2: 1, q2: 4, s1: 200, s2: 150 },  // 200/1000 vs 150/600
      { p1: 2, q1: 9, p2: 1, q2: 4, s1: 90, s2: 120 },   // 180/810 vs 120/480
      { p1: 1, q1: 4, p2: 1, q2: 3, s1: 160, s2: 120 },  // 160/640 vs 120/360
      { p1: 1, q1: 5, p2: 2, q2: 7, s1: 180, s2: 60 },   // 180/900 vs 120/420
      { p1: 3, q1: 10, p2: 1, q2: 3, s1: 60, s2: 150 },  // 180/600 vs 150/450
      { p1: 1, q1: 4, p2: 3, q2: 10, s1: 240, s2: 60 },  // 240/960 vs 180/600
    ]
    const pick = ctx.rng.pick(pairs)
    const winsA = pick.p1 * pick.s1
    const totalA = pick.q1 * pick.s1
    const winsB = pick.p2 * pick.s2
    const totalB = pick.q2 * pick.s2
    const [classA, classB] = ctx.rng.pick([['6a', '6d'], ['6b', '6c'], ['6a', '6c'], ['6b', '6d']])
    const speaker = ctx.rng.pick(['Karin', 'Lukas', 'Mia', 'Jonas', 'Sofia', 'Mateo'])
    const common = lcm(pick.q1, pick.q2)
    const c1 = pick.p1 * (common / pick.q1)
    const c2 = pick.p2 * (common / pick.q2)

    const scenarios = [
      {
        en: `At the school Christmas bazaar, two sixth-grade classes sell raffle tickets. Class ${classA} advertises ${n(winsA).en} prizes out of ${n(totalA).en} tickets. Class ${classB} advertises ${n(winsB).en} prizes out of ${n(totalB).en} tickets. ${speaker} says: “Buy from Class ${classA}, because they have more prizes.” Which class actually has the better chance of winning?`,
        de: `Auf dem Weihnachtsbazar der Schule verkaufen zwei sechste Klassen Lose. Klasse ${classA}: ${n(winsA).de} Gewinne bei ${n(totalA).de} Losen. Klasse ${classB}: ${n(winsB).de} Gewinne bei ${n(totalB).de} Losen. ${speaker} sagt: „Du musst bei der Klasse ${classA} kaufen, weil die mehr Gewinne haben.“ Bei welcher Klasse hat man die besseren Gewinnchancen?`,
        es: `En el bazar escolar, dos clases de sexto venden boletos de rifa. Clase ${classA}: ${n(winsA).es} premios en ${n(totalA).es} boletos. Clase ${classB}: ${n(winsB).es} premios en ${n(totalB).es} boletos. ${speaker} dice: “Compra en la clase ${classA} porque tiene más premios”. ¿Qué clase tiene mejor probabilidad de ganar?`,
        introDe: 'Auf dem Weihnachtsbazar der Schule verkaufen zwei sechste Klassen Lose. Auf ihren Schildern steht:',
        signALine1: `Supergewinn bei ${classA}:`,
        signALine2: `${winsA} Gewinne`,
        signALine3: `bei ${totalA} Losen!!!`,
        signBLine1: `Riesenchance bei ${classB}:`,
        signBLine2: `${winsB} Gewinne`,
        signBLine3: `bei ${totalB} Losen!!!`,
        questionDe: `${speaker} sagt: „Du musst bei der Klasse ${classA} kaufen, da hat man die besten Gewinnchancen, weil die mehr Gewinne in der Lostrommel haben.“ Was meinst du dazu? Bei welcher Klasse hat man die besten Gewinnchancen?`,
        vocab: [
          ['das Los, die Lose', 'el boleto de rifa'],
          ['das Schild, die Schilder', 'el letrero'],
          ['der Gewinn, die Gewinne', 'la ganancia / el premio'],
          ['die Gewinnchance', 'la probabilidad de ganar'],
          ['die Trommel', 'la tómbola'],
        ] as [string, string][],
      },
      {
        en: `At the school sports festival, two sixth-grade classes compete in basketball free throws. Class ${classA} scored ${n(winsA).en} baskets out of ${n(totalA).en} shots. Class ${classB} scored ${n(winsB).en} baskets out of ${n(totalB).en} shots. ${speaker} says: “Class ${classA} shot better because they made more baskets.” Which class actually has the better hit rate?`,
        de: `Beim Sportfest der Schule treten zwei sechste Klassen im Basketball-Freiwurf an. Klasse ${classA}: ${n(winsA).de} Treffer bei ${n(totalA).de} Würfen. Klasse ${classB}: ${n(winsB).de} Treffer bei ${n(totalB).de} Würfen. ${speaker} sagt: „Klasse ${classA} war treffsicherer, weil sie mehr Körbe geworfen haben.“ Welche Klasse hat wirklich die bessere Trefferquote?`,
        es: `En el festival deportivo, dos clases de sexto compiten en tiros libres de baloncesto. Clase ${classA}: ${n(winsA).es} aciertos en ${n(totalA).es} tiros. Clase ${classB}: ${n(winsB).es} aciertos en ${n(totalB).es} tiros. ${speaker} dice: “La clase ${classA} lanzó mejor porque encestó más”. ¿Qué clase tiene realmente mejor puntería?`,
        introDe: 'Beim Sportfest der Schule treten zwei sechste Klassen im Basketball-Freiwurf an. Auf den Tafeln steht:',
        signALine1: `Ergebnis der ${classA}:`,
        signALine2: `${winsA} Treffer`,
        signALine3: `bei ${totalA} Würfen`,
        signBLine1: `Ergebnis der ${classB}:`,
        signBLine2: `${winsB} Treffer`,
        signBLine3: `bei ${totalB} Würfen`,
        questionDe: `${speaker} sagt: „Die Klasse ${classA} ist treffsicherer, weil sie mehr Treffer erzielt hat.“ Was meinst du dazu? Welche Klasse hat die bessere Trefferquote?`,
        vocab: [
          ['das Sportfest', 'el festival deportivo'],
          ['der Treffer, die Treffer', 'el acierto / la canasta'],
          ['der Wurf, die Würfe', 'el lanzamiento'],
          ['die Trefferquote', 'el porcentaje de aciertos'],
          ['die Tafel, die Tafeln', 'el marcador / pizarrón'],
        ] as [string, string][],
      },
      {
        en: `During Reading Week, two sixth-grade classes run a mystery book draw with golden bookmarks hidden inside. Class ${classA} hid ${n(winsA).en} golden bookmarks in ${n(totalA).en} books. Class ${classB} hid ${n(winsB).en} golden bookmarks in ${n(totalB).en} books. ${speaker} says: “Pick from Class ${classA}, they have more golden bookmarks.” Which class gives the better chance of finding one?`,
        de: `In der Lesewoche verstecken zwei sechste Klassen goldene Lesezeichen in Büchern. Klasse ${classA}: ${n(winsA).de} goldene Lesezeichen in ${n(totalA).de} Büchern. Klasse ${classB}: ${n(winsB).de} goldene Lesezeichen in ${n(totalB).de} Büchern. ${speaker} sagt: „Nimm ein Buch der Klasse ${classA}, dort gibt es mehr goldene Lesezeichen.“ Bei welcher Klasse ist die Chance größer?`,
        es: `En la semana de la lectura, dos clases esconden marcapáginas dorados en libros. Clase ${classA}: ${n(winsA).es} dorados en ${n(totalA).es} libros. Clase ${classB}: ${n(winsB).es} dorados en ${n(totalB).es} libros. ${speaker} dice: “Elige de la clase ${classA} porque tiene más marcapáginas dorados”. ¿En qué clase hay mayor probabilidad?`,
        introDe: 'In der Lesewoche verstecken zwei sechste Klassen goldene Lesezeichen in Büchern. Auf ihren Plakaten steht:',
        signALine1: `Bücherkiste ${classA}:`,
        signALine2: `${winsA} Lesezeichen`,
        signALine3: `in ${totalA} Büchern`,
        signBLine1: `Bücherkiste ${classB}:`,
        signBLine2: `${winsB} Lesezeichen`,
        signBLine3: `in ${totalB} Büchern`,
        questionDe: `${speaker} sagt: „Bei der Klasse ${classA} findest du eher ein goldenes Lesezeichen, weil dort mehr versteckt sind.“ Was meinst du dazu? Bei welcher Klasse ist die Chance größer?`,
        vocab: [
          ['die Lesewoche', 'la semana de lectura'],
          ['das Lesezeichen', 'el marcapáginas'],
          ['verstecken', 'esconder'],
          ['das Plakat, die Plakate', 'el cartel'],
          ['die Chance', 'la probabilidad'],
        ] as [string, string][],
      },
      {
        en: `At the summer fair, two sixth-grade classes run a wheel-of-fortune booth. Class ${classA} has ${n(winsA).en} winning fields out of ${n(totalA).en} spins recorded. Class ${classB} has ${n(winsB).en} winning fields out of ${n(totalB).en} spins recorded. ${speaker} says: “Play at Class ${classA} because they gave out more prizes.” Which class actually has the higher winning chance?`,
        de: `Auf dem Sommerfest betreiben zwei sechste Klassen ein Glücksrad. Klasse ${classA}: ${n(winsA).de} Gewinne bei ${n(totalA).de} Drehungen. Klasse ${classB}: ${n(winsB).de} Gewinne bei ${n(totalB).de} Drehungen. ${speaker} sagt: „Geh zu Klasse ${classA}, dort gab es mehr Gewinne.“ Bei welcher Klasse sind die Gewinnchancen wirklich höher?`,
        es: `En la feria de verano, dos clases tienen una ruleta de premios. Clase ${classA}: ${n(winsA).es} premios en ${n(totalA).es} giros. Clase ${classB}: ${n(winsB).es} premios en ${n(totalB).es} giros. ${speaker} dice: “Juega en la clase ${classA} porque dio más premios”. ¿Qué clase tiene mayor probabilidad de ganar?`,
        introDe: 'Auf dem Sommerfest betreiben zwei sechste Klassen ein Glücksrad. Auf ihren Schildern steht:',
        signALine1: `Glücksrad der ${classA}:`,
        signALine2: `${winsA} Gewinne`,
        signALine3: `bei ${totalA} Drehungen`,
        signBLine1: `Glücksrad der ${classB}:`,
        signBLine2: `${winsB} Gewinne`,
        signBLine3: `bei ${totalB} Drehungen`,
        questionDe: `${speaker} sagt: „Geh zum Stand der Klasse ${classA}, dort gab es mehr Gewinne.“ Was meinst du dazu? Bei welcher Klasse hat man die besseren Gewinnchancen?`,
        vocab: [
          ['das Sommerfest', 'la feria de verano'],
          ['das Glücksrad', 'la ruleta de la suerte'],
          ['die Drehung, die Drehungen', 'el giro'],
          ['der Stand', 'el puesto'],
          ['die Gewinnchance', 'la probabilidad de ganar'],
        ] as [string, string][],
      },
    ]
    const sc = ctx.rng.pick(scenarios)
    const pack = textChoice(
      L(`Class ${classB}`, `Klasse ${classB}`, `Clase ${classB}`),
      [
        L(`Class ${classA}`, `Klasse ${classA}`, `Clase ${classA}`),
        L('Both have the same chance', 'Beide haben dieselbe Gewinnchance', 'Ambas tienen la misma probabilidad'),
      ],
      ctx.rng,
    )
    return ask(
      ctx,
      L(sc.en, sc.de, sc.es),
      { type: 'choice', options: pack.options },
      pack.answer,
      [
        L(
          `Reduce both fractions: Class ${classA} has ${frac(0, winsA, totalA)} = ${frac(0, pick.p1, pick.q1)}, and Class ${classB} has ${frac(0, winsB, totalB)} = ${frac(0, pick.p2, pick.q2)}.`,
          `Kürze beide Brüche: Klasse ${classA} hat ${frac(0, winsA, totalA)} = ${frac(0, pick.p1, pick.q1)} und Klasse ${classB} hat ${frac(0, winsB, totalB)} = ${frac(0, pick.p2, pick.q2)}.`,
          `Simplifica ambas fracciones: Clase ${classA} tiene ${frac(0, winsA, totalA)} = ${frac(0, pick.p1, pick.q1)} y Clase ${classB} tiene ${frac(0, winsB, totalB)} = ${frac(0, pick.p2, pick.q2)}.`,
        ),
        L(
          `With common denominator ${n(common).en}: ${frac(0, c2, common)} > ${frac(0, c1, common)}, so Class ${classB} has the better chance.`,
          `Mit gemeinsamem Nenner ${n(common).de}: ${frac(0, c2, common)} > ${frac(0, c1, common)}. Also hat Klasse ${classB} die besseren Gewinnchancen.`,
          `Con denominador común ${n(common).es}: ${frac(0, c2, common)} > ${frac(0, c1, common)}, así que la Clase ${classB} tiene mejor probabilidad.`,
        ),
      ],
      undefined,
      {
        kind: 'ka-odds',
        classA,
        winsA,
        totalA,
        classB,
        winsB,
        totalB,
        speaker,
        favoredClass: classA,
        introDe: sc.introDe,
        signALine1: sc.signALine1,
        signALine2: sc.signALine2,
        signALine3: sc.signALine3,
        signBLine1: sc.signBLine1,
        signBLine2: sc.signBLine2,
        signBLine3: sc.signBLine3,
        questionDe: sc.questionDe,
        vocab: sc.vocab,
      },
    )
  }
  if (ctx.mode === 'build') {
    return ask(ctx, L(`Build a ratio equal to ${n(a).en}:${n(b).en}.`, `Baue ein Verhältnis gleich ${n(a).de}:${n(b).de}.`, `Arma una razón igual a ${n(a).es}:${n(b).es}.`), { type: 'ratio', max: Math.max(24, top * 3) }, { kind: 'ratio', a, b }, [
      L('Multiply both parts by the same number.', 'Multipliziere beide Teile mit derselben Zahl.', 'Multiplica ambas partes por el mismo número.'),
      L(`${n(a).en}:${n(b).en} is the simplest pair. Any equivalent pair counts.`, `${n(a).de}:${n(b).de} ist das kürzeste Paar. Jedes gleichwertige Paar zählt.`, `${n(a).es}:${n(b).es} es el par más simple. Cualquier par equivalente vale.`),
    ])
  }
  if (ctx.mode === 'unit') {
    const qty = ctx.rng.int(2, 8)
    const per = ctx.rng.int(4, Math.max(4, knobNum(ctx, 'whole', 40)))
    const total = per * qty
    const story = ctx.rng.int(0, 3)
    if (story === 0) {
      return ask(ctx, L(`Pico flies ${n(total).en} km in ${n(qty).en} hours. What is the speed in km per hour?`, `Pico fliegt ${n(total).de} km in ${n(qty).de} Stunden. Wie viele km pro Stunde sind das?`, `Pico vuela ${n(total).es} km en ${n(qty).es} horas. ¿Cuál es la velocidad en km por hora?`), { type: 'number' }, { kind: 'number', value: per }, [
        L('Divide distance by time.', 'Teile Strecke durch Zeit.', 'Divide la distancia entre el tiempo.'),
        L(`${n(total).en} ÷ ${n(qty).en} = ${n(per).en}.`, `${n(total).de} ÷ ${n(qty).de} = ${n(per).de}.`, `${n(total).es} ÷ ${n(qty).es} = ${n(per).es}.`),
      ], scene('sky'))
    }
    if (story === 1) {
      return ask(ctx, L(`A boat sails ${n(total).en} km in ${n(qty).en} hours. How many km does it sail per hour?`, `Ein Boot fährt ${n(total).de} km in ${n(qty).de} Stunden. Wie viele km schafft es pro Stunde?`, `Un barco navega ${n(total).es} km en ${n(qty).es} horas. ¿Cuántos km avanza por hora?`), { type: 'number' }, { kind: 'number', value: per }, [
        L('Divide total distance by the number of hours.', 'Teile die Gesamtstrecke durch die Stunden.', 'Divide la distancia total entre las horas.'),
        L(`${n(total).en} ÷ ${n(qty).en} = ${n(per).en}.`, `${n(total).de} ÷ ${n(qty).de} = ${n(per).de}.`, `${n(total).es} ÷ ${n(qty).es} = ${n(per).es}.`),
      ], scene('bay'))
    }
    if (story === 2) {
      return ask(ctx, L(`A baker packs ${n(total).en} rolls into ${n(qty).en} equal bags. How many rolls per bag?`, `Eine Bäckerei packt ${n(total).de} Brötchen gleichmäßig in ${n(qty).de} Tüten. Wie viele Brötchen sind in einer Tüte?`, `Una panadería empaca ${n(total).es} panes en ${n(qty).es} bolsas iguales. ¿Cuántos panes van en cada bolsa?`), { type: 'number' }, { kind: 'number', value: per }, [
        L('Divide the total rolls by the number of bags.', 'Teile alle Brötchen durch die Anzahl der Tüten.', 'Divide el total de panes entre el número de bolsas.'),
        L(`${n(total).en} ÷ ${n(qty).en} = ${n(per).en}.`, `${n(total).de} ÷ ${n(qty).de} = ${n(per).de}.`, `${n(total).es} ÷ ${n(qty).es} = ${n(per).es}.`),
      ], scene('kitchen'))
    }
    return ask(ctx, L(`${n(qty).en} crates hold ${n(total).en} apples in total. How many apples are in 1 crate?`, `In ${n(qty).de} Kisten sind insgesamt ${n(total).de} Äpfel. Wie viele Äpfel sind in 1 Kiste?`, `En ${n(qty).es} cajas hay ${n(total).es} manzanas en total. ¿Cuántas manzanas hay en 1 caja?`), { type: 'number' }, { kind: 'number', value: per }, [
      L('Divide the total apples by the number of crates.', 'Teile alle Äpfel durch die Anzahl der Kisten.', 'Divide el total de manzanas entre las cajas.'),
      L(`${n(total).en} ÷ ${n(qty).en} = ${n(per).en}.`, `${n(total).de} ÷ ${n(qty).de} = ${n(per).de}.`, `${n(total).es} ÷ ${n(qty).es} = ${n(per).es}.`),
    ], scene('market'))
  }
  if (ctx.mode === 'percent') {
    const percentCap = Math.max(10, knobNum(ctx, 'whole', 50))
    const percents = [10, 20, 25, 40, 50, 75].filter((item) => item <= percentCap)
    const percent = ctx.rng.pick(percents.length ? percents : [10])
    const bases = [20, 40, 60, 80, 100, 120, 160, 200, 240, 400].filter((item) => item <= Math.max(20, knobNum(ctx, 'whole', 80)))
    const base = ctx.rng.pick(bases.length ? bases : [20])
    return ask(ctx, L(`What is ${n(percent).en}% of ${n(base).en}?`, `Wie viel sind ${n(percent).de} % von ${n(base).de}?`, `¿Cuánto es el ${n(percent).es} % de ${n(base).es}?`), { type: 'number', allowDecimal: true }, { kind: 'number', value: (percent * base) / 100, tolerance: 0.001 }, [
      L(`${n(percent).en}% = ${frac(0, percent, 100)}.`, `${n(percent).de} % = ${frac(0, percent, 100)}.`, `${n(percent).es} % = ${frac(0, percent, 100)}.`),
      L(`${frac(0, percent, 100)} × ${n(base).en} = ${n((percent * base) / 100).en}.`, `${frac(0, percent, 100)} × ${n(base).de} = ${n((percent * base) / 100).de}.`, `${frac(0, percent, 100)} × ${n(base).es} = ${n((percent * base) / 100).es}.`),
    ])
  }
  const k = ctx.rng.int(2, 6)
  const ratioStories = [
    {
      en: `Snails to stones are ${n(a).en}:${n(b).en}. There are ${n(a * k).en} snails. How many stones?`,
      de: `Schnecken zu Steinen sind ${n(a).de}:${n(b).de}. Es gibt ${n(a * k).de} Schnecken. Wie viele Steine?`,
      es: `Caracoles a piedras son ${n(a).es}:${n(b).es}. Hay ${n(a * k).es} caracoles. ¿Cuántas piedras?`,
      tone: 'bay' as const,
    },
    {
      en: `A paint mix uses red to blue in the ratio ${n(a).en}:${n(b).en}. You pour ${n(a * k).en} cups of red. How many cups of blue?`,
      de: `Eine Farbmischung nutzt Rot zu Blau im Verhältnis ${n(a).de}:${n(b).de}. Du nimmst ${n(a * k).de} Becher Rot. Wie viele Becher Blau?`,
      es: `Una mezcla de pintura usa rojo a azul en razón ${n(a).es}:${n(b).es}. Usas ${n(a * k).es} tazas de rojo. ¿Cuántas de azul?`,
      tone: 'kitchen' as const,
    },
    {
      en: `On a school trip, teachers to students are ${n(a).en}:${n(b).en}. There are ${n(a * k).en} teachers. How many students?`,
      de: `Bei einem Ausflug ist das Verhältnis Lehrkräfte zu Kindern ${n(a).de}:${n(b).de}. Es sind ${n(a * k).de} Lehrkräfte dabei. Wie viele Kinder?`,
      es: `En una excursión, docentes a estudiantes están en razón ${n(a).es}:${n(b).es}. Hay ${n(a * k).es} docentes. ¿Cuántos estudiantes?`,
      tone: 'sky' as const,
    },
    {
      en: `A fruit basket keeps apples to oranges at ${n(a).en}:${n(b).en}. It holds ${n(a * k).en} apples. How many oranges?`,
      de: `Ein Obstkorb hat Äpfel zu Orangen im Verhältnis ${n(a).de}:${n(b).de}. Darin liegen ${n(a * k).de} Äpfel. Wie viele Orangen?`,
      es: `Una canasta tiene manzanas a naranjas en razón ${n(a).es}:${n(b).es}. Hay ${n(a * k).es} manzanas. ¿Cuántas naranjas?`,
      tone: 'market' as const,
    },
  ]
  const rs = ctx.rng.pick(ratioStories)
  return ask(ctx, L(rs.en, rs.de, rs.es), { type: 'number' }, { kind: 'number', value: b * k }, [
    L(`The first part is ${n(k).en} times as large.`, `Der erste Teil ist das ${n(k).de}-Fache.`, `La primera parte es ${n(k).es} veces mayor.`),
    L(`${n(b).en} × ${n(k).en} = ${n(b * k).en}.`, `${n(b).de} × ${n(k).de} = ${n(b * k).de}.`, `${n(b).es} × ${n(k).es} = ${n(b * k).es}.`),
  ], scene(rs.tone))
}

export function g6nsA(ctx: Ctx) {
  const cap = knobNum(ctx, 'den', 8)
  if (ctx.mode === 'word') {
    const pieces = ctx.rng.int(2, 5)
    const each = ctx.rng.pick([2, 3, 4])
    const divStories = [
      {
        en: `A ribbon is ${n(pieces).en} m long. Each bow uses ${frac(0, 1, each)} m. How many bows?`,
        de: `Ein Band ist ${n(pieces).de} m lang. Jede Schleife braucht ${frac(0, 1, each)} m. Wie viele Schleifen?`,
        es: `Una cinta mide ${n(pieces).es} m. Cada lazo usa ${frac(0, 1, each)} m. ¿Cuántos lazos?`,
        tone: 'market' as const,
      },
      {
        en: `A jug holds ${n(pieces).en} L of juice. Each glass holds ${frac(0, 1, each)} L. How many glasses can you fill?`,
        de: `Ein Krug enthält ${n(pieces).de} L Saft. In jedes Glas passen ${frac(0, 1, each)} L. Wie viele Gläser werden voll?`,
        es: `Una jarra tiene ${n(pieces).es} L de jugo. Cada vaso lleva ${frac(0, 1, each)} L. ¿Cuántos vasos llenas?`,
        tone: 'kitchen' as const,
      },
      {
        en: `A hiking trail is ${n(pieces).en} km long. Markers sit every ${frac(0, 1, each)} km. How many sections are there?`,
        de: `Ein Wanderweg ist ${n(pieces).de} km lang. Alle ${frac(0, 1, each)} km steht ein Schild. Wie viele Abschnitte sind es?`,
        es: `Un sendero mide ${n(pieces).es} km. Hay una señal cada ${frac(0, 1, each)} km. ¿Cuántos tramos hay?`,
        tone: 'sky' as const,
      },
    ]
    const ds = ctx.rng.pick(divStories)
    return ask(ctx, L(ds.en, ds.de, ds.es), { type: 'number' }, { kind: 'number', value: pieces * each }, [
      L(`${n(pieces).en} ÷ ${frac(0, 1, each)} = ${n(pieces).en} × ${n(each).en}.`, `${n(pieces).de} ÷ ${frac(0, 1, each)} = ${n(pieces).de} × ${n(each).de}.`, `${n(pieces).es} ÷ ${frac(0, 1, each)} = ${n(pieces).es} × ${n(each).es}.`),
      L(`That makes ${n(pieces * each).en}.`, `Das ergibt ${n(pieces * each).de}.`, `Eso da ${n(pieces * each).es}.`),
    ], scene(ds.tone))
  }
  if (ctx.mode === 'whole') {
    const whole = ctx.rng.int(2, 7)
    const den = ctx.rng.pick(densUpTo(cap))
    const numer = ctx.rng.int(1, den - 1)
    return fractionQuestion(ctx, whole * den, numer, L(`What is ${n(whole).en} ÷ ${frac(0, numer, den)}?`, `Wie viel ist ${n(whole).de} ÷ ${frac(0, numer, den)}?`, `¿Cuánto es ${n(whole).es} ÷ ${frac(0, numer, den)}?`), [
      L('Multiply by the reciprocal.', 'Multipliziere mit dem Kehrwert.', 'Multiplica por el recíproco.'),
      L(`${n(whole).en} × ${frac(0, den, numer)} = ${frac(0, whole * den, numer)}.`, `${n(whole).de} × ${frac(0, den, numer)} = ${frac(0, whole * den, numer)}.`, `${n(whole).es} × ${frac(0, den, numer)} = ${frac(0, whole * den, numer)}.`),
    ])
  }
  // Numerators stay below their denominators, whatever the largest denominator is.
  const n1 = ctx.rng.int(1, Math.min(5, cap - 1))
  const d1 = ctx.rng.int(n1 + 1, cap)
  const n2 = ctx.rng.int(1, Math.min(4, cap - 2))
  const d2 = ctx.rng.int(n2 + 1, cap - 1)
  return fractionQuestion(ctx, n1 * d2, d1 * n2, L(`What is ${frac(0, n1, d1)} ÷ ${frac(0, n2, d2)}?`, `Wie viel ist ${frac(0, n1, d1)} ÷ ${frac(0, n2, d2)}?`, `¿Cuánto es ${frac(0, n1, d1)} ÷ ${frac(0, n2, d2)}?`), [
    L(`Multiply by ${frac(0, d2, n2)}.`, `Multipliziere mit ${frac(0, d2, n2)}.`, `Multiplica por ${frac(0, d2, n2)}.`),
    L(`${frac(0, n1, d1)} × ${frac(0, d2, n2)} = ${frac(0, n1 * d2, d1 * n2)}.`, `${frac(0, n1, d1)} × ${frac(0, d2, n2)} = ${frac(0, n1 * d2, d1 * n2)}.`, `${frac(0, n1, d1)} × ${frac(0, d2, n2)} = ${frac(0, n1 * d2, d1 * n2)}.`),
  ])
}

export function g6nsB(ctx: Ctx) {
  const top = knobNum(ctx, 'max', 36)
  if (ctx.mode === 'gcf' || ctx.mode === 'lcm') {
    const a = ctx.rng.int(8, top)
    const b = ctx.rng.int(8, top + 4)
    const value = ctx.mode === 'gcf' ? gcd(a, b) : lcm(a, b)
    return ask(ctx, ctx.mode === 'gcf' ? L(`Greatest common factor of ${n(a).en} and ${n(b).en}?`, `Größter gemeinsamer Faktor von ${n(a).de} und ${n(b).de}?`, `¿Máximo común divisor de ${n(a).es} y ${n(b).es}?`) : L(`Least common multiple of ${n(a).en} and ${n(b).en}?`, `Kleinstes gemeinsames Vielfaches von ${n(a).de} und ${n(b).de}?`, `¿Mínimo común múltiplo de ${n(a).es} y ${n(b).es}?`), { type: 'number' }, { kind: 'number', value }, [
      L(ctx.mode === 'gcf' ? 'It is the greatest factor shared by both numbers.' : 'It is the smallest positive multiple shared by both numbers.', ctx.mode === 'gcf' ? 'Es ist der größte Faktor, den beide Zahlen teilen.' : 'Es ist das kleinste positive Vielfache, das beide Zahlen teilen.', ctx.mode === 'gcf' ? 'Es el mayor factor que comparten ambos números.' : 'Es el menor múltiplo positivo que comparten ambos números.'),
      L(`The result is ${n(value).en}.`, `Das Ergebnis ist ${n(value).de}.`, `El resultado es ${n(value).es}.`),
    ])
  }
  const tenths = ctx.rng.int(12, 48)
  const b = ctx.rng.int(2, 9)
  if (ctx.mode === 'div') {
    const dividend = roundTo((tenths / 10) * b, 1)
    return ask(ctx, L('Find the quotient.', 'Bestimme den Quotienten.', 'Halla el cociente.'), { type: 'number', allowDecimal: true }, { kind: 'number', value: tenths / 10, tolerance: 0.001 }, [
      L(`${n(dividend, 1).en} ÷ ${n(b).en}.`, `${n(dividend, 1).de} ÷ ${n(b).de}.`, `${n(dividend, 1).es} ÷ ${n(b).es}.`),
      L(`The quotient is ${n(tenths / 10, 1).en}.`, `Der Quotient ist ${n(tenths / 10, 1).de}.`, `El cociente es ${n(tenths / 10, 1).es}.`),
    ], expression([{ t: 'v', value: dividend, digits: 1 }, { t: 'op', v: '÷' }, { t: 'v', value: b }]))
  }
  const product = roundTo((tenths / 10) * b, 1)
  return ask(ctx, L('Find the product.', 'Bestimme das Produkt.', 'Halla el producto.'), { type: 'number', allowDecimal: true }, { kind: 'number', value: product, tolerance: 0.001 }, [
    L('Give the product one decimal place, matching the decimal factor.', 'Gib dem Produkt eine Dezimalstelle, passend zum Dezimalfaktor.', 'Dale al producto un decimal, como el factor decimal.'),
    L(`${n(tenths / 10, 1).en} × ${n(b).en} = ${n(product, 1).en}.`, `${n(tenths / 10, 1).de} × ${n(b).de} = ${n(product, 1).de}.`, `${n(tenths / 10, 1).es} × ${n(b).es} = ${n(product, 1).es}.`),
  ], expression([{ t: 'v', value: tenths / 10, digits: 1 }, { t: 'op', v: '×' }, { t: 'v', value: b }]))
}

export function g6nsC(ctx: Ctx) {
  // The largest distance from zero any number in this set can reach.
  const span = knobNum(ctx, 'span', 5)
  if (ctx.mode === 'expr') {
    const cap = Math.max(3, Math.min(12, span))
    const a = ctx.rng.int(2, Math.min(9, cap))
    const b = ctx.rng.int(2, Math.min(7, cap))
    const c = ctx.rng.int(2, Math.min(6, cap))
    const d = ctx.rng.int(2, Math.min(5, cap))
    const e = ctx.rng.int(3, Math.min(15, cap + 4))
    const variant = ctx.rng.int(0, 2)
    let inside = 0
    let prod = 0
    let value = 0
    let text = ''
    let pieces: Array<{ t: 'v'; value: number } | { t: 'op'; v: string }> = []
    let steps: ReturnType<typeof L>[] = []
    if (variant === 0) {
      // (-a - b · c) · d + e
      inside = -a - b * c
      prod = inside * d
      value = prod + e
      text = `(−${a} − ${b} · ${c}) · ${d} + ${e}`
      pieces = [
        { t: 'op', v: '(' }, { t: 'v', value: -a }, { t: 'op', v: '−' }, { t: 'v', value: b }, { t: 'op', v: '·' }, { t: 'v', value: c },
        { t: 'op', v: ')' }, { t: 'op', v: '·' }, { t: 'v', value: d }, { t: 'op', v: '+' }, { t: 'v', value: e },
      ]
      steps = [
        L(`Multiply inside the parentheses first: ${b} · ${c} = ${b * c}.`, `Punkt vor Strich in der Klammer: ${b} · ${c} = ${b * c}.`, `Primero multiplica dentro del paréntesis: ${b} · ${c} = ${b * c}.`),
        L(`Finish the parentheses: −${a} − ${b * c} = ${n(inside).en}.`, `Klammer ausrechnen: −${a} − ${b * c} = ${n(inside).de}.`, `Calcula el paréntesis: −${a} − ${b * c} = ${n(inside).es}.`),
        L(`Multiply, then add: ${n(inside).en} · ${d} + ${e} = ${n(prod).en} + ${e} = ${n(value).en}.`, `Erst multiplizieren, dann addieren: ${n(inside).de} · ${d} + ${e} = ${n(prod).de} + ${e} = ${n(value).de}.`, `Multiplica y luego suma: ${n(inside).es} · ${d} + ${e} = ${n(prod).es} + ${e} = ${n(value).es}.`),
      ]
    } else if (variant === 1) {
      // (-a + b · c) · d - e
      inside = -a + b * c
      prod = inside * d
      value = prod - e
      text = `(−${a} + ${b} · ${c}) · ${d} − ${e}`
      pieces = [
        { t: 'op', v: '(' }, { t: 'v', value: -a }, { t: 'op', v: '+' }, { t: 'v', value: b }, { t: 'op', v: '·' }, { t: 'v', value: c },
        { t: 'op', v: ')' }, { t: 'op', v: '·' }, { t: 'v', value: d }, { t: 'op', v: '−' }, { t: 'v', value: e },
      ]
      steps = [
        L(`Multiply inside the parentheses first: ${b} · ${c} = ${b * c}.`, `Punkt vor Strich in der Klammer: ${b} · ${c} = ${b * c}.`, `Primero multiplica dentro del paréntesis: ${b} · ${c} = ${b * c}.`),
        L(`Finish the parentheses: −${a} + ${b * c} = ${n(inside).en}.`, `Klammer ausrechnen: −${a} + ${b * c} = ${n(inside).de}.`, `Calcula el paréntesis: −${a} + ${b * c} = ${n(inside).es}.`),
        L(`Multiply, then subtract: ${n(inside).en} · ${d} − ${e} = ${n(prod).en} − ${e} = ${n(value).en}.`, `Erst multiplizieren, dann subtrahieren: ${n(inside).de} · ${d} − ${e} = ${n(prod).de} − ${e} = ${n(value).de}.`, `Multiplica y luego resta: ${n(inside).es} · ${d} − ${e} = ${n(prod).es} − ${e} = ${n(value).es}.`),
      ]
    } else {
      // (a - b · c) · d + e
      inside = a - b * c
      prod = inside * d
      value = prod + e
      text = `(${a} − ${b} · ${c}) · ${d} + ${e}`
      pieces = [
        { t: 'op', v: '(' }, { t: 'v', value: a }, { t: 'op', v: '−' }, { t: 'v', value: b }, { t: 'op', v: '·' }, { t: 'v', value: c },
        { t: 'op', v: ')' }, { t: 'op', v: '·' }, { t: 'v', value: d }, { t: 'op', v: '+' }, { t: 'v', value: e },
      ]
      steps = [
        L(`Multiply inside the parentheses first: ${b} · ${c} = ${b * c}.`, `Punkt vor Strich in der Klammer: ${b} · ${c} = ${b * c}.`, `Primero multiplica dentro del paréntesis: ${b} · ${c} = ${b * c}.`),
        L(`Finish the parentheses: ${a} − ${b * c} = ${n(inside).en}.`, `Klammer ausrechnen: ${a} − ${b * c} = ${n(inside).de}.`, `Calcula el paréntesis: ${a} − ${b * c} = ${n(inside).es}.`),
        L(`Multiply, then add: ${n(inside).en} · ${d} + ${e} = ${n(prod).en} + ${e} = ${n(value).en}.`, `Erst multiplizieren, dann addieren: ${n(inside).de} · ${d} + ${e} = ${n(prod).de} + ${e} = ${n(value).de}.`, `Multiplica y luego suma: ${n(inside).es} · ${d} + ${e} = ${n(prod).es} + ${e} = ${n(value).es}.`),
      ]
    }
    return ask(
      ctx,
      L('Simplify and calculate:', 'Vereinfache und berechne:', 'Simplifica y calcula:'),
      { type: 'number', allowNegative: true },
      { kind: 'number', value },
      steps,
      expression(pieces),
      { kind: 'ka-int-expr', text },
    )
  }
  if (ctx.mode === 'abs') {
    const value = ctx.rng.int(-span, -1)
    return ask(ctx, L(`What is |${n(value).en}|?`, `Wie groß ist |${n(value).de}|?`, `¿Cuánto es |${n(value).es}|?`), { type: 'number' }, { kind: 'number', value: -value }, [
      L('Absolute value is the distance from zero.', 'Der Betrag ist der Abstand von null.', 'El valor absoluto es la distancia desde cero.'),
      L(`|${n(value).en}| = ${n(-value).en}.`, `|${n(value).de}| = ${n(-value).de}.`, `|${n(value).es}| = ${n(-value).es}.`),
    ])
  }
  if (ctx.mode === 'plot') {
    const plotSpan = Math.min(span, 10)
    const x = ctx.rng.int(-plotSpan, plotSpan)
    const y = ctx.rng.int(-plotSpan, plotSpan)
    const edge = plotSpan + 1
    const xDirEn = x < 0 ? `${n(-x).en} left` : x > 0 ? `${n(x).en} right` : 'stay at 0'
    const yDirEn = y < 0 ? `${n(-y).en} down` : y > 0 ? `${n(y).en} up` : 'stay at 0'
    const xDirDe = x < 0 ? `${n(-x).de} nach links` : x > 0 ? `${n(x).de} nach rechts` : 'bei 0 bleiben'
    const yDirDe = y < 0 ? `${n(-y).de} nach unten` : y > 0 ? `${n(y).de} nach oben` : 'bei 0 bleiben'
    const xDirEs = x < 0 ? `${n(-x).es} a la izquierda` : x > 0 ? `${n(x).es} a la derecha` : 'quédate en 0'
    const yDirEs = y < 0 ? `${n(-y).es} hacia abajo` : y > 0 ? `${n(y).es} hacia arriba` : 'quédate en 0'
    return ask(ctx, L(`Plot (${n(x).en}, ${n(y).en}).`, `Setze den Punkt (${n(x).de}, ${n(y).de}).`, `Marca (${n(x).es}, ${n(y).es}).`), { type: 'coordinate', xMin: -edge, xMax: edge, yMin: -edge, yMax: edge }, { kind: 'points', points: [{ x, y }] }, [
      L(`Start at (0, 0): go ${xDirEn}, then ${yDirEn}.`, `Starte bei (0, 0): gehe ${xDirDe}, dann ${yDirDe}.`, `Empieza en (0, 0): ve ${xDirEs}, luego ${yDirEs}.`),
      L(`The point is (${n(x).en}, ${n(y).en}).`, `Der Punkt ist (${n(x).de}, ${n(y).de}).`, `El punto es (${n(x).es}, ${n(y).es}).`),
    ])
  }
  if (ctx.mode === 'order') {
    const values: number[] = []
    let guard = 0
    while (values.length < 4 && guard < 30) {
      const next = ctx.rng.int(-span, span)
      if (!values.includes(next)) values.push(next)
      guard += 1
    }
    while (values.length < 4) values.push((values[values.length - 1] ?? 0) + values.length)
    const ids = values.map((value, index) => `${value}:${index}`)
    const correct = [...values].map((value, index) => ({ value, id: ids[index] })).sort((p, q) => p.value - q.value).map((item) => item.id)
    const shown = shuffleNotSorted(ids, correct, ctx.rng)
    return ask(ctx, L('Order from least to greatest.', 'Ordne vom kleinsten zum größten.', 'Ordena de menor a mayor.'), { type: 'order', items: shown.map((id) => ({ id, label: n(Number(id.split(':')[0])) })) }, { kind: 'order', ids: correct }, [
      L('Farther left on the number line means smaller.', 'Weiter links auf dem Zahlenstrahl bedeutet kleiner.', 'Más a la izquierda en la recta significa menor.'),
      L(`The order is ${[...values].sort((a, b) => a - b).map((value) => n(value).en).join(', ')}.`, `Die Reihenfolge ist ${[...values].sort((a, b) => a - b).map((value) => n(value).de).join(', ')}.`, `El orden es ${[...values].sort((a, b) => a - b).map((value) => n(value).es).join(', ')}.`),
    ])
  }
  const a = ctx.rng.int(-(span + 4), span)
  const b = a + ctx.rng.int(1, 5)
  return ask(ctx, L('Which sign is true?', 'Welches Zeichen stimmt?', '¿Qué signo es cierto?'), { type: 'compare', left: n(a), right: n(b) }, { kind: 'compare', sign: '<' }, [
    L('The number farther left is smaller.', 'Die weiter links stehende Zahl ist kleiner.', 'El número más a la izquierda es menor.'),
    L(`${n(a).en} < ${n(b).en}.`, `${n(a).de} < ${n(b).de}.`, `${n(a).es} < ${n(b).es}.`),
  ])
}

export function g6eeA(ctx: Ctx) {
  const cap = Math.max(2, knobNum(ctx, 'max', 9))
  const x = ctx.rng.int(2, cap)
  const a = ctx.rng.int(2, cap)
  const b = ctx.rng.int(1, cap)
  if (ctx.mode === 'write') {
    const pack = textChoice(L(`${n(a).en}x + ${n(b).en}`, `${n(a).de}x + ${n(b).de}`, `${n(a).es}x + ${n(b).es}`), [
      L(`${n(a).en} + x + ${n(b).en}`, `${n(a).de} + x + ${n(b).de}`, `${n(a).es} + x + ${n(b).es}`),
      L(`${n(a + b).en}x`, `${n(a + b).de}x`, `${n(a + b).es}x`),
    ], ctx.rng)
    return ask(ctx, L(`Which expression means ${n(a).en} times a number, then add ${n(b).en}?`, `Welcher Term bedeutet ${n(a).de} mal eine Zahl, dann ${n(b).de} addieren?`, `¿Cuál expresión significa ${n(a).es} por un número y luego sumar ${n(b).es}?`), { type: 'choice', options: pack.options }, pack.answer, [
      L('The multiplication belongs with the variable. The addition comes after.', 'Die Multiplikation gehört zur Variablen. Die Addition kommt danach.', 'La multiplicación va con la variable. La suma viene después.'),
      L(`That is ${n(a).en}x + ${n(b).en}.`, `Das ist ${n(a).de}x + ${n(b).de}.`, `Eso es ${n(a).es}x + ${n(b).es}.`),
    ])
  }
  if (ctx.mode === 'dist') {
    const pack = textChoice(L(`${n(a).en}x + ${n(a * b).en}`, `${n(a).de}x + ${n(a * b).de}`, `${n(a).es}x + ${n(a * b).es}`), [
      L(`${n(a).en}x + ${n(b).en}`, `${n(a).de}x + ${n(b).de}`, `${n(a).es}x + ${n(b).es}`),
      L(`${n(a + b).en}x`, `${n(a + b).de}x`, `${n(a + b).es}x`),
    ], ctx.rng)
    return ask(ctx, L(`Which expression equals ${n(a).en}(x + ${n(b).en})?`, `Welcher Term ist gleich ${n(a).de}(x + ${n(b).de})?`, `¿Cuál expresión equivale a ${n(a).es}(x + ${n(b).es})?`), { type: 'choice', options: pack.options }, pack.answer, [
      L('Distribute the outside factor to each term inside.', 'Verteile den äußeren Faktor auf jedes Glied innen.', 'Distribuye el factor de afuera a cada término de adentro.'),
      L(`${n(a).en}(x + ${n(b).en}) = ${n(a).en}x + ${n(a * b).en}.`, `${n(a).de}(x + ${n(b).de}) = ${n(a).de}x + ${n(a * b).de}.`, `${n(a).es}(x + ${n(b).es}) = ${n(a).es}x + ${n(a * b).es}.`),
    ])
  }
  return ask(ctx, L(`If x = ${n(x).en}, what is ${n(a).en}x + ${n(b).en}?`, `Wenn x = ${n(x).de}, wie viel ist ${n(a).de}x + ${n(b).de}?`, `Si x = ${n(x).es}, ¿cuánto es ${n(a).es}x + ${n(b).es}?`), { type: 'number' }, { kind: 'number', value: a * x + b }, [
    L(`${n(a).en} × ${n(x).en} = ${n(a * x).en}.`, `${n(a).de} × ${n(x).de} = ${n(a * x).de}.`, `${n(a).es} × ${n(x).es} = ${n(a * x).es}.`),
    L(`${n(a * x).en} + ${n(b).en} = ${n(a * x + b).en}.`, `${n(a * x).de} + ${n(b).de} = ${n(a * x + b).de}.`, `${n(a * x).es} + ${n(b).es} = ${n(a * x + b).es}.`),
  ], { type: 'balance', left: L(`${n(a).en}x + ${n(b).en}`, `${n(a).de}x + ${n(b).de}`, `${n(a).es}x + ${n(b).es}`), right: L(`x = ${n(x).en}`, `x = ${n(x).de}`, `x = ${n(x).es}`) })
}

export function g6eeB(ctx: Ctx) {
  if (ctx.mode === 'ineq') {
    const boundary = ctx.rng.int(2, knobNum(ctx, 'max', 9) + 1)
    const good = boundary + ctx.rng.int(1, 4)
    const pack = textChoice(n(good), [n(boundary - 2), n(boundary - 1), n(boundary)], ctx.rng)
    return ask(ctx, L(`Which value makes x > ${n(boundary).en} true?`, `Welcher Wert macht x > ${n(boundary).de} wahr?`, `¿Qué valor hace verdadera x > ${n(boundary).es}?`), { type: 'choice', options: pack.options }, pack.answer, [
      L('The value must sit strictly to the right of the boundary.', 'Der Wert muss echt rechts von der Grenze liegen.', 'El valor debe quedar estrictamente a la derecha del límite.'),
      L(`${n(good).en} > ${n(boundary).en}.`, `${n(good).de} > ${n(boundary).de}.`, `${n(good).es} > ${n(boundary).es}.`),
    ])
  }
  return equation(ctx, ctx.mode === 'two' ? 'two' : 'one')
}

export function g6eeC(ctx: Ctx) {
  const m = ctx.rng.int(1, Math.max(1, knobNum(ctx, 'slope', 5)))
  const b = ctx.rng.int(0, Math.max(0, knobNum(ctx, 'intercept', 6)))
  const x = ctx.rng.int(1, Math.max(1, knobNum(ctx, 'xup', 8)))
  const y = m * x + b
  if (ctx.mode === 'pair') {
    const pack = textChoice(L(`(${n(x).en}, ${n(y).en})`, `(${n(x).de}, ${n(y).de})`, `(${n(x).es}, ${n(y).es})`), [
      L(`(${n(x).en}, ${n(y + 2).en})`, `(${n(x).de}, ${n(y + 2).de})`, `(${n(x).es}, ${n(y + 2).es})`),
      L(`(${n(y).en}, ${n(x).en})`, `(${n(y).de}, ${n(x).de})`, `(${n(y).es}, ${n(x).es})`),
    ], ctx.rng)
    return ask(ctx, L(`Which pair fits y = ${n(m).en}x + ${n(b).en}?`, `Welches Paar passt zu y = ${n(m).de}x + ${n(b).de}?`, `¿Qué par encaja en y = ${n(m).es}x + ${n(b).es}?`), { type: 'choice', options: pack.options }, pack.answer, [
      L(`Substitute x = ${n(x).en}.`, `Setze x = ${n(x).de} ein.`, `Sustituye x = ${n(x).es}.`),
      L(`y = ${n(y).en}.`, `y = ${n(y).de}.`, `y = ${n(y).es}.`),
    ])
  }
  return ask(ctx, L(`y = ${n(m).en}x + ${n(b).en}. When x = ${n(x).en}, what is y?`, `y = ${n(m).de}x + ${n(b).de}. Wenn x = ${n(x).de}, wie groß ist y?`, `y = ${n(m).es}x + ${n(b).es}. Cuando x = ${n(x).es}, ¿cuánto vale y?`), { type: 'number' }, { kind: 'number', value: y }, [
    L(`${n(m).en} × ${n(x).en} = ${n(m * x).en}.`, `${n(m).de} × ${n(x).de} = ${n(m * x).de}.`, `${n(m).es} × ${n(x).es} = ${n(m * x).es}.`),
    L(`${n(m * x).en} + ${n(b).en} = ${n(y).en}.`, `${n(m * x).de} + ${n(b).de} = ${n(y).de}.`, `${n(m * x).es} + ${n(b).es} = ${n(y).es}.`),
  ])
}

export function g6g(ctx: Ctx) {
  const top = knobNum(ctx, 'max', 12)
  if (ctx.mode === 'triangle') {
    const base = ctx.rng.int(2, Math.max(2, top))
    const height = ctx.rng.int(2, Math.max(2, top - 1))
    const area = (base * height) / 2
    return ask(ctx, L('What is the area of the triangle?', 'Wie groß ist der Flächeninhalt des Dreiecks?', '¿Cuál es el área del triángulo?'), { type: 'number', allowDecimal: true }, { kind: 'number', value: area, tolerance: 0.001 }, [
      L('Half of base times height.', 'Die Hälfte von Grundseite mal Höhe.', 'La mitad de base por altura.'),
      L(`${n(base).en} × ${n(height).en} ÷ 2 = ${n(area).en}.`, `${n(base).de} × ${n(height).de} ÷ 2 = ${n(area).de}.`, `${n(base).es} × ${n(height).es} ÷ 2 = ${n(area).es}.`),
    ], { type: 'triangle', b: base, h: height })
  }
  if (ctx.mode === 'para') {
    const base = ctx.rng.int(2, Math.max(2, top))
    const height = ctx.rng.int(2, Math.max(2, top - 1))
    return ask(ctx, L('What is the area of the parallelogram?', 'Wie groß ist der Flächeninhalt des Parallelogramms?', '¿Cuál es el área del paralelogramo?'), { type: 'number' }, { kind: 'number', value: base * height }, [
      L('Use base × perpendicular height.', 'Nimm Grundseite × senkrechte Höhe.', 'Usa base × altura perpendicular.'),
      L(`${n(base).en} × ${n(height).en} = ${n(base * height).en}.`, `${n(base).de} × ${n(height).de} = ${n(base * height).de}.`, `${n(base).es} × ${n(height).es} = ${n(base * height).es}.`),
    ], { type: 'shape', shape: 'parallelogram' })
  }
  const l = ctx.rng.int(2, Math.max(2, top - 2))
  const w = ctx.rng.int(2, Math.max(2, top - 3))
  const h = ctx.rng.int(2, Math.max(2, top - 4))
  if (ctx.mode === 'volume') {
    return ask(ctx, L('What is the volume?', 'Wie groß ist das Volumen?', '¿Cuál es el volumen?'), { type: 'number' }, { kind: 'number', value: l * w * h }, [
      L('Length × width × height.', 'Länge × Breite × Höhe.', 'Largo × ancho × alto.'),
      L(`${n(l).en} × ${n(w).en} × ${n(h).en} = ${n(l * w * h).en}.`, `${n(l).de} × ${n(w).de} × ${n(h).de} = ${n(l * w * h).de}.`, `${n(l).es} × ${n(w).es} × ${n(h).es} = ${n(l * w * h).es}.`),
    ], { type: 'prism', l, w, h })
  }
  const area = 2 * (l * w + l * h + w * h)
  return ask(ctx, L('What is the surface area?', 'Wie groß ist die Oberfläche?', '¿Cuál es el área de superficie?'), { type: 'number' }, { kind: 'number', value: area }, [
    L('Three pairs of faces: 2(lw + lh + wh).', 'Drei Flächenpaare: 2(lb + lh + bh).', 'Tres pares de caras: 2(la + lh + ah).'),
    L(`2(${n(l * w).en} + ${n(l * h).en} + ${n(w * h).en}) = ${n(area).en}.`, `2(${n(l * w).de} + ${n(l * h).de} + ${n(w * h).de}) = ${n(area).de}.`, `2(${n(l * w).es} + ${n(l * h).es} + ${n(w * h).es}) = ${n(area).es}.`),
  ], { type: 'prism', l, w, h })
}

export function g6spA(ctx: Ctx) {
  if (ctx.mode === 'spread') {
    const wide = Math.max(6, knobNum(ctx, 'qty', 8))
    const pack = textChoice(L(`1, 2, ${wide}, ${wide + 1}`, `1, 2, ${wide}, ${wide + 1}`, `1, 2, ${wide}, ${wide + 1}`), [L(`${wide - 2}, ${wide - 1}, ${wide - 1}, ${wide}`, `${wide - 2}, ${wide - 1}, ${wide - 1}, ${wide}`, `${wide - 2}, ${wide - 1}, ${wide - 1}, ${wide}`)], ctx.rng)
    return ask(ctx, L('Which set varies more?', 'Welche Menge streut stärker?', '¿Cuál conjunto varía más?'), { type: 'choice', options: pack.options }, pack.answer, [
      L('Compare the ranges.', 'Vergleiche die Spannweiten.', 'Compara los rangos.'),
      L(`From 1 to ${wide + 1} the range is ${wide}. The other set stays within 2.`, `Von 1 bis ${wide + 1} ist die Spannweite ${wide}. Die andere Menge bleibt innerhalb von 2.`, `De 1 a ${wide + 1} el rango es ${wide}. El otro conjunto se queda dentro de 2.`),
    ])
  }
  const pack = textChoice(
    L('How many minutes did students in our class read last night?', 'Wie viele Minuten haben die Schülerinnen und Schüler unserer Klasse gestern Abend gelesen?', '¿Cuántos minutos leyeron anoche las estudiantes de nuestra clase?'),
    [
      L('How many tentacles are drawn on this snail?', 'Wie viele Fühler sind auf dieser Schnecke gezeichnet?', '¿Cuántos tentáculos tiene dibujados este caracol?'),
      L(`What is ${n(Math.max(2, knobNum(ctx, 'qty', 8))).en} × ${n(3 + knobNum(ctx, 'charts', 4)).en}?`, `Wie viel ist ${n(Math.max(2, knobNum(ctx, 'qty', 8))).de} × ${n(3 + knobNum(ctx, 'charts', 4)).de}?`, `¿Cuánto es ${n(Math.max(2, knobNum(ctx, 'qty', 8))).es} × ${n(3 + knobNum(ctx, 'charts', 4)).es}?`),
    ],
    ctx.rng,
  )
  return ask(ctx, L('Which is a statistical question?', 'Welche Frage ist statistisch?', '¿Cuál es una pregunta estadística?'), { type: 'choice', options: pack.options }, pack.answer, [
    L('A statistical question expects answers that vary.', 'Eine statistische Frage erwartet Antworten, die sich unterscheiden.', 'Una pregunta estadística espera respuestas que varían.'),
    L('Reading times differ from student to student.', 'Lesezeiten unterscheiden sich von Person zu Person.', 'Los tiempos de lectura cambian de estudiante a estudiante.'),
  ])
}

export function dataSet(ctx: Ctx, size: number, mean: number) {
  const values = Array.from({ length: size }, () => mean)
  for (let i = 0; i < Math.floor(size / 2); i++) {
    const delta = ctx.rng.int(1, 3)
    values[i] -= delta
    values[size - 1 - i] += delta
  }
  return values
}

export function g6spB(ctx: Ctx) {
  const mean = ctx.rng.int(6, 14)
  const values = dataSet(ctx, knobNum(ctx, 'size', 5), mean)
  if (ctx.mode === 'median') {
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return ask(ctx, L(`What is the median of ${values.map((v) => n(v).en).join(', ')}?`, `Was ist der Median von ${values.map((v) => n(v).de).join(', ')}?`, `¿Cuál es la mediana de ${values.map((v) => n(v).es).join(', ')}?`), { type: 'number' }, { kind: 'number', value: sorted[middle] }, [
      L(`In order: ${sorted.map((v) => n(v).en).join(', ')}.`, `Der Reihe nach: ${sorted.map((v) => n(v).de).join(', ')}.`, `En orden: ${sorted.map((v) => n(v).es).join(', ')}.`),
      L(`The middle value is ${n(sorted[middle]).en}.`, `Der mittlere Wert ist ${n(sorted[middle]).de}.`, `El valor del medio es ${n(sorted[middle]).es}.`),
    ])
  }
  if (ctx.mode === 'range') {
    const range = Math.max(...values) - Math.min(...values)
    return ask(ctx, L(`What is the range of ${values.map((v) => n(v).en).join(', ')}?`, `Was ist die Spannweite von ${values.map((v) => n(v).de).join(', ')}?`, `¿Cuál es el rango de ${values.map((v) => n(v).es).join(', ')}?`), { type: 'number' }, { kind: 'number', value: range }, [
      L('Greatest minus least.', 'Größter minus kleinster.', 'El mayor menos el menor.'),
      L(`${n(Math.max(...values)).en} − ${n(Math.min(...values)).en} = ${n(range).en}.`, `${n(Math.max(...values)).de} − ${n(Math.min(...values)).de} = ${n(range).de}.`, `${n(Math.max(...values)).es} − ${n(Math.min(...values)).es} = ${n(range).es}.`),
    ])
  }
  return ask(ctx, L(`What is the mean of ${values.map((v) => n(v).en).join(', ')}?`, `Was ist der Mittelwert von ${values.map((v) => n(v).de).join(', ')}?`, `¿Cuál es la media de ${values.map((v) => n(v).es).join(', ')}?`), { type: 'number' }, { kind: 'number', value: mean }, [
    L(`The numbers add to ${n(mean * values.length).en}.`, `Die Zahlen ergeben zusammen ${n(mean * values.length).de}.`, `Los números suman ${n(mean * values.length).es}.`),
    L(`Divide by ${n(values.length).en} to get ${n(mean).en}.`, `Teile durch ${n(values.length).de} und erhalte ${n(mean).de}.`, `Divide entre ${n(values.length).es} y obtén ${n(mean).es}.`),
  ])
}
