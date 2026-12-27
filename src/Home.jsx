import Icon from './Icon'
import { faArrowUpRightFromSquare, faCheck, faCircleInfo, faCopy, faFolder, faMagnifyingGlass, faTag, faXmark } from '@fortawesome/free-solid-svg-icons'
import Install from './Install'
import { useEffect, useRef, useState } from 'react'
import { APP, loadData, matches } from './firebase.js'
import Theme from './Theme.jsx'

const KEY = `${APP}:cache`
const readCache = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}
const muted = 'text-slate-500 dark:text-slate-400'
const blue = 'text-blue-700 dark:text-blue-400'

export default function Home() {
  const [data, setData] = useState(readCache)
  const [error, setError] = useState('')
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [copied, setCopied] = useState('')
  const [info, setInfo] = useState(null)

  useEffect(() => {
    loadData()
      .then((d) => {
        setData(d)
        try { localStorage.setItem(KEY, JSON.stringify(d)) } catch {}
      })
      .catch(() => setError('Could not load links. Check your connection and reload.'))
  }, [])

  async function copy(link) {
    try {
      await navigator.clipboard.writeText(link.url)
      setCopied(link.id)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      prompt('Copy this link', link.url)
    }
  }

  const categories = data?.categories || []
  const links = (data?.links || []).filter((l) => (!cat || l.categoryId === cat) && matches(l, q))
  const categoryName = (link) => categories.find((c) => c.id === link.categoryId)?.name

  const actions = (l) => (
    <>
      <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn"><Icon i={faArrowUpRightFromSquare} /> Open</a>
      <button onClick={() => copy(l)} className="btn-alt"><Icon i={copied === l.id ? faCheck : faCopy} /> {copied === l.id ? 'Copied' : 'Copy'}</button>
    </>
  )

  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight"><img src="/icon.svg" alt="" className="size-8" />Link List</h1>
        <div className="flex items-center gap-2"><Install className="btn-alt" /><Theme /></div>
      </header>
      <div className="relative min-w-0 flex-1 mt-4"><Icon i={faMagnifyingGlass} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="search" className="input pl-10" placeholder="Search title, link or tag"
        value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {[{ id: '', name: 'All' }, ...categories].map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm ${cat === c.id ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300 dark:border-slate-700'}`}>
            {c.name}
          </button>
        ))}
      </nav>
      {error && <p className="mt-4 text-red-700 dark:text-red-400">{error}</p>}
      {!data && !error && <p className="mt-4">Loading…</p>}
      {data && !links.length && <p className={`mt-4 ${muted}`}>No links match.</p>}

      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.id} className="box">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <a href={l.url} target="_blank" rel="noopener noreferrer" className={`block truncate text-lg font-semibold ${blue}`}>{l.title}</a>
                <p className={`truncate text-sm ${muted}`}>{l.url}</p>
              </div>
              <button onClick={() => setInfo(l)} aria-label={`Details for ${l.title}`} title="Details"
                className="btn-alt grid size-9 shrink-0 place-items-center rounded-full p-0">
                <Icon i={faCircleInfo} />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              {actions(l)}
              <span className={`ml-auto min-w-0 truncate text-sm ${muted}`}>{categoryName(l) && <Icon i={faFolder} />} {categoryName(l)}</span>
            </div>
          </li>
        ))}
      </ul>

      {info && (
        <Info link={info} category={categoryName(info)} onClose={() => setInfo(null)}
          onTag={(t) => { setQ(t); setInfo(null) }}>
          {actions(info)}
        </Info>
      )}
    </main>
  )
}

// floating panel with full link information
function Info({ link, category, onClose, onTag, children }) {
  const box = useRef(null)
  useEffect(() => { box.current.showModal() }, [])

  return (
    <dialog ref={box} onClose={onClose}
      onClick={(e) => e.target === box.current && box.current.close()}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-300 bg-white text-slate-900 backdrop:bg-black/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <div className="space-y-3 p-4">
        <h2 className="break-words text-lg font-semibold">{link.title}</h2>
        <a href={link.url} target="_blank" rel="noopener noreferrer" className={`block break-all ${blue}`}>{link.url}</a>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className={muted}>Category</dt>
          <dd>{category || 'None'}</dd>
          <dt className={muted}>Tags</dt>
          <dd className="flex flex-wrap gap-2">
            {link.tags?.length
              ? link.tags.map((t) => (
                <button key={t} onClick={() => onTag(t)} className="rounded border border-slate-300 px-2 dark:border-slate-700"><Icon i={faTag} /> {t}</button>
              ))
              : 'None'}
          </dd>
          <dt className={muted}>Added</dt>
          <dd>{new Date(link.createdAt).toLocaleDateString()}</dd>
        </dl>
        <div className="flex flex-wrap gap-2">
          {children}
          <button onClick={() => box.current.close()} className="btn-alt ml-auto"><Icon i={faXmark} /> Close</button>
        </div>
      </div>
    </dialog>
  )
}
