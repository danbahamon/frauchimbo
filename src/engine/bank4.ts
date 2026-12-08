import { gcd, lcm, roundHalfUp, roundTo } from '../lib/math'
import type { Localized } from '../lib/types'
import {
  ask,
  densUpTo,
  expression,
  frac,
  knobBool,
  knobFlag,
  knobNum,
  knobStr,
  L,
  n,
  scene,
  shuffleNotSorted,
  simplify,
  textChoice,
  type Ctx,
} from './shared'
import { avoidTie } from './ops'

const SYMMETRY: { shape: 'square' | 'rectangle' | 'triangle' | 'pentagon' | 'hexagon' | 'rhombus' | 'trapezoid' | 'parallelogram' | 'scalene'; lines: number }[] = [
  { shape: 'square', lines: 4 },
  { shape: 'rectangle', lines: 2 },
  { shape: 'triangle', lines: 3 },
  { shape: 'hexagon', lines: 6 },
  { shape: 'pentagon', lines: 5 },
  { shape: 'rhombus', lines: 2 },
  { shape: 'trapezoid', lines: 1 },
  { shape: 'parallelogram', lines: 0 },
  { shape: 'scalene', lines: 0 },
]

export function g4oaA(ctx: Ctx) {
  const top = knobNum(ctx, 'max', 15)
  const boxes = ctx.rng.int(4, 9)
  const each = ctx.rng.int(6, top)
  const extra = ctx.rng.int(8, top * 2)
  const total = boxes * each + extra
  if (ctx.mode === 'three' || knobFlag(ctx, 'remain')) {
    const people = ctx.rng.int(3, 8)
    const made = boxes * each
    const quotient = Math.floor(made / people)
    const remainder = made % people
    if (knobFlag(ctx, 'remain') && remainder !== 0) {
      return ask(
        ctx,
        L(
          `The bakery makes ${n(made).en} rolls and packs them into bags of ${n(people).en}. How many rolls are left over?`,
          `Die Bäckerei macht ${n(made).de} Brötchen und packt sie in Tüten zu ${n(people).de}. Wie viele Brötchen bleiben übrig?`,
          `La panadería hace ${n(made).es} panes y los empaca en bolsas de ${n(people).es}. ¿Cuántos panes sobran?`,
        ),
        { type: 'number' },
        { kind: 'number', value: remainder },
        [
          L(`${n(made).en} ÷ ${n(people).en} = ${n(quotient).en} remainder ${n(remainder).en}.`, `${n(made).de} ÷ ${n(people).de} = ${n(quotient).de} Rest ${n(remainder).de}.`, `${n(made).es} ÷ ${n(people).es} = ${n(quotient).es} residuo ${n(remainder).es}.`),
          L(`The leftover is the remainder, ${n(remainder).en}.`, `Der Rest ist ${n(remainder).de}.`, `Lo que sobra es el residuo, ${n(remainder).es}.`),
        ],
        scene('kitchen'),
      )
    }
    const sold = ctx.rng.int(5, 20)
    const left = made + extra - sold
    return ask(
      ctx,
      L(
        `Sol bakes ${n(boxes).en} trays of ${n(each).en} buns and ${n(extra).en} extra buns, then sells ${n(sold).en}. How many buns remain?`,
        `Sol backt ${n(boxes).de} Bleche mit je ${n(each).de} Brötchen und ${n(extra).de} extra, dann verkauft sie ${n(sold).de}. Wie viele bleiben?`,
        `Sol hornea ${n(boxes).es} charolas de ${n(each).es} panes y ${n(extra).es} extra, luego vende ${n(sold).es}. ¿Cuántos quedan?`,
      ),
      { type: 'number' },
      { kind: 'number', value: left },
      [
        L(`${n(boxes).en} × ${n(each).en} = ${n(made).en}.`, `${n(boxes).de} × ${n(each).de} = ${n(made).de}.`, `${n(boxes).es} × ${n(each).es} = ${n(made).es}.`),
        L(`${n(made).en} + ${n(extra).en} − ${n(sold).en} = ${n(left).en}.`, `${n(made).de} + ${n(extra).de} − ${n(sold).de} = ${n(left).de}.`, `${n(made).es} + ${n(extra).es} − ${n(sold).es} = ${n(left).es}.`),
      ],
      scene('kitchen'),
    )
  }
  const twoStories = [
    {
      en: `A garden has ${n(boxes).en} rows of ${n(each).en} tulips, plus ${n(extra).en} tulips by the gate. How many tulips are there?`,
      de: `Ein Garten hat ${n(boxes).de} Reihen mit je ${n(each).de} Tulpen und ${n(extra).de} Tulpen am Tor. Wie viele Tulpen sind es?`,
      es: `Un jardín tiene ${n(boxes).es} filas de ${n(each).es} tulipanes y ${n(extra).es} tulipanes junto a la puerta. ¿Cuántos tulipanes hay?`,
      tone: 'bay' as const,
    },
    {
      en: `A library unpacks ${n(boxes).en} boxes of ${n(each).en} books and ${n(extra).en} loose books on the cart. How many books in all?`,
      de: `Eine Bibliothek packt ${n(boxes).de} Kisten mit je ${n(each).de} Büchern und ${n(extra).de} einzelne Bücher aus. Wie viele Bücher sind es?`,
      es: `Una biblioteca abre ${n(boxes).es} cajas de ${n(each).es} libros y ${n(extra).es} libros sueltos. ¿Cuántos libros hay en total?`,
      tone: 'market' as const,
    },
    {
      en: `A classroom sets up ${n(boxes).en} tables with ${n(each).en} chairs each, plus ${n(extra).en} spare chairs along the wall. How many chairs?`,
      de: `Im Klassenzimmer stehen ${n(boxes).de} Tische mit je ${n(each).de} Stühlen und ${n(extra).de} Ersatzstühle an der Wand. Wie viele Stühle sind es?`,
      es: `Un salón tiene ${n(boxes).es} mesas con ${n(each).es} sillas cada una y ${n(extra).es} sillas extra. ¿Cuántas sillas hay?`,
      tone: 'sky' as const,
    },
  ]
  const ts = ctx.rng.pick(twoStories)
  return ask(
    ctx,
    L(ts.en, ts.de, ts.es),
    { type: 'number' },
    { kind: 'number', value: total },
    [
      L(`${n(boxes).en} × ${n(each).en} = ${n(boxes * each).en}.`, `${n(boxes).de} × ${n(each).de} = ${n(boxes * each).de}.`, `${n(boxes).es} × ${n(each).es} = ${n(boxes * each).es}.`),
      L(`${n(boxes * each).en} + ${n(extra).en} = ${n(total).en}.`, `${n(boxes * each).de} + ${n(extra).de} = ${n(total).de}.`, `${n(boxes * each).es} + ${n(extra).es} = ${n(total).es}.`),
    ],
    scene(ts.tone),
  )
}

export function g4oaB(ctx: Ctx) {
  const top = knobNum(ctx, 'max', 20)
  if (ctx.mode === 'gcf' || ctx.mode === 'lcm') {
    const a = ctx.rng.int(6, top - 2)
    const b = ctx.rng.int(6, top)
    const value = ctx.mode === 'gcf' ? gcd(a, b) : lcm(a, b)
    return ask(
      ctx,
      ctx.mode === 'gcf'
        ? L(`What is the greatest common factor of ${n(a).en} and ${n(b).en}?`, `Was ist der größte gemeinsame Faktor von ${n(a).de} und ${n(b).de}?`, `¿Cuál es el máximo común divisor de ${n(a).es} y ${n(b).es}?`)
        : L(`What is the least common multiple of ${n(a).en} and ${n(b).en}?`, `Was ist das kleinste gemeinsame Vielfache von ${n(a).de} und ${n(b).de}?`, `¿Cuál es el mínimo común múltiplo de ${n(a).es} y ${n(b).es}?`),
      { type: 'number' },
      { kind: 'number', value },
      ctx.mode === 'gcf'
        ? [
            L('List the factors of each number and keep the greatest one they share.', 'Liste die Faktoren jeder Zahl und behalte den größten gemeinsamen.', 'Lista los factores de cada número y quédate con el mayor que comparten.'),
            L(`The greatest common factor is ${n(value).en}.`, `Der größte gemeinsame Faktor ist ${n(value).de}.`, `El máximo común divisor es ${n(value).es}.`),
          ]
        : [
            L('List multiples of the larger number until one is also a multiple of the smaller.', 'Liste Vielfache der größeren Zahl, bis eines auch Vielfaches der kleineren ist.', 'Lista múltiplos del mayor hasta que uno también sea múltiplo del menor.'),
            L(`The least common multiple is ${n(value).en}.`, `Das kleinste gemeinsame Vielfache ist ${n(value).de}.`, `El mínimo común múltiplo es ${n(value).es}.`),
          ],
    )
  }
  const target = ctx.rng.int(12, top + 16)
  const factors: number[] = []
  for (let i = 2; i < target; i++) if (target % i === 0) factors.push(i)
  const good = factors[ctx.rng.int(0, factors.length - 1)] ?? 2
  if (ctx.mode === 'multiple') {
    const mult = good * ctx.rng.int(2, 5)
    const wrongs = [good + 1, good + 3, target + 1].filter((v) => v % good !== 0)
    const pack = textChoice(
      L(n(mult).en, n(mult).de, n(mult).es),
      wrongs.slice(0, 3).map((v) => L(n(v).en, n(v).de, n(v).es)),
      ctx.rng,
    )
    return ask(
      ctx,
      L(`Which number is a multiple of ${n(good).en}?`, `Welche Zahl ist ein Vielfaches von ${n(good).de}?`, `¿Cuál número es múltiplo de ${n(good).es}?`),
      { type: 'choice', options: pack.options },
      pack.answer,
      [
        L(`A multiple of ${n(good).en} divides evenly by ${n(good).en}.`, `Ein Vielfaches von ${n(good).de} lässt sich glatt durch ${n(good).de} teilen.`, `Un múltiplo de ${n(good).es} se divide exactamente entre ${n(good).es}.`),
        L(`${n(mult).en} ÷ ${n(good).en} = ${n(mult / good).en}.`, `${n(mult).de} ÷ ${n(good).de} = ${n(mult / good).de}.`, `${n(mult).es} ÷ ${n(good).es} = ${n(mult / good).es}.`),
      ],
    )
  }
  const wrongs: number[] = []
  while (wrongs.length < 3) {
    const candidate = ctx.rng.int(2, target)
    if (target % candidate !== 0 && !wrongs.includes(candidate)) wrongs.push(candidate)
  }
  const pack = textChoice(
    L(n(good).en, n(good).de, n(good).es),
    wrongs.map((v) => L(n(v).en, n(v).de, n(v).es)),
    ctx.rng,
  )
  return ask(
    ctx,
    L(`Which number is a factor of ${n(target).en}?`, `Welche Zahl ist ein Faktor von ${n(target).de}?`, `¿Cuál número es factor de ${n(target).es}?`),
    { type: 'choice', options: pack.options },
    pack.answer,
    [
      L(`${n(target).en} ÷ ${n(good).en} has no remainder.`, `${n(target).de} ÷ ${n(good).de} hat keinen Rest.`, `${n(target).es} ÷ ${n(good).es} no deja residuo.`),
      L(`So ${n(good).en} is a factor.`, `Also ist ${n(good).de} ein Faktor.`, `Entonces ${n(good).es} es un factor.`),
    ],
  )
}

export function g4oaC(ctx: Ctx) {
  const start = ctx.rng.int(3, 20)
  const step = ctx.rng.int(3, knobNum(ctx, 'jump', 12)) * (ctx.rng.chance(0.25) ? -1 : 1)
  const seq = [0, 1, 2, 3, 4].map((i) => start + i * step)
  if (ctx.mode === 'rule') {
    return ask(
      ctx,
      L(
        `The pattern starts at ${n(seq[0]).en} and continues ${seq.slice(0, 4).map((v) => n(v).en).join(', ')}. What is added each time? Use a negative number if the pattern falls.`,
        `Das Muster beginnt bei ${n(seq[0]).de} und geht weiter: ${seq.slice(0, 4).map((v) => n(v).de).join(', ')}. Was wird jedes Mal addiert? Nimm eine negative Zahl, wenn das Muster fällt.`,
        `El patrón empieza en ${n(seq[0]).es} y sigue ${seq.slice(0, 4).map((v) => n(v).es).join(', ')}. ¿Qué se suma cada vez? Usa un número negativo si el patrón baja.`,
      ),
      { type: 'number', allowNegative: true },
      { kind: 'number', value: step },
      [
        L(`Subtract a term from the next one: ${n(seq[1]).en} − ${n(seq[0]).en}.`, `Ziehe ein Glied vom nächsten ab: ${n(seq[1]).de} − ${n(seq[0]).de}.`, `Resta un término del siguiente: ${n(seq[1]).es} − ${n(seq[0]).es}.`),
        L(`The rule is ${step < 0 ? '' : '+'}${n(step).en}.`, `Die Regel ist ${step < 0 ? '' : '+'}${n(step).de}.`, `La regla es ${step < 0 ? '' : '+'}${n(step).es}.`),
      ],
    )
  }
  return ask(
    ctx,
    L(
      `${seq.slice(0, 4).map((v) => n(v).en).join(', ')}, … What is the next number?`,
      `${seq.slice(0, 4).map((v) => n(v).de).join(', ')}, … Welche Zahl kommt als Nächstes?`,
      `${seq.slice(0, 4).map((v) => n(v).es).join(', ')}, … ¿Qué número sigue?`,
    ),
    { type: 'number', allowNegative: true },
    { kind: 'number', value: seq[4] },
    [
      L(`The pattern changes by ${n(step).en} each time.`, `Das Muster ändert sich jedes Mal um ${n(step).de}.`, `El patrón cambia ${n(step).es} cada vez.`),
      L(`${n(seq[3]).en} + (${n(step).en}) = ${n(seq[4]).en}.`, `${n(seq[3]).de} + (${n(step).de}) = ${n(seq[4]).de}.`, `${n(seq[3]).es} + (${n(seq[3] ? step : step).es}) = ${n(seq[4]).es}.`),
    ],
  )
}

// Column names from the largest place down to the ones. A number with fewer places uses the last columns.
// Fifteen digits is the longest whole number that still fits in a safe integer (through the hundred trillions).
const PLACE_LONG = [
  L('Hundred trillions', 'Hundert Billionen', 'Cien billones'),
  L('Ten trillions', 'Zehn Billionen', 'Diez billones'),
  L('Trillions', 'Billionen', 'Billones'),
  L('Hundred billions', 'Hundert Milliarden', 'Cien mil millones'),
  L('Ten billions', 'Zehn Milliarden', 'Diez mil millones'),
  L('Billions', 'Milliarden', 'Mil millones'),
  L('Hundred millions', 'Hundert Millionen', 'Cien millones'),
  L('Ten millions', 'Zehn Millionen', 'Diez millones'),
  L('Millions', 'Millionen', 'Millones'),
  L('Hundred thousands', 'Hunderttausender', 'Centenas de millar'),
  L('Ten thousands', 'Zehntausender', 'Decenas de millar'),
  L('Thousands', 'Tausender', 'Millares'),
  L('Hundreds', 'Hunderter', 'Centenas'),
  L('Tens', 'Zehner', 'Decenas'),
  L('Ones', 'Einer', 'Unidades'),
]

export function placeColumns(count: number) {
  const width = Math.min(PLACE_LONG.length, Math.max(1, count))
  return PLACE_LONG.slice(PLACE_LONG.length - width)
}

const ROUND_PLACES = [
  10, 100, 1000, 10_000, 100_000,
  1_000_000, 10_000_000, 100_000_000,
  1_000_000_000, 10_000_000_000, 100_000_000_000,
  1_000_000_000_000, 10_000_000_000_000, 100_000_000_000_000,
]

function placesForDigits(count: number) {
  const limit = 10 ** (count - 1)
  const fitting = ROUND_PLACES.filter((place) => place <= limit)
  return fitting.length ? fitting : [10]
}

export function chosenRoundPlace(ctx: Ctx, count: number) {
  const fitting = placesForDigits(count)
  const requested = knobStr(ctx, 'place', 'any')
  if (requested === 'any') return ctx.rng.pick(fitting)
  const place = Number(requested)
  return fitting.includes(place) ? place : fitting[fitting.length - 1]
}

export function roundPhrase(place: number): Localized {
  const phrases: Record<number, Localized> = {
    10: L('the nearest ten', 'volle Zehner', 'la decena más cercana'),
    100: L('the nearest hundred', 'volle Hunderter', 'la centena más cercana'),
    1000: L('the nearest thousand', 'volle Tausender', 'el millar más cercano'),
    10000: L('the nearest ten thousand', 'volle Zehntausender', 'la decena de millar más cercana'),
    100000: L('the nearest hundred thousand', 'volle Hunderttausender', 'la centena de millar más cercana'),
    1000000: L('the nearest million', 'volle Millionen', 'el millón más cercano'),
    10000000: L('the nearest ten million', 'volle zehn Millionen', 'la decena de millón más cercana'),
    100000000: L('the nearest hundred million', 'volle hundert Millionen', 'la centena de millón más cercana'),
    1000000000: L('the nearest billion', 'volle Milliarden', 'los mil millones más cercanos'),
    10000000000: L('the nearest ten billion', 'volle zehn Milliarden', 'los diez mil millones más cercanos'),
    100000000000: L('the nearest hundred billion', 'volle hundert Milliarden', 'los cien mil millones más cercanos'),
    1000000000000: L('the nearest trillion', 'volle Billionen', 'el billón más cercano'),
    10000000000000: L('the nearest ten trillion', 'volle zehn Billionen', 'los diez billones más cercanos'),
    100000000000000: L('the nearest hundred trillion', 'volle hundert Billionen', 'los cien billones más cercanos'),
  }
  return phrases[place] ?? phrases[10]
}

export function g4nbtA(ctx: Ctx) {
  if (ctx.mode === 'line') {
    const scales = [
      { min: 0, step: 100 },
      { min: 0, step: 1000 },
      { min: 0, step: 10000 },
      { min: 0, step: 100000 },
      { min: ctx.rng.int(1, 8) * 10000, step: 1000 },
      { min: ctx.rng.int(1, 8) * 100000, step: 10000 },
    ]
    const sc = ctx.rng.pick(scales)
    const min = sc.min
    const step = sc.step
    const max = min + step * 10
    const tick = ctx.rng.int(1, 9)
    const target = min + tick * step
    if (ctx.rng.chance(0.5)) {
      return ask(
        ctx,
        L(
          `Place ${n(target).en} on the number line.`,
          `Markiere ${n(target).de} auf dem Zahlenstrahl.`,
          `Ubica ${n(target).es} en la recta numérica.`,
        ),
        { type: 'numberline', min, max, step },
        { kind: 'number', value: target },
        [
          L(
            `The line runs from ${n(min).en} to ${n(max).en} in 10 equal steps of ${n(step).en}.`,
            `Der Zahlenstrahl reicht von ${n(min).de} bis ${n(max).de} in 10 gleichen Schritten zu je ${n(step).de}.`,
            `La recta va de ${n(min).es} a ${n(max).es} en 10 pasos iguales de ${n(step).es}.`,
          ),
          L(
            `Count ${n(tick).en} steps from ${n(min).en} to reach ${n(target).en}.`,
            `Zähle ${n(tick).de} Schritte ab ${n(min).de}, um zu ${n(target).de} zu gelangen.`,
            `Cuenta ${n(tick).es} pasos desde ${n(min).es} para llegar a ${n(target).es}.`,
          ),
        ],
      )
    }
    const mid = min + 5 * step
    return ask(
      ctx,
      L(
        `Which number is marked with ? on the number line?`,
        `Welche Zahl ist mit ? auf dem Zahlenstrahl markiert?`,
        `¿Qué número está marcado con ? en la recta numérica?`,
      ),
      { type: 'number' },
      { kind: 'number', value: target },
      [
        L(
          `Each small tick is worth ${n(step).en}.`,
          `Jeder kleine Strich entspricht ${n(step).de}.`,
          `Cada marca pequeña vale ${n(step).es}.`,
        ),
        L(
          `${n(min).en} + ${n(tick).en} × ${n(step).en} = ${n(target).en}.`,
          `${n(min).de} + ${n(tick).de} × ${n(step).de} = ${n(target).de}.`,
          `${n(min).es} + ${n(tick).es} × ${n(step).es} = ${n(target).es}.`,
        ),
      ],
      {
        type: 'numberline',
        min,
        max,
        step,
        marks: [
          { at: min, label: n(min).de },
          { at: mid, label: n(mid).de },
          { at: max, label: n(max).de },
        ],
        point: target,
      },
    )
  }
  // The number has `count` places: 4 reaches the thousands, 15 reaches the hundred trillions.
  const count = Math.min(PLACE_LONG.length, Math.max(4, knobNum(ctx, 'digits', 5)))
  const digits = Array.from({ length: count }, (_, index) => ctx.rng.int(index === 0 ? 1 : 0, 9))
  const places = Array.from({ length: count }, (_, index) => 10 ** (count - 1 - index))
  const columns = placeColumns(count)
  const value = digits.reduce((sum, digit, index) => sum + digit * places[index], 0)
  if (ctx.mode === 'build') {
    return ask(
      ctx,
      L(`Build ${n(value).en} in the place-value chart.`, `Baue ${n(value).de} in der Stellenwerttafel.`, `Arma ${n(value).es} en el tablero de valor posicional.`),
      {
        type: 'digits',
        columns,
      },
      { kind: 'digits', digits },
      [
        L('Each column is worth ten times the column on its right.', 'Jede Spalte ist zehnmal so viel wert wie die Spalte rechts daneben.', 'Cada columna vale diez veces la columna a su derecha.'),
        L(`The digits of ${n(value).en} are ${digits.join(' ')}.`, `Die Ziffern von ${n(value).de} sind ${digits.join(' ')}.`, `Las cifras de ${n(value).es} son ${digits.join(' ')}.`),
      ],
    )
  }
  if (ctx.mode === 'round') {
    const place = chosenRoundPlace(ctx, count)
    const safe = avoidTie(value, place)
    const rounded = roundHalfUp(safe, place)
    const phrase = roundPhrase(place)
    return ask(
      ctx,
      L(`Round ${n(safe).en} to ${phrase.en}.`, `Runde ${n(safe).de} auf ${phrase.de}.`, `Redondea ${n(safe).es} a ${phrase.es}.`),
      { type: 'number' },
      { kind: 'number', value: rounded },
      [
        L('Find the place you are rounding to, then look one digit to the right.', 'Finde die Stelle, auf die du rundest, und schau eine Ziffer nach rechts.', 'Encuentra el lugar al que redondeas y mira una cifra a la derecha.'),
        L(`${n(safe).en} rounds to ${n(rounded).en}.`, `${n(safe).de} wird zu ${n(rounded).de}.`, `${n(safe).es} se redondea a ${n(rounded).es}.`),
      ],
    )
  }
  if (ctx.mode === 'times') {
    const index = ctx.rng.int(0, count - 2)
    const digit = digits[index] || 4
    const big = digit * places[index]
    const small = digit * places[index + 1]
    const times = places[index] / places[index + 1]
    return ask(
      ctx,
      L(
        `In ${n(big + small).en}, the ${n(digit).en} in the larger place is how many times the ${n(digit).en} in the smaller place?`,
        `In ${n(big + small).de}: Wie viel mal so viel ist die ${n(digit).de} an der größeren Stelle wert wie die ${n(digit).de} an der kleineren?`,
        `En ${n(big + small).es}, el ${n(digit).es} del lugar mayor vale cuántas veces el ${n(digit).es} del lugar menor?`,
      ),
      { type: 'number' },
      { kind: 'number', value: times },
      [
        L('A place is always 10 times the place on its right.', 'Eine Stelle ist immer 10-mal so viel wert wie die Stelle rechts.', 'Un lugar siempre vale 10 veces el lugar a su derecha.'),
        L(`${n(big).en} is ${n(times).en} times ${n(small).en}.`, `${n(big).de} ist ${n(times).de}-mal ${n(small).de}.`, `${n(big).es} es ${n(times).es} veces ${n(small).es}.`),
      ],
    )
  }
  const index = digits.findIndex((digit, i) => digit > 0 && i < count - 1)
  const use = index === -1 ? 0 : index
  return ask(
    ctx,
    L(
      `What is the value of the digit ${n(digits[use]).en} in ${n(value).en}?`,
      `Welchen Wert hat die Ziffer ${n(digits[use]).de} in ${n(value).de}?`,
      `¿Cuál es el valor de la cifra ${n(digits[use]).es} en ${n(value).es}?`,
    ),
    { type: 'number' },
    { kind: 'number', value: digits[use] * places[use] },
    [
      L('Value means the digit times its place.', 'Wert bedeutet die Ziffer mal ihre Stelle.', 'Valor significa la cifra por su lugar.'),
      L(`${n(digits[use]).en} × ${n(places[use]).en} = ${n(digits[use] * places[use]).en}.`, `${n(digits[use]).de} × ${n(places[use]).de} = ${n(digits[use] * places[use]).de}.`, `${n(digits[use]).es} × ${n(places[use]).es} = ${n(digits[use] * places[use]).es}.`),
    ],
  )
}

export function g4nbtB(ctx: Ctx) {
  const digits = Math.min(7, Math.max(2, knobNum(ctx, 'digits', 3)))
  const factorDigits = Math.min(3, Math.max(1, knobNum(ctx, 'factors', 1)))
  // Every number has exactly `digits` digits: 3 means 100 to 999.
  const lo = 10 ** (digits - 1)
  const hi = 10 ** digits - 1
  if (ctx.mode === 'mul') {
    const a = ctx.rng.int(lo, hi)
    const bLo = factorDigits === 1 ? 2 : 10 ** (factorDigits - 1)
    const bHi = Math.max(bLo, 10 ** factorDigits - 1)
    const b = ctx.rng.int(bLo, bHi)
    return ask(
      ctx,
      L('Find the product.', 'Bestimme das Produkt.', 'Halla el producto.'),
      { type: 'number' },
      { kind: 'number', value: a * b },
      [
        L(`Multiply ${n(a).en} by ${n(b).en}, ones first, and regroup tens as you go.`, `Multipliziere ${n(a).de} mit ${n(b).de}, zuerst die Einer, und bündle die Zehner dabei.`, `Multiplica ${n(a).es} por ${n(b).es}, primero las unidades, y reagrupa las decenas.`),
        L(`${n(a).en} × ${n(b).en} = ${n(a * b).en}.`, `${n(a).de} × ${n(b).de} = ${n(a * b).de}.`, `${n(a).es} × ${n(b).es} = ${n(a * b).es}.`),
      ],
      expression([{ t: 'v', value: a }, { t: 'op', v: '×' }, { t: 'v', value: b }]),
    )
  }
  if (ctx.mode === 'div') {
    const divisorCap = Math.max(2, Math.min(10 ** factorDigits - 1, Math.floor(hi / 2)))
    const divisorFloor = Math.min(divisorCap, factorDigits === 1 ? 2 : 10 ** (factorDigits - 1))
    const divisor = ctx.rng.int(Math.min(divisorFloor, divisorCap), divisorCap)
    // The dividend stays inside the chosen size, so a wide divisor shortens the quotient.
    const maxQ = Math.max(2, Math.floor(hi / divisor))
    const minQ = Math.min(maxQ, Math.max(2, Math.floor(lo / divisor)))
    const quotient = ctx.rng.int(minQ, maxQ)
    const remainder = knobFlag(ctx, 'remain') ? ctx.rng.int(1, divisor - 1) : 0
    const dividend = quotient * divisor + remainder
    if (remainder) {
      return ask(
        ctx,
        L('Divide. Enter the quotient and the remainder.', 'Dividiere. Gib Quotient und Rest ein.', 'Divide. Escribe el cociente y el residuo.'),
        {
          type: 'multi',
          fields: [
            { id: 'q', label: L('Quotient', 'Quotient', 'Cociente') },
            { id: 'r', label: L('Remainder', 'Rest', 'Residuo') },
          ],
        },
        { kind: 'multi', parts: { q: quotient, r: remainder } },
        [
          L(`${n(dividend).en} ÷ ${n(divisor).en} is ${n(quotient).en} groups, with ${n(remainder).en} left over.`, `${n(dividend).de} ÷ ${n(divisor).de} sind ${n(quotient).de} Gruppen, und ${n(remainder).de} bleiben übrig.`, `${n(dividend).es} ÷ ${n(divisor).es} son ${n(quotient).es} grupos, y sobran ${n(remainder).es}.`),
          L(`Check: ${n(quotient).en} × ${n(divisor).en} + ${n(remainder).en} = ${n(dividend).en}.`, `Probe: ${n(quotient).de} × ${n(divisor).de} + ${n(remainder).de} = ${n(dividend).de}.`, `Prueba: ${n(quotient).es} × ${n(divisor).es} + ${n(remainder).es} = ${n(dividend).es}.`),
        ],
        expression([{ t: 'v', value: dividend }, { t: 'op', v: '÷' }, { t: 'v', value: divisor }]),
      )
    }
    return ask(
      ctx,
      L('Find the quotient.', 'Bestimme den Quotienten.', 'Halla el cociente.'),
      { type: 'number' },
      { kind: 'number', value: quotient },
      [
        L(`How many groups of ${n(divisor).en} are in ${n(dividend).en}?`, `Wie viele Gruppen zu ${n(divisor).de} stecken in ${n(dividend).de}?`, `¿Cuántos grupos de ${n(divisor).es} hay en ${n(dividend).es}?`),
        L(`${n(dividend).en} ÷ ${n(divisor).en} = ${n(quotient).en}.`, `${n(dividend).de} ÷ ${n(divisor).de} = ${n(quotient).de}.`, `${n(dividend).es} ÷ ${n(divisor).es} = ${n(quotient).es}.`),
      ],
      expression([{ t: 'v', value: dividend }, { t: 'op', v: '÷' }, { t: 'v', value: divisor }]),
    )
  }
  let a = ctx.rng.int(lo, hi)
  let b = ctx.rng.int(lo, hi)
  while (b === a) b = ctx.rng.int(lo, hi)
  if (ctx.mode === 'sub' && b > a) [a, b] = [b, a]
  const value = ctx.mode === 'sub' ? a - b : a + b
  return ask(
    ctx,
    L(ctx.mode === 'sub' ? 'Find the difference.' : 'Find the sum.', ctx.mode === 'sub' ? 'Bestimme die Differenz.' : 'Bestimme die Summe.', ctx.mode === 'sub' ? 'Halla la diferencia.' : 'Halla la suma.'),
    { type: 'number' },
    { kind: 'number', value },
    [
      L('Align the places and work from the ones toward the left.', 'Richte die Stellen aus und arbeite von den Einern nach links.', 'Alinea los lugares y trabaja de las unidades hacia la izquierda.'),
      L(`${n(a).en} ${ctx.mode === 'sub' ? '−' : '+'} ${n(b).en} = ${n(value).en}.`, `${n(a).de} ${ctx.mode === 'sub' ? '−' : '+'} ${n(b).de} = ${n(value).de}.`, `${n(a).es} ${ctx.mode === 'sub' ? '−' : '+'} ${n(b).es} = ${n(value).es}.`),
    ],
    expression([{ t: 'v', value: a }, { t: 'op', v: ctx.mode === 'sub' ? '−' : '+' }, { t: 'v', value: b }]),
  )
}

function unlikePair(ctx: Ctx, cap = 12) {
  if (cap > 24) {
    const bigPool = [10, 20, 25, 30, 40, 50, 60, 80, 100].filter((d) => d <= cap)
    const d1 = ctx.rng.pick(bigPool.length >= 2 ? bigPool : [20, 40])
    let d2 = ctx.rng.pick(bigPool.length >= 2 ? bigPool : [50, 100])
    let guard = 0
    while (d2 === d1 && guard < 8) {
      d2 = ctx.rng.pick(bigPool.length >= 2 ? bigPool : [50, 100])
      guard += 1
    }
    const n1 = ctx.rng.int(2, Math.max(2, Math.floor(d1 * 0.45)))
    const approx = Math.max(1, Math.min(d2 - 1, Math.round((n1 / d1) * d2) + ctx.rng.pick([-2, -1, 1, 2])))
    return { d1, d2, n1, n2: approx }
  }
  const pool = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter((d) => d <= Math.max(6, cap))
  const d1 = ctx.rng.pick(pool)
  let d2 = ctx.rng.pick(pool)
  let guard = 0
  while (d2 === d1 && guard < 6) {
    d2 = ctx.rng.pick(pool)
    guard += 1
  }
  return { d1, d2, n1: ctx.rng.int(1, d1 - 1), n2: ctx.rng.int(1, d2 - 1) }
}

export function fractionQuestion(ctx: Ctx, numer: number, den: number, prompt: Localized, steps: Localized[], whole = 0, meta?: import('../lib/types').QuestionMeta) {
  const simple = knobFlag(ctx, 'simple')
  const [sn, sd] = simplify(whole ? whole * den + numer : numer, den)
  const shown = simple ? reducedMixed(sn, sd) : { whole, n: numer, d: den }
  const simplified = simple && (shown.whole !== whole || shown.n !== numer || shown.d !== den)
  const withForm = simplified
    ? [
        ...steps,
        L(
          `Simplest form: ${frac(shown.whole, shown.n, shown.d)}.`,
          `Kürzeste Form: ${frac(shown.whole, shown.n, shown.d)}.`,
          `Forma más simple: ${frac(shown.whole, shown.n, shown.d)}.`,
        ),
      ]
    : steps
  return ask(
    ctx,
    simple
      ? L(`${prompt.en} Give the answer in simplest form.`, `${prompt.de} Gib die Antwort in der kürzesten Form.`, `${prompt.es} Da la respuesta en su forma más simple.`)
      : prompt,
    { type: 'fraction', allowWhole: true, allowNegative: numer < 0 || whole < 0 },
    { kind: 'fraction', whole: shown.whole, n: shown.n, d: shown.d, simplified: simple },
    withForm,
    undefined,
    meta,
  )
}

export function reducedMixed(numer: number, den: number) {
  const sign = numer < 0 ? -1 : 1
  const abs = Math.abs(numer)
  const [n0, d0] = simplify(abs, den)
  const whole = Math.trunc(n0 / d0)
  const rest = n0 % d0
  return { whole: sign * whole, n: sign < 0 && whole === 0 ? -rest : rest, d: d0 }
}

export function g4nfA(ctx: Ctx) {
  const cap = knobNum(ctx, 'den', 6)
  const pool = densUpTo(Math.min(cap, 24))
  if (ctx.mode === 'expand') {
    const fCap = Math.max(2, Math.min(12, knobNum(ctx, 'factor', 3)))
    const k = fCap <= 4 ? ctx.rng.int(2, fCap) : ctx.rng.int(Math.max(4, fCap - 2), fCap)
    const d = cap > 24 ? ctx.rng.int(15, Math.min(95, cap)) : ctx.rng.int(5, Math.max(6, Math.min(20, cap)))
    let numer = ctx.rng.int(2, d - 1)
    for (let t = 0; t < 8 && gcd(numer, d) > 3; t++) numer = ctx.rng.int(2, d - 1)
    const en = numer * k
    const ed = d * k
    return ask(
      ctx,
      L(
        `Expand ${frac(0, numer, d)} by ${n(k).en}.`,
        `Erweitere ${frac(0, numer, d)} mit ${n(k).de}.`,
        `Amplifica ${frac(0, numer, d)} por ${n(k).es}.`,
      ),
      { type: 'fraction' },
      { kind: 'fraction', n: en, d: ed, exact: true },
      [
        L(`Multiply both numerator and denominator by ${n(k).en}.`, `Multipliziere Zähler und Nenner mit ${n(k).de}.`, `Multiplica numerador y denominador por ${n(k).es}.`),
        L(`${frac(0, numer, d)} = ${frac(0, en, ed)}.`, `${frac(0, numer, d)} = ${frac(0, en, ed)}.`, `${frac(0, numer, d)} = ${frac(0, en, ed)}.`),
      ],
      undefined,
      { kind: 'ka-expand', n: numer, d, factor: k },
    )
  }
  if (ctx.mode === 'line') {
    const families = [
      { common: 18, dens: [3, 6, 9] },
      { common: 12, dens: [3, 4, 6] },
      { common: 16, dens: [4, 8, 16] },
      { common: 20, dens: [4, 5, 10] },
    ]
    const fam = ctx.rng.pick(families)
    const picked: { n: number; d: number; val: number }[] = []
    let guard = 0
    while (picked.length < 3 && guard < 40) {
      const den = fam.dens[picked.length % fam.dens.length] ?? fam.dens[0]
      const num = ctx.rng.int(1, den - 1)
      const [sn, sd] = simplify(num, den)
      const val = sn / sd
      if (!picked.some((item) => Math.abs(item.val - val) < 1e-6)) {
        picked.push({ n: sn, d: sd, val })
      }
      guard += 1
    }
    const target = picked[0] ?? { n: 1, d: 2, val: 0.5 }
    const fracs = picked.map(({ n: num, d: den }) => ({ n: num, d: den }))
    const ticks = Math.round(target.val * fam.common)
    return ask(
      ctx,
      L(
        `Place ${frac(0, target.n, target.d)} on the number line (divided into ${n(fam.common).en} equal parts).`,
        `Trage ${frac(0, target.n, target.d)} auf dem Zahlenstrahl ein (in ${n(fam.common).de} gleiche Teile geteilt).`,
        `Ubica ${frac(0, target.n, target.d)} en la recta numérica (dividida en ${n(fam.common).es} partes iguales).`,
      ),
      { type: 'numberline', min: 0, max: 1, step: 1 / fam.common, fraction: true },
      { kind: 'number', value: target.val, tolerance: 0.001 },
      [
        L(
          `Rewrite ${frac(0, target.n, target.d)} with denominator ${n(fam.common).en}: ${frac(0, ticks, fam.common)}.`,
          `Erweitere ${frac(0, target.n, target.d)} auf den Nenner ${n(fam.common).de}: ${frac(0, ticks, fam.common)}.`,
          `Amplifica ${frac(0, target.n, target.d)} al denominador ${n(fam.common).es}: ${frac(0, ticks, fam.common)}.`,
        ),
        L(
          `Count ${n(ticks).en} tick${ticks === 1 ? '' : 's'} from 0.`,
          `Zähle ${n(ticks).de} Schritte von 0 nach rechts.`,
          `Cuenta ${n(ticks).es} marcas desde 0.`,
        ),
      ],
      undefined,
      { kind: 'ka-line', fracs, target: { n: target.n, d: target.d }, commonDen: fam.common },
    )
  }
  if (ctx.mode === 'order') {
    const count = Math.min(5, Math.max(3, knobNum(ctx, 'qty', 4)))
    const orderPool = pool.filter((den) => den <= 12)
    const usePool = orderPool.length >= 3 ? orderPool : pool
    const fracs: { num: number; den: number; value: number; id: string }[] = []
    let guard = 0
    while (fracs.length < count && guard < 60) {
      const den = ctx.rng.pick(usePool)
      const num = ctx.rng.int(1, den - 1)
      const [sn, sd] = simplify(num, den)
      const value = sn / sd
      if (!fracs.some((item) => Math.abs(item.value - value) < 1e-6)) {
        fracs.push({ num: sn, den: sd, value, id: `${sn}-${sd}-${ctx.rng.int(1, 9999)}` })
      }
      guard += 1
    }
    const sorted = [...fracs].sort((a, b) => a.value - b.value || a.den - b.den)
    const shownIds = shuffleNotSorted(
      fracs.map((item) => item.id),
      sorted.map((item) => item.id),
      ctx.rng,
    )
    const items = shownIds.map((id) => {
      const item = fracs.find((entry) => entry.id === id)!
      return { id, label: L(frac(0, item.num, item.den), frac(0, item.num, item.den), frac(0, item.num, item.den)) }
    })
    const shownFracs = shownIds.map((id) => {
      const item = fracs.find((entry) => entry.id === id)!
      return { n: item.num, d: item.den }
    })
    return ask(
      ctx,
      L('Order the fractions from least to greatest.', 'Ordne die Brüche vom kleinsten zum größten.', 'Ordena las fracciones de menor a mayor.'),
      { type: 'order', items },
      { kind: 'order', ids: sorted.map((item) => item.id) },
      [
        L('Rewrite them with a common denominator, or compare each with 1/2.', 'Schreibe sie mit einem gemeinsamen Nenner oder vergleiche jeden mit 1/2.', 'Reescríbelas con un denominador común, o compara cada una con 1/2.'),
        L(
          `Least to greatest: ${sorted.map((item) => frac(0, item.num, item.den)).join(', ')}.`,
          `Von klein nach groß: ${sorted.map((item) => frac(0, item.num, item.den)).join(', ')}.`,
          `De menor a mayor: ${sorted.map((item) => frac(0, item.num, item.den)).join(', ')}.`,
        ),
      ],
      undefined,
      { kind: 'ka-order', fracs: shownFracs },
    )
  }
  if (ctx.mode === 'compare') {
    const pair = unlikePair(ctx, cap)
    const left = pair.n1 / pair.d1
    const right = pair.n2 / pair.d2
    const sign = Math.abs(left - right) < 1e-9 ? '=' : left < right ? '<' : '>'
    return ask(
      ctx,
      L('Which sign belongs between them?', 'Welches Zeichen gehört dazwischen?', '¿Qué signo va en medio?'),
      {
        type: 'compare',
        left: L(frac(0, pair.n1, pair.d1), frac(0, pair.n1, pair.d1), frac(0, pair.n1, pair.d1)),
        right: L(frac(0, pair.n2, pair.d2), frac(0, pair.n2, pair.d2), frac(0, pair.n2, pair.d2)),
      },
      { kind: 'compare', sign },
      [
        L('A common denominator makes the numerators easy to compare.', 'Ein gemeinsamer Nenner macht die Zähler leicht vergleichbar.', 'Un denominador común vuelve fáciles de comparar los numeradores.'),
        L(`${frac(0, pair.n1, pair.d1)} ${sign} ${frac(0, pair.n2, pair.d2)}.`, `${frac(0, pair.n1, pair.d1)} ${sign} ${frac(0, pair.n2, pair.d2)}.`, `${frac(0, pair.n1, pair.d1)} ${sign} ${frac(0, pair.n2, pair.d2)}.`),
      ],
      undefined,
      { kind: 'ka-compare', n1: pair.n1, d1: pair.d1, n2: pair.n2, d2: pair.d2 },
    )
  }
  const baseDens = [3, 4, 5, 6, 7, 8, 9].filter((den) => den <= Math.max(4, cap))
  const d0 = ctx.rng.pick(baseDens.length ? baseDens : [4])
  const coprimes = Array.from({ length: d0 - 1 }, (_, i) => i + 1).filter((v) => gcd(v, d0) === 1)
  const numer0 = ctx.rng.pick(coprimes.length ? coprimes : [1])
  const fCap = Math.max(2, knobNum(ctx, 'factor', 4))
  const kLo = cap >= 50 ? Math.min(24, Math.max(10, fCap)) : 2
  const kHi = cap >= 50 ? Math.max(kLo, Math.min(48, Math.floor((cap * 2) / d0))) : Math.max(3, Math.min(14, fCap * 2))
  const k = ctx.rng.int(kLo, kHi)
  const shownN = numer0 * k
  const shownD = d0 * k
  return fractionQuestion(
    ctx,
    shownN,
    shownD,
    L(`Reduce ${frac(0, shownN, shownD)} as far as possible.`, `Kürze ${frac(0, shownN, shownD)} so weit wie möglich.`, `Simplifica ${frac(0, shownN, shownD)} al máximo.`),
    [
      L(`Divide the numerator and the denominator by ${n(k).en}.`, `Teile Zähler und Nenner durch ${n(k).de}.`, `Divide el numerador y el denominador entre ${n(k).es}.`),
      L(`${frac(0, shownN, shownD)} = ${frac(0, numer0, d0)}.`, `${frac(0, shownN, shownD)} = ${frac(0, numer0, d0)}.`, `${frac(0, shownN, shownD)} = ${frac(0, numer0, d0)}.`),
    ],
    0,
    { kind: 'ka-reduce', n: shownN, d: shownD },
  )
}

export function g4nfB(ctx: Ctx) {
  const cap = knobNum(ctx, 'den', 10)
  const bigPool = [24, 25, 28, 30, 32, 35, 36, 37, 40, 42, 45, 48, 50, 54, 56, 60].filter((item) => item <= cap)
  const denPool = cap > 24 && bigPool.length ? bigPool : densUpTo(cap).filter((item) => item >= 3)
  const d = ctx.rng.pick(denPool.length ? denPool : [4])
  if (ctx.mode === 'mulwhole') {
    const whole = ctx.rng.int(2, 6)
    const numer = ctx.rng.int(1, d - 1)
    const product = whole * numer
    return fractionQuestion(
      ctx,
      product,
      d,
      L(`What is ${n(whole).en} × ${frac(0, numer, d)}?`, `Wie viel ist ${n(whole).de} × ${frac(0, numer, d)}?`, `¿Cuánto es ${n(whole).es} × ${frac(0, numer, d)}?`),
      [
        L(`${n(whole).en} × ${frac(0, numer, d)} = ${frac(0, product, d)}.`, `${n(whole).de} × ${frac(0, numer, d)} = ${frac(0, product, d)}.`, `${n(whole).es} × ${frac(0, numer, d)} = ${frac(0, product, d)}.`),
        L('If the numerator is at least the denominator, you can rewrite it as a mixed number.', 'Ist der Zähler mindestens so groß wie der Nenner, kannst du eine gemischte Zahl schreiben.', 'Si el numerador es al menos el denominador, puedes escribir un número mixto.'),
      ],
    )
  }
  if (ctx.mode === 'mixed') {
    const whole = ctx.rng.int(1, 3)
    const numer = ctx.rng.int(1, d - 1)
    const addN = ctx.rng.int(1, d - 1)
    const totalN = whole * d + numer + addN
    return fractionQuestion(
      ctx,
      totalN,
      d,
      L(`What is ${frac(whole, numer, d)} + ${frac(0, addN, d)}?`, `Wie viel ist ${frac(whole, numer, d)} + ${frac(0, addN, d)}?`, `¿Cuánto es ${frac(whole, numer, d)} + ${frac(0, addN, d)}?`),
      [
        L('Add the fractional parts. If they reach a whole, carry it.', 'Addiere die Bruchanteile. Erreichen sie eine Ganze, übertrage sie.', 'Suma las partes fraccionarias. Si llegan a un entero, llévalo.'),
        L(`${frac(whole, numer, d)} + ${frac(0, addN, d)} = ${frac(0, totalN, d)}.`, `${frac(whole, numer, d)} + ${frac(0, addN, d)} = ${frac(0, totalN, d)}.`, `${frac(whole, numer, d)} + ${frac(0, addN, d)} = ${frac(0, totalN, d)}.`),
      ],
    )
  }
  const allowImproper = knobFlag(ctx, 'improper')
  let a = allowImproper && ctx.mode === 'add' ? ctx.rng.int(d + 2, d + Math.min(20, d - 1)) : ctx.rng.int(1, d - 1)
  let b = ctx.rng.int(1, d - 1)
  if (ctx.mode === 'sub') {
    if (d >= 12 && knobFlag(ctx, 'simple')) {
      const divs = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter((k) => d % k === 0 && k < d)
      if (divs.length) {
        const step = ctx.rng.pick(divs)
        const diff = step * ctx.rng.int(1, Math.max(1, Math.floor((d - 2) / step) - 1))
        const right = ctx.rng.int(2, Math.max(2, d - diff - 1))
        a = right + diff
        b = right
      }
    }
    const left = Math.max(a, b)
    const right = Math.min(a, b) === left ? Math.max(1, left - 1) : Math.min(a, b)
    return fractionQuestion(
      ctx,
      left - right,
      d,
      L(`What is ${frac(0, left, d)} − ${frac(0, right, d)}?`, `Wie viel ist ${frac(0, left, d)} − ${frac(0, right, d)}?`, `¿Cuánto es ${frac(0, left, d)} − ${frac(0, right, d)}?`),
      [
        L('The denominators already match, so subtract the numerators.', 'Die Nenner stimmen schon, also subtrahiere die Zähler.', 'Los denominadores ya coinciden, así que resta los numeradores.'),
        L(`${frac(0, left, d)} − ${frac(0, right, d)} = ${frac(0, left - right, d)}.`, `${frac(0, left, d)} − ${frac(0, right, d)} = ${frac(0, left - right, d)}.`, `${frac(0, left, d)} − ${frac(0, right, d)} = ${frac(0, left - right, d)}.`),
      ],
      0,
      { kind: 'ka-frac-op', n1: left, d1: d, n2: right, d2: d, op: '-' },
    )
  }
  return fractionQuestion(
    ctx,
    a + b,
    d,
    L(`What is ${frac(0, a, d)} + ${frac(0, b, d)}?`, `Wie viel ist ${frac(0, a, d)} + ${frac(0, b, d)}?`, `¿Cuánto es ${frac(0, a, d)} + ${frac(0, b, d)}?`),
    [
      L('Same denominator: add the numerators and keep the denominator.', 'Gleicher Nenner: addiere die Zähler und behalte den Nenner.', 'Mismo denominador: suma los numeradores y conserva el denominador.'),
      L(`${frac(0, a, d)} + ${frac(0, b, d)} = ${frac(0, a + b, d)}.`, `${frac(0, a, d)} + ${frac(0, b, d)} = ${frac(0, a + b, d)}.`, `${frac(0, a, d)} + ${frac(0, b, d)} = ${frac(0, a + b, d)}.`),
    ],
    0,
    { kind: 'ka-frac-op', n1: a, d1: d, n2: b, d2: d, op: '+' },
  )
}

export function g4nfC(ctx: Ctx) {
  const hundred = knobBool(ctx, 'hundredths', ctx.difficulty >= 3)
  const cells = hundred ? 100 : 10
  const count = ctx.rng.int(1, hundred ? 40 : 9)
  const value = count / cells
  const digits = hundred ? 2 : 1
  if (ctx.mode === 'shade') {
    const target = hundred ? ctx.rng.int(5, 40) : ctx.rng.int(1, 9)
    return ask(
      ctx,
      L(
        `Shade ${n(target / cells, digits).en} of the grid.`,
        `Färbe ${n(target / cells, digits).de} des Gitters.`,
        `Sombrea ${n(target / cells, digits).es} de la cuadrícula.`,
      ),
      { type: 'shade', rows: hundred ? 10 : 1, cols: hundred ? 10 : 10 },
      { kind: 'shade', count: target },
      [
        L(hundred ? 'Each small square is one hundredth.' : 'Each part is one tenth.', hundred ? 'Jedes kleine Quadrat ist ein Hundertstel.' : 'Jedes Teil ist ein Zehntel.', hundred ? 'Cada cuadradito es un centésimo.' : 'Cada parte es un décimo.'),
        L(`Shade ${n(target).en} parts.`, `Färbe ${n(target).de} Teile.`, `Sombrea ${n(target).es} partes.`),
      ],
    )
  }
  if (ctx.mode === 'compare') {
    const a = ctx.rng.int(1, 40) / (ctx.rng.chance(0.5) ? 10 : 100)
    let b = ctx.rng.int(1, 40) / (ctx.rng.chance(0.5) ? 10 : 100)
    if (a === b) b += 0.1
    const ar = roundTo(a, 2)
    const br = roundTo(b, 2)
    const sign = ar === br ? '=' : ar < br ? '<' : '>'
    return ask(
      ctx,
      L('Which sign is true?', 'Welches Zeichen stimmt?', '¿Qué signo es cierto?'),
      {
        type: 'compare',
        left: n(ar, 2),
        right: n(br, 2),
      },
      { kind: 'compare', sign },
      [
        L('Line up the decimal points and compare tenths before hundredths.', 'Richte die Kommas aus und vergleiche zuerst die Zehntel, dann die Hundertstel.', 'Alinea los puntos decimales y compara décimos antes que centésimos.'),
        L(`${n(ar, 2).en} ${sign} ${n(br, 2).en}.`, `${n(ar, 2).de} ${sign} ${n(br, 2).de}.`, `${n(ar, 2).es} ${sign} ${n(br, 2).es}.`),
      ],
    )
  }
  return ask(
    ctx,
    L('Write the shaded amount as a decimal.', 'Schreibe die gefärbte Menge als Dezimalzahl.', 'Escribe la cantidad sombreada como decimal.'),
    { type: 'number', allowDecimal: true },
    { kind: 'number', value, tolerance: 0.001 },
    [
      L(hundred ? `There are ${n(count).en} hundredths.` : `There are ${n(count).en} tenths.`, hundred ? `Es sind ${n(count).de} Hundertstel.` : `Es sind ${n(count).de} Zehntel.`, hundred ? `Hay ${n(count).es} centésimos.` : `Hay ${n(count).es} décimos.`),
      L(`As a decimal, that is ${n(value, digits).en}.`, `Als Dezimalzahl ist das ${n(value, digits).de}.`, `Como decimal, eso es ${n(value, digits).es}.`),
    ],
    { type: 'grid', rows: hundred ? 10 : 1, cols: hundred ? 10 : 10, shaded: count },
  )
}

const CONVERSIONS: { mode: string; from: Localized; to: Localized; factor: number; up: boolean }[] = [
  { mode: 'metric', from: L('kilometers', 'Kilometer', 'kilómetros'), to: L('meters', 'Meter', 'metros'), factor: 1000, up: true },
  { mode: 'metric', from: L('meters', 'Meter', 'metros'), to: L('centimeters', 'Zentimeter', 'centímetros'), factor: 100, up: true },
  { mode: 'metric', from: L('kilograms', 'Kilogramm', 'kilogramos'), to: L('grams', 'Gramm', 'gramos'), factor: 1000, up: true },
  { mode: 'metric', from: L('liters', 'Liter', 'litros'), to: L('milliliters', 'Milliliter', 'mililitros'), factor: 1000, up: true },
  { mode: 'time', from: L('hours', 'Stunden', 'horas'), to: L('minutes', 'Minuten', 'minutos'), factor: 60, up: true },
  { mode: 'time', from: L('minutes', 'Minuten', 'minutos'), to: L('seconds', 'Sekunden', 'segundos'), factor: 60, up: true },
  { mode: 'custom', from: L('feet', 'Fuß', 'pies'), to: L('inches', 'Zoll', 'pulgadas'), factor: 12, up: true },
  { mode: 'custom', from: L('pounds', 'Pfund', 'libras'), to: L('ounces', 'Unzen', 'onzas'), factor: 16, up: true },
  { mode: 'custom', from: L('yards', 'Yards', 'yardas'), to: L('feet', 'Fuß', 'pies'), factor: 3, up: true },
]

export function g4mdA(ctx: Ctx) {
  const pool = CONVERSIONS.filter((item) => item.mode === (ctx.mode || 'metric'))
  const row = ctx.rng.pick(pool.length ? pool : CONVERSIONS)
  const count = ctx.rng.int(2, knobNum(ctx, 'max', 8))
  return ask(
    ctx,
    L(
      `How many ${row.to.en} are in ${n(count).en} ${row.from.en}?`,
      `Wie viele ${row.to.de} sind ${n(count).de} ${row.from.de}?`,
      `¿Cuántos ${row.to.es} hay en ${n(count).es} ${row.from.es}?`,
    ),
    { type: 'number' },
    { kind: 'number', value: count * row.factor },
    [
      L(`One ${row.from.en.replace(/s$/, '')} is ${n(row.factor).en} ${row.to.en}.`, `Ein ${row.from.de} entspricht ${n(row.factor).de} ${row.to.de}.`, `Un ${row.from.es.replace(/s$/, '')} equivale a ${n(row.factor).es} ${row.to.es}.`),
      L(`${n(count).en} × ${n(row.factor).en} = ${n(count * row.factor).en}.`, `${n(count).de} × ${n(row.factor).de} = ${n(count * row.factor).de}.`, `${n(count).es} × ${n(row.factor).es} = ${n(count * row.factor).es}.`),
    ],
  )
}

export function g4mdB(ctx: Ctx) {
  const labels = ['1/4', '2/4', '3/4', '1']
  const hi = Math.max(2, knobNum(ctx, 'qty', 4))
  const counts = [ctx.rng.int(0, hi), ctx.rng.int(1, hi + 1), ctx.rng.int(0, hi), ctx.rng.int(1, Math.max(2, hi - 1))]
  const index = ctx.rng.int(0, 3)
  if (ctx.mode === 'sum') {
    const values = [0.25, 0.5, 0.75, 1]
    const total = roundTo(counts.reduce((sum, count, i) => sum + count * values[i], 0), 2)
    return ask(
      ctx,
      L('Each mark is one measurement in inches. What is the total length?', 'Jede Marke ist eine Messung in Zoll. Wie lang ist die Summe?', 'Cada marca es una medida en pulgadas. ¿Cuál es la longitud total?'),
      { type: 'number', allowDecimal: true },
      { kind: 'number', value: total, tolerance: 0.001 },
      [
        L('Multiply each value by how many marks sit on it, then add.', 'Multipliziere jeden Wert mit der Anzahl der Marken und addiere.', 'Multiplica cada valor por cuántas marcas tiene y suma.'),
        L(`The total is ${n(total, 2).en} inches.`, `Die Summe ist ${n(total, 2).de} Zoll.`, `El total es ${n(total, 2).es} pulgadas.`),
      ],
      { type: 'dots', labels, counts },
    )
  }
  return ask(
    ctx,
    L(`How many measurements are at ${labels[index]}?`, `Wie viele Messungen liegen bei ${labels[index]}?`, `¿Cuántas medidas hay en ${labels[index]}?`),
    { type: 'number' },
    { kind: 'number', value: counts[index] },
    [
      L('Count the dots stacked above that label.', 'Zähle die Punkte über dieser Beschriftung.', 'Cuenta los puntos apilados sobre esa etiqueta.'),
      L(`There are ${n(counts[index]).en}.`, `Es sind ${n(counts[index]).de}.`, `Hay ${n(counts[index]).es}.`),
    ],
    { type: 'dots', labels, counts },
  )
}

export function g4mdC(ctx: Ctx) {
  if (ctx.mode === 'make') {
    const degrees = ctx.rng.int(2, 17) * 10
    return ask(
      ctx,
      L(`Build a ${n(degrees).en}° angle.`, `Baue einen Winkel von ${n(degrees).de}°.`, `Construye un ángulo de ${n(degrees).es}°.`),
      { type: 'angle' },
      { kind: 'angle', degrees, tolerance: 0 },
      [
        L('One ray stays on zero. Open the other ray until the measure matches.', 'Ein Strahl bleibt auf null. Öffne den anderen, bis das Maß stimmt.', 'Un rayo se queda en cero. Abre el otro hasta que la medida coincida.'),
        L(`${n(degrees).en}° is the opening you want.`, `${n(degrees).de}° ist die gewünschte Öffnung.`, `${n(degrees).es}° es la abertura que buscas.`),
      ],
    )
  }
  if (ctx.mode === 'missing') {
    const straight = ctx.rng.chance(0.5)
    const whole = straight ? 180 : 90
    const known = ctx.rng.int(15, whole - 15)
    const missing = whole - known
    return ask(
      ctx,
      straight
        ? L(`Two angles form a straight line. One measures ${n(known).en}°. What is the other?`, `Zwei Winkel bilden eine Gerade. Einer misst ${n(known).de}°. Wie groß ist der andere?`, `Dos ángulos forman una línea recta. Uno mide ${n(known).es}°. ¿Cuánto mide el otro?`)
        : L(`Two angles are complementary. One measures ${n(known).en}°. What is the other?`, `Zwei Winkel ergänzen sich zu 90°. Einer misst ${n(known).de}°. Wie groß ist der andere?`, `Dos ángulos son complementarios. Uno mide ${n(known).es}°. ¿Cuánto mide el otro?`),
      { type: 'number' },
      { kind: 'number', value: missing },
      [
        L(straight ? 'A straight angle measures 180°.' : 'Complementary angles add to 90°.', straight ? 'Ein gestreckter Winkel misst 180°.' : 'Komplementärwinkel ergeben zusammen 90°.', straight ? 'Un ángulo llano mide 180°.' : 'Los ángulos complementarios suman 90°.'),
        L(`${n(whole).en} − ${n(known).en} = ${n(missing).en}.`, `${n(whole).de} − ${n(known).de} = ${n(missing).de}.`, `${n(whole).es} − ${n(known).es} = ${n(missing).es}.`),
      ],
      { type: 'angle', degrees: known },
    )
  }
  if (ctx.mode === 'read') {
    const degrees = 10 + ctx.rng.int(0, 16) * 10
    return ask(
      ctx,
      L('Read the angle on the protractor.', 'Lies den Winkel am Winkelmesser ab.', 'Lee el ángulo en el transportador.'),
      { type: 'number' },
      { kind: 'number', value: degrees },
      [
        L('Start at 0 on the baseline and follow the ray to the numbered tick.', 'Beginne bei 0 auf der Grundlinie und folge dem Strahl zur beschrifteten Marke.', 'Empieza en 0 sobre la base y sigue el rayo hasta la marca numerada.'),
        L(`The ray lands on ${n(degrees).en}°.`, `Der Strahl trifft ${n(degrees).de}°.`, `El rayo cae en ${n(degrees).es}°.`),
      ],
      { type: 'protractor', degrees },
    )
  }
  const degrees = ctx.rng.pick([30, 55, 90, 120, 180])
  const name = degrees < 90 ? 'acute' : degrees === 90 ? 'right' : degrees < 180 ? 'obtuse' : 'straight'
  const labels: Record<string, Localized> = {
    acute: L('acute', 'spitz', 'agudo'),
    right: L('right', 'recht', 'recto'),
    obtuse: L('obtuse', 'stumpf', 'obtuso'),
    straight: L('straight', 'gestreckt', 'llano'),
  }
  const pack = textChoice(
    labels[name],
    Object.entries(labels).filter(([key]) => key !== name).map(([, label]) => label),
    ctx.rng,
  )
  return ask(
    ctx,
    L('What kind of angle is this?', 'Welche Art von Winkel ist das?', '¿Qué tipo de ángulo es este?'),
    { type: 'choice', options: pack.options },
    pack.answer,
    [
      L('Right is exactly 90°. Acute is smaller. Obtuse is between 90° and 180°. Straight is 180°.', 'Recht ist genau 90°. Spitz ist kleiner. Stumpf liegt zwischen 90° und 180°. Gestreckt ist 180°.', 'Recto es exactamente 90°. Agudo es menor. Obtuso está entre 90° y 180°. Llano es 180°.'),
      L(`This opening is ${labels[name].en}.`, `Diese Öffnung ist ${labels[name].de}.`, `Esta abertura es ${labels[name].es}.`),
    ],
    { type: 'angle', degrees },
  )
}

export function g4g(ctx: Ctx) {
  if (ctx.mode === 'lines') {
    const angle = ctx.rng.pick([-28, -18, -10, 0, 12, 22, 32])
    if (ctx.rng.chance(0.5)) {
      const labels = ctx.rng.pick<[string, string]>([['A', 'B'], ['C', 'D'], ['P', 'Q'], ['M', 'N']])
      const kind = ctx.rng.pick<'line' | 'segment' | 'ray'>(['line', 'segment', 'ray'])
      const opts = {
        line: L('Line (Gerade)', 'Gerade', 'Recta'),
        segment: L('Line segment (Strecke)', 'Strecke', 'Segmento'),
        ray: L('Ray (Strahl / Halbgerade)', 'Strahl (Halbgerade)', 'Rayo (semirrecta)'),
      }
      const wrongs = (['line', 'segment', 'ray'] as const).filter((k) => k !== kind).map((k) => opts[k])
      const pack = textChoice(opts[kind], wrongs, ctx.rng)
      const explain = {
        line: L('A line continues infinitely in both directions (no endpoints).', 'Eine Gerade hat weder Anfangs- noch Endpunkt und geht in beide Richtungen unendlich weiter.', 'Una recta continúa sin fin en ambas direcciones (sin extremos).'),
        segment: L('A line segment has two clear endpoints and a measurable length.', 'Eine Strecke hat genau zwei Endpunkte und eine messbare Länge.', 'Un segmento tiene dos extremos definidos y una longitud medible.'),
        ray: L('A ray starts at one endpoint and continues infinitely in one direction.', 'Ein Strahl hat einen Anfangspunkt und geht in eine Richtung unendlich weiter.', 'Un rayo empieza en un extremo y continúa sin fin en una dirección.'),
      }
      return ask(
        ctx,
        L('What geometric object is shown?', 'Welches geometrische Objekt ist hier dargestellt?', '¿Qué objeto geométrico se muestra?'),
        { type: 'choice', options: pack.options },
        pack.answer,
        [explain[kind]],
        { type: 'geo', kind, angle, labels },
      )
    }
    const labels = ctx.rng.pick<[string, string]>([['g', 'h'], ['a', 'b'], ['k', 'm'], ['r', 's']])
    const kind = ctx.rng.pick<'parallel' | 'perpendicular' | 'intersecting'>(['parallel', 'perpendicular', 'intersecting'])
    const opts = {
      parallel: L('Parallel (g ∥ h)', 'Parallel (∥)', 'Paralelas (∥)'),
      perpendicular: L('Perpendicular (90°, ⊥)', 'Senkrecht (90°, ⊥)', 'Perpendiculares (90°, ⊥)'),
      intersecting: L('Intersecting, not perpendicular', 'Schneidend, aber nicht senkrecht', 'Secantes, no perpendiculares'),
    }
    const wrongs = (['parallel', 'perpendicular', 'intersecting'] as const).filter((k) => k !== kind).map((k) => opts[k])
    const pack = textChoice(opts[kind], wrongs, ctx.rng)
    const explain = {
      parallel: L('Parallel lines always keep the same distance and never meet.', 'Parallele Geraden haben überall denselben Abstand und schneiden sich nie.', 'Las rectas paralelas mantienen siempre la misma distancia y nunca se cruzan.'),
      perpendicular: L('Perpendicular lines meet at a right angle (90°).', 'Senkrechte Geraden schneiden sich im rechten Winkel (90°).', 'Las rectas perpendiculares se cruzan formando un ángulo recto (90°).'),
      intersecting: L('These lines cross, but not at a 90° right angle.', 'Diese Geraden schneiden sich, aber nicht im 90°-Winkel.', 'Estas rectas se cruzan, pero no en un ángulo recto de 90°.'),
    }
    return ask(
      ctx,
      L(
        `How are lines ${labels[0]} and ${labels[1]} positioned relative to each other?`,
        `Wie liegen die Geraden ${labels[0]} und ${labels[1]} zueinander?`,
        `¿Cómo están ubicadas las rectas ${labels[0]} y ${labels[1]} entre sí?`,
      ),
      { type: 'choice', options: pack.options },
      pack.answer,
      [explain[kind]],
      { type: 'geo', kind, angle, labels },
    )
  }
  if (ctx.mode === 'parallel') {
    const sides = Math.min(6, Math.max(3, knobNum(ctx, 'sides', 4)))
    const copies = Math.max(1, knobNum(ctx, 'qty', 1))
    const extra = knobBool(ctx, 'twist', false) ? 1 : 0
    const each = sides === 4 ? 1 : 0
    const total = each * copies + extra
    const shape = sides <= 3 ? 'triangle' as const : sides === 5 ? 'pentagon' as const : sides >= 6 ? 'hexagon' as const : 'trapezoid' as const
    return ask(
      ctx,
      extra
        ? L(`There are ${n(copies).en} of these figures, and one extra pair of parallel sides is drawn beside them. How many pairs are there in all?`, `Es gibt ${n(copies).de} dieser Figuren, und ein extra Paar paralleler Seiten wird daneben gezeichnet. Wie viele Paare sind es zusammen?`, `Hay ${n(copies).es} de estas figuras y se dibuja un par extra de lados paralelos al lado. ¿Cuántos pares hay en total?`)
        : L(`There are ${n(copies).en} of these figures. How many pairs of parallel sides are there in all?`, `Es gibt ${n(copies).de} dieser Figuren. Wie viele Paare paralleler Seiten sind es zusammen?`, `Hay ${n(copies).es} de estas figuras. ¿Cuántos pares de lados paralelos hay en total?`),
      { type: 'number' },
      { kind: 'number', value: total },
      [
        L(each ? 'A trapezoid has exactly one pair of parallel sides.' : 'This figure has no parallel sides.', each ? 'Ein Trapez hat genau ein Paar paralleler Seiten.' : 'Diese Figur hat keine parallelen Seiten.', each ? 'Un trapecio tiene exactamente un par de lados paralelos.' : 'Esta figura no tiene lados paralelos.'),
        L(`${n(copies).en} × ${n(each).en}${extra ? ' + 1' : ''} = ${n(total).en}.`, `${n(copies).de} × ${n(each).de}${extra ? ' + 1' : ''} = ${n(total).de}.`, `${n(copies).es} × ${n(each).es}${extra ? ' + 1' : ''} = ${n(total).es}.`),
      ],
      { type: 'shape', shape },
    )
  }
  if (ctx.mode === 'classify') {
    const sides = Math.min(6, Math.max(3, knobNum(ctx, 'sides', 4)))
    const correct = sides === 3 ? L('triangle', 'Dreieck', 'triángulo') : sides === 5 ? L('pentagon', 'Fünfeck', 'pentágono') : sides === 6 ? L('hexagon', 'Sechseck', 'hexágono') : L('rectangle', 'Rechteck', 'rectángulo')
    const pack = textChoice(
      correct,
      [
        L('rectangle', 'Rechteck', 'rectángulo'),
        L('triangle', 'Dreieck', 'triángulo'),
        L('pentagon', 'Fünfeck', 'pentágono'),
        L('hexagon', 'Sechseck', 'hexágono'),
        L('A shape with no right angles', 'Eine Figur ohne rechte Winkel', 'Una figura sin ángulos rectos'),
      ].filter((item) => item.en !== correct.en).slice(0, Math.max(2, Math.min(3, knobNum(ctx, 'qty', 3)))),
      ctx.rng,
    )
    return ask(
      ctx,
      sides === 4
        ? L('Which figure has four right angles?', 'Welche Figur hat vier rechte Winkel?', '¿Cuál figura tiene cuatro ángulos rectos?')
        : L(`Which figure has ${n(sides).en} sides?`, `Welche Figur hat ${n(sides).de} Seiten?`, `¿Cuál figura tiene ${n(sides).es} lados?`),
      { type: 'choice', options: pack.options },
      pack.answer,
      sides === 4
        ? [
            L('A rectangle’s corners are all right angles.', 'Die Ecken eines Rechtecks sind alle rechte Winkel.', 'Las esquinas de un rectángulo son todos ángulos rectos.'),
            L('A square is a special rectangle, and it also qualifies.', 'Ein Quadrat ist ein besonderes Rechteck und zählt ebenfalls.', 'Un cuadrado es un rectángulo especial y también cuenta.'),
          ]
        : [
            L(`Count the sides. The figure has ${n(sides).en}.`, `Zähle die Seiten. Die Figur hat ${n(sides).de}.`, `Cuenta los lados. La figura tiene ${n(sides).es}.`),
            L(`The name is ${correct.en}.`, `Der Name ist ${correct.de}.`, `El nombre es ${correct.es}.`),
          ],
    )
  }
  const pool = knobBool(ctx, 'allShapes', ctx.difficulty >= 3) ? SYMMETRY : SYMMETRY.slice(0, 4)
  const want = knobNum(ctx, 'sides', 4)
  const ranked = [...pool].sort((a, b) => Math.abs(a.lines - want) - Math.abs(b.lines - want))
  const slot = Math.min(ranked.length - 1, Math.max(0, knobNum(ctx, 'qty', 1) - 1))
  const item = knobBool(ctx, 'twist', false) ? ranked[ranked.length - 1 - slot] ?? ranked[0] : ranked[slot] ?? ctx.rng.pick(pool)
  return ask(
    ctx,
    L('How many lines of symmetry does this figure have?', 'Wie viele Symmetrieachsen hat diese Figur?', '¿Cuántos ejes de simetría tiene esta figura?'),
    { type: 'number' },
    { kind: 'number', value: item.lines },
    [
      L('A line of symmetry folds the figure onto itself.', 'Eine Symmetrieachse faltet die Figur auf sich selbst.', 'Un eje de simetría dobla la figura sobre sí misma.'),
      L(`This figure has ${n(item.lines).en} line${item.lines === 1 ? '' : 's'} of symmetry.`, `Diese Figur hat ${n(item.lines).de} Symmetrieachse${item.lines === 1 ? '' : 'n'}.`, `Esta figura tiene ${n(item.lines).es} eje${item.lines === 1 ? '' : 's'} de simetría.`),
    ],
    { type: 'shape', shape: item.shape },
  )
}

