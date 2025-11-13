import { db } from '@data/db'

function joinUrl(base: string, path: string) {
  const b = base.replace(/\/+$/, '')
  const p = path.startsWith('/') ? path : `/${path}`
  return `${b}${p}`
}

async function baseUrl() {
  const s = await db.settings.get('singleton')
  return (s?.apiUrl || import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
}

export async function getJSON<T>(path: string): Promise<T> {
  const api = await baseUrl()
  const url = path.startsWith('http') ? path : joinUrl(joinUrl(api, '/api'), path)
  const r = await fetch(url, { headers: { 'Accept': 'application/json' } })
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
  return r.json()
}

export async function postJSON<T>(path: string, body: any, withAuth = true): Promise<T> {
  const api = await baseUrl()
  const url = path.startsWith('http') ? path : joinUrl(joinUrl(api, '/api'), path)
  const s = await db.settings.get('singleton')
  const headers: Record<string, string> = { 'Accept': 'application/json', 'Content-Type': 'application/json' }
  if (withAuth && s?.syncToken) headers['Authorization'] = `Bearer ${s.syncToken}`
  const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  const json = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(`${r.status}`), { status: r.status, body: json })
  return json as T
}

export async function download(path: string, filename: string) {
  const api = await baseUrl()
  const url = path.startsWith('http') ? path : joinUrl(joinUrl(api, '/api'), path)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GET ${path} ${res.status}`)
  const blob = await res.blob()
  const objectUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = objectUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(objectUrl)
}
