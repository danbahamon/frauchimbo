import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import type { Locale, Question, ShapeKind, Stimulus } from '../lib/types'
import { t, tx } from '../lib/i18n'
import { formatNumber } from '../lib/math'
import { numberLineFraction } from '../lib/review'
import { Expr, MathText, Tx } from './MathText'
import { ShadeBar } from './ShadeBar'

export function ShapeFig({ shape, parts, shaded, uneven }: { shape: ShapeKind; parts?: number; shaded?: number; uneven?: boolean }) {
  const cuts = parts ?? 0
  return (
    <svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true">
      {shape === 'square' ? <rect x="32" y="18" width="56" height="56" fill="#f0d7a4" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'rectangle' ? <rect x="18" y="28" width="84" height="40" fill="#d7f3ef" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'triangle' || shape === 'scalene' ? <polygon points={shape === 'scalene' ? '18,74 96,74 70,16' : '60,14 104,76 16,76'} fill="#fde8e4" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'right-triangle' ? <polygon points="22,74 98,74 22,20" fill="#fde8e4" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'rhombus' ? <polygon points="60,12 100,46 60,80 20,46" fill="#fff1c4" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'parallelogram' ? <polygon points="28,70 92,70 108,22 44,22" fill="#e6e9f8" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'trapezoid' ? <polygon points="28,72 92,72 78,22 42,22" fill="#e7f0df" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'pentagon' ? <polygon points="60,12 102,40 86,78 34,78 18,40" fill="#f0d7a4" stroke="#1c1712" strokeWidth="3" /> : null}
      {shape === 'hexagon' ? <polygon points="38,18 82,18 104,46 82,74 38,74 16,46" fill="#d7f3ef" stroke="#1c1712" strokeWidth="3" /> : null}
      {cuts > 0 && shape === 'square'
        ? Array.from({ length: cuts }, (_, index) => {
            const w = uneven ? 56 * ((index + 1.4) / cuts) * 0.55 : 56 / cuts
            const x = 32 + (uneven ? index * (56 / cuts) * 0.85 : index * (56 / cuts))
            return <rect key={index} x={x} y="18" width={Math.max(6, w)} height="56" fill={index < (shaded ?? 0) ? '#e25b45' : 'transparent'} opacity="0.85" />
          })
        : null}
      {cuts > 0 && shape === 'rectangle'
        ? Array.from({ length: cuts }, (_, index) => (
            <rect key={index} x={18 + (index * 84) / cuts} y="28" width={84 / cuts} height="40" fill={index < (shaded ?? 0) ? '#e25b45' : 'transparent'} />
          ))
        : null}
    </svg>
  )
}

export function ClockFace({ h, m, interactive = false }: { h: number; m: number; interactive?: boolean }) {
  const minute = m * 6
  const hour = (h % 12) * 30 + m * 0.5
  return (
    <svg viewBox="0 0 200 200" width={interactive ? 220 : 180} aria-hidden="true">
      <circle cx="100" cy="100" r="86" fill="#fffaf3" stroke="#1c1712" strokeWidth="4" />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = ((index + 1) * 30 * Math.PI) / 180
        const x = 100 + Math.sin(angle) * 70
        const y = 100 - Math.cos(angle) * 70
        return (
          <text key={index} x={x} y={y + 4} textAnchor="middle" fontSize="13" fontFamily="Fraunces, serif">
            {index + 1}
          </text>
        )
      })}
      <line x1="100" y1="100" x2={100 + Math.sin((hour * Math.PI) / 180) * 46} y2={100 - Math.cos((hour * Math.PI) / 180) * 46} stroke="#1c1712" strokeWidth="6" strokeLinecap="round" />
      <line x1="100" y1="100" x2={100 + Math.sin((minute * Math.PI) / 180) * 68} y2={100 - Math.cos((minute * Math.PI) / 180) * 68} stroke="#e25b45" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="100" r="5" fill="#0f766e" />
    </svg>
  )
}

function ChartFig({ labels, values, colors, axisMax, locale }: Extract<Stimulus, { type: 'chart' }> & { locale: Locale }) {
  const height = 160
  return (
    <div className="chart-frame">
      <div className="y-axis" style={{ height }} aria-hidden="true">
        <span>{axisMax}</span>
        <span>{Math.round(axisMax / 2)}</span>
        <span>0</span>
      </div>
      <div className="chart" style={{ ['--chart-h' as string]: `${height}px` }}>
        {values.map((value, index) => (
          <div className="bar-col" key={index}>
            <div className="bar-hit">
              <div className="bar-fill" style={{ height: `${axisMax ? (value / axisMax) * 100 : 0}%`, background: colors[index] ?? '#0f766e' }} />
            </div>
            <small>{tx(locale, labels[index])}</small>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StimulusView({ stimulus, locale }: { stimulus?: Stimulus; locale: Locale }) {
  if (!stimulus) return null
  if (stimulus.type === 'expression') return <div className="figure"><Expr parts={stimulus[locale]} /></div>
  if (stimulus.type === 'scene') {
    const icon =
      stimulus.tone === 'sky' ? (
        <svg viewBox="0 0 36 22" width="36" height="22" aria-hidden="true">
          <path d="M8 16h18a5 5 0 0 0 .5-9.98A7 7 0 0 0 13 5.5 5 5 0 0 0 8 16z" fill="currentColor" opacity="0.22" />
          <path d="M5 10c2.2-2.2 4.5-2.2 6.2 0 1.7-2.2 4-2.2 6.2 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : stimulus.tone === 'bay' ? (
        <svg viewBox="0 0 36 22" width="36" height="22" aria-hidden="true">
          <path d="M3 13c3-3 6-3 9 0s6 3 9 0 6-3 9 0 3 2 4 1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M6 18c3-2.5 6-2.5 9 0s6 2.5 9 0 6-2.5 9 0" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" strokeLinecap="round" />
        </svg>
      ) : stimulus.tone === 'kitchen' ? (
        <svg viewBox="0 0 36 22" width="36" height="22" aria-hidden="true">
          <path d="M8 12h20a10 10 0 0 1-20 0z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.7" />
          <path d="M14 5c0 2 1 2 1 4M20 4c0 2 1 2 1 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 36 22" width="36" height="22" aria-hidden="true">
          <path d="M6 10h24l-2 9H8z" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 10c0-4 12-4 12 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    return (
      <div className="scene" data-tone={stimulus.tone}>
        {icon}
        <span className="fine">{t(locale, `scene.${stimulus.tone}`)}</span>
      </div>
    )
  }
  if (stimulus.type === 'clock') return <div className="figure" style={{ textAlign: 'center' }}><ClockFace h={stimulus.h} m={stimulus.m} /></div>
  if (stimulus.type === 'chart') return <div className="figure"><ChartFig {...stimulus} locale={locale} /></div>
  if (stimulus.type === 'grid') {
    const on = Array.from({ length: stimulus.rows * stimulus.cols }, (_, index) => index < stimulus.shaded)
    return (
      <div className="figure">
        <ShadeBar rows={stimulus.rows} cols={stimulus.cols} on={on} locale={locale} />
      </div>
    )
  }
  if (stimulus.type === 'shape') return <div className="figure" style={{ textAlign: 'center' }}><ShapeFig shape={stimulus.shape} parts={stimulus.parts} shaded={stimulus.shadedParts} /></div>
  if (stimulus.type === 'rect') {
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <svg viewBox="0 0 220 120" width="220">
          <rect x="30" y="20" width={Math.min(160, stimulus.w * 16)} height={Math.min(80, stimulus.h * 14)} fill="#d7f3ef" stroke="#1c1712" strokeWidth="3" />
          <text x="40" y="16" fontSize="12">{stimulus.w}</text>
          <text x="8" y="50" fontSize="12">{stimulus.h}</text>
        </svg>
      </div>
    )
  }
  if (stimulus.type === 'triangle') {
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <svg viewBox="0 0 220 120" width="220">
          <polygon points="30,100 190,100 110,24" fill="#fde8e4" stroke="#1c1712" strokeWidth="3" />
          <text x="96" y="116" fontSize="12">{stimulus.b}</text>
          <text x="118" y="64" fontSize="12">{stimulus.h}</text>
        </svg>
      </div>
    )
  }
  if (stimulus.type === 'prism') {
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <svg viewBox="0 0 220 140" width="220">
          <polygon points="40,70 120,40 180,70 100,100" fill="#e6e9f8" stroke="#1c1712" strokeWidth="3" />
          <polygon points="40,70 100,100 100,130 40,100" fill="#d7f3ef" stroke="#1c1712" strokeWidth="3" />
          <polygon points="100,100 180,70 180,100 100,130" fill="#f0d7a4" stroke="#1c1712" strokeWidth="3" />
          <text x="70" y="78" fontSize="12">{stimulus.l}×{stimulus.w}×{stimulus.h}</text>
        </svg>
      </div>
    )
  }
  if (stimulus.type === 'circle') {
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <svg viewBox="0 0 180 140" width="180">
          <circle cx="90" cy="74" r="48" fill="none" stroke="#1c1712" strokeWidth="3" />
          <line x1="90" y1="74" x2="138" y2="74" stroke="#e25b45" strokeWidth="3" />
          <text x="100" y="68" fontSize="13">r={stimulus.r}</text>
        </svg>
      </div>
    )
  }
  if (stimulus.type === 'angle' || stimulus.type === 'protractor') {
    const deg = stimulus.degrees
    const rad = (deg * Math.PI) / 180
    const rx = 120 + Math.cos(rad) * 90
    const ry = 110 - Math.sin(rad) * 90
    const arcX = 120 + Math.cos(rad) * 26
    const arcY = 110 - Math.sin(rad) * 26
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <svg viewBox="0 0 240 140" width="240">
          {stimulus.type === 'protractor' ? <path d="M30 110 A90 90 0 0 1 210 110" fill="none" stroke="#cbbba8" strokeWidth="18" /> : null}
          {deg > 0 ? <path d={`M146 110 A26 26 0 0 0 ${arcX.toFixed(1)} ${arcY.toFixed(1)}`} fill="none" stroke="#e25b45" strokeWidth="2.5" opacity="0.55" /> : null}
          <line x1="120" y1="110" x2="210" y2="110" stroke="#1c1712" strokeWidth="3" strokeLinecap="round" />
          <line x1="120" y1="110" x2={rx} y2={ry} stroke="#e25b45" strokeWidth="3" strokeLinecap="round" />
          <circle cx="120" cy="110" r="4" fill="#1c1712" />
          {stimulus.type === 'protractor'
            ? [0, 30, 60, 90, 120, 150, 180].map((mark) => {
                const a = (mark * Math.PI) / 180
                return (
                  <g key={mark}>
                    <line x1={120 + Math.cos(a) * 81} y1={110 - Math.sin(a) * 81} x2={120 + Math.cos(a) * 99} y2={110 - Math.sin(a) * 99} stroke="#5c5348" strokeWidth="1.2" />
                    <text x={120 + Math.cos(a) * 68} y={110 - Math.sin(a) * 68 + 3} textAnchor="middle" fontSize="9.5" fill="#1c1712">{mark}</text>
                  </g>
                )
              })
            : null}
        </svg>
      </div>
    )
  }
  if (stimulus.type === 'dots') {
    return (
      <div className="figure">
        <div className="chart" style={{ alignItems: 'end', height: 140 }}>
          {stimulus.counts.map((count, index) => (
            <div key={index} className="bar-col">
              <div>{Array.from({ length: count }, (_, dot) => <div key={dot} className="cell on" style={{ width: 16, height: 16, margin: 2 }} />)}</div>
              <small>{stimulus.labels[index]}</small>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (stimulus.type === 'coord') {
    return <CoordFig {...stimulus} />
  }
  if (stimulus.type === 'balance') {
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <div className="expr"><Tx locale={locale} value={stimulus.left} /> <span>=</span> <Tx locale={locale} value={stimulus.right} /></div>
      </div>
    )
  }
  if (stimulus.type === 'numberline') {
    const span = Math.max(1, stimulus.max - stimulus.min)
    const ticks: number[] = []
    if (stimulus.step > 0) {
      const count = Math.round(span / stimulus.step)
      if (count <= 20) {
        for (let i = 0; i <= count; i++) ticks.push(stimulus.min + i * stimulus.step)
      }
    }
    const px = stimulus.point != null ? 24 + ((stimulus.point - stimulus.min) / span) * 272 : null
    return (
      <div className="figure">
        <svg viewBox="0 0 320 82" width="100%">
          <line x1="20" y1="48" x2="302" y2="48" stroke="#1c1712" strokeWidth="2.5" />
          <polygon points="304,48 296,43 296,53" fill="#1c1712" />
          {ticks.map((v) => {
            const x = 24 + ((v - stimulus.min) / span) * 272
            return <line key={`t-${v}`} x1={x} y1="42" x2={x} y2="54" stroke="#8a7e72" strokeWidth="1.2" />
          })}
          {stimulus.marks.map((mark) => {
            const x = 24 + ((mark.at - stimulus.min) / span) * 272
            return (
              <g key={`${mark.at}-${mark.label}`}>
                <line x1={x} y1="38" x2={x} y2="58" stroke="#1c1712" strokeWidth="2" />
                <text x={x} y="74" textAnchor="middle" fontSize="11" fill="#1c1712">{mark.label}</text>
              </g>
            )
          })}
          {px != null ? (
            <g>
              <line x1={px} y1="22" x2={px} y2="42" stroke="#0d7a67" strokeWidth="2" />
              <circle cx={px} cy="48" r="6" fill="#0d7a67" stroke="#fff" strokeWidth="2" />
              <text x={px} y="16" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0d7a67">?</text>
            </g>
          ) : null}
        </svg>
      </div>
    )
  }
  if (stimulus.type === 'geo') {
    return (
      <div className="figure" style={{ textAlign: 'center' }}>
        <GeoFig kind={stimulus.kind} angle={stimulus.angle} labels={stimulus.labels} />
      </div>
    )
  }
  if (stimulus.type === 'pair-lists') {
    return (
      <div className="figure">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div><b><Tx locale={locale} value={stimulus.aTitle} /></b><div>{stimulus.a.join(', ')}</div></div>
          <div><b><Tx locale={locale} value={stimulus.bTitle} /></b><div>{stimulus.b.join(', ')}</div></div>
        </div>
      </div>
    )
  }
  if (stimulus.type === 'marbles' || stimulus.type === 'spinner') return null
  return null
}

function CoordFig({ xMin, xMax, yMin, yMax, points }: Extract<Stimulus, { type: 'coord' }>) {
  const w = 240
  const h = 240
  const sx = (x: number) => 24 + ((x - xMin) / (xMax - xMin)) * (w - 48)
  const sy = (y: number) => h - 24 - ((y - yMin) / (yMax - yMin)) * (h - 48)
  const lines = []
  for (let x = xMin; x <= xMax; x++) lines.push(<line key={`x${x}`} x1={sx(x)} y1={20} x2={sx(x)} y2={h - 20} stroke="#eadfce" />)
  for (let y = yMin; y <= yMax; y++) lines.push(<line key={`y${y}`} x1={20} y1={sy(y)} x2={w - 20} y2={sy(y)} stroke="#eadfce" />)
  const labels = []
  const step = Math.max(xMax - xMin, yMax - yMin) > 12 ? 2 : 1
  for (let x = xMin; x <= xMax; x += step) labels.push(<text key={`lx${x}`} x={sx(x)} y={Math.min(h - 3, sy(0) + 13)} textAnchor="middle" fontSize="10" fill="#1c1712">{x}</text>)
  for (let y = yMin; y <= yMax; y += step) {
    if (y === 0) continue
    labels.push(<text key={`ly${y}`} x={Math.max(9, sx(0) - 6)} y={sy(y) + 3} textAnchor="end" fontSize="10" fill="#1c1712">{y}</text>)
  }
  return (
    <div className="figure" style={{ textAlign: 'center' }}>
      <svg className="plane" viewBox={`0 0 ${w} ${h}`}>
        {lines}
        <line x1={sx(0)} y1="16" x2={sx(0)} y2={h - 16} stroke="#1c1712" strokeWidth="2" />
        <line x1="16" y1={sy(0)} x2={w - 16} y2={sy(0)} stroke="#1c1712" strokeWidth="2" />
        {labels}
        {points.map((point, index) => <circle key={index} cx={sx(point.x)} cy={sy(point.y)} r="6" fill="#e25b45" />)}
      </svg>
    </div>
  )
}

function GeoFig({ kind, angle, labels }: Omit<Extract<Stimulus, { type: 'geo' }>, 'type'>) {
  const cx = 140
  const cy = 75
  const [a, b] = labels
  return (
    <svg viewBox="0 0 280 150" width="100%" style={{ maxWidth: 320 }}>
      <g transform={`rotate(${angle} ${cx} ${cy})`}>
        {kind === 'segment' ? (
          <>
            <line x1="65" y1={cy} x2="215" y2={cy} stroke="#0d7a67" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="65" cy={cy} r="5.5" fill="#1c1712" />
            <circle cx="215" cy={cy} r="5.5" fill="#1c1712" />
            <text x="65" y={cy - 14} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1712">{a}</text>
            <text x="215" y={cy - 14} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1712">{b}</text>
          </>
        ) : null}
        {kind === 'ray' ? (
          <>
            <line x1="60" y1={cy} x2="245" y2={cy} stroke="#0d7a67" strokeWidth="3.5" />
            <polygon points="252,75 240,68 240,82" fill="#0d7a67" />
            <circle cx="60" cy={cy} r="5.5" fill="#1c1712" />
            <circle cx="170" cy={cy} r="4" fill="#1c1712" />
            <text x="60" y={cy - 14} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1712">{a}</text>
            <text x="170" y={cy - 14} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1712">{b}</text>
          </>
        ) : null}
        {kind === 'line' ? (
          <>
            <line x1="35" y1={cy} x2="245" y2={cy} stroke="#0d7a67" strokeWidth="3.5" />
            <polygon points="28,75 40,68 40,82" fill="#0d7a67" />
            <polygon points="252,75 240,68 240,82" fill="#0d7a67" />
            <circle cx="95" cy={cy} r="4" fill="#1c1712" />
            <circle cx="185" cy={cy} r="4" fill="#1c1712" />
            <text x="95" y={cy - 14} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1712">{a}</text>
            <text x="185" y={cy - 14} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1712">{b}</text>
          </>
        ) : null}
        {kind === 'parallel' ? (
          <>
            <line x1="40" y1={cy - 22} x2="240" y2={cy - 22} stroke="#0d7a67" strokeWidth="3.2" />
            <line x1="40" y1={cy + 22} x2="240" y2={cy + 22} stroke="#e25b45" strokeWidth="3.2" />
            <text x="50" y={cy - 30} fontSize="14" fontWeight="700" fill="#0d7a67">{a}</text>
            <text x="50" y={cy + 40} fontSize="14" fontWeight="700" fill="#e25b45">{b}</text>
          </>
        ) : null}
        {kind === 'perpendicular' ? (
          <>
            <line x1="45" y1={cy} x2="235" y2={cy} stroke="#0d7a67" strokeWidth="3.2" />
            <line x1={cx} y1="18" x2={cx} y2="132" stroke="#e25b45" strokeWidth="3.2" />
            <path d={`M ${cx} ${cy - 16} L ${cx + 16} ${cy - 16} L ${cx + 16} ${cy}`} fill="none" stroke="#1c1712" strokeWidth="2" />
            <circle cx={cx + 8} cy={cy - 8} r="1.8" fill="#1c1712" />
            <text x="54" y={cy - 10} fontSize="14" fontWeight="700" fill="#0d7a67">{a}</text>
            <text x={cx + 12} y="30" fontSize="14" fontWeight="700" fill="#e25b45">{b}</text>
          </>
        ) : null}
        {kind === 'intersecting' ? (
          <>
            <line x1="45" y1={cy} x2="235" y2={cy} stroke="#0d7a67" strokeWidth="3.2" />
            <line x1="88" y1="22" x2="192" y2="128" stroke="#e25b45" strokeWidth="3.2" />
            <text x="54" y={cy - 10} fontSize="14" fontWeight="700" fill="#0d7a67">{a}</text>
            <text x="195" y="122" fontSize="14" fontWeight="700" fill="#e25b45">{b}</text>
          </>
        ) : null}
      </g>
    </svg>
  )
}

export function groupBySkill(questions: Question[]) {
  const groups: { skillId: string; items: { question: Question; index: number }[] }[] = []
  questions.forEach((question, index) => {
    const last = groups[groups.length - 1]
    if (last && last.skillId === question.skillId) last.items.push({ question, index })
    else groups.push({ skillId: question.skillId, items: [{ question, index }] })
  })
  return groups
}

export const PLANE = { w: 280, h: 280, pad: 28 }

export function planeMap(xMin: number, xMax: number, yMin: number, yMax: number) {
  const { w, h, pad } = PLANE
  const sx = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (w - pad * 2)
  const sy = (y: number) => h - pad - ((y - yMin) / (yMax - yMin)) * (h - pad * 2)
  const fromPixel = (px: number, py: number) => ({
    x: Math.round(xMin + ((px - pad) / (w - pad * 2)) * (xMax - xMin)),
    y: Math.round(yMin + ((h - pad - py) / (h - pad * 2)) * (yMax - yMin)),
  })
  return { w, h, sx, sy, fromPixel }
}

function axisStep(span: number) {
  if (span <= 12) return 1
  if (span <= 24) return 2
  if (span <= 50) return 5
  return 10
}

// Empty coordinate plane: grid, axes, and labels. It never draws a target point.
export function PlaneGrid({ xMin, xMax, yMin, yMax, className = 'plane', onPointerDown, onPointerMove, children }: { xMin: number; xMax: number; yMin: number; yMax: number; className?: string; onPointerDown?: (event: ReactPointerEvent<SVGSVGElement>) => void; onPointerMove?: (event: ReactPointerEvent<SVGSVGElement>) => void; children?: ReactNode }) {
  const { w, h, sx, sy } = planeMap(xMin, xMax, yMin, yMax)
  const xSpan = xMax - xMin
  const ySpan = yMax - yMin
  const xStep = axisStep(xSpan)
  const yStep = axisStep(ySpan)
  const lines: ReactNode[] = []
  const gridStepX = xSpan > 30 ? xStep : 1
  const gridStepY = ySpan > 30 ? yStep : 1
  for (let x = Math.ceil(xMin / gridStepX) * gridStepX; x <= xMax; x += gridStepX) {
    lines.push(<line key={`x${x}`} x1={sx(x)} y1={16} x2={sx(x)} y2={h - 16} stroke="var(--grid-line, #eadfce)" strokeWidth={x % xStep === 0 ? 1.1 : 0.7} />)
  }
  for (let y = Math.ceil(yMin / gridStepY) * gridStepY; y <= yMax; y += gridStepY) {
    lines.push(<line key={`y${y}`} x1={16} y1={sy(y)} x2={w - 16} y2={sy(y)} stroke="var(--grid-line, #eadfce)" strokeWidth={y % yStep === 0 ? 1.1 : 0.7} />)
  }
  const labels: ReactNode[] = []
  const xStart = Math.ceil(xMin / xStep) * xStep
  for (let x = xStart; x <= xMax; x += xStep) {
    if (x === 0 && xMin < 0 && xMax > 0) continue
    labels.push(<text key={`lx${x}`} x={sx(x)} y={Math.min(h - 4, sy(0) + 14)} textAnchor="middle" fontSize="10" fill="currentColor">{x}</text>)
  }
  const yStart = Math.ceil(yMin / yStep) * yStep
  for (let y = yStart; y <= yMax; y += yStep) {
    if (y === 0) continue
    labels.push(<text key={`ly${y}`} x={Math.max(12, sx(0) - 6)} y={sy(y) + 3.5} textAnchor="end" fontSize="10" fill="currentColor">{y}</text>)
  }
  if (xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0) {
    labels.push(<text key="origin" x={sx(0) - 5} y={Math.min(h - 4, sy(0) + 13)} textAnchor="end" fontSize="10" opacity="0.7" fill="currentColor">0</text>)
  }
  const interactive = Boolean(onPointerDown)
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} style={interactive ? { touchAction: 'none', cursor: 'crosshair' } : undefined} onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
      {lines}
      <line x1={sx(0)} y1="12" x2={sx(0)} y2={h - 12} stroke="currentColor" strokeWidth="2" />
      <line x1="12" y1={sy(0)} x2={w - 12} y2={sy(0)} stroke="currentColor" strokeWidth="2" />
      {labels}
      {children}
    </svg>
  )
}

export function QuestionStem({ question, locale }: { question: Question; locale: Locale }) {
  const response = question.response
  return (
    <div className="stem mini-fig">
      <p><MathText text={tx(locale, question.prompt)} /></p>
      {response.type === 'compare' ? (
        <p className="stem-expr">
          <MathText text={tx(locale, response.left)} />
          <span>?</span>
          <MathText text={tx(locale, response.right)} />
        </p>
      ) : null}
      {response.type === 'order' ? (
        <p className="fine">{response.items.map((item) => tx(locale, item.label)).join(' · ')}</p>
      ) : null}
      {response.type === 'choice' ? (
        <ul className="choice-preview">
          {response.options.map((option) => <li key={option.id}><MathText text={tx(locale, option.label)} /></li>)}
        </ul>
      ) : null}
      {response.type === 'coordinate' && !(question.stimulus && question.stimulus.type === 'coord') ? (
        <div className="mini-plane">
          <PlaneGrid xMin={response.xMin} xMax={response.xMax} yMin={response.yMin} yMax={response.yMax} />
        </div>
      ) : null}
      {question.stimulus && question.stimulus.type !== 'scene' ? <StimulusView stimulus={question.stimulus} locale={locale} /> : null}
    </div>
  )
}

function entryBand(length: number) {
  if (length >= 13) return '2'
  if (length >= 9) return '1'
  return undefined
}

export function AnswerFace({ question, answer, locale, blank }: { question: Question; answer: Question['answer'] | null; locale: Locale; blank: string }) {
  if (!answer) return <div className="entry">{blank}</div>
  if (answer.kind === 'number') {
    if (question.response.type === 'numberline' && question.response.fraction) {
      const frac = numberLineFraction(answer.value, question.response.step)
      if (frac) {
        return (
          <div className="entry fraction-entry">
            <span className="frac"><b>{frac.n}</b><i>{frac.d}</i></span>
          </div>
        )
      }
    }
    const text = formatNumber(locale, answer.value)
    return <div className="entry num" data-long={entryBand(text.length)}>{text}</div>
  }
  if (answer.kind === 'fraction') {
    return (
      <div className="entry fraction-entry">
        {answer.whole ? <b>{answer.whole}</b> : null}
        <span className="frac"><b>{answer.n}</b><i>{answer.d}</i></span>
      </div>
    )
  }
  if (answer.kind === 'choice' && question.response.type === 'choice') {
    const option = question.response.options.find((item) => item.id === answer.id)
    return (
      <div className="entry" style={{ fontSize: '1.1rem', gap: 6, padding: 8 }}>
        {option?.shape ? <ShapeFig shape={option.shape} parts={option.parts} shaded={option.shaded} uneven={option.uneven} /> : null}
        {option ? <MathText text={tx(locale, option.label)} /> : answer.id}
      </div>
    )
  }
  if (answer.kind === 'compare') return <div className="entry">{answer.sign}</div>
  if (answer.kind === 'order' && question.response.type === 'order') {
    return (
      <div className="stack">
        {answer.ids.map((id) => {
          const item = question.response.type === 'order' ? question.response.items.find((entry) => entry.id === id) : undefined
          return <div key={id} className="order-item"><MathText text={item ? tx(locale, item.label) : id} /></div>
        })}
      </div>
    )
  }
  if (answer.kind === 'points') return <div className="entry">{answer.points.map((point) => `(${point.x}, ${point.y})`).join(' ')}</div>
  if (answer.kind === 'shade' && question.response.type === 'shade') {
    const { rows, cols } = question.response
    const on = Array.from({ length: rows * cols }, (_, index) => index < answer.count)
    return <ShadeBar rows={rows} cols={cols} on={on} locale={locale} />
  }
  if (answer.kind === 'clock') return <ClockFace h={answer.h} m={answer.m} />
  if (answer.kind === 'chart') {
    const labels = question.response.type === 'chart-build' ? question.response.labels : []
    const axis = Math.max(answer.axisMax, ...answer.values, 1)
    return <ChartFig type="chart" labels={labels} values={answer.values} colors={answer.colors?.map((color) => color || '#0f766e') ?? []} axisMax={axis} unit={{ en: '', de: '', es: '' }} locale={locale} />
  }
  if (answer.kind === 'angle') return <StimulusView locale={locale} stimulus={{ type: 'angle', degrees: answer.degrees }} />
  if (answer.kind === 'ratio') return <div className="entry">{answer.a} : {answer.b}</div>
  if (answer.kind === 'digits') {
    const text = answer.digits.join('')
    return <div className="entry num" data-long={entryBand(text.length)}>{text}</div>
  }
  if (answer.kind === 'multi') {
    return (
      <div className="entry parts">
        {Object.entries(answer.parts).map(([key, value]) => <span key={key}>{key}={value}</span>)}
      </div>
    )
  }
  return null
}
