import { useMemo, useState } from 'react'
import { getSkill } from '../data/skills'
import { generateTest } from '../engine'
import { TEST_CAP } from '../data/pacing'
import { tx } from '../lib/i18n'
import { localeTag } from '../lib/math'
import { identityKnobs, unitKey, unitTitle, unitVariant } from '../lib/units'
import type { KnobValues, Locale, Pin, TestRecord } from '../lib/types'
import { useStore } from '../state'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'

function clock(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`
  return `${s}s`
}

function testScore(test: TestRecord) {
  const expanded = test.blueprint.items.flatMap((item) => Array.from({ length: item.count }, () => item))
  const total = test.questions.reduce((sum, _, idx) => sum + (expanded[idx]?.points ?? 1), 0)
  const earned = test.correct.reduce((sum, ok, idx) => sum + (ok ? expanded[idx]?.points ?? 1 : 0), 0)
  const pct = total ? Math.round((earned / total) * 100) : 0
  return { earned, total, pct }
}

function copy(locale: Locale) {
  if (locale === 'de') {
    return {
      training: 'Training',
      trainingEmpty: 'Aufgaben, die du in einem Test falsch hattest, erscheinen hier automatisch.',
      addSlot: 'Übung hinzufügen',
      addTitle: 'Aus deinen Tests wählen',
      addEmpty: 'Du hast noch keine weiteren Themen aus Tests.',
      markDone: 'Als erledigt markieren',
      doneReady: '90 %+ in den letzten 10',
      notStarted: 'Noch nicht geübt',
      last10: 'letzte 10',
      tests: 'Tests',
      testsEmpty: 'Scanne einen QR-Code oder öffne einen Test-Link deiner Lehrkraft.',
      retry: 'Nochmal üben',
      resume: 'Test fortsetzen',
      stats: 'Deine Statistik',
      seen: 'Aufgaben gesehen',
      correct: 'Richtig gelöst',
      time: 'Zeit in der App',
      close: 'Schließen',
    }
  }
  if (locale === 'es') {
    return {
      training: 'Entrenamiento',
      trainingEmpty: 'Los temas que falles en un examen aparecerán aquí automáticamente.',
      addSlot: 'Añadir práctica',
      addTitle: 'Elegir de tus exámenes',
      addEmpty: 'Aún no hay más temas vistos en exámenes.',
      markDone: 'Marcar como listo',
      doneReady: '90 %+ en las últimas 10',
      notStarted: 'Sin practicar aún',
      last10: 'últimas 10',
      tests: 'Exámenes',
      testsEmpty: 'Escanea un código QR o abre el enlace de examen de tu docente.',
      retry: 'Reintentar',
      resume: 'Continuar examen',
      stats: 'Tus estadísticas',
      seen: 'Preguntas vistas',
      correct: 'Correctas',
      time: 'Tiempo en la app',
      close: 'Cerrar',
    }
  }
  return {
    training: 'Training',
    trainingEmpty: 'Topics you miss on a test are added here automatically.',
    addSlot: 'Add practice',
    addTitle: 'Choose from your tests',
    addEmpty: 'No other test subjects yet.',
    markDone: 'Mark as done',
    doneReady: '90%+ on last 10',
    notStarted: 'Not practiced yet',
    last10: 'last 10',
    tests: 'Tests',
    testsEmpty: 'Scan a QR code or open a test link from your teacher.',
    retry: 'Retry test',
    resume: 'Resume test',
    stats: 'Your stats',
    seen: 'Questions seen',
    correct: 'Total correct',
    time: 'Time in app',
    close: 'Close',
  }
}

export function StudentHome() {
  const { locale, data, setRoute, setActive, addPins, removePin } = useStore()
  const [pickerOpen, setPickerOpen] = useState(false)
  const labels = copy(locale)
  const pins = data.pins ?? []

  // All unique units ever seen in tests (including ones the student got right)
  const seenUnits = useMemo(() => {
    const map = new Map<string, { key: string; skillId: string; knobs: KnobValues; title: string; subtitle: string }>()
    for (const test of data.tests) {
      for (const item of test.blueprint.items) {
        const skill = getSkill(item.skillId)
        if (!skill) continue
        const cleanKnobs = identityKnobs(skill, item.knobs)
        const key = unitKey(item.skillId, cleanKnobs, skill)
        if (map.has(key)) continue
        const ut = unitTitle(skill, cleanKnobs)
        map.set(key, {
          key,
          skillId: item.skillId,
          knobs: cleanKnobs,
          title: ut ? tx(locale, ut) : tx(locale, skill.title),
          subtitle: ut ? tx(locale, skill.title) : skill.code,
        })
      }
    }
    return [...map.values()]
  }, [data.tests, locale])

  const activeKeys = useMemo(() => {
    return new Set(pins.map((pin) => unitKey(pin.skillId, pin.knobs, getSkill(pin.skillId))))
  }, [pins])

  const availableToAdd = seenUnits.filter((u) => !activeKeys.has(u.key))

  // Latest record per unique test received
  const recentTests = useMemo(() => {
    const map = new Map<string, TestRecord>()
    for (const test of data.tests) {
      const sig = test.blueprint.title?.de || test.blueprint.title?.en || test.blueprint.items.map((i) => `${i.skillId}:${String(i.knobs.mode ?? '')}`).join('|')
      const prev = map.get(sig)
      if (!prev || test.finishedAt >= prev.finishedAt) map.set(sig, test)
    }
    return [...map.values()].sort((a, b) => b.finishedAt - a.finishedAt)
  }, [data.tests])

  const totalSeen = data.attempts.length
  const totalCorrect = data.attempts.filter((a) => a.correct).length
  const totalTimeMs = data.attempts.reduce((sum, a) => sum + (a.timeMs || 0), 0)

  const statsForPin = (pin: Pin) => {
    const skill = getSkill(pin.skillId)
    const variant = skill ? unitVariant(skill, pin.knobs) : undefined
    const matching = data.attempts.filter((a) => a.skillId === pin.skillId && (!variant || a.variant === variant))
    const last10 = matching.slice(-10)
    const ok10 = last10.filter((a) => a.correct).length
    const pct = last10.length ? Math.round((ok10 / last10.length) * 100) : null
    const canFinish = last10.length >= 10 && ok10 / last10.length >= 0.9
    const tone = pct == null ? 'new' : pct >= 90 ? 'good' : pct >= 60 ? 'mid' : 'low'
    return { count: last10.length, pct, canFinish, tone }
  }

  const retryTest = (test: TestRecord) => {
    const questions = generateTest(test.blueprint.items).slice(0, TEST_CAP)
    setActive({
      blueprint: test.blueprint,
      questions,
      responses: questions.map(() => null),
      times: questions.map(() => 0),
      index: 0,
      startedAt: Date.now(),
      questionStartedAt: Date.now(),
    })
    setRoute({ name: 'run' })
  }

  const activeAnswered = data.active ? data.active.responses.filter((item) => item != null).length : 0

  return (
    <div className="student-home">
      {data.active ? (
        <div className="sh-resume-card">
          <div className="sh-resume-left">
            <Mascot mood="think" size={48} />
            <div className="sh-resume-copy">
              <p className="kicker">{labels.resume}</p>
              <b>{tx(locale, data.active.blueprint.title) || labels.tests}</b>
              <small className="fine">
                {activeAnswered}/{data.active.questions.length}
              </small>
            </div>
          </div>
          <button
            type="button"
            className="primary"
            onClick={() => setRoute({ name: 'run' })}
          >
            {labels.resume}
            <Icon name="forward" size={17} />
          </button>
        </div>
      ) : null}

      {/* SECTION 1: TRAINING SLOTS */}
      <section className="sh-section">
        <div className="sh-head">
          <span className="sh-badge sh-badge-train">
            <Mascot mood="think" size={38} />
          </span>
          <div className="sh-head-copy">
            <h2>{labels.training}</h2>
          </div>
        </div>
        {pins.length === 0 && seenUnits.length === 0 ? (
          <div className="sh-empty-card sh-empty-train">
            <span className="sh-empty-ico" aria-hidden="true">
              <Icon name="spark" size={20} />
            </span>
            <p className="muted">{labels.trainingEmpty}</p>
          </div>
        ) : (
          <div className="sh-grid">
            {pins.map((pin) => {
              const skill = getSkill(pin.skillId)
              if (!skill) return null
              const key = unitKey(pin.skillId, pin.knobs, skill)
              const ut = unitTitle(skill, pin.knobs)
              const title = ut ? tx(locale, ut) : tx(locale, skill.title)
              const st = statsForPin(pin)
              return (
                <article key={key} className={`sh-slot sh-tone-${st.tone}`}>
                  <button
                    type="button"
                    className="sh-slot-main"
                    onClick={() => setRoute({ name: 'play', skillId: pin.skillId, auto: true, difficulty: 3, knobs: pin.knobs })}
                  >
                    <div className="sh-slot-top">
                      <b>{title}</b>
                      <span className="sh-pct">{st.pct == null ? '—' : `${st.pct}%`}</span>
                    </div>
                    <div className="bar"><i style={{ width: `${st.pct ?? 0}%` }} /></div>
                    <small className="fine">
                      {st.count ? `${st.count}/10 · ${labels.last10}` : labels.notStarted}
                    </small>
                  </button>
                  {st.canFinish ? (
                    <button
                      type="button"
                      className="sh-done-btn"
                      onClick={() => removePin(pin)}
                    >
                      <Icon name="check" size={15} /> {labels.markDone}
                    </button>
                  ) : null}
                </article>
              )
            })}
            {seenUnits.length > 0 ? (
              <button type="button" className="sh-slot sh-add" onClick={() => setPickerOpen(true)}>
                <span className="sh-plus">+</span>
                <b>{labels.addSlot}</b>
              </button>
            ) : null}
          </div>
        )}
      </section>

      {/* SECTION 2: TESTS */}
      <section className="sh-section">
        <div className="sh-head">
          <span className="sh-badge sh-badge-test">
            <Mascot mood="idle" size={38} />
          </span>
          <div className="sh-head-copy">
            <h2>{labels.tests}</h2>
          </div>
        </div>
        {recentTests.length === 0 ? (
          <div className="sh-empty-card sh-empty-test">
            <span className="sh-empty-ico" aria-hidden="true">
              <Icon name="test" size={20} />
            </span>
            <p className="muted">{labels.testsEmpty}</p>
          </div>
        ) : (
          <div className="sh-grid">
            {recentTests.map((test) => {
              const sc = testScore(test)
              const totalMs = test.times.reduce((sum, x) => sum + x, 0)
              const dateStr = new Date(test.finishedAt).toLocaleDateString(localeTag(locale))
              const tone = sc.pct >= 85 ? 'good' : sc.pct >= 60 ? 'mid' : 'low'
              return (
                <button key={test.id} type="button" className={`sh-slot sh-test sh-tone-${tone}`} onClick={() => retryTest(test)}>
                  <div className="sh-slot-top">
                    <b>{tx(locale, test.blueprint.title) || labels.tests}</b>
                    <span className="sh-pct">{sc.pct}%</span>
                  </div>
                  <p className="fine" style={{ marginTop: 4 }}>
                    {sc.earned}/{sc.total} · {clock(totalMs)}
                  </p>
                  <small className="fine">{dateStr} · {labels.retry}</small>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* SECTION 3: BASIC STATS (3 SLOTS) */}
      <section className="sh-section">
        <div className="sh-head">
          <span className="sh-badge sh-badge-stats">
            <Mascot mood="joy" size={38} />
          </span>
          <div className="sh-head-copy">
            <h2>{labels.stats}</h2>
          </div>
        </div>
        <div className="sh-grid">
          <article className="sh-stat sh-stat-seen">
            <div className="sh-stat-top">
              <small>{labels.seen}</small>
              <span className="sh-stat-ico" aria-hidden="true">
                <Icon name="practice" size={16} />
              </span>
            </div>
            <b>{totalSeen}</b>
          </article>
          <article className="sh-stat sh-stat-correct">
            <div className="sh-stat-top">
              <small>{labels.correct}</small>
              <span className="sh-stat-ico" aria-hidden="true">
                <Icon name="check" size={16} />
              </span>
            </div>
            <b>{totalCorrect}</b>
          </article>
          <article className="sh-stat sh-stat-time">
            <div className="sh-stat-top">
              <small>{labels.time}</small>
              <span className="sh-stat-ico" aria-hidden="true">
                <Icon name="clock" size={16} />
              </span>
            </div>
            <b>{clock(totalTimeMs)}</b>
          </article>
        </div>
      </section>

      {/* ADD PRACTICE MODAL (ONLY TEST-SEEN SUBJECTS) */}
      {pickerOpen ? (
        <div className="modal-back" onClick={() => setPickerOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{labels.addTitle}</h2>
            {availableToAdd.length === 0 ? (
              <p className="muted" style={{ marginTop: 8 }}>{labels.addEmpty}</p>
            ) : (
              <div className="stack" style={{ marginTop: 12, maxHeight: 340, overflowY: 'auto' }}>
                {availableToAdd.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className="action"
                    onClick={() => {
                      addPins([{ skillId: item.skillId, knobs: item.knobs }])
                      setPickerOpen(false)
                    }}
                  >
                    <span>
                      <b>{item.title}</b>
                      <span>{item.subtitle}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <div className="row" style={{ marginTop: 14 }}>
              <button type="button" className="ghost" onClick={() => setPickerOpen(false)}>{labels.close}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
