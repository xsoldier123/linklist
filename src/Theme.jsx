import Icon from './Icon'
import { faDesktop, faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useState } from 'react'

const system = matchMedia('(prefers-color-scheme: dark)')
const saved = () => {
  try { return localStorage.theme || 'system' } catch { return 'system' }
}

export default function Theme() {
  const [theme, setTheme] = useState(saved)

  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle(
      'dark', theme === 'dark' || (theme === 'system' && system.matches))
    apply()
    try { localStorage.theme = theme } catch {}
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [theme])

  return (
    <div role="group" aria-label="Theme" className="flex rounded-md border border-slate-300 p-0.5 text-xs dark:border-slate-700">
      {['system', 'light', 'dark'].map((t) => (
        <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t} aria-label={`${t} theme`} title={`${t} theme`}
          className={`rounded px-2.5 py-1.5 capitalize ${theme === t ? 'bg-blue-700 text-white' : ''}`}>
          <Icon i={{ system: faDesktop, light: faSun, dark: faMoon }[t]} />
        </button>
      ))}
    </div>
  )
}
