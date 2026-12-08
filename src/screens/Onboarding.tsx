import { useState } from 'react'
import type { Locale } from '../lib/types'
import { t } from '../lib/i18n'
import { useStore } from '../state'
import { Mascot } from '../components/Mascot'
import { FlagIcon } from '../components/Icon'

const LANGS: { id: Locale; flag: string; label: string }[] = [
  { id: 'de', flag: '🇩🇪', label: 'Deutsch' },
  { id: 'es', flag: '🇪🇸', label: 'Español' },
  { id: 'en', flag: '🇺🇸', label: 'English' },
]

export function Onboarding() {
  const { setProfile, data } = useStore()
  const [lang, setLang] = useState<Locale>(data.profile?.locale ?? 'de')
  const [name, setName] = useState('')

  const finish = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    setProfile({
      name: trimmed,
      grade: 6,
      position: 'onlevel',
      locale: lang,
      sound: true,
      motion: true,
      theme: 'day',
      createdAt: Date.now(),
    })
  }

  return (
    <form className="rise" onSubmit={finish}>
      <Mascot mood={name.trim() ? 'joy' : 'idle'} size={84} />
      <p className="kicker">Frau Chimbo</p>
      <h1>{t(lang, 'on.name')}</h1>
      <input
        className="field"
        value={name}
        placeholder={t(lang, 'on.name.ph')}
        onChange={(event) => setName(event.target.value)}
        autoFocus
      />
      <p className="fine" style={{ marginTop: 18, marginBottom: 8 }}>{t(lang, 'on.lang')}</p>
      <div className="flag-row">
        {LANGS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="flag-btn"
            data-on={lang === item.id}
            onClick={() => setLang(item.id)}
          >
            <span className="flag-emoji" aria-hidden="true">
              <FlagIcon locale={item.id} size={34} />
            </span>
            <b>{item.label}</b>
          </button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 20 }}>
        <button type="submit" className="primary wide" disabled={!name.trim()}>
          {t(lang, 'on.start')}
        </button>
      </div>
    </form>
  )
}
