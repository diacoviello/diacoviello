/** fetch() for the dev-server admin API (tools/content-admin-plugin.js). */
export async function adminFetch(url, { method = 'GET', body, json } = {}) {
  const headers = { 'X-Content-Admin': '1' }
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  }
  const res = await fetch(url, { method, headers, body })
  const type = res.headers.get('Content-Type') || ''
  if (!type.includes('application/json')) {
    throw new Error(
      res.ok
        ? 'Unexpected response. Is this the dev server (npm run dev)?'
        : `Request failed (${res.status}). Is this the dev server (npm run dev)?`,
    )
  }
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`)
  return data
}

/** POST that streams plain-text output (used by Deploy). */
export async function adminStream(url, json, onText) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'X-Content-Admin': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify(json),
  })
  if ((res.headers.get('Content-Type') || '').includes('application/json')) {
    const data = await res.json()
    throw new Error(data.error || `Request failed (${res.status}).`)
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    onText(decoder.decode(value, { stream: true }))
  }
}
