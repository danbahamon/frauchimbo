import { roundHalfUp, roundTo } from '../lib/math'
import { ask, densUpTo, expression, frac, knobBool, knobFlag, knobNum, knobStr, L, n, scene, shuffleNotSorted, textChoice, type Ctx } from './shared'
import type { Localized } from '../lib/types'
import { fractionQuestion, chosenRoundPlace, g4mdA, g4nbtB, placeColumns, reducedMixed, roundPhrase } from './bank4'
import { avoidTie } from './ops'

function span(ctx: Ctx, lo: number, hi: number) {
  const low = Math.min(lo, hi)
  const high = Math.max(lo, hi)
  return ctx.rng.int(low, high)
}

function exprText(pieces: Array<{ t: 'v'; value: number } | { t: 'op'; v: string }>) {
  const text = (loc: 'en' | 'de' | 'es') => pieces.map((piece) => (piece.t === 'v' ? n(piece.value)[loc] : piece.v)).join(' ')
  return L(text('en'), text('de'), text('es'))
}

export function g5oaA(ctx: Ctx) {
  const top = Math.max(4, Math.round(knobNum(ctx, 'max', 12) * (0.55 + knobNum(ctx, 'qty', 3) / 8)))
  const shape = knobStr(ctx, 'shape', 'sumprod')
  const cCap = Math.max(2, Math.min(top, shape === 'three' ? 15 : top))
  const a = span(ctx, 2, top)
  const b = span(ctx, 2, top)
  const c = span(ctx, 2, cCap)
  if (shape === 'div') {
    const divisor = span(ctx, 2, Math.max(2, Math.min(12, top)))
    const parts = span(ctx, 2, Math.max(2, Math.min(top, 40)))
    const sum = divisor * parts
    const left = span(ctx, 1, Math.max(1, sum - 1))
    const right = sum - left
    const grouped = ctx.mode === 'words' || (!knobBool(ctx, 'twist', false) && ctx.rng.chance(0.55))
    const loose = divisor * span(ctx, 2, Math.max(2, Math.floor(top / divisor) || 2))
    const head = span(ctx, 2, top)
    const value = grouped ? parts : head + loose / divisor
    const pieces = grouped
      ? [{ t: 'op' as const, v: '(' }, { t: 'v' as const, value: left }, { t: 'op' as const, v: '+' }, { t: 'v' as const, value: right }, { t: 'op' as const, v: ')' }, { t: 'op' as const, v: '÷' }, { t: 'v' as const, value: divisor }]
      : [{ t: 'v' as const, value: head }, { t: 'op' as const, v: '+' }, { t: 'v' as const, value: loose }, { t: 'op' as const, v: '÷' }, { t: 'v' as const, value: divisor }]
    const steps = grouped
      ? [
          L(`Parentheses first: ${n(left).en} + ${n(right).en} = ${n(sum).en}.`, `Zuerst die Klammern: ${n(left).de} + ${n(right).de} = ${n(sum).de}.`, `Primero los paréntesis: ${n(left).es} + ${n(right).es} = ${n(sum).es}.`),
          L(`${n(sum).en} ÷ ${n(divisor).en} = ${n(parts).en}.`, `${n(sum).de} ÷ ${n(divisor).de} = ${n(parts).de}.`, `${n(sum).es} ÷ ${n(divisor).es} = ${n(parts).es}.`),
        ]
      : [
          L(`Division happens before addition: ${n(loose).en} ÷ ${n(divisor).en} = ${n(loose / divisor).en}.`, `Die Division geschieht vor der Addition: ${n(loose).de} ÷ ${n(divisor).de} = ${n(loose / divisor).de}.`, `La división ocurre antes de la suma: ${n(loose).es} ÷ ${n(divisor).es} = ${n(loose / divisor).es}.`),
          L(`${n(head).en} + ${n(loose / divisor).en} = ${n(value).en}.`, `${n(head).de} + ${n(loose / divisor).de} = ${n(value).de}.`, `${n(head).es} + ${n(loose / divisor).es} = ${n(value).es}.`),
        ]
    if (ctx.mode === 'words') {
      const correct = exprText(pieces)
      const pack = textChoice(correct, [
        exprText([{ t: 'v', value: left }, { t: 'op', v: '+' }, { t: 'v', value: right }, { t: 'op', v: '÷' }, { t: 'v', value: divisor }]),
        exprText([{ t: 'op', v: '(' }, { t: 'v', value: left }, { t: 'op', v: '×' }, { t: 'v', value: right }, { t: 'op', v: ')' }, { t: 'op', v: '÷' }, { t: 'v', value: divisor }]),
        exprText([{ t: 'v', value: left }, { t: 'op', v: '÷' }, { t: 'v', value: right }, { t: 'op', v: '+' }, { t: 'v', value: divisor }]),
      ], ctx.rng)
      return ask(ctx, L(
        `Which expression means: add ${n(left).en} and ${n(right).en}, then divide by ${n(divisor).en}?`,
        `Welcher Term bedeutet: addiere ${n(left).de} und ${n(right).de}, dann teile durch ${n(divisor).de}?`,
        `¿Cuál expresión significa: suma ${n(left).es} y ${n(right).es}, luego divide entre ${n(divisor).es}?`,
      ), { type: 'choice', options: pack.options }, pack.answer, steps)
    }
    return ask(ctx, L('Evaluate the expression.', 'Werte den Term aus.', 'Evalúa la expresión.'), { type: 'number' }, { kind: 'number', value }, steps, expression(pieces))
  }
  if (shape === 'three') {
    const factor = span(ctx, 2, Math.max(2, Math.min(top, 12)))
    const grouped = ctx.mode === 'words' || (!knobBool(ctx, 'twist', false) && ctx.rng.chance(0.55))
    const product = grouped ? (a + b) * factor : a + b * factor
    const take = span(ctx, 1, Math.max(1, Math.min(top, product)))
    const value = product - take
    const pieces = grouped
      ? [{ t: 'op' as const, v: '(' }, { t: 'v' as const, value: a }, { t: 'op' as const, v: '+' }, { t: 'v' as const, value: b }, { t: 'op' as const, v: ')' }, { t: 'op' as const, v: '×' }, { t: 'v' as const, value: factor }, { t: 'op' as const, v: '−' }, { t: 'v' as const, value: take }]
      : [{ t: 'v' as const, value: a }, { t: 'op' as const, v: '+' }, { t: 'v' as const, value: b }, { t: 'op' as const, v: '×' }, { t: 'v' as const, value: factor }, { t: 'op' as const, v: '−' }, { t: 'v' as const, value: take }]
    const steps = [
      L(grouped ? `Parentheses first, then multiply: ${n(product).en}.` : `Multiply before you add: ${n(b).en} × ${n(factor).en} = ${n(b * factor).en}.`, grouped ? `Zuerst die Klammern, dann malnehmen: ${n(product).de}.` : `Erst multiplizieren: ${n(b).de} × ${n(factor).de} = ${n(b * factor).de}.`, grouped ? `Primero los paréntesis, luego multiplica: ${n(product).es}.` : `Primero multiplica: ${n(b).es} × ${n(factor).es} = ${n(b * factor).es}.`),
      L(`Then subtract ${n(take).en}: ${n(value).en}.`, `Dann subtrahiere ${n(take).de}: ${n(value).de}.`, `Luego resta ${n(take).es}: ${n(value).es}.`),
    ]
    if (ctx.mode === 'words') {
      const correct = exprText(pieces)
      const pack = textChoice(correct, [
        exprText([{ t: 'v', value: a }, { t: 'op', v: '+' }, { t: 'v', value: b }, { t: 'op', v: '×' }, { t: 'v', value: factor }, { t: 'op', v: '−' }, { t: 'v', value: take }]),
        exprText([{ t: 'v', value: a }, { t: 'op', v: '×' }, { t: 'v', value: b }, { t: 'op', v: '+' }, { t: 'v', value: factor }, { t: 'op', v: '−' }, { t: 'v', value: take }]),
        exprText([{ t: 'op', v: '(' }, { t: 'v', value: a }, { t: 'op', v: '+' }, { t: 'v', value: b }, { t: 'op', v: '×' }, { t: 'v', value: factor }, { t: 'op', v: ')' }, { t: 'op', v: '−' }, { t: 'v', value: take }]),
      ], ctx.rng)
      return ask(ctx, L(
        `Which expression means: add ${n(a).en} and ${n(b).en}, multiply by ${n(factor).en}, then subtract ${n(take).en}?`,
        `Welcher Term bedeutet: addiere ${n(a).de} und ${n(b).de}, multipliziere mit ${n(factor).de}, dann subtrahiere ${n(take).de}?`,
        `¿Cuál expresión significa: suma ${n(a).es} y ${n(b).es}, multiplica por ${n(factor).es} y luego resta ${n(take).es}?`,
      ), { type: 'choice', options: pack.options }, pack.answer, steps)
    }
    return ask(ctx, L('Evaluate the expression.', 'Werte den Term aus.', 'Evalúa la expresión.'), { type: 'number' }, { kind: 'number', value }, steps, expression(pieces))
  }
  if (shape === 'diff') {
    const factor = span(ctx, 2, Math.max(2, Math.min(top, 20)))
    const small = span(ctx, 2, top)
    const large = small + span(ctx, 1, top)
    const grouped = ctx.mode === 'words' || (!knobBool(ctx, 'twist', false) && ctx.rng.chance(0.55))
    const product = small * factor
    const head = product + span(ctx, 0, top)
    const value = grouped ? (large - small) * factor : head - product
    const pieces = grouped
      ? [{ t: 'op' as const, v: '(' }, { t: 'v' as const, value: large }, { t: 'op' as const, v: '−' }, { t: 'v' as const, value: small }, { t: 'op' as const, v: ')' }, { t: 'op' as const, v: '×' }, { t: 'v' as const, value: factor }]
      : [{ t: 'v' as const, value: head }, { t: 'op' as const, v: '−' }, { t: 'v' as const, value: small }, { t: 'op' as const, v: '×' }, { t: 'v' as const, value: factor }]
    const steps = grouped
      ? [
          L(`Parentheses first: ${n(large).en} − ${n(small).en} = ${n(large - small).en}.`, `Zuerst die Klammern: ${n(large).de} − ${n(small).de} = ${n(large - small).de}.`, `Primero los paréntesis: ${n(large).es} − ${n(small).es} = ${n(large - small).es}.`),
          L(`${n(large - small).en} × ${n(factor).en} = ${n(value).en}.`, `${n(large - small).de} × ${n(factor).de} = ${n(value).de}.`, `${n(large - small).es} × ${n(factor).es} = ${n(value).es}.`),
        ]
      : [
          L(`Multiply first: ${n(small).en} × ${n(factor).en} = ${n(product).en}.`, `Zuerst malnehmen: ${n(small).de} × ${n(factor).de} = ${n(product).de}.`, `Primero multiplica: ${n(small).es} × ${n(factor).es} = ${n(product).es}.`),
          L(`${n(head).en} − ${n(product).en} = ${n(value).en}.`, `${n(head).de} − ${n(product).de} = ${n(value).de}.`, `${n(head).es} − ${n(product).es} = ${n(value).es}.`),
        ]
    if (ctx.mode === 'words') {
      const correct = exprText(pieces)
      const pack = textChoice(correct, [
        exprText([{ t: 'v', value: large }, { t: 'op', v: '−' }, { t: 'v', value: small }, { t: 'op', v: '×' }, { t: 'v', value: factor }]),
        exprText([{ t: 'v', value: large }, { t: 'op', v: '×' }, { t: 'v', value: small }, { t: 'op', v: '−' }, { t: 'v', value: factor }]),
        exprText([{ t: 'op', v: '(' }, { t: 'v', value: large }, { t: 'op', v: '×' }, { t: 'v', value: small }, { t: 'op', v: ')' }, { t: 'op', v: '−' }, { t: 'v', value: factor }]),
      ], ctx.rng)
      return ask(ctx, L(
        `Which expression means: subtract ${n(small).en} from ${n(large).en}, then multiply by ${n(factor).en}?`,
        `Welcher Term bedeutet: subtrahiere ${n(small).de} von ${n(large).de}, dann multipliziere mit ${n(factor).de}?`,
        `¿Cuál expresión significa: resta ${n(small).es} de ${n(large).es} y luego multiplica por ${n(factor).es}?`,
      ), { type: 'choice', options: pack.options }, pack.answer, steps)
    }
    return ask(ctx, L('Evaluate the expression.', 'Werte den Term aus.', 'Evalúa la expresión.'), { type: 'number' }, { kind: 'number', value }, steps, expression(pieces))
  }
  const grouped = ctx.mode === 'words' || (!knobBool(ctx, 'twist', false) && ctx.rng.chance(0.55))
  const value = grouped ? (a + b) * c : a + b * c
  const pieces = grouped
    ? [{ t: 'op' as const, v: '(' }, { t: 'v' as const, value: a }, { t: 'op' as const, v: '+' }, { t: 'v' as const, value: b }, { t: 'op' as const, v: ')' }, { t: 'op' as const, v: '×' }, { t: 'v' as const, value: c }]
    : [{ t: 'v' as const, value: a }, { t: 'op' as const, v: '+' }, { t: 'v' as const, value: b }, { t: 'op' as const, v: '×' }, { t: 'v' as const, value: c }]
  const steps = grouped
    ? [
        L(`Parentheses first: ${n(a).en} + ${n(b).en} = ${n(a + b).en}.`, `Zuerst die Klammern: ${n(a).de} + ${n(b).de} = ${n(a + b).de}.`, `Primero los paréntesis: ${n(a).es} + ${n(b).es} = ${n(a + b).es}.`),
        L(`${n(a + b).en} × ${n(c).en} = ${n(value).en}.`, `${n(a + b).de} × ${n(c).de} = ${n(value).de}.`, `${n(a + b).es} × ${n(c).es} = ${n(value).es}.`),
      ]
    : [
        L(`Multiplication happens before addition: ${n(b).en} × ${n(c).en} = ${n(b * c).en}.`, `Die Multiplikation geschieht vor der Addition: ${n(b).de} × ${n(c).de} = ${n(b * c).de}.`, `La multiplicación ocurre antes de la suma: ${n(b).es} × ${n(c).es} = ${n(b * c).es}.`),
        L(`${n(a).en} + ${n(b * c).en} = ${n(value).en}.`, `${n(a).de} + ${n(b * c).de} = ${n(value).de}.`, `${n(a).es} + ${n(b * c).es} = ${n(value).es}.`),
      ]
  if (ctx.mode === 'words') {
    const pack = textChoice(exprText(pieces), [
      exprText([{ t: 'v', value: a }, { t: 'op', v: '+' }, { t: 'v', value: b }, { t: 'op', v: '×' }, { t: 'v', value: c }]),
      exprText([{ t: 'v', value: a }, { t: 'op', v: '×' }, { t: 'v', value: b }, { t: 'op', v: '+' }, { t: 'v', value: c }]),
      exprText([{ t: 'op', v: '(' }, { t: 'v', value: a }, { t: 'op', v: '×' }, { t: 'v', value: b }, { t: 'op', v: ')' }, { t: 'op', v: '+' }, { t: 'v', value: c }]),
    ], ctx.rng)
    return ask(ctx, L(
      `Which expression means: add ${n(a).en} and ${n(b).en}, then multiply by ${n(c).en}?`,
      `Welcher Term bedeutet: addiere ${n(a).de} und ${n(b).de}, dann multipliziere mit ${n(c).de}?`,
      `¿Cuál expresión significa: suma ${n(a).es} y ${n(b).es}, luego multiplica por ${n(c).es}?`,
    ), { type: 'choice', options: pack.options }, pack.answer, [
      L('The phrase “then” means the addition happens before the multiplication, so it needs parentheses.', 'Das Wort „dann“ heißt: die Addition geschieht vor der Multiplikation, also braucht sie Klammern.', 'La palabra “luego” dice que la suma ocurre antes de la multiplicación, así que necesita paréntesis.'),
      L('Without parentheses, multiplication would happen first.', 'Ohne Klammern geschähe die Multiplikation zuerst.', 'Sin paréntesis, la multiplicación ocurriría primero.'),
    ])
  }
  return ask(ctx, L('Evaluate the expression.', 'Werte den Term aus.', 'Evalúa la expresión.'), { type: 'number' }, { kind: 'number', value }, steps, expression(pieces))
}

export function g5oaB(ctx: Ctx) {
  const stepA = ctx.rng.int(2, Math.max(2, knobNum(ctx, 'max', 6)))
  const stepB = stepA * ctx.rng.int(2, 3)
  const term = ctx.rng.int(3, Math.max(3, knobNum(ctx, 'term', 6)))
  const a = stepA * term
  const b = stepB * term
  return ask(
    ctx,
    L(
      `Pattern A starts at 0 and adds ${n(stepA).en}. Pattern B starts at 0 and adds ${n(stepB).en}. When pattern A shows ${n(a).en}, what does pattern B show?`,
      `Muster A beginnt bei 0 und addiert ${n(stepA).de}. Muster B beginnt bei 0 und addiert ${n(stepB).de}. Wenn Muster A ${n(a).de} zeigt, was zeigt Muster B?`,
      `El patrón A empieza en 0 y suma ${n(stepA).es}. El patrón B empieza en 0 y suma ${n(stepB).es}. Cuando el patrón A muestra ${n(a).es}, ¿qué muestra el patrón B?`,
    ),
    { type: 'number' },
    { kind: 'number', value: b },
    [
      L(`${n(a).en} ÷ ${n(stepA).en} = ${n(term).en}, so this is term number ${n(term).en}.`, `${n(a).de} ÷ ${n(stepA).de} = ${n(term).de}, also ist es Glied Nummer ${n(term).de}.`, `${n(a).es} ÷ ${n(stepA).es} = ${n(term).es}, así que es el término número ${n(term).es}.`),
      L(`Pattern B at that term is ${n(term).en} × ${n(stepB).en} = ${n(b).en}.`, `Muster B an diesem Glied ist ${n(term).de} × ${n(stepB).de} = ${n(b).de}.`, `El patrón B en ese término es ${n(term).es} × ${n(stepB).es} = ${n(b).es}.`),
    ],
  )
}

export function g5nbtA(ctx: Ctx) {
  if (ctx.mode === 'compare') {
    // The decimal places come from the variable: 2 gives hundredths (1.25), 1 gives tenths (1.2).
    const places = Math.min(4, Math.max(1, knobNum(ctx, 'decimals', 2)))
    const scale = 10 ** places
    const a = roundTo(ctx.rng.int(scale, 10 * scale - 1) / scale, places)
    let b = roundTo(ctx.rng.int(scale, 10 * scale - 1) / scale, places)
    if (a === b) b = roundTo(a + 1 / scale, places)
    const sign = a < b ? '<' : a > b ? '>' : '='
    return ask(
      ctx,
      L('Which sign is true?', 'Welches Zeichen stimmt?', '¿Qué signo es cierto?'),
      { type: 'compare', left: n(a, places), right: n(b, places) },
      { kind: 'compare', sign },
      [
        L('Compare whole numbers, then tenths, then hundredths.', 'Vergleiche zuerst die Ganzen, dann die Zehntel, dann die Hundertstel.', 'Compara los enteros, luego los décimos y después los centésimos.'),
        L(`${n(a, places).en} ${sign} ${n(b, places).en}.`, `${n(a, places).de} ${sign} ${n(b, places).de}.`, `${n(a, places).es} ${sign} ${n(b, places).es}.`),
      ],
    )
  }
  if (ctx.mode === 'round') {
    const places = Math.min(4, Math.max(1, knobNum(ctx, 'decimals', 2)))
    const place = places === 1 || ctx.rng.chance(0.5) ? 1 : 0.1
    let raw = roundTo(ctx.rng.int(10 ** places, 10 ** (places + 2) - 1) / 10 ** places, places)
    if (place === 0.1) raw = avoidTie(Math.round(raw * 10), 1) / 10
    const rounded = place === 1 ? roundHalfUp(raw, 1) : roundHalfUp(Math.round(raw * 100), 10) / 100
    const name = place === 1 ? L('whole number', 'ganzen Zahl', 'número entero') : L('tenth', 'Zehntel', 'décimo')
    return ask(
      ctx,
      L(`Round ${n(raw, 2).en} to the nearest ${name.en}.`, `Runde ${n(raw, 2).de} auf ${name.de === 'Zehntel' ? 'das nächste Zehntel' : 'die nächste ganze Zahl'}.`, `Redondea ${n(raw, 2).es} al ${name.es} más cercano.`),
      { type: 'number', allowDecimal: true },
      { kind: 'number', value: rounded, tolerance: 0.001 },
      [
        L('Look one place to the right of the place you are rounding to.', 'Schau eine Stelle rechts von der Stelle, auf die du rundest.', 'Mira un lugar a la derecha del lugar al que redondeas.'),
        L(`${n(raw, 2).en} rounds to ${n(rounded, rounded % 1 === 0 ? 0 : 1).en}.`, `${n(raw, 2).de} wird zu ${n(rounded, rounded % 1 === 0 ? 0 : 1).de}.`, `${n(raw, 2).es} se redondea a ${n(rounded, rounded % 1 === 0 ? 0 : 1).es}.`),
      ],
    )
  }
  if (ctx.mode === 'expand') {
    const whole = ctx.rng.int(1, 9)
    const tenth = ctx.rng.int(1, 9)
    const hundredth = ctx.rng.int(0, 9)
    const value = roundTo(whole + tenth / 10 + hundredth / 100, 2)
    const correct = L(
      `${n(whole).en} + ${n(tenth).en} tenths + ${n(hundredth).en} hundredths`,
      `${n(whole).de} + ${n(tenth).de} Zehntel + ${n(hundredth).de} Hundertstel`,
      `${n(whole).es} + ${n(tenth).es} décimos + ${n(hundredth).es} centésimos`,
    )
    const pack = textChoice(correct, [
      L(`${n(whole).en} + ${n(tenth).en} hundredths + ${n(hundredth).en} tenths`, `${n(whole).de} + ${n(tenth).de} Hundertstel + ${n(hundredth).de} Zehntel`, `${n(whole).es} + ${n(tenth).es} centésimos + ${n(hundredth).es} décimos`),
      L(`${n(whole).en} × ${n(tenth).en} + ${n(hundredth).en}`, `${n(whole).de} × ${n(tenth).de} + ${n(hundredth).de}`, `${n(whole).es} × ${n(tenth).es} + ${n(hundredth).es}`),
      L(`${n(tenth).en} + ${n(whole).en} tenths`, `${n(tenth).de} + ${n(whole).de} Zehntel`, `${n(tenth).es} + ${n(whole).es} décimos`),
    ], ctx.rng)
    return ask(
      ctx,
      L(`Which is the expanded form of ${n(value, 2).en}?`, `Welche ist die erweiterte Form von ${n(value, 2).de}?`, `¿Cuál es la forma desarrollada de ${n(value, 2).es}?`),
      { type: 'choice', options: pack.options },
      pack.answer,
      [
        L('The first decimal place is tenths. The second is hundredths.', 'Die erste Dezimalstelle sind Zehntel. Die zweite sind Hundertstel.', 'El primer lugar decimal son décimos. El segundo son centésimos.'),
        L(`${n(value, 2).en} = ${n(whole).en} + ${frac(0, tenth, 10)} + ${frac(0, hundredth, 100)}.`, `${n(value, 2).de} = ${n(whole).de} + ${frac(0, tenth, 10)} + ${frac(0, hundredth, 100)}.`, `${n(value, 2).es} = ${n(whole).es} + ${frac(0, tenth, 10)} + ${frac(0, hundredth, 100)}.`),
      ],
    )
  }
  const base = roundTo(ctx.rng.int(12, 99) / 10, 1)
  const power = ctx.rng.int(1, 3) * (ctx.rng.chance(0.35) ? -1 : 1)
  const value = roundTo(base * 10 ** power, 6)
  return ask(
    ctx,
    L(
      `What is ${n(base, 1).en} × 10${power < 0 ? `^(${power})` : `^${power}`}? You may enter a decimal.`,
      `Wie viel ist ${n(base, 1).de} × 10${power < 0 ? `^(${power})` : `^${power}`}? Eine Dezimalzahl ist erlaubt.`,
      `¿Cuánto es ${n(base, 1).es} × 10${power < 0 ? `^(${power})` : `^${power}`}? Puedes escribir un decimal.`,
    ),
    { type: 'number', allowDecimal: true },
    { kind: 'number', value, tolerance: 0.0001 },
    [
      L(
        power >= 0 ? `A positive power of ten moves the decimal point ${n(power).en} places right.` : `A negative power of ten moves the decimal point ${n(Math.abs(power)).en} places left.`,
        power >= 0 ? `Eine positive Zehnerpotenz schiebt das Komma ${n(power).de} Stellen nach rechts.` : `Eine negative Zehnerpotenz schiebt das Komma ${n(Math.abs(power)).de} Stellen nach links.`,
        power >= 0 ? `Una potencia positiva de diez mueve el punto ${n(power).es} lugares a la derecha.` : `Una potencia negativa de diez mueve el punto ${n(Math.abs(power)).es} lugares a la izquierda.`,
      ),
      L(`The result is ${n(value, Math.max(0, 1 - power)).en}.`, `Das Ergebnis ist ${n(value, Math.max(0, 1 - power)).de}.`, `El resultado es ${n(value, Math.max(0, 1 - power)).es}.`),
    ],
    expression([{ t: 'v', value: base, digits: 1 }, { t: 'op', v: '×' }, { t: 'op', v: power < 0 ? `10^(${power})` : `10^${power}` }]),
  )
}

export function g5nbtB(ctx: Ctx) {
  if (ctx.mode === 'head') return mentalWhole(ctx)
  if (ctx.mode === 'mul' || ctx.mode === 'div') {
    return g4nbtB({ ...ctx, mode: ctx.mode, knobs: { ...ctx.knobs, digits: knobNum(ctx, 'digits', 3), remain: false } })
  }
  if (ctx.mode === 'muldec' || ctx.mode === 'divdec') {
    const places = Math.min(3, Math.max(1, knobNum(ctx, 'places', 2)))
    const aT = ctx.rng.int(2, 12)
    const bT = ctx.rng.int(2, 9)
    const left = places === 3 ? aT / 100 : aT / 10
    const right = places === 1 ? bT : bT / 10
    if (ctx.mode === 'divdec') {
      const quotient = left
      const divisor = right
      const dividend = roundTo(quotient * divisor, 4)
      const qDigits = places === 3 ? 2 : 1
      const dDigits = places === 1 ? 0 : 1
      return ask(
        ctx,
        L('Find the quotient.', 'Bestimme den Quotienten.', 'Halla el cociente.'),
        { type: 'number', allowDecimal: true },
        { kind: 'number', value: quotient, tolerance: 0.001 },
        [
          L('Multiply the divisor and the quotient to check the dividend.', 'Multipliziere Divisor und Quotient, um den Dividenden zu prüfen.', 'Multiplica el divisor y el cociente para comprobar el dividendo.'),
          L(`${n(dividend, qDigits + dDigits).en} ÷ ${n(divisor, dDigits).en} = ${n(quotient, qDigits).en}.`, `${n(dividend, qDigits + dDigits).de} ÷ ${n(divisor, dDigits).de} = ${n(quotient, qDigits).de}.`, `${n(dividend, qDigits + dDigits).es} ÷ ${n(divisor, dDigits).es} = ${n(quotient, qDigits).es}.`),
        ],
        expression([{ t: 'v', value: dividend, digits: qDigits + dDigits }, { t: 'op', v: '÷' }, { t: 'v', value: divisor, digits: dDigits }]),
      )
    }
    const product = roundTo(left * right, 4)
    const leftDigits = places === 3 ? 2 : 1
    const rightDigits = places === 1 ? 0 : 1
    return ask(
      ctx,
      L('Find the product.', 'Bestimme das Produkt.', 'Halla el producto.'),
      { type: 'number', allowDecimal: true },
      { kind: 'number', value: product, tolerance: 0.001 },
      [
        L('Multiply as whole numbers, then give the product as many decimal places as both factors have together.', 'Multipliziere wie ganze Zahlen und gib dem Produkt so viele Dezimalstellen, wie beide Faktoren zusammen haben.', 'Multiplica como enteros y dale al producto tantos decimales como tienen los factores juntos.'),
        L(`${n(left, leftDigits).en} × ${n(right, rightDigits).en} = ${n(product, leftDigits + rightDigits).en}.`, `${n(left, leftDigits).de} × ${n(right, rightDigits).de} = ${n(product, leftDigits + rightDigits).de}.`, `${n(left, leftDigits).es} × ${n(right, rightDigits).es} = ${n(product, leftDigits + rightDigits).es}.`),
      ],
      expression([{ t: 'v', value: left, digits: leftDigits }, { t: 'op', v: '×' }, { t: 'v', value: right, digits: rightDigits }]),
    )
  }
  const places = Math.min(3, Math.max(1, knobNum(ctx, 'places', 2)))
  const scale = 10 ** places
  let a = roundTo(ctx.rng.int(scale, 40 * scale) / scale, places)
  let b = roundTo(ctx.rng.int(scale, 25 * scale) / scale, places)
  if (a === b) b = roundTo(a + 1 / scale, places)
  const left = ctx.mode === 'subdec' ? Math.max(a, b) : a
  const right = ctx.mode === 'subdec' ? Math.min(a, b) : b
  const value = ctx.mode === 'subdec' ? roundTo(left - right, places) : roundTo(left + right, places)
  return ask(
    ctx,
    L(ctx.mode === 'subdec' ? 'Find the difference.' : 'Find the sum.', ctx.mode === 'subdec' ? 'Bestimme die Differenz.' : 'Bestimme die Summe.', ctx.mode === 'subdec' ? 'Halla la diferencia.' : 'Halla la suma.'),
    { type: 'number', allowDecimal: true },
    { kind: 'number', value, tolerance: 0.001 },
    [
      L('Line up the decimal points, then work from the smallest place.', 'Richte die Dezimalzeichen aus und rechne von der kleinsten Stelle aus.', 'Alinea los puntos decimales y opera desde el lugar menor.'),
      L(`${n(left, places).en} ${ctx.mode === 'subdec' ? '−' : '+'} ${n(right, places).en} = ${n(value, places).en}.`, `${n(left, places).de} ${ctx.mode === 'subdec' ? '−' : '+'} ${n(right, places).de} = ${n(value, places).de}.`, `${n(left, places).es} ${ctx.mode === 'subdec' ? '−' : '+'} ${n(right, places).es} = ${n(value, places).es}.`),
    ],
    expression([{ t: 'v', value: left, digits: places }, { t: 'op', v: ctx.mode === 'subdec' ? '−' : '+' }, { t: 'v', value: right, digits: places }]),
  )
}

function mentalWhole(ctx: Ctx) {
  const digits = Math.min(6, Math.max(2, knobNum(ctx, 'digits', 3)))
  const op = ctx.rng.pick(['add', 'sub', 'mul', 'div'] as const)
  const lo = 10 ** (digits - 1)
  const hi = 10 ** digits - 1
  const prompt = L('Work this out in your head.', 'Rechne das im Kopf.', 'Calcúlalo mentalmente.')
  if (op === 'mul') {
    const a = ctx.rng.int(lo, hi)
    const b = ctx.rng.int(2, 12)
    return ask(ctx, prompt, { type: 'number' }, { kind: 'number', value: a * b }, [
      L(`Multiply ${n(a).en} by ${n(b).en}.`, `Multipliziere ${n(a).de} mit ${n(b).de}.`, `Multiplica ${n(a).es} por ${n(b).es}.`),
      L(`${n(a).en} × ${n(b).en} = ${n(a * b).en}.`, `${n(a).de} × ${n(b).de} = ${n(a * b).de}.`, `${n(a).es} × ${n(b).es} = ${n(a * b).es}.`),
    ], expression([{ t: 'v', value: a }, { t: 'op', v: '×' }, { t: 'v', value: b }]))
  }
  if (op === 'div') {
    const divisor = ctx.rng.int(2, 12)
    const quotient = ctx.rng.int(lo, Math.max(lo, Math.floor(hi / divisor)))
    const dividend = quotient * divisor
    return ask(ctx, prompt, { type: 'number' }, { kind: 'number', value: quotient }, [
      L(`How many groups of ${n(divisor).en} are in ${n(dividend).en}?`, `Wie viele Gruppen zu ${n(divisor).de} stecken in ${n(dividend).de}?`, `¿Cuántos grupos de ${n(divisor).es} hay en ${n(dividend).es}?`),
      L(`${n(dividend).en} ÷ ${n(divisor).en} = ${n(quotient).en}.`, `${n(dividend).de} ÷ ${n(divisor).de} = ${n(quotient).de}.`, `${n(dividend).es} ÷ ${n(divisor).es} = ${n(quotient).es}.`),
    ], expression([{ t: 'v', value: dividend }, { t: 'op', v: '÷' }, { t: 'v', value: divisor }]))
  }
  const otherDigits = ctx.rng.chance(0.45) ? Math.max(2, digits - 1) : digits
  const a = ctx.rng.int(lo, hi)
  const bLo = 10 ** (otherDigits - 1)
  const bHi = 10 ** otherDigits - 1
  let b = ctx.rng.int(bLo, bHi)
  let big = a
  if (op === 'sub') {
    big = Math.max(a, b)
    const smallHi = Math.max(1, big - 1)
    b = ctx.rng.int(Math.min(bLo, smallHi), smallHi)
  }
  const value = op === 'sub' ? big - b : a + b
  return ask(ctx, prompt, { type: 'number' }, { kind: 'number', value }, [
    L('Line the places up and work from the ones.', 'Richte die Stellen aus und arbeite von den Einern.', 'Alinea los lugares y trabaja desde las unidades.'),
    L(`${n(op === 'sub' ? big : a).en} ${op === 'sub' ? '−' : '+'} ${n(b).en} = ${n(value).en}.`, `${n(op === 'sub' ? big : a).de} ${op === 'sub' ? '−' : '+'} ${n(b).de} = ${n(value).de}.`, `${n(op === 'sub' ? big : a).es} ${op === 'sub' ? '−' : '+'} ${n(b).es} = ${n(value).es}.`),
  ], expression([{ t: 'v', value: op === 'sub' ? big : a }, { t: 'op', v: op === 'sub' ? '−' : '+' }, { t: 'v', value: b }]))
}

export function g5nfA(ctx: Ctx) {
  if (ctx.mode === 'word') {
    const scenario = ctx.rng.int(0, 4)
    const d1 = ctx.rng.pick([2, 3, 4, 5, 6, 8])
    const d2 = ctx.rng.pick([2, 3, 4, 5, 6, 8].filter((d) => d !== d1))
    const n1 = ctx.rng.int(1, d1 - 1)
    const n2 = ctx.rng.int(1, d2 - 1)
    const common = (d1 * d2) / gcdSafe(d1, d2)
    if (scenario === 0) {
      // Market shopping total weight (3 items)
      const w1 = ctx.rng.int(1, 3)
      const w2 = ctx.rng.int(1, 3)
      const w3 = ctx.rng.int(1, 2)
      const totalNum = (w1 * d1 + n1) * (common / d1) + w2 * common + (w3 * d2 + n2) * (common / d2)
      const buyer = ctx.rng.pick(['José', 'Lina', 'Mateo', 'Clara'])
      return fractionQuestion(
        ctx,
        totalNum,
        common,
        L(
          `${buyer} buys ${frac(w1, n1, d1)} kg of potatoes, ${n(w2).en} kg of carrots, and ${frac(w3, n2, d2)} kg of melon at the market. How heavy is the shopping bag in total (in kg)?`,
          `${buyer} kauft auf dem Markt ${frac(w1, n1, d1)} kg Kartoffeln, ${n(w2).de} kg Karotten und ${frac(w3, n2, d2)} kg Melone. Wie schwer ist der Einkauf insgesamt (in kg)?`,
          `${buyer} compra en el mercado ${frac(w1, n1, d1)} kg de papas, ${n(w2).es} kg de zanahorias y ${frac(w3, n2, d2)} kg de melón. ¿Cuánto pesa la compra en total (en kg)?`,
        ),
        [
          L(`Add the whole kilograms and bring the fractions to the common denominator ${n(common).en}.`, `Addiere die ganzen Kilogramm und bringe die Brüche auf den gemeinsamen Nenner ${n(common).de}.`, `Suma los kilogramos enteros y lleva las fracciones al denominador común ${n(common).es}.`),
          L(`Combine and simplify the result.`, `Fasse zusammen und kürze das Ergebnis.`, `Combina y simplifica el resultado.`),
        ],
      )
    }
    if (scenario === 1) {
      // Hiking trail two legs (add)
      const w1 = ctx.rng.int(2, 5)
      const w2 = ctx.rng.int(1, 4)
      const totalNum = (w1 * d1 + n1) * (common / d1) + (w2 * d2 + n2) * (common / d2)
      return fractionQuestion(
        ctx,
        totalNum,
        common,
        L(
          `On a hike, the morning trail is ${frac(w1, n1, d1)} km long and the afternoon trail is ${frac(w2, n2, d2)} km long. How many kilometers is the whole hike?`,
          `Bei einer Wanderung ist der Weg am Morgen ${frac(w1, n1, d1)} km lang und am Nachmittag ${frac(w2, n2, d2)} km lang. Wie viele Kilometer sind es insgesamt?`,
          `En una caminata, el tramo de la mañana mide ${frac(w1, n1, d1)} km y el de la tarde ${frac(w2, n2, d2)} km. ¿Cuántos kilómetros mide toda la caminata?`,
        ),
        [
          L(`Common denominator of ${n(d1).en} and ${n(d2).en} is ${n(common).en}.`, `Der gemeinsame Nenner von ${n(d1).de} und ${n(d2).de} ist ${n(common).de}.`, `El denominador común de ${n(d1).es} y ${n(d2).es} es ${n(common).es}.`),
          L(`Add both distances and simplify.`, `Addiere beide Strecken und kürze.`, `Suma ambas distancias y simplifica.`),
        ],
      )
    }
    if (scenario === 2) {
      // Cutting a ribbon / wooden board (subtract mixed numbers)
      const w1 = ctx.rng.int(4, 7)
      const w2 = ctx.rng.int(1, w1 - 2)
      const totalNum = (w1 * d1 + n1) * (common / d1) - (w2 * d2 + n2) * (common / d2)
      return fractionQuestion(
        ctx,
        totalNum,
        common,
        L(
          `A wooden board is ${frac(w1, n1, d1)} m long. A carpenter saws off ${frac(w2, n2, d2)} m. How many meters remain?`,
          `Ein Holzbrett ist ${frac(w1, n1, d1)} m lang. Ein Schreiner sägt ${frac(w2, n2, d2)} m ab. Wie viele Meter bleiben übrig?`,
          `Una tabla de madera mide ${frac(w1, n1, d1)} m. Un carpintero corta ${frac(w2, n2, d2)} m. ¿Cuántos metros quedan?`,
        ),
        [
          L(`Convert to the common denominator ${n(common).en}, then subtract.`, `Bringe auf den gemeinsamen Nenner ${n(common).de} und subtrahiere.`, `Convierte al denominador común ${n(common).es} y resta.`),
          L(`Simplify the remaining length.`, `Kürze die Restlänge.`, `Simplifica la longitud restante.`),
        ],
      )
    }
    if (scenario === 3) {
      // Recipe liquids (add)
      const totalNum = n1 * (common / d1) + n2 * (common / d2)
      return fractionQuestion(
        ctx,
        totalNum,
        common,
        L(
          `A smoothie recipe mixes ${frac(0, n1, d1)} l of orange juice and ${frac(0, n2, d2)} l of mango juice. How many liters of juice is that altogether?`,
          `Für einen Smoothie werden ${frac(0, n1, d1)} l Orangensaft und ${frac(0, n2, d2)} l Mangosaft gemischt. Wie viele Liter Saft sind das zusammen?`,
          `Para un batido se mezclan ${frac(0, n1, d1)} l de jugo de naranja y ${frac(0, n2, d2)} l de jugo de mango. ¿Cuántos litros de jugo hay en total?`,
        ),
        [
          L(`Common denominator: ${n(common).en}.`, `Gemeinsamer Nenner: ${n(common).de}.`, `Denominador común: ${n(common).es}.`),
          L(`Add the two fractions and simplify.`, `Addiere die beiden Brüche und kürze.`, `Suma las dos fracciones y simplifica.`),
        ],
      )
    }
    // Water tank remaining (subtract)
    const w1 = ctx.rng.int(3, 6)
    const w2 = ctx.rng.int(1, w1 - 1)
    const totalNum = (w1 * d1 + n1) * (common / d1) - (w2 * d2 + n2) * (common / d2)
    return fractionQuestion(
      ctx,
      totalNum,
      common,
      L(
        `A watering can holds ${frac(w1, n1, d1)} l of water. After watering the flowers, ${frac(w2, n2, d2)} l has been used. How many liters are left?`,
        `In einer Gießkanne sind ${frac(w1, n1, d1)} l Wasser. Beim Gießen werden ${frac(w2, n2, d2)} l verbraucht. Wie viele Liter bleiben übrig?`,
        `Una regadera tiene ${frac(w1, n1, d1)} l de agua. Al regar las flores se usan ${frac(w2, n2, d2)} l. ¿Cuántos litros quedan?`,
      ),
      [
        L(`Use the common denominator ${n(common).en} and subtract.`, `Nutze den gemeinsamen Nenner ${n(common).de} und subtrahiere.`, `Usa el denominador común ${n(common).es} y resta.`),
        L(`Simplify the final fraction.`, `Kürze das Ergebnis.`, `Simplifica la fracción final.`),
      ],
    )
  }
  const den = knobNum(ctx, 'den', 8)
  const pool = densUpTo(den)
  const d1 = ctx.rng.pick(pool)
  const rest = pool.filter((d) => d !== d1)
  const d2 = ctx.rng.pick(rest.length ? rest : pool)
  const n1 = ctx.rng.int(1, d1 - 1)
  const n2 = ctx.rng.int(1, d2 - 1)
  const common = (d1 * d2) / gcdSafe(d1, d2)
  const a = n1 * (common / d1)
  const b = n2 * (common / d2)
  if (ctx.mode === 'mixed') {
    if (ctx.rng.chance(0.5)) {
      const w1 = ctx.rng.int(3, 6)
      const w2 = ctx.rng.int(1, w1 - 2)
      const total = (w1 * d1 + n1) * (common / d1) - (w2 * d2 + n2) * (common / d2)
      return fractionQuestion(ctx, total, common, L(
        `What is ${frac(w1, n1, d1)} − ${frac(w2, n2, d2)}?`,
        `Wie viel ist ${frac(w1, n1, d1)} − ${frac(w2, n2, d2)}?`,
        `¿Cuánto es ${frac(w1, n1, d1)} − ${frac(w2, n2, d2)}?`,
      ), [
        L(`A common denominator is ${n(common).en}.`, `Ein gemeinsamer Nenner ist ${n(common).de}.`, `Un denominador común es ${n(common).es}.`),
        L(`Rewrite with the common denominator, borrow 1 whole if needed, subtract, and simplify.`, `Bringe auf den gemeinsamen Nenner, wandle bei Bedarf 1 Ganzes um, subtrahiere und kürze.`, `Lleva al denominador común, pide prestado 1 entero si hace falta, resta y simplifica.`),
      ])
    }
    const whole = ctx.rng.int(1, 3)
    const w2 = ctx.rng.int(0, 2)
    const total = (whole * d1 + n1) * (common / d1) + (w2 * d2 + n2) * (common / d2)
    return fractionQuestion(ctx, total, common, L(
      `What is ${frac(whole, n1, d1)} + ${frac(w2, n2, d2)}?`,
      `Wie viel ist ${frac(whole, n1, d1)} + ${frac(w2, n2, d2)}?`,
      `¿Cuánto es ${frac(whole, n1, d1)} + ${frac(w2, n2, d2)}?`,
    ), [
      L(`A common denominator is ${n(common).en}.`, `Ein gemeinsamer Nenner ist ${n(common).de}.`, `Un denominador común es ${n(common).es}.`),
      L(`Rewrite each fraction, add, then simplify if needed.`, `Schreibe jeden Bruch um, addiere und kürze wenn nötig.`, `Reescribe cada fracción, suma y simplifica si hace falta.`),
    ])
  }
  if (ctx.mode === 'sub') {
    const left = Math.max(a, b)
    const right = Math.min(a, b)
    const ln = left === a ? n1 : n2
    const ld = left === a ? d1 : d2
    const rn = left === a ? n2 : n1
    const rd = left === a ? d2 : d1
    return fractionQuestion(ctx, left - right, common, L(
      `What is ${frac(0, ln, ld)} − ${frac(0, rn, rd)}?`,
      `Wie viel ist ${frac(0, ln, ld)} − ${frac(0, rn, rd)}?`,
      `¿Cuánto es ${frac(0, ln, ld)} − ${frac(0, rn, rd)}?`,
    ), [
      L(`Common denominator: ${n(common).en}. The rewritten numerators are ${n(left).en} and ${n(right).en}.`, `Gemeinsamer Nenner: ${n(common).de}. Die neuen Zähler sind ${n(left).de} und ${n(right).de}.`, `Denominador común: ${n(common).es}. Los numeradores nuevos son ${n(left).es} y ${n(right).es}.`),
      L(`${n(left).en} − ${n(right).en} = ${n(left - right).en}, over ${n(common).en}.`, `${n(left).de} − ${n(right).de} = ${n(left - right).de}, über ${n(common).de}.`, `${n(left).es} − ${n(right).es} = ${n(left - right).es}, sobre ${n(common).es}.`),
    ], 0, { kind: 'ka-frac-op', n1: ln, d1: ld, n2: rn, d2: rd, op: '-' })
  }
  return fractionQuestion(ctx, a + b, common, L(
    `What is ${frac(0, n1, d1)} + ${frac(0, n2, d2)}?`,
    `Wie viel ist ${frac(0, n1, d1)} + ${frac(0, n2, d2)}?`,
    `¿Cuánto es ${frac(0, n1, d1)} + ${frac(0, n2, d2)}?`,
  ), [
    L(`The least common denominator of ${n(d1).en} and ${n(d2).en} is ${n(common).en}.`, `Der kleinste gemeinsame Nenner von ${n(d1).de} und ${n(d2).de} ist ${n(common).de}.`, `El mínimo común denominador de ${n(d1).es} y ${n(d2).es} es ${n(common).es}.`),
    L(`${frac(0, a, common)} + ${frac(0, b, common)} = ${frac(0, a + b, common)}.`, `${frac(0, a, common)} + ${frac(0, b, common)} = ${frac(0, a + b, common)}.`, `${frac(0, a, common)} + ${frac(0, b, common)} = ${frac(0, a + b, common)}.`),
  ], 0, { kind: 'ka-frac-op', n1, d1, n2, d2, op: '+' })
}

function gcdSafe(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y) {
    const t = y
    y = x % y
    x = t
  }
  return x || 1
}

export function g5nfB(ctx: Ctx) {
  // The largest denominator the variable allows. Every mode keeps its denominators at or under this value.
  const cap = knobNum(ctx, 'den', 8)
  if (ctx.mode === 'divwhole' || ctx.mode === 'divunit') {
    if (ctx.mode === 'divwhole') {
      const whole = ctx.rng.int(2, 6)
      const den = ctx.rng.pick(densUpTo(cap))
      return fractionQuestion(ctx, whole * den, 1, L(
        `What is ${n(whole).en} ÷ ${frac(0, 1, den)}?`,
        `Wie viel ist ${n(whole).de} ÷ ${frac(0, 1, den)}?`,
        `¿Cuánto es ${n(whole).es} ÷ ${frac(0, 1, den)}?`,
      ), [
        L(`Dividing by ${frac(0, 1, den)} asks how many ${frac(0, 1, den)} fit in the whole number.`, `Geteilt durch ${frac(0, 1, den)} fragt, wie viele ${frac(0, 1, den)} in die ganze Zahl passen.`, `Dividir entre ${frac(0, 1, den)} pregunta cuántos ${frac(0, 1, den)} caben en el entero.`),
        L(`${n(whole).en} × ${n(den).en} = ${n(whole * den).en}.`, `${n(whole).de} × ${n(den).de} = ${n(whole * den).de}.`, `${n(whole).es} × ${n(den).es} = ${n(whole * den).es}.`),
      ])
    }
    const a = ctx.rng.pick([2, 3, 4])
    const b = ctx.rng.pick(densUpTo(cap))
    return fractionQuestion(ctx, b, a, L(
      `What is ${frac(0, 1, a)} ÷ ${frac(0, 1, b)}?`,
      `Wie viel ist ${frac(0, 1, a)} ÷ ${frac(0, 1, b)}?`,
      `¿Cuánto es ${frac(0, 1, a)} ÷ ${frac(0, 1, b)}?`,
    ), [
      L('Dividing by a fraction means multiplying by its reciprocal.', 'Durch einen Bruch teilen heißt mit seinem Kehrwert malnehmen.', 'Dividir entre una fracción es multiplicar por su recíproco.'),
      L(`${frac(0, 1, a)} × ${frac(0, b, 1)} = ${frac(0, b, a)}.`, `${frac(0, 1, a)} × ${frac(0, b, 1)} = ${frac(0, b, a)}.`, `${frac(0, 1, a)} × ${frac(0, b, 1)} = ${frac(0, b, a)}.`),
    ])
  }
  if (ctx.mode === 'asfrac') {
    const specs = [
      { small: 'g', big: 'kg', factor: 1000, parts: [100, 125, 200, 250, 300, 400, 500, 600, 750, 800] },
      { small: 'm', big: 'km', factor: 1000, parts: [100, 200, 250, 400, 500, 600, 750, 800, 900] },
      { small: 'cm', big: 'm', factor: 100, parts: [10, 20, 25, 30, 40, 50, 60, 75, 80] },
      { small: 'ml', big: 'l', factor: 1000, parts: [100, 200, 250, 300, 400, 500, 600, 750, 800] },
      { small: 'min', big: 'h', factor: 60, parts: [10, 12, 15, 20, 24, 30, 40, 45, 50] },
      { small: 'ct', big: '€', factor: 100, parts: [10, 20, 25, 40, 50, 60, 75, 80] },
    ]
    const spec = ctx.rng.pick(specs)
    const bigAmt = ctx.rng.pick([1, 1, 2])
    const totalSmall = bigAmt * spec.factor
    const part = ctx.rng.pick(spec.parts)
    const g = gcdSafe(part, totalSmall)
    return fractionQuestion(
      ctx,
      part / g,
      totalSmall / g,
      L(
        `Write as a simplified fraction: ${n(part).en} ${spec.small} of ${n(bigAmt).en} ${spec.big}`,
        `Gib als gekürzten Bruch an: ${n(part).de} ${spec.small} von ${n(bigAmt).de} ${spec.big}`,
        `Escribe como fracción simplificada: ${n(part).es} ${spec.small} de ${n(bigAmt).es} ${spec.big}`,
      ),
      [
        L(
          `Convert to the same unit: ${n(bigAmt).en} ${spec.big} = ${n(totalSmall).en} ${spec.small}.`,
          `Wandle in dieselbe Einheit um: ${n(bigAmt).de} ${spec.big} = ${n(totalSmall).de} ${spec.small}.`,
          `Convierte a la misma unidad: ${n(bigAmt).es} ${spec.big} = ${n(totalSmall).es} ${spec.small}.`,
        ),
        L(
          `Write ${frac(0, part, totalSmall)} and simplify by dividing by ${n(g).en}: ${frac(0, part / g, totalSmall / g)}.`,
          `Schreibe ${frac(0, part, totalSmall)} und kürze mit ${n(g).de}: ${frac(0, part / g, totalSmall / g)}.`,
          `Escribe ${frac(0, part, totalSmall)} y simplifica dividiendo entre ${n(g).es}: ${frac(0, part / g, totalSmall / g)}.`,
        ),
      ],
    )
  }
  if (ctx.mode === 'word') {
    const scenario = ctx.rng.int(0, 4)
    const d1 = ctx.rng.pick([3, 4, 5, 6])
    const n1 = ctx.rng.int(1, d1 - 1)
    const d2 = ctx.rng.pick([2, 3, 4, 5])
    const n2 = ctx.rng.int(1, d2 - 1)
    const remParts1 = d1 - n1
    const baseMult = ctx.rng.int(2, 6)
    const total = d1 * d2 * baseMult
    const first = (total / d1) * n1
    const afterFirst = total - first
    const second = (afterFirst / d2) * n2
    const left = afterFirst - second
    const name = ctx.rng.pick(['Juan', 'Sofia', 'Lukas', 'Mia', 'Diego'])
    const stepList = (unit: string) => [
      L(
        `First part: ${frac(0, n1, d1)} of ${n(total).en} ${unit} = ${n(first).en} ${unit}. Remaining: ${n(total).en} − ${n(first).en} = ${n(afterFirst).en} ${unit}.`,
        `Erster Teil: ${frac(0, n1, d1)} von ${n(total).de} ${unit} = ${n(first).de} ${unit}. Rest: ${n(total).de} − ${n(first).de} = ${n(afterFirst).de} ${unit}.`,
        `Primera parte: ${frac(0, n1, d1)} de ${n(total).es} ${unit} = ${n(first).es} ${unit}. Resto: ${n(total).es} − ${n(first).es} = ${n(afterFirst).es} ${unit}.`,
      ),
      L(
        `Second part: ${frac(0, n2, d2)} of ${n(afterFirst).en} ${unit} = ${n(second).en} ${unit}. Left over: ${n(afterFirst).en} − ${n(second).en} = ${n(left).en} ${unit}.`,
        `Zweiter Teil: ${frac(0, n2, d2)} von ${n(afterFirst).de} ${unit} = ${n(second).de} ${unit}. Übrig: ${n(afterFirst).de} − ${n(second).de} = ${n(left).de} ${unit}.`,
        `Segunda parte: ${frac(0, n2, d2)} de ${n(afterFirst).es} ${unit} = ${n(second).es} ${unit}. Quedan: ${n(afterFirst).es} − ${n(second).es} = ${n(left).es} ${unit}.`,
      ),
    ]
    if (scenario === 0) {
      return ask(
        ctx,
        L(
          `${name} saved ${n(total).en} € and spends ${frac(0, n1, d1)} of it on headphones. Then ${name} spends ${frac(0, n2, d2)} of the remaining money on snacks. How many € are left at the end?`,
          `${name} hat ${n(total).de} € gespart und gibt ${frac(0, n1, d1)} davon für Kopfhörer aus. Danach kauft ${name} für ${frac(0, n2, d2)} des restlichen Geldes Süßigkeiten. Wie viel € bleiben am Ende übrig?`,
          `${name} ahorró ${n(total).es} € y gasta ${frac(0, n1, d1)} en audífonos. Luego gasta ${frac(0, n2, d2)} del dinero restante en dulces. ¿Cuántos € le quedan al final?`,
        ),
        { type: 'number' },
        { kind: 'number', value: left },
        stepList('€'),
      )
    }
    if (scenario === 1) {
      return ask(
        ctx,
        L(
          `A cycling tour is ${n(total).en} km long. The group rides ${frac(0, n1, d1)} of the distance in the morning and ${frac(0, n2, d2)} of the remaining distance after lunch. How many km are still left?`,
          `Eine Radtour ist ${n(total).de} km lang. Am Vormittag fährt die Gruppe ${frac(0, n1, d1)} der Strecke und am Nachmittag ${frac(0, n2, d2)} der restlichen Strecke. Wie viele km fehlen noch?`,
          `Un recorrido en bicicleta mide ${n(total).es} km. Por la mañana el grupo recorre ${frac(0, n1, d1)} y por la tarde ${frac(0, n2, d2)} de lo que falta. ¿Cuántos km quedan todavía?`,
        ),
        { type: 'number' },
        { kind: 'number', value: left },
        stepList('km'),
      )
    }
    if (scenario === 2) {
      const mlTotal = total * 10
      const mlFirst = first * 10
      const mlAfter = afterFirst * 10
      const mlSecond = second * 10
      const mlLeft = left * 10
      return ask(
        ctx,
        L(
          `A pitcher holds ${n(mlTotal).en} ml of lemonade. ${name} pours ${frac(0, n1, d1)} of it for friends and later drinks ${frac(0, n2, d2)} of what is left. How many ml remain in the pitcher?`,
          `Ein Krug enthält ${n(mlTotal).de} ml Limonade. ${name} schenkt ${frac(0, n1, d1)} davon aus und trinkt später ${frac(0, n2, d2)} vom Rest. Wie viele ml bleiben im Krug?`,
          `Una jarra contiene ${n(mlTotal).es} ml de limonada. ${name} sirve ${frac(0, n1, d1)} y más tarde bebe ${frac(0, n2, d2)} del resto. ¿Cuántos ml quedan en la jarra?`,
        ),
        { type: 'number' },
        { kind: 'number', value: mlLeft },
        [
          L(`${frac(0, n1, d1)} of ${n(mlTotal).en} ml = ${n(mlFirst).en} ml. Remaining: ${n(mlAfter).en} ml.`, `${frac(0, n1, d1)} von ${n(mlTotal).de} ml = ${n(mlFirst).de} ml. Rest: ${n(mlAfter).de} ml.`, `${frac(0, n1, d1)} de ${n(mlTotal).es} ml = ${n(mlFirst).es} ml. Resto: ${n(mlAfter).es} ml.`),
          L(`${frac(0, n2, d2)} of ${n(mlAfter).en} ml = ${n(mlSecond).en} ml. Left: ${n(mlLeft).en} ml.`, `${frac(0, n2, d2)} von ${n(mlAfter).de} ml = ${n(mlSecond).de} ml. Übrig: ${n(mlLeft).de} ml.`, `${frac(0, n2, d2)} de ${n(mlAfter).es} ml = ${n(mlSecond).es} ml. Quedan: ${n(mlLeft).es} ml.`),
        ],
      )
    }
    if (scenario === 3) {
      return ask(
        ctx,
        L(
          `A book has ${n(total).en} pages. ${name} reads ${frac(0, n1, d1)} on Saturday and ${frac(0, n2, d2)} of the remaining pages on Sunday. How many pages are still unread?`,
          `Ein Buch hat ${n(total).de} Seiten. ${name} liest am Samstag ${frac(0, n1, d1)} und am Sonntag ${frac(0, n2, d2)} der restlichen Seiten. Wie viele Seiten sind noch ungelesen?`,
          `Un libro tiene ${n(total).es} páginas. ${name} lee ${frac(0, n1, d1)} el sábado y ${frac(0, n2, d2)} de las páginas restantes el domingo. ¿Cuántas páginas faltan por leer?`,
        ),
        { type: 'number' },
        { kind: 'number', value: left },
        stepList(remParts1 > 0 ? 'pages' : 'pages'),
      )
    }
    return ask(
      ctx,
      L(
        `A roll of ribbon is ${n(total).en} cm long. ${name} cuts off ${frac(0, n1, d1)} for a gift and ${frac(0, n2, d2)} of the rest for a card. How many cm of ribbon are left?`,
        `Eine Rolle Geschenkband ist ${n(total).de} cm lang. ${name} schneidet ${frac(0, n1, d1)} für ein Geschenk ab und ${frac(0, n2, d2)} vom Rest für eine Karte. Wie viele cm Band bleiben übrig?`,
        `Un rollo de cinta mide ${n(total).es} cm. ${name} corta ${frac(0, n1, d1)} para un regalo y ${frac(0, n2, d2)} del resto para una tarjeta. ¿Cuántos cm de cinta quedan?`,
      ),
      { type: 'number' },
      { kind: 'number', value: left },
      stepList('cm'),
    )
  }
  if (ctx.mode === 'measure') {
    if (knobFlag(ctx, 'convert')) {
      const specs = [
        { unit: 'h', target: 'min', factor: 60, amounts: [2, 3, 4, 5], dens: [3, 4, 5, 6, 10, 12, 15, 20] },
        { unit: 'km', target: 'm', factor: 1000, amounts: [2, 3, 4, 5], dens: [20, 25, 40, 50, 100, 200] },
        { unit: 'kg', target: 'g', factor: 1000, amounts: [2, 3, 4, 5], dens: [20, 25, 40, 50, 100, 200] },
        { unit: 'm', target: 'cm', factor: 100, amounts: [2, 3, 4, 5, 6], dens: [4, 5, 10, 20, 25] },
        { unit: 'l', target: 'ml', factor: 1000, amounts: [2, 3, 4, 5], dens: [20, 25, 40, 50, 100] },
      ]
      const spec = ctx.rng.pick(specs)
      const amount = ctx.rng.pick(spec.amounts)
      const converted = amount * spec.factor
      const validDens = spec.dens.filter((den) => converted % den === 0)
      const d = ctx.rng.pick(validDens.length ? validDens : [spec.dens[0]])
      let numer = ctx.rng.int(2, Math.min(d - 1, Math.max(3, Math.floor(d * 0.7))))
      for (let t = 0; t < 10 && gcdSafe(numer, d) !== 1; t++) {
        numer = ctx.rng.int(1, d - 1)
      }
      const value = (converted / d) * numer
      return ask(
        ctx,
        L(
          `Calculate in ${spec.target}: ${frac(0, numer, d)} of ${n(amount).en} ${spec.unit}`,
          `Berechne in ${spec.target}: ${frac(0, numer, d)} von ${n(amount).de} ${spec.unit}`,
          `Calcula en ${spec.target}: ${frac(0, numer, d)} de ${n(amount).es} ${spec.unit}`,
        ),
        { type: 'number' },
        { kind: 'number', value },
        [
          L(
            `Convert first: ${n(amount).en} ${spec.unit} = ${n(converted).en} ${spec.target}.`,
            `Wandle zuerst um: ${n(amount).de} ${spec.unit} = ${n(converted).de} ${spec.target}.`,
            `Convierte primero: ${n(amount).es} ${spec.unit} = ${n(converted).es} ${spec.target}.`,
          ),
          L(
            `${n(converted).en} ÷ ${n(d).en} × ${n(numer).en} = ${n(value).en} ${spec.target}.`,
            `${n(converted).de} ÷ ${n(d).de} × ${n(numer).de} = ${n(value).de} ${spec.target}.`,
            `${n(converted).es} ÷ ${n(d).es} × ${n(numer).es} = ${n(value).es} ${spec.target}.`,
          ),
        ],
        undefined,
        { kind: 'ka-measure', n: numer, d, amount, unit: spec.unit, targetUnit: spec.target },
      )
    }
    const unit = ctx.rng.pick(['kg', 'm', 'l', '€', 'cm', 'min'])
    const d = ctx.rng.pick([3, 4, 5, 6, 8, 9, 10])
    let numer = ctx.rng.int(2, d - 1)
    for (let t = 0; t < 8 && gcdSafe(numer, d) !== 1; t++) numer = ctx.rng.int(1, d - 1)
    const mult = ctx.rng.int(6, 32)
    const amount = d * mult
    const value = numer * mult
    return ask(
      ctx,
      L(
        `Calculate in ${unit}: ${frac(0, numer, d)} of ${n(amount).en} ${unit}`,
        `Berechne in ${unit}: ${frac(0, numer, d)} von ${n(amount).de} ${unit}`,
        `Calcula en ${unit}: ${frac(0, numer, d)} de ${n(amount).es} ${unit}`,
      ),
      { type: 'number' },
      { kind: 'number', value },
      [
        L(
          `Divide ${n(amount).en} ${unit} by ${n(d).en}: ${n(mult).en} ${unit}.`,
          `Teile ${n(amount).de} ${unit} durch ${n(d).de}: ${n(mult).de} ${unit}.`,
          `Divide ${n(amount).es} ${unit} entre ${n(d).es}: ${n(mult).es} ${unit}.`,
        ),
        L(
          `Multiply by ${n(numer).en}: ${n(mult).en} × ${n(numer).en} = ${n(value).en} ${unit}.`,
          `Multipliziere mit ${n(numer).de}: ${n(mult).de} × ${n(numer).de} = ${n(value).de} ${unit}.`,
          `Multiplica por ${n(numer).es}: ${n(mult).es} × ${n(numer).es} = ${n(value).es} ${unit}.`,
        ),
      ],
      undefined,
      { kind: 'ka-measure', n: numer, d, amount, unit, targetUnit: unit },
    )
  }
  if (ctx.mode === 'mulwhole') {
    const whole = ctx.rng.int(8, 36)
    const den = ctx.rng.pick(densUpTo(cap))
    const numer = ctx.rng.int(1, den - 1)
    return fractionQuestion(ctx, whole * numer, den, L(
      `What is ${frac(0, numer, den)} of ${n(whole).en}?`,
      `Wie viel ist ${frac(0, numer, den)} von ${n(whole).de}?`,
      `¿Cuánto es ${frac(0, numer, den)} de ${n(whole).es}?`,
    ), [
      L(`Divide ${n(whole).en} into ${n(den).en} equal parts, then take ${n(numer).en} of them.`, `Teile ${n(whole).de} in ${n(den).de} gleiche Teile und nimm ${n(numer).de} davon.`, `Divide ${n(whole).es} en ${n(den).es} partes iguales y toma ${n(numer).es} de ellas.`),
      L(`${n(whole).en} × ${frac(0, numer, den)} = ${frac(0, whole * numer, den)}.`, `${n(whole).de} × ${frac(0, numer, den)} = ${frac(0, whole * numer, den)}.`, `${n(whole).es} × ${frac(0, numer, den)} = ${frac(0, whole * numer, den)}.`),
    ])
  }
  const n1 = ctx.rng.int(1, 5)
  const d1 = ctx.rng.int(n1 + 1, cap)
  const n2 = ctx.rng.int(1, 5)
  const d2 = ctx.rng.int(n2 + 1, cap)
  return fractionQuestion(ctx, n1 * n2, d1 * d2, L(
    `What is ${frac(0, n1, d1)} × ${frac(0, n2, d2)}?`,
    `Wie viel ist ${frac(0, n1, d1)} × ${frac(0, n2, d2)}?`,
    `¿Cuánto es ${frac(0, n1, d1)} × ${frac(0, n2, d2)}?`,
  ), [
    L('Multiply the numerators. Multiply the denominators.', 'Multipliziere die Zähler. Multipliziere die Nenner.', 'Multiplica los numeradores. Multiplica los denominadores.'),
    L(`${frac(0, n1, d1)} × ${frac(0, n2, d2)} = ${frac(0, n1 * n2, d1 * d2)}.`, `${frac(0, n1, d1)} × ${frac(0, n2, d2)} = ${frac(0, n1 * n2, d1 * d2)}.`, `${frac(0, n1, d1)} × ${frac(0, n2, d2)} = ${frac(0, n1 * n2, d1 * d2)}.`),
  ])
}

export function g5mdA(ctx: Ctx) {
  if (ctx.mode === 'decimal') {
    const kind = ctx.rng.int(0, 4)
    if (kind === 0) {
      const m = ctx.rng.int(1, 18)
      const cm = ctx.rng.pick([5, 8, 12, 25, 35, 40, 45, 60, 75, 84, 95])
      const val = Number((m + cm / 100).toFixed(2))
      return ask(
        ctx,
        L(
          `Write in meters using decimal notation: ${n(m).en} m ${n(cm).en} cm`,
          `Schreibe in Metern (Kommaschreibweise): ${n(m).de} m ${n(cm).de} cm`,
          `Escribe en metros con decimales: ${n(m).es} m ${n(cm).es} cm`,
        ),
        { type: 'number' },
        { kind: 'number', value: val },
        [
          L(`1 m = 100 cm, so ${n(cm).en} cm = ${n(cm / 100).en} m.`, `1 m = 100 cm, also ${n(cm).de} cm = ${n(cm / 100).de} m.`, `1 m = 100 cm, así que ${n(cm).es} cm = ${n(cm / 100).es} m.`),
          L(`Together: ${n(val).en} m.`, `Zusammen: ${n(val).de} m.`, `En total: ${n(val).es} m.`),
        ],
      )
    }
    if (kind === 1) {
      const g = ctx.rng.int(12, 95) * 50
      const val = Number((g / 1000).toFixed(3))
      return ask(
        ctx,
        L(
          `Write in kilograms (decimal): ${n(g).en} g`,
          `Schreibe in Kilogramm (Kommaschreibweise): ${n(g).de} g`,
          `Escribe en kilogramos (decimal): ${n(g).es} g`,
        ),
        { type: 'number' },
        { kind: 'number', value: val },
        [
          L(`1 kg = 1,000 g. Divide by 1,000.`, `1 kg = 1 000 g. Teile durch 1 000.`, `1 kg = 1 000 g. Divide entre 1 000.`),
          L(`${n(g).en} g = ${n(val).en} kg.`, `${n(g).de} g = ${n(val).de} kg.`, `${n(g).es} g = ${n(val).es} kg.`),
        ],
      )
    }
    if (kind === 2) {
      const eur = ctx.rng.int(1, 25)
      const ct = ctx.rng.pick([5, 9, 15, 20, 35, 45, 50, 75, 80, 95])
      const val = Number((eur + ct / 100).toFixed(2))
      return ask(
        ctx,
        L(
          `Write in euros (decimal): ${n(eur).en} € ${n(ct).en} ct`,
          `Schreibe in Euro (Kommaschreibweise): ${n(eur).de} € ${n(ct).de} ct`,
          `Escribe en euros (decimal): ${n(eur).es} € ${n(ct).es} ct`,
        ),
        { type: 'number' },
        { kind: 'number', value: val },
        [
          L(`1 € = 100 ct. Write two decimal places for cents.`, `1 € = 100 ct. Schreibe zwei Nachkommastellen für die Cent.`, `1 € = 100 ct. Escribe dos decimales para los céntimos.`),
          L(`Result: ${n(val).en} €.`, `Ergebnis: ${n(val).de} €.`, `Resultado: ${n(val).es} €.`),
        ],
      )
    }
    if (kind === 3) {
      const m = ctx.rng.int(11, 85) * 100
      const val = Number((m / 1000).toFixed(2))
      return ask(
        ctx,
        L(
          `Write in kilometers (decimal): ${n(m).en} m`,
          `Schreibe in Kilometern (Kommaschreibweise): ${n(m).de} m`,
          `Escribe en kilómetros (decimal): ${n(m).es} m`,
        ),
        { type: 'number' },
        { kind: 'number', value: val },
        [
          L(`1 km = 1,000 m. Divide by 1,000.`, `1 km = 1 000 m. Teile durch 1 000.`, `1 km = 1 000 m. Divide entre 1 000.`),
          L(`${n(m).en} m = ${n(val).en} km.`, `${n(m).de} m = ${n(val).de} km.`, `${n(m).es} m = ${n(val).es} km.`),
        ],
      )
    }
    const kg = ctx.rng.int(1, 12)
    const g = ctx.rng.pick([50, 125, 250, 400, 500, 750, 800])
    const val = Number((kg + g / 1000).toFixed(3))
    return ask(
      ctx,
      L(
        `Write in kilograms (decimal): ${n(kg).en} kg ${n(g).en} g`,
        `Schreibe in Kilogramm (Kommaschreibweise): ${n(kg).de} kg ${n(g).de} g`,
        `Escribe en kilogramos (decimal): ${n(kg).es} kg ${n(g).es} g`,
      ),
      { type: 'number' },
      { kind: 'number', value: val },
      [
        L(`1 kg = 1,000 g.`, `1 kg = 1 000 g.`, `1 kg = 1 000 g.`),
        L(`${n(kg).en} kg ${n(g).en} g = ${n(val).en} kg.`, `${n(kg).de} kg ${n(g).de} g = ${n(val).de} kg.`, `${n(kg).es} kg ${n(g).es} g = ${n(val).es} kg.`),
      ],
    )
  }
  if (ctx.mode === 'time') {
    const kind = ctx.rng.int(0, 4)
    if (kind === 0) {
      const h = ctx.rng.int(2, 8)
      return ask(
        ctx,
        L(`Convert to hours: ${n(h * 60).en} min`, `Rechne in die nächstgrößere Einheit (h) um: ${n(h * 60).de} min`, `Convierte a horas: ${n(h * 60).es} min`),
        { type: 'number' },
        { kind: 'number', value: h },
        [
          L(`60 min = 1 h. Divide ${n(h * 60).en} by 60.`, `60 min = 1 h. Teile ${n(h * 60).de} durch 60.`, `60 min = 1 h. Divide ${n(h * 60).es} entre 60.`),
          L(`${n(h * 60).en} min = ${n(h).en} h.`, `${n(h * 60).de} min = ${n(h).de} h.`, `${n(h * 60).es} min = ${n(h).es} h.`),
        ],
      )
    }
    if (kind === 1) {
      const mins = ctx.rng.int(2, 12) * 10
      return ask(
        ctx,
        L(`Convert to the next smaller unit (seconds): ${n(mins).en} min`, `Rechne in die nächstkleinere Einheit (s) um: ${n(mins).de} min`, `Convierte a la unidad menor siguiente (s): ${n(mins).es} min`),
        { type: 'number' },
        { kind: 'number', value: mins * 60 },
        [
          L(`1 min = 60 s. Multiply by 60.`, `1 min = 60 s. Multipliziere mit 60.`, `1 min = 60 s. Multiplica por 60.`),
          L(`${n(mins).en} × 60 = ${n(mins * 60).en} s.`, `${n(mins).de} × 60 = ${n(mins * 60).de} s.`, `${n(mins).es} × 60 = ${n(mins * 60).es} s.`),
        ],
      )
    }
    if (kind === 2) {
      const h = ctx.rng.int(2, 6)
      const m = ctx.rng.pick([10, 15, 20, 25, 30, 40, 45])
      return ask(
        ctx,
        L(`Convert to minutes: ${n(h).en} h ${n(m).en} min`, `Rechne in Minuten um: ${n(h).de} h ${n(m).de} min`, `Convierte a minutos: ${n(h).es} h ${n(m).es} min`),
        { type: 'number' },
        { kind: 'number', value: h * 60 + m },
        [
          L(`${n(h).en} h = ${n(h * 60).en} min.`, `${n(h).de} h = ${n(h * 60).de} min.`, `${n(h).es} h = ${n(h * 60).es} min.`),
          L(`${n(h * 60).en} + ${n(m).en} = ${n(h * 60 + m).en} min.`, `${n(h * 60).de} + ${n(m).de} = ${n(h * 60 + m).de} min.`, `${n(h * 60).es} + ${n(m).es} = ${n(h * 60 + m).es} min.`),
        ],
      )
    }
    if (kind === 3) {
      const days = ctx.rng.int(2, 6)
      return ask(
        ctx,
        L(`Convert to hours: ${n(days).en} days`, `Rechne in Stunden um: ${n(days).de} Tage`, `Convierte a horas: ${n(days).es} días`),
        { type: 'number' },
        { kind: 'number', value: days * 24 },
        [
          L(`1 day = 24 hours.`, `1 Tag = 24 Stunden.`, `1 día = 24 horas.`),
          L(`${n(days).en} × 24 = ${n(days * 24).en} h.`, `${n(days).de} × 24 = ${n(days * 24).de} h.`, `${n(days).es} × 24 = ${n(days * 24).es} h.`),
        ],
      )
    }
    const eur = ctx.rng.int(2, 15)
    const ct = ctx.rng.pick([5, 10, 25, 45, 50, 75, 90])
    return ask(
      ctx,
      L(`Convert to cents: ${n(eur + ct / 100).en} €`, `Rechne in Cent um: ${n(eur + ct / 100).de} €`, `Convierte a céntimos: ${n(eur + ct / 100).es} €`),
      { type: 'number' },
      { kind: 'number', value: eur * 100 + ct },
      [
        L(`1 € = 100 ct. Multiply by 100.`, `1 € = 100 ct. Multipliziere mit 100.`, `1 € = 100 ct. Multiplica por 100.`),
        L(`Result: ${n(eur * 100 + ct).en} ct.`, `Ergebnis: ${n(eur * 100 + ct).de} ct.`, `Resultado: ${n(eur * 100 + ct).es} ct.`),
      ],
    )
  }
  if (ctx.mode === 'compound') {
    const meters = ctx.rng.int(1, Math.max(1, knobNum(ctx, 'max', 6)))
    const cm = ctx.rng.int(5, 90)
    return ask(
      ctx,
      L(`How many centimeters are in ${n(meters).en} m ${n(cm).en} cm?`, `Wie viele Zentimeter sind ${n(meters).de} m ${n(cm).de} cm?`, `¿Cuántos centímetros hay en ${n(meters).es} m ${n(cm).es} cm?`),
      { type: 'number' },
      { kind: 'number', value: meters * 100 + cm },
      [
        L(`One meter is 100 centimeters, so ${n(meters).en} m = ${n(meters * 100).en} cm.`, `Ein Meter sind 100 Zentimeter, also sind ${n(meters).de} m = ${n(meters * 100).de} cm.`, `Un metro son 100 centímetros, así que ${n(meters).es} m = ${n(meters * 100).es} cm.`),
        L(`${n(meters * 100).en} + ${n(cm).en} = ${n(meters * 100 + cm).en}.`, `${n(meters * 100).de} + ${n(cm).de} = ${n(meters * 100 + cm).de}.`, `${n(meters * 100).es} + ${n(cm).es} = ${n(meters * 100 + cm).es}.`),
      ],
    )
  }
  return g4mdA({ ...ctx, mode: 'metric' })
}

export function g5mdB(ctx: Ctx) {
  const labels = ['1/8', '1/4', '1/2', '3/4', '1']
  const counts = labels.map(() => ctx.rng.int(1, Math.max(2, knobNum(ctx, 'qty', 4))))
  const values = [0.125, 0.25, 0.5, 0.75, 1]
  if (ctx.mode === 'greater') {
    const threshold = 0.5
    const total = counts.reduce((sum, count, index) => sum + (values[index] > threshold ? count : 0), 0)
    return ask(
      ctx,
      L('How many measurements are longer than 1/2?', 'Wie viele Messungen sind länger als 1/2?', '¿Cuántas medidas son más largas que 1/2?'),
      { type: 'number' },
      { kind: 'number', value: total },
      [
        L('1/2 itself is not longer than 1/2. Count only the marks to its right.', '1/2 selbst ist nicht länger als 1/2. Zähle nur die Marken rechts davon.', '1/2 mismo no es más largo que 1/2. Cuenta solo las marcas a su derecha.'),
        L(`That count is ${n(total).en}.`, `Diese Anzahl ist ${n(total).de}.`, `Esa cantidad es ${n(total).es}.`),
      ],
      { type: 'dots', labels, counts },
    )
  }
  const index = ctx.rng.int(0, labels.length - 1)
  return ask(
    ctx,
    L(`How many measurements are at ${labels[index]}?`, `Wie viele Messungen liegen bei ${labels[index]}?`, `¿Cuántas medidas hay en ${labels[index]}?`),
    { type: 'number' },
    { kind: 'number', value: counts[index] },
    [
      L('Count the dots above that fraction.', 'Zähle die Punkte über diesem Bruch.', 'Cuenta los puntos sobre esa fracción.'),
      L(`There are ${n(counts[index]).en}.`, `Es sind ${n(counts[index]).de}.`, `Hay ${n(counts[index]).es}.`),
    ],
    { type: 'dots', labels, counts },
  )
}

export function g5mdC(ctx: Ctx) {
  const top = knobNum(ctx, 'max', 8)
  const l = ctx.rng.int(2, Math.max(2, top))
  const w = ctx.rng.int(2, Math.max(2, top - 1))
  const h = ctx.rng.int(2, Math.max(2, top - 2))
  if (ctx.mode === 'layers') {
    return ask(
      ctx,
      L(`A prism is ${n(l).en} by ${n(w).en} by ${n(h).en} unit cubes. How many cubes fill it?`, `Ein Quader ist ${n(l).de} mal ${n(w).de} mal ${n(h).de} Einheitswürfel. Wie viele Würfel füllen ihn?`, `Un prisma mide ${n(l).es} por ${n(w).es} por ${n(h).es} cubos unitarios. ¿Cuántos cubos lo llenan?`),
      { type: 'number' },
      { kind: 'number', value: l * w * h },
      [
        L(`One layer holds ${n(l).en} × ${n(w).en} = ${n(l * w).en} cubes.`, `Eine Schicht hält ${n(l).de} × ${n(w).de} = ${n(l * w).de} Würfel.`, `Una capa contiene ${n(l).es} × ${n(w).es} = ${n(l * w).es} cubos.`),
        L(`${n(h).en} layers make ${n(l * w * h).en} cubes.`, `${n(h).de} Schichten ergeben ${n(l * w * h).de} Würfel.`, `${n(h).es} capas hacen ${n(l * w * h).es} cubos.`),
      ],
      { type: 'prism', l, w, h },
    )
  }
  if (ctx.mode === 'missing') {
    return ask(
      ctx,
      L(`The volume is ${n(l * w * h).en} cubic units. The base is ${n(l).en} by ${n(w).en}. What is the height?`, `Das Volumen ist ${n(l * w * h).de} Kubikeinheiten. Die Grundfläche ist ${n(l).de} mal ${n(w).de}. Wie hoch ist der Körper?`, `El volumen es ${n(l * w * h).es} unidades cúbicas. La base mide ${n(l).es} por ${n(w).es}. ¿Cuál es la altura?`),
      { type: 'number' },
      { kind: 'number', value: h },
      [
        L(`The base area is ${n(l * w).en}. Height = volume ÷ base area.`, `Die Grundfläche ist ${n(l * w).de}. Höhe = Volumen ÷ Grundfläche.`, `El área de la base es ${n(l * w).es}. Altura = volumen ÷ área de la base.`),
        L(`${n(l * w * h).en} ÷ ${n(l * w).en} = ${n(h).en}.`, `${n(l * w * h).de} ÷ ${n(l * w).de} = ${n(h).de}.`, `${n(l * w * h).es} ÷ ${n(l * w).es} = ${n(h).es}.`),
      ],
      { type: 'prism', l, w, h },
    )
  }
  return ask(
    ctx,
    L('What is the volume in cubic units?', 'Wie groß ist das Volumen in Kubikeinheiten?', '¿Cuál es el volumen en unidades cúbicas?'),
    { type: 'number' },
    { kind: 'number', value: l * w * h },
    [
      L('Volume of a rectangular prism is length × width × height.', 'Das Volumen eines Quaders ist Länge × Breite × Höhe.', 'El volumen de un prisma rectangular es largo × ancho × alto.'),
      L(`${n(l).en} × ${n(w).en} × ${n(h).en} = ${n(l * w * h).en}.`, `${n(l).de} × ${n(w).de} × ${n(h).de} = ${n(l * w * h).de}.`, `${n(l).es} × ${n(w).es} × ${n(h).es} = ${n(l * w * h).es}.`),
    ],
    { type: 'prism', l, w, h },
  )
}

export function g5gA(ctx: Ctx) {
  // The first quadrant by default. The quadrants toggle opens negative coordinates on every axis.
  const top = knobNum(ctx, 'max', 8)
  const four = knobBool(ctx, 'quadrants', false)
  const low = four ? -top : 0
  const grid = { xMin: low, xMax: top, yMin: low, yMax: top }
  const x = ctx.rng.int(low, top)
  const y = ctx.rng.int(low, top)
  if (ctx.mode === 'read') {
    return ask(
      ctx,
      L('What are the coordinates of the marked point? Enter x, then y.', 'Welche Koordinaten hat der markierte Punkt? Erst x, dann y.', '¿Cuáles son las coordenadas del punto marcado? Primero x, luego y.'),
      {
        type: 'multi',
        fields: [
          { id: 'x', label: L('x', 'x', 'x'), allowNegative: four },
          { id: 'y', label: L('y', 'y', 'y'), allowNegative: four },
        ],
      },
      { kind: 'multi', parts: { x, y } },
      [
        L('Move along the x-axis first, then up to the point.', 'Gehe zuerst entlang der x-Achse, dann nach oben zum Punkt.', 'Muévete primero por el eje x y luego sube hasta el punto.'),
        L(`The point is (${n(x).en}, ${n(y).en}).`, `Der Punkt ist (${n(x).de}, ${n(y).de}).`, `El punto es (${n(x).es}, ${n(y).es}).`),
      ],
      { type: 'coord', ...grid, points: [{ x, y }] },
    )
  }
  if (ctx.mode === 'distance') {
    const y2 = ctx.rng.int(low, top)
    const dist = Math.abs(y2 - y)
    return ask(
      ctx,
      L(
        `The library is at (${n(x).en}, ${n(y).en}) and the bakery is at (${n(x).en}, ${n(y2).en}). How many units apart are they?`,
        `Die Bibliothek liegt bei (${n(x).de}, ${n(y).de}) und die Bäckerei bei (${n(x).de}, ${n(y2).de}). Wie viele Einheiten liegen sie auseinander?`,
        `La biblioteca está en (${n(x).es}, ${n(y).es}) y la panadería en (${n(x).es}, ${n(y2).es}). ¿Cuántas unidades las separan?`,
      ),
      { type: 'number' },
      { kind: 'number', value: dist },
      [
        L('The x-coordinates match, so the distance is the difference of the y-coordinates.', 'Die x-Koordinaten stimmen überein, also ist der Abstand die Differenz der y-Koordinaten.', 'Las coordenadas x coinciden, así que la distancia es la diferencia de las coordenadas y.'),
        L(`|${n(y).en} − ${n(y2).en}| = ${n(dist).en}.`, `|${n(y).de} − ${n(y2).de}| = ${n(dist).de}.`, `|${n(y).es} − ${n(y2).es}| = ${n(dist).es}.`),
      ],
      { type: 'coord', ...grid, points: [{ x, y }, { x, y: y2 }] },
    )
  }
  return ask(
    ctx,
    L(`Plot the point (${n(x).en}, ${n(y).en}).`, `Setze den Punkt (${n(x).de}, ${n(y).de}).`, `Marca el punto (${n(x).es}, ${n(y).es}).`),
    { type: 'coordinate', ...grid },
    { kind: 'points', points: [{ x, y }] },
    [
      L('Start at the origin. Move x units to the right, then y units up.', 'Beginne im Ursprung. Gehe x Einheiten nach rechts, dann y Einheiten nach oben.', 'Empieza en el origen. Muévete x unidades a la derecha y luego y unidades hacia arriba.'),
      L(`You land at (${n(x).en}, ${n(y).en}).`, `Du landest bei (${n(x).de}, ${n(y).de}).`, `Llegas a (${n(x).es}, ${n(y).es}).`),
    ],
  )
}

export function g5gB(ctx: Ctx) {
  const sides = Math.min(6, Math.max(3, knobNum(ctx, 'sides', 4)))
  const right = knobBool(ctx, 'twist', false)
  const shape = sides <= 3 ? 'triangle' as const : sides === 5 ? 'pentagon' as const : sides >= 6 ? 'hexagon' as const : right ? 'rectangle' as const : 'rhombus' as const
  const actual = shape === 'triangle' ? 3 : shape === 'pentagon' ? 5 : shape === 'hexagon' ? 6 : 4
  const name = shape === 'triangle' ? L('triangle', 'Dreieck', 'triángulo') : shape === 'pentagon' ? L('pentagon', 'Fünfeck', 'pentágono') : shape === 'hexagon' ? L('hexagon', 'Sechseck', 'hexágono') : shape === 'rectangle' ? L('rectangle', 'Rechteck', 'rectángulo') : L('rhombus', 'Raute', 'rombo')
  if (ctx.mode === 'figure') {
    const pack = textChoice(
      name,
      [
        L('scalene triangle', 'ungleichseitiges Dreieck', 'triángulo escaleno'),
        L('pentagon', 'Fünfeck', 'pentágono'),
        L('hexagon', 'Sechseck', 'hexágono'),
        L('A figure with only one pair of parallel sides', 'Eine Figur mit nur einem parallelen Paar', 'Una figura con un solo par de lados paralelos'),
      ].filter((item) => item.en !== name.en).slice(0, Math.max(2, Math.min(3, knobNum(ctx, 'qty', 2)))),
      ctx.rng,
    )
    const prompt = actual === 4 && right
      ? L('Which figure has 4 sides and 4 right angles?', 'Welche Figur hat 4 Seiten und 4 rechte Winkel?', '¿Cuál figura tiene 4 lados y 4 ángulos rectos?')
      : actual === 4
        ? L('Which figure has 4 equal sides and is not required to have right angles?', 'Welche Figur hat 4 gleiche Seiten und muss keine rechten Winkel haben?', '¿Cuál figura tiene 4 lados iguales y no exige ángulos rectos?')
        : L(`Which figure has ${n(actual).en} sides?`, `Welche Figur hat ${n(actual).de} Seiten?`, `¿Cuál figura tiene ${n(actual).es} lados?`)
    return ask(ctx, prompt, { type: 'choice', options: pack.options }, pack.answer, [
      L(`Count the sides. This figure has ${n(actual).en}.`, `Zähle die Seiten. Diese Figur hat ${n(actual).de}.`, `Cuenta los lados. Esta figura tiene ${n(actual).es}.`),
      L(`The name that fits is ${name.en}.`, `Der passende Name ist ${name.de}.`, `El nombre que encaja es ${name.es}.`),
    ], { type: 'shape', shape })
  }
  const copies = Math.max(1, knobNum(ctx, 'qty', 2))
  const pack = textChoice(
    L(`A ${name.en} has ${n(actual).en} sides.`, `Ein ${name.de} hat ${n(actual).de} Seiten.`, `Un ${name.es} tiene ${n(actual).es} lados.`),
    [
      L(`A ${name.en} has ${n(actual + copies).en} sides.`, `Ein ${name.de} hat ${n(actual + copies).de} Seiten.`, `Un ${name.es} tiene ${n(actual + copies).es} lados.`),
      L('A triangle can have two right angles.', 'Ein Dreieck kann zwei rechte Winkel haben.', 'Un triángulo puede tener dos ángulos rectos.'),
      L('Every rectangle is a triangle.', 'Jedes Rechteck ist ein Dreieck.', 'Todo rectángulo es un triángulo.'),
    ].slice(0, Math.max(2, Math.min(3, copies))),
    ctx.rng,
  )
  return ask(
    ctx,
    L('Which statement is true?', 'Welcher Satz stimmt?', '¿Cuál afirmación es cierta?'),
    { type: 'choice', options: pack.options },
    pack.answer,
    [
      L(`A ${name.en} has ${n(actual).en} sides.`, `Ein ${name.de} hat ${n(actual).de} Seiten.`, `Un ${name.es} tiene ${n(actual).es} lados.`),
      L('The other sentences add extra sides or mix the categories.', 'Die anderen Sätze fügen Seiten hinzu oder vermischen die Kategorien.', 'Las otras oraciones agregan lados o mezclan las categorías.'),
    ],
  )
}

function groupPiece(count: number, one: Localized, many: Localized): Localized | null {
  if (count <= 0) return null
  const word = count === 1 ? one : many
  return L(`${n(count).en} ${word.en}`, `${n(count).de} ${word.de}`, `${n(count).es} ${word.es}`)
}

export function groupedWords(value: number): Localized {
  const abs = Math.abs(Math.trunc(value))
  const trillions = Math.floor(abs / 1_000_000_000_000)
  const billions = Math.floor(abs / 1_000_000_000) % 1000
  const millions = Math.floor(abs / 1_000_000) % 1000
  const thousands = Math.floor(abs / 1000) % 1000
  const rest = abs % 1000
  const parts = [
    groupPiece(trillions, L('trillion', 'Billion', 'billón'), L('trillion', 'Billionen', 'billones')),
    groupPiece(billions, L('billion', 'Milliarde', 'mil millones'), L('billion', 'Milliarden', 'mil millones')),
    groupPiece(millions, L('million', 'Million', 'millón'), L('million', 'Millionen', 'millones')),
    groupPiece(thousands, L('thousand', 'Tausend', 'mil'), L('thousand', 'Tausend', 'mil')),
    rest > 0 ? n(rest) : null,
  ].filter((part): part is Localized => part != null)
  if (!parts.length) return n(0)
  return L(parts.map((part) => part.en).join(' '), parts.map((part) => part.de).join(' '), parts.map((part) => part.es).join(' '))
}

function largeDigits(ctx: Ctx) {
  return Math.min(15, Math.max(3, knobNum(ctx, 'digits', 6)))
}

function wholeOf(ctx: Ctx, digits: number) {
  const width = Math.min(15, Math.max(1, digits))
  const lo = width <= 1 ? 0 : 10 ** (width - 1)
  const hi = 10 ** width - 1
  return Math.min(hi, Math.max(lo, ctx.rng.int(lo, Math.max(lo, hi))))
}

export function g5nbtC(ctx: Ctx) {
  const digits = largeDigits(ctx)
  if (ctx.mode === 'neighbor') {
    let value = wholeOf(ctx, digits)
    if (ctx.rng.chance(0.6)) {
      const power = 10 ** ctx.rng.int(1, Math.max(1, digits - 1))
      value = ctx.rng.chance(0.5) ? power : Math.max(1, power - 1)
    }
    return ask(
      ctx,
      L(`Write the predecessor and the successor of ${n(value).en}.`, `Schreibe Vorgänger und Nachfolger von ${n(value).de}.`, `Escribe el anterior y el siguiente de ${n(value).es}.`),
      {
        type: 'multi',
        fields: [
          { id: 'before', label: L('Predecessor', 'Vorgänger', 'Anterior') },
          { id: 'after', label: L('Successor', 'Nachfolger', 'Siguiente') },
        ],
      },
      { kind: 'multi', parts: { before: value - 1, after: value + 1 } },
      [
        L('The predecessor is one less. The successor is one more.', 'Der Vorgänger ist eins weniger. Der Nachfolger ist eins mehr.', 'El anterior es uno menos. El siguiente es uno más.'),
        L(`${n(value - 1).en} comes just before ${n(value).en}, and ${n(value + 1).en} comes just after.`, `${n(value - 1).de} steht direkt vor ${n(value).de}, und ${n(value + 1).de} direkt danach.`, `${n(value - 1).es} va justo antes de ${n(value).es}, y ${n(value + 1).es} justo después.`),
      ],
    )
  }
  if (ctx.mode === 'compare') {
    const value = wholeOf(ctx, digits)
    const useWords = knobFlag(ctx, 'words')
    let other = value
    if (!useWords || ctx.rng.chance(0.65)) {
      const delta = ctx.rng.pick([1, -1, 10, -10, 100, -100, 1000, -1000, 1_000_000, -1_000_000])
      other = value + delta
      if (other < 0) other = value + Math.abs(delta)
    }
    if (!useWords && other === value) other = value + ctx.rng.pick([1, 10, 1000])
    const wordsOnLeft = useWords && ctx.rng.chance(0.5)
    const left = wordsOnLeft ? groupedWords(value) : n(value)
    const right = wordsOnLeft ? n(other) : useWords ? groupedWords(other) : n(other)
    const sign = value < other ? '<' : value > other ? '>' : '='
    return ask(
      ctx,
      L('Which sign is true?', 'Welches Zeichen stimmt?', '¿Qué signo es cierto?'),
      { type: 'compare', left, right },
      { kind: 'compare', sign },
      [
        L('Turn a number written in words into digits, then compare from the largest place.', 'Wandle eine Zahl in Worten in Ziffern um und vergleiche von der größten Stelle aus.', 'Convierte un número en palabras a cifras y compara desde el lugar mayor.'),
        L(`${n(value).en} ${sign} ${n(other).en}.`, `${n(value).de} ${sign} ${n(other).de}.`, `${n(value).es} ${sign} ${n(other).es}.`),
      ],
    )
  }
  if (ctx.mode === 'order') {
    const howMany = Math.min(6, Math.max(3, knobNum(ctx, 'count', 4)))
    const values: number[] = []
    let guard = 0
    while (values.length < howMany && guard < 40) {
      const width = ctx.rng.int(Math.max(1, digits - 2), digits)
      const next = wholeOf(ctx, width)
      if (!values.includes(next)) values.push(next)
      guard += 1
    }
    while (values.length < howMany) values.push((values[values.length - 1] ?? 10) + values.length * 3 + 1)
    if (values[0] >= 10) {
      const chars = String(values[0]).split('')
      const index = ctx.rng.int(0, chars.length - 2)
      const swap = chars[index]
      chars[index] = chars[index + 1]
      chars[index + 1] = swap
      const close = Number(chars.join(''))
      if (close !== values[0] && !values.includes(close)) values[1] = close
    }
    const ids = values.map((value, index) => `${value}:${index}`)
    const correct = values.map((value, index) => ({ value, id: ids[index] })).sort((a, b) => a.value - b.value || a.id.localeCompare(b.id)).map((item) => item.id)
    const shown = shuffleNotSorted(ids, correct, ctx.rng)
    return ask(
      ctx,
      L('Order the numbers from least to greatest.', 'Ordne die Zahlen von der kleinsten zur größten.', 'Ordena los números de menor a mayor.'),
      { type: 'order', items: shown.map((id) => ({ id, label: n(Number(id.split(':')[0])) })) },
      { kind: 'order', ids: correct },
      [
        L('Compare the largest place first. A number with fewer digits is smaller when the others are at least that long.', 'Vergleiche zuerst die größte Stelle. Eine Zahl mit weniger Stellen ist kleiner, wenn die anderen mindestens so lang sind.', 'Compara primero el lugar mayor. Un número con menos cifras es menor cuando los otros son al menos así de largos.'),
        L(`The order is ${[...values].sort((a, b) => a - b).map((value) => n(value).en).join(', ')}.`, `Die Reihenfolge ist ${[...values].sort((a, b) => a - b).map((value) => n(value).de).join(', ')}.`, `El orden es ${[...values].sort((a, b) => a - b).map((value) => n(value).es).join(', ')}.`),
      ],
    )
  }
  if (ctx.mode === 'round') {
    const place = chosenRoundPlace(ctx, digits)
    const safe = avoidTie(wholeOf(ctx, digits), place)
    const rounded = roundHalfUp(safe, place)
    const phrase = roundPhrase(place)
    return ask(
      ctx,
      L(`Round ${n(safe).en} to ${phrase.en}.`, `Runde ${n(safe).de} auf ${phrase.de}.`, `Redondea ${n(safe).es} a ${phrase.es}.`),
      { type: 'number' },
      { kind: 'number', value: rounded },
      [
        L('Look one digit to the right of the place you are rounding to.', 'Schau eine Ziffer rechts von der Stelle, auf die du rundest.', 'Mira una cifra a la derecha del lugar al que redondeas.'),
        L(`${n(safe).en} rounds to ${n(rounded).en}.`, `${n(safe).de} wird zu ${n(rounded).de}.`, `${n(safe).es} se redondea a ${n(rounded).es}.`),
      ],
    )
  }
  if (ctx.mode === 'line') {
    const stepTable = [1, 10, 50, 100, 500, 1000, 5000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000, 10_000_000_000, 100_000_000_000, 1_000_000_000_000]
    const step = [...stepTable].reverse().find((item) => item * 12 < 10 ** digits) ?? 10
    let target = Math.max(step, Math.round(wholeOf(ctx, digits) / step) * step)
    const before = ctx.rng.int(3, 5)
    let min = Math.max(0, target - before * step)
    min -= min % step
    let max = min + step * ctx.rng.int(8, 12)
    if (target < min || target > max) target = min + step * 4
    if (target > max) max = target + step * 3
    return ask(
      ctx,
      L(
        `Place ${n(target).en} on the number line. It runs from ${n(min).en} to ${n(max).en}.`,
        `Setze ${n(target).de} auf den Zahlenstrahl. Er geht von ${n(min).de} bis ${n(max).de}.`,
        `Ubica ${n(target).es} en la recta numérica. Va de ${n(min).es} a ${n(max).es}.`,
      ),
      { type: 'numberline', min, max, step },
      { kind: 'number', value: target },
      [
        L(`Each jump is ${n(step).en}. Count the jumps from ${n(min).en}.`, `Jeder Sprung ist ${n(step).de}. Zähle die Sprünge ab ${n(min).de}.`, `Cada salto es ${n(step).es}. Cuenta los saltos desde ${n(min).es}.`),
        L(`${n(target).en} sits on this line.`, `${n(target).de} liegt auf diesem Strahl.`, `${n(target).es} queda en esta recta.`),
      ],
    )
  }
  const width = digits
  const used = knobFlag(ctx, 'words') && ctx.rng.chance(0.5) ? ctx.rng.int(Math.max(1, width - 3), width) : width
  const value = wholeOf(ctx, used)
  const cells = String(value).padStart(width, '0').slice(-width).split('').map(Number)
  const words = knobFlag(ctx, 'words')
  return ask(
    ctx,
    words
      ? L(`Enter ${groupedWords(value).en} in the place-value chart.`, `Trage ${groupedWords(value).de} in die Stellenwerttafel ein.`, `Escribe ${groupedWords(value).es} en el tablero de valor posicional.`)
      : L(`Build ${n(value).en} in the place-value chart.`, `Baue ${n(value).de} in der Stellenwerttafel.`, `Arma ${n(value).es} en el tablero de valor posicional.`),
    { type: 'digits', columns: placeColumns(width) },
    { kind: 'digits', digits: cells },
    [
      L('Each column is worth ten times the column on its right. Empty places are zeros.', 'Jede Spalte ist zehnmal so viel wert wie die Spalte rechts. Leere Stellen sind Nullen.', 'Cada columna vale diez veces la de su derecha. Los lugares vacíos son ceros.'),
      L(`The digits are ${cells.join(' ')}.`, `Die Ziffern sind ${cells.join(' ')}.`, `Las cifras son ${cells.join(' ')}.`),
    ],
  )
}

void knobFlag
void reducedMixed
void scene
void roundTo
