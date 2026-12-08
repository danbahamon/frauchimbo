import { useEffect, useRef, useState } from 'react'
import type { Locale, Route } from '../lib/types'
import { t } from '../lib/i18n'
import { useStore } from '../state'
import { Mascot } from '../components/Mascot'
import { FlagIcon, Icon } from '../components/Icon'
import { Home } from './Home'
import { StudentHome } from './StudentHome'
import { Practice } from './Practice'
import { Play } from './Play'
import { Exam } from './Exam'
import { Stats } from './Stats'
import { Settings } from './Settings'
import { Workout } from './Workout'

const NAV = [
  ['home', 'nav.home', 'home'],
  ['practice', 'nav.practice', 'practice'],
  ['workout', 'nav.workout', 'pin'],
  ['test', 'nav.test', 'test'],
  ['stats', 'nav.stats', 'stats'],
] as const

type TabName = 'home' | 'practice' | 'workout' | 'test' | 'stats'

function Nav({ tab, locale, onPick }: { tab: string; locale: Locale; onPick: (name: TabName) => void }) {
  return (
    <>
      {NAV.map(([name, key, icon]) => (
        <button key={name} type="button" className="nav-btn" data-on={tab === name} aria-current={tab === name ? 'page' : undefined} onClick={() => onPick(name)}>
          <Icon name={icon} />
          <span>{t(locale, key)}</span>
        </button>
      ))}
    </>
  )
}

function tabOf(route: Route) {
  if (route.name === 'practice' || route.name === 'play') return 'practice'
  if (route.name === 'workout') return 'workout'
  if (route.name === 'test' || route.name === 'run' || route.name === 'choose' || route.name === 'investigate' || route.name === 'summary' || route.name === 'shared') return 'test'
  if (route.name === 'stats') return 'stats'
  return 'home'
}

const FLAGS: Record<Locale, { flag: string; code: string; label: string }> = {
  de: { flag: '🇩🇪', code: 'DE', label: 'Deutsch' },
  es: { flag: '🇪🇸', code: 'ES', label: 'Español' },
  en: { flag: '🇺🇸', code: 'US', label: 'English' },
}

export function StudentShell() {
  const { locale, data, setRoute, setActive, patchProfile, notice } = useStore()
  const [editName, setEditName] = useState(false)
  const [nameDraft, setNameDraft] = useState(data.profile?.name ?? '')
  const [pickLang, setPickLang] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const langRef = useRef<HTMLDivElement | null>(null)
  const route = data.route

  useEffect(() => {
    if (!pickLang) return
    const onDown = (event: PointerEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setPickLang(false)
      }
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [pickLang])

  const saveName = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = nameDraft.trim()
    if (trimmed) patchProfile({ name: trimmed })
    setEditName(false)
  }

  const goHome = () => {
    if (route.name === 'run' && data.active) {
      setConfirmLeave(true)
      return
    }
    setRoute({ name: 'home' })
  }

  const leaveTestNow = () => {
    if (data.active) {
      const now = Date.now()
      const times = data.active.times.slice()
      times[data.active.index] = (times[data.active.index] ?? 0) + Math.max(0, now - data.active.questionStartedAt)
      setActive({ ...data.active, times, questionStartedAt: now })
    }
    setConfirmLeave(false)
    setRoute({ name: 'home' })
  }

  const initial = (data.profile?.name?.trim()?.[0] ?? '?').toUpperCase()
  const screenKey = route.name === 'play' ? ('queue' in route ? 'play-queue' : `play-${route.skillId}`) : route.name
  const showHome = route.name === 'home' || route.name === 'practice' || route.name === 'workout' || route.name === 'test' || route.name === 'stats' || route.name === 'settings'

  return (
    <main className="stage">
      <div className="sheet student-sheet">
        <header className="student-bar">
          <div className="student-bar-left">
            {route.name === 'play' ? (
              <button type="button" className="icon-btn student-back-btn" aria-label={t(locale, 'on.back')} onClick={() => setRoute({ name: 'home' })}>
                <Icon name="back" size={18} />
              </button>
            ) : null}
            <button type="button" className="brand student-brand" onClick={goHome}>
              <Mascot mood="idle" size={44} />
              <span>
                <strong>Frau <em>Chimbo</em></strong>
              </span>
            </button>
          </div>
          <div className="student-bar-right">
            <button
              type="button"
              className="student-name-btn"
              onClick={() => { setNameDraft(data.profile?.name ?? ''); setEditName(true) }}
            >
              <span className="student-avatar" aria-hidden="true">{initial}</span>
              <b>{data.profile?.name}</b>
              <span className="student-name-edit" aria-hidden="true">
                <Icon name="edit" size={13} />
              </span>
            </button>
            <div className="student-lang-wrap" ref={langRef}>
              <button
                type="button"
                className="student-flag-btn"
                aria-label={t(locale, 'on.lang')}
                aria-expanded={pickLang}
                onClick={() => setPickLang((open) => !open)}
              >
                <FlagIcon locale={locale} size={22} />
                <span className="student-flag-code">{FLAGS[locale].code}</span>
                <Icon name="chevronDown" size={14} />
              </button>
              {pickLang ? (
                <div className="flag-popover">
                  {(['de', 'es', 'en'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      data-on={locale === item}
                      onClick={() => { patchProfile({ locale: item }); setPickLang(false) }}
                    >
                      <FlagIcon locale={item} size={22} />
                      <span>{FLAGS[item].label}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {notice ? <p className="notice">{notice === 'link' ? t(locale, 'shared.bad') : notice}</p> : null}

        <div className="rise" key={screenKey}>
          {showHome ? <StudentHome /> : null}
          {route.name === 'play' ? <Play /> : null}
          {route.name === 'run' || route.name === 'choose' || route.name === 'investigate' || route.name === 'summary' || route.name === 'shared' ? <Exam /> : null}
        </div>
      </div>

      {editName ? (
        <div className="modal-back" onClick={() => setEditName(false)}>
          <form className="modal" onSubmit={saveName} onClick={(e) => e.stopPropagation()}>
            <h2>{t(locale, 'on.name')}</h2>
            <input
              className="field"
              style={{ marginTop: 10 }}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              autoFocus
            />
            <div className="row" style={{ marginTop: 14 }}>
              <button type="button" className="ghost" onClick={() => setEditName(false)}>{t(locale, 'on.back')}</button>
              <button type="submit" className="primary" disabled={!nameDraft.trim()}>{t(locale, 'tray.done')}</button>
            </div>
          </form>
        </div>
      ) : null}

      {confirmLeave ? (
        <div className="modal-back" onClick={() => setConfirmLeave(false)}>
          <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
            <Mascot mood="think" size={64} />
            <h2>{t(locale, 'test.exit.title')}</h2>
            <p className="muted">{t(locale, 'test.exit.body')}</p>
            <div className="row" style={{ marginTop: 16 }}>
              <button type="button" className="ghost" onClick={() => setConfirmLeave(false)}>{t(locale, 'test.stay')}</button>
              <button type="button" className="primary" onClick={leaveTestNow}>{t(locale, 'test.exit.confirm')}</button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  )
}

export function Shell() {
  const store = useStore()
  const { locale, data, setRoute, notice } = store
  const stored = data.route
  const [settingsOpen, setSettingsOpen] = useState(stored.name === 'settings')
  useEffect(() => {
    if (stored.name === 'settings') setRoute({ name: 'home' })
  }, [stored.name, setRoute])
  const route: Route = stored.name === 'settings' ? { name: 'home' } : stored
  const tab = tabOf(route)
  const go = (name: TabName) => {
    setSettingsOpen(false)
    setRoute({ name })
  }
  const screenKey = route.name === 'play' ? ('queue' in route ? 'play-queue' : `play-${route.skillId}`) : route.name === 'practice' ? `practice-${route.skillId ?? ''}` : route.name
  return (
    <>
      <aside className="rail">
        <button type="button" className="brand" onClick={() => go('home')}>
          <Mascot size={56} />
          <span><strong>Frau <em>Chimbo</em></strong><small>{t(locale, 'app.tagline')}</small></span>
        </button>
        <Nav tab={tab} locale={locale} onPick={go} />
        <button type="button" className="nav-btn" data-on={settingsOpen} onClick={() => setSettingsOpen((open) => !open)}>
          <Icon name="gear" />
          {t(locale, 'nav.settings')}
        </button>
      </aside>
      <main className="stage">
        <div className="sheet">
          <header className="topbar">
            <button type="button" className="brand" onClick={() => go('home')}>
              <Mascot size={42} />
              <span><strong>Frau <em>Chimbo</em></strong><small>{data.profile?.name}</small></span>
            </button>
            <button type="button" className="icon-btn" aria-label={t(locale, 'nav.settings')} onClick={() => setSettingsOpen((open) => !open)}>
              <Icon name="gear" />
            </button>
          </header>
          {notice ? <p className="notice">{notice === 'link' ? t(locale, 'shared.bad') : notice}</p> : null}
          <div className="rise" key={screenKey}>
            {route.name === 'home' ? <Home /> : null}
            {route.name === 'practice' ? <Practice /> : null}
            {route.name === 'workout' ? <Workout /> : null}
            {route.name === 'play' ? <Play /> : null}
            {route.name === 'test' || route.name === 'run' || route.name === 'choose' || route.name === 'investigate' || route.name === 'summary' || route.name === 'shared' ? <Exam /> : null}
            {route.name === 'stats' ? <Stats /> : null}
          </div>
        </div>
        {settingsOpen ? (
          <div className="modal-back">
            <div className="modal settings-panel">
            <div className="settings-top">
              <button type="button" className="settings-back" onClick={() => setSettingsOpen(false)}>
                <Icon name="back" /> {t(locale, 'set.back')}
              </button>
            </div>
              <Settings />
            </div>
          </div>
        ) : null}
      </main>
      <nav className="dock">
        <Nav tab={tab} locale={locale} onPick={go} />
      </nav>
    </>
  )
}
