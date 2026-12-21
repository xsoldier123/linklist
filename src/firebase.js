import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, getDocs } from 'firebase/firestore/lite'

const env = import.meta.env
export const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})
export const APP = env.VITE_APP_NAME || 'linklist'
const db = getFirestore(app)

// every path is under {APP}/data/
export const col = (name) => collection(db, APP, 'data', name)
export const ref = (name, id) => doc(db, APP, 'data', name, id)

const list = async (name) => (await getDocs(col(name))).docs.map((d) => ({ ...d.data(), id: d.id }))

export async function loadData() {
  const [categories, links] = await Promise.all([list('categories'), list('links')])
  categories.sort((a, b) => a.name.localeCompare(b.name))
  links.sort((a, b) => b.createdAt - a.createdAt)
  return { categories, links }
}

// search title, link and tags
export const matches = (link, q) =>
  [link.title, link.url, ...(link.tags || [])].join(' ').toLowerCase().includes(q.trim().toLowerCase())
