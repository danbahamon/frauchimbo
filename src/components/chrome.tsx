import { useEffect, useState } from 'react'
import { getSkill } from '../data/skills'
import { statsBySkill, strandAccuracy } from '../engine/insights'
import type { DomainId } from '../lib/types'
import { encodeShare, t, tx } from '../lib/i18n'
import { localeTag } from '../lib/math'
import { answerText } from '../lib/review'
import { useStore } from '../state'
import { QuestionStem, groupBySkill } from './visuals'
import { MathText } from './MathText'
import { KlassenarbeitSheet } from './KlassenarbeitSheet'

function clock(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function PrintSheet() {
  const { printJob, clearPrint, locale, data } = useStore()
  useEffect(() => {
    if (!printJob) return
    const timer = window.setTimeout(() => window.print(), 160)
    const done = () => clearPrint()
    window.addEventListener('afterprint', done)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', done)
    }
  }, [printJob, clearPrint])
  if (!printJob) return null
  if (printJob.kind === 'stats') {
    const profile = data.profile
    const recent = data.attempts.slice(-30)
    const accuracy = recent.length ? Math.round((recent.filter((item) => item.correct).length / recent.length) * 100) : 0
    const strands = strandAccuracy(data.attempts)
    const stats = statsBySkill(data.attempts)
    const strengths = stats.filter((item) => item.attempts >= 4 && item.recent >= 0.85).slice(0, 4)
    const growth = stats.filter((item) => item.attempts >= 3 && item.recent < 0.7).slice(0, 4)
    return (
      <div className="print-root">
        <article className="print-sheet">
          <p className="kicker">Frau Chimbo</p>
          <h1>{t(locale, 'stats.report')}</h1>
          <p>{profile?.name} · {t(locale, 'print.date')}: {new Date().toLocaleDateString(localeTag(locale))} · {profile ? t(locale, 'grade.n', { n: profile.grade }) : ''}</p>
          <div className="print-tiles">
            <span><b>{accuracy}%</b> {t(locale, 'stats.accuracy')}</span>
            <span><b>{data.attempts.length}</b> {t(locale, 'stats.attempts', { n: data.attempts.length })}</span>
            <span><b>{data.tests.length}</b> {t(locale, 'stats.tests')}</span>
          </div>
          {strands.map((strand) => (
            <p key={strand.domain}>{t(locale, `domain.${strand.domain as DomainId}`)} · {Math.round(strand.accuracy * 100)}% · {strand.total}</p>
          ))}
          {strengths.length ? <h2>{t(locale, 'stats.strengths')}</h2> : null}
          {strengths.map((item) => <p key={item.skillId}>{getSkill(item.skillId) ? tx(locale, getSkill(item.skillId)?.title) : item.skillId} · {Math.round(item.recent * 100)}%</p>)}
          {growth.length ? <h2>{t(locale, 'stats.growth')}</h2> : null}
          {growth.map((item) => <p key={item.skillId}>{getSkill(item.skillId) ? tx(locale, getSkill(item.skillId)?.title) : item.skillId} · {Math.round(item.recent * 100)}%</p>)}
          <h2>{t(locale, 'stats.tests')}</h2>
          {[...data.tests].reverse().slice(0, 8).map((item) => (
            <p key={item.id}>{tx(locale, item.blueprint.title) || t(locale, 'home.test')} · {item.correct.filter(Boolean).length}/{item.questions.length} · {clock(item.times.reduce((sum, time) => sum + time, 0))}</p>
          ))}
        </article>
      </div>
    )
  }
  const test = printJob.test
  if (!test) return null
  if (printJob.kind === 'blank' && test.blueprint.layout === 'ka2-6') {
    return (
      <div className="print-root">
        <KlassenarbeitSheet versions={printJob.versions?.length ? printJob.versions : [test]} withKey={printJob.withKey} />
      </div>
    )
  }
  const title = tx(locale, test.blueprint.title) || t(locale, printJob.kind === 'teacher' ? 'print.teacher' : 'print.blank')
  const expanded = test.blueprint.items.flatMap((item) => Array.from({ length: item.count }, () => item))
  const hasWeights = test.blueprint.items.some((item) => (item.points ?? 1) !== 1)
  const qPoints = test.questions.map((_, index) => expanded[index]?.points ?? 1)
  const totalPoints = qPoints.reduce((sum, pts) => sum + pts, 0)
  const earnedPoints = test.correct.reduce((sum, ok, index) => sum + (ok ? qPoints[index] ?? 1 : 0), 0)
  const scored = test.correct.filter(Boolean).length
  return (
    <div className="print-root">
      <article className="print-sheet">
        <p className="kicker">Frau Chimbo</p>
        <h1>{title}</h1>
        <p>
          {t(locale, 'print.name')}: {data.profile?.name || '____________'} · {t(locale, 'print.date')}: {new Date(test.finishedAt || Date.now()).toLocaleDateString(localeTag(locale))}
        </p>
        {printJob.kind === 'teacher' ? (() => {
          const pct = totalPoints ? Math.round((earnedPoints / totalPoints) * 100) : 0
          const totalTime = test.times.reduce((sum, item) => sum + item, 0)
          const maxTime = Math.max(1000, ...test.times.map((ms) => ms || 0))
          return (
            <>
              <div className="summary-hero print-hero">
                <div className="ring" style={{ ['--p' as string]: `${pct}%` }}>
                  <span>
                    <b className="score-num">{pct}%</b>
                    <small className="fine">{hasWeights ? `${earnedPoints}/${totalPoints}` : `${scored}/${test.questions.length}`}</small>
                  </span>
                </div>
                <div className="sum-grid">
                  <article className="card sum-tile"><small>{t(locale, 'sum.time')}</small><b>{clock(totalTime)}</b></article>
                  <article className="card sum-tile"><small>{t(locale, 'sum.avg')}</small><b>{clock(totalTime / Math.max(1, test.questions.length))}</b></article>
                  <article className="card sum-tile"><small>{t(locale, 'sum.wrong')}</small><b>{test.questions.length - scored}</b></article>
                </div>
              </div>
              <div className="time-chart print-chart">
                {test.questions.map((question, index) => {
                  const spent = test.times[index] ?? 0
                  const ok = Boolean(test.correct[index])
                  const heightPct = Math.max(12, Math.round((spent / maxTime) * 100))
                  return (
                    <div key={question.id} className="time-bar-btn" data-ok={ok}>
                      <span className="time-bar-val">{clock(spent)}</span>
                      <span className="time-bar-track">
                        <i className="time-bar-fill" style={{ height: `${heightPct}%` }} />
                      </span>
                      <span className="time-bar-num">{index + 1}</span>
                    </div>
                  )
                })}
              </div>
            </>
          )
        })() : null}
        <div className="print-stack">
          {groupBySkill(test.questions).map((section) => {
            const skill = getSkill(section.skillId)
            return (
              <section key={`${section.skillId}-${section.items[0]?.index}`} className="print-section">
                <h2>{skill ? `${skill.code} · ${tx(locale, skill.title)}` : section.skillId}</h2>
                <div className="print-grid">
                  {section.items.map(({ question, index }) => {
                    const miss = printJob.kind === 'teacher' && !test.correct[index]
                    return (
                      <div className={miss ? 'print-q print-miss' : 'print-q'} key={question.id}>
                        <b>{index + 1}</b>
                        <QuestionStem question={question} locale={locale} />
                        {printJob.kind === 'blank' ? (question.response.type === 'coordinate' ? null : <div className="write-line">&nbsp;</div>) : (
                          <p>
                            {test.correct[index] ? '✓' : '×'} {clock(test.times[index] ?? 0)} · {answerText(question, test.responses[index], locale, t(locale, 'inv.blank'))}
                            {miss ? ` → ${answerText(question, question.answer, locale, '')}` : ''}
                          </p>
                        )}
                        {miss ? (
                          <ol className="steps">
                            {question.steps.slice(0, 2).map((step, stepIndex) => <li key={stepIndex}><MathText text={tx(locale, step.text)} /></li>)}
                          </ol>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      </article>
    </div>
  )
}

export function ShareModal() {
  const { share, closeShare, locale, flash } = useStore()
  const [link, setLink] = useState('')
  const [qr, setQr] = useState('')
  useEffect(() => {
    if (!share) return
    const next = `${location.origin}${location.pathname}${location.search}#t=${encodeShare(share)}`
    setLink(next)
    let live = true
    void import('qrcode').then((mod) => mod.toDataURL(next, { margin: 1, width: 320, color: { dark: '#1c1712', light: '#fffaf3' } })).then((src) => {
      if (live) setQr(src)
    })
    return () => { live = false }
  }, [share])
  if (!share) return null
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      flash(t(locale, 'share.copied'))
      return
    } catch {
      /* fallback below */
    }
    try {
      const area = document.createElement('textarea')
      area.value = link
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.focus()
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      if (ok) {
        flash(t(locale, 'share.copied'))
        return
      }
    } catch {
      /* manual fallback */
    }
    const input = document.getElementById('share-link-field') as HTMLInputElement | null
    input?.focus()
    input?.select()
    flash(t(locale, 'share.manual'))
  }
  const native = async () => {
    if (!navigator.share) return
    try { await navigator.share({ title: 'Frau Chimbo', url: link }) } catch { /* dismissed */ }
  }
  return (
    <div className="modal-back" onClick={closeShare}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <p className="kicker">{t(locale, 'share.title')}</p>
        <h2>{tx(locale, share.title) || t(locale, 'share.title')}</h2>
        <p className="muted">{t(locale, 'share.note')}</p>
        {qr ? <img className="qr" src={qr} alt="" /> : null}
        <input
          id="share-link-field"
          className="field share-url"
          readOnly
          value={link}
          onFocus={(event) => event.currentTarget.select()}
          aria-label={t(locale, 'share.title')}
        />
        <div className="row" style={{ marginTop: 10 }}>
          <button type="button" className="primary" onClick={() => void copy()}>{t(locale, 'share.copy')}</button>
          {typeof navigator.share === 'function' ? <button type="button" className="ghost" onClick={() => void native()}>{t(locale, 'share.native')}</button> : null}
          <button type="button" className="text-btn" onClick={closeShare}>{t(locale, 'share.close')}</button>
        </div>
      </div>
    </div>
  )
}
