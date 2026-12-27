import Icon from './Icon'
import { faFloppyDisk, faHouse, faMagnifyingGlass, faPen, faPlus, faRightFromBracket, faRightToBracket, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons'
import { faGoogle } from '@fortawesome/free-brands-svg-icons'
import Install from './Install'
import { useEffect, useState } from 'react'
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup,
  GoogleAuthProvider, sendPasswordResetEmail, signOut } from 'firebase/auth'
import { addDoc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore/lite'
import { app, col, ref, loadData, matches } from './firebase.js'
import Theme from './Theme.jsx'

const auth = getAuth(app)
const blank = { title: '', url: '', categoryId: '', tags: '' }
const safeUrl = (u) => (/^(https?:\/\/|mailto:|tel:)/i.test(u.trim()) ? u.trim() : `https://${u.trim()}`)

export default function Admin() {
  const [user, setUser] = useState()
  const [isAdmin, setIsAdmin] = useState()

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setIsAdmin(undefined)
    setUser(u)
    if (u) setIsAdmin(await getDoc(ref('admins', u.uid)).then((s) => s.exists(), () => false))
  }), [])

  if (user === undefined || (user && isAdmin === undefined)) return <p className="p-6">Loading…</p>
  if (!user) return <Login />
  if (!isAdmin) return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-xl font-bold">Not an admin yet</h1>
      <p className="mt-2 text-sm">Add this UID as an admin in Firestore, then reload.</p>
      <code className="mt-2 block select-all break-all rounded bg-slate-100 p-3 dark:bg-slate-800">{user.uid}</code>
      <button onClick={() => signOut(auth)} className="btn mt-3"><Icon i={faRightFromBracket} /> Sign out</button>
    </main>
  )
  return <Dashboard />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const run = (promise, ok = '') => promise.then(() => setMsg(ok), (e) => setMsg(e.code))

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold"><img src="/icon.svg" alt="" className="size-8" />Admin login</h1>
      <form className="mt-4 space-y-3" onSubmit={(e) => {
        e.preventDefault()
        run(signInWithEmailAndPassword(auth, email, password))
      }}>
        <input className="input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn w-full"><Icon i={faRightToBracket} /> Sign in</button>
      </form>
      <button className="btn-alt mt-3 w-full" onClick={() => run(signInWithPopup(auth, new GoogleAuthProvider()))}>
        <Icon i={faGoogle} /> Sign in with Google
      </button>
      <button className="mt-3 text-sm underline" onClick={() =>
        email ? run(sendPasswordResetEmail(auth, email), 'Reset email sent') : setMsg('Type your email first')}>
        Forgot password?
      </button>
      {msg && <p className="mt-2 text-sm text-red-700 dark:text-red-400">{msg}</p>}
    </main>
  )
}

function Dashboard() {
  const [data, setData] = useState({ categories: [], links: [] })
  const [form, setForm] = useState(blank)
  const [catName, setCatName] = useState('')
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const reload = () => loadData().then(setData)
  useEffect(() => { reload().catch((e) => setMsg(e.message)) }, [])

  async function run(task) {
    setBusy(true)
    setMsg('')
    try { await task(); await reload() } catch (e) { setMsg(e.message) }
    setBusy(false)
  }

  const addCategory = (e) => {
    e.preventDefault()
    const name = catName.trim()
    if (name) run(async () => { await addDoc(col('categories'), { name }); setCatName('') })
  }
  const renameCategory = (c) => {
    const name = prompt('Category name', c.name)?.trim()
    if (name) run(() => updateDoc(ref('categories', c.id), { name }))
  }
  const remove = (type, id) => confirm('Delete this?') && run(async () => {
    await deleteDoc(ref(type, id))
    if (form.id === id) setForm(blank)
  })
  const save = (e) => {
    e.preventDefault()
    const link = {
      title: form.title.trim(),
      url: safeUrl(form.url),
      categoryId: form.categoryId,
      tags: [...new Set(form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))],
    }
    run(async () => {
      if (form.id) await updateDoc(ref('links', form.id), link)
      else await addDoc(col('links'), { ...link, createdAt: Date.now() })
      setForm(blank)
    })
  }
  const field = (key) => ({
    className: 'input',
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  })

  return (
    <main className="mx-auto max-w-2xl space-y-8 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-2xl font-bold"><img src="/icon.svg" alt="" className="size-8" />Dashboard</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Theme />
          <Install className="btn-alt" />
          <a href="/" className="btn-alt"><Icon i={faHouse} /> View site</a>
          <button onClick={() => signOut(auth)} className="btn-alt"><Icon i={faRightFromBracket} /> Sign out</button>
        </div>
      </header>
      {msg && <p className="text-red-700 dark:text-red-400">{msg}</p>}

      <form onSubmit={save} className="space-y-2">
        <h2 className="font-semibold">{form.id ? 'Edit link' : 'Add link'}</h2>
        <input {...field('title')} required placeholder="Title" />
        <input {...field('url')} required placeholder="https://example.com" />
        <select {...field('categoryId')}>
          <option value="">No category</option>
          {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input {...field('tags')} placeholder="Tags, separated by commas" />
        <button className="btn" disabled={busy}><Icon i={faFloppyDisk} /> Save link</button>
        {form.id && <button type="button" onClick={() => setForm(blank)} className="btn-alt ml-2"><Icon i={faXmark} /> Cancel</button>}
      </form>

      <section>
        <h2 className="font-semibold">Categories</h2>
        <form onSubmit={addCategory} className="mt-2 flex gap-2">
          <input className="input" placeholder="New category" value={catName} onChange={(e) => setCatName(e.target.value)} />
          <button className="btn" disabled={busy}><Icon i={faPlus} /> Add</button>
        </form>
        <ul className="mt-2 space-y-2">
          {data.categories.map((c) => (
            <li key={c.id} className="box flex gap-4">
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <button onClick={() => renameCategory(c)} className="underline"><Icon i={faPen} /> Edit</button>
              <button onClick={() => remove('categories', c.id)} className="text-red-700 dark:text-red-400"><Icon i={faTrash} /> Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-semibold">Links</h2>
        <div className="relative min-w-0 flex-1 mt-2"><Icon i={faMagnifyingGlass} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="search" className="input pl-10" placeholder="Search links" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <ul className="mt-2 space-y-2">
          {data.links.filter((l) => matches(l, q)).map((l) => (
            <li key={l.id} className="box flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{l.title}</p>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">{l.url}</p>
              </div>
              <button className="underline" onClick={() => {
                setForm({ ...l, tags: (l.tags || []).join(', ') })
                scrollTo(0, 0)
              }}><Icon i={faPen} /> Edit</button>
              <button onClick={() => remove('links', l.id)} className="text-red-700 dark:text-red-400"><Icon i={faTrash} /> Delete</button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
