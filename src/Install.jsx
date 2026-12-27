import { useSyncExternalStore } from 'react'
import { faDownload } from '@fortawesome/free-solid-svg-icons'
import Icon from './Icon'

let deferred = null
const subs = new Set()
const set = v => { deferred = v; subs.forEach(f => f()) }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); set(e) })
addEventListener('appinstalled', () => set(null))
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')
const subscribe = f => { subs.add(f); return () => subs.delete(f) }
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

export default function Install({ className }) {
  const event = useSyncExternalStore(subscribe, () => deferred)
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || (!event && !ios)) return null
  const install = async () => {
    if (!event) return alert('Tap Share, then "Add to Home Screen".')
    await event.prompt()
    set(null)
  }
  return <button type="button" className={className} onClick={install}><Icon i={faDownload} /> Install app</button>
}
