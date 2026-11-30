import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FieldEditor from './FieldEditor.jsx'
import { PAGES, humanize } from './schema.js'
import { adminFetch, adminStream } from './api.js'
import './admin.css'

/**
 * Local content editor at /admin (only exists under `npm run dev`).
 * Loads every src/content/** file, edits drafts in memory, and saves them
 * back through the dev-server API in tools/content-admin-plugin.js.
 */
export default function AdminApp() {
  const params = useParams()
  const navigate = useNavigate()

  const [saved, setSaved] = useState(null) // { [id]: { data, version } }
  const [drafts, setDrafts] = useState({}) // { [id]: data } for pages with edits
  const [loadError, setLoadError] = useState('')
  const [status, setStatus] = useState(null) // { kind, text }
  const [saving, setSaving] = useState(false)
  const [showDeploy, setShowDeploy] = useState(false)

  useEffect(() => {
    document.title = 'Admin · diacoviello.com'
    adminFetch('/__admin/content')
      .then((files) => setSaved(Object.fromEntries(files.map((f) => [f.id, { data: f.data, version: f.version }]))))
      .catch((e) => setLoadError(e.message))
  }, [])

  // Sidebar: known pages first (in PAGES order), then any other content file.
  const nav = useMemo(() => {
    if (!saved) return []
    const known = PAGES.filter((p) => saved[p.id])
    const extra = Object.keys(saved)
      .filter((id) => !PAGES.some((p) => p.id === id))
      .map((id) => ({ group: humanize(id.split('/')[0]), id, label: humanize(id.split('/')[1]), url: null }))
    return [...known, ...extra]
  }, [saved])

  const currentId = params['*'] && saved?.[params['*']] ? params['*'] : nav[0]?.id
  const current = nav.find((p) => p.id === currentId)

  const dirtyIds = useMemo(
    () => Object.keys(drafts).filter((id) => JSON.stringify(drafts[id]) !== JSON.stringify(saved?.[id]?.data)),
    [drafts, saved],
  )
  const dirty = dirtyIds.length > 0

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const saveAll = useCallback(async () => {
    if (!dirtyIds.length || saving) return
    setSaving(true)
    setStatus({ kind: 'info', text: 'Saving…' })
    const done = []
    try {
      for (const id of dirtyIds) {
        const { version } = await adminFetch(`/__admin/content/${id}`, {
          method: 'PUT',
          json: { data: drafts[id], version: saved[id].version },
        })
        done.push([id, { data: drafts[id], version }])
      }
      setStatus({ kind: 'ok', text: `Saved ${done.length} page${done.length === 1 ? '' : 's'}. The site preview has updated.` })
    } catch (e) {
      setStatus({ kind: 'error', text: e.message })
    } finally {
      if (done.length) {
        setSaved((s) => ({ ...s, ...Object.fromEntries(done) }))
        setDrafts((d) => {
          const n = { ...d }
          // Keep drafts edited again while the save was in flight.
          for (const [id, s] of done) if (n[id] === s.data) delete n[id]
          return n
        })
      }
      setSaving(false)
    }
  }, [dirtyIds, drafts, saved, saving])

  // Cmd/Ctrl+S saves.
  const saveRef = useRef(saveAll)
  useEffect(() => {
    saveRef.current = saveAll
  }, [saveAll])
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (loadError) {
    return (
      <div className="adm adm--center">
        <div className="adm-msg adm-msg--error">
          <strong>Couldn’t load the content files.</strong>
          <p>{loadError}</p>
          <p>The admin page only works while the dev server is running: <code>npm run dev</code>, then open <code>http://localhost:5173/admin</code>.</p>
        </div>
      </div>
    )
  }
  if (!saved) return <div className="adm adm--center">Loading…</div>

  const data = drafts[currentId] ?? saved[currentId]?.data
  const isDirty = dirtyIds.includes(currentId)
  const groups = [...new Set(nav.map((p) => p.group))]

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-side__brand">
          <strong>Site content</strong>
          <Link to="/">View site ↗</Link>
        </div>
        {groups.map((g) => (
          <nav key={g} className="adm-side__group" aria-label={g}>
            <h2>{g}</h2>
            {nav
              .filter((p) => p.group === g)
              .map((p) => (
                <button
                  type="button"
                  key={p.id}
                  className={`adm-side__link ${p.id === currentId ? 'is-active' : ''}`}
                  onClick={() => navigate(`/admin/${p.id}`)}
                >
                  {p.label}
                  {dirtyIds.includes(p.id) && <span className="adm-dot" title="Unsaved changes" />}
                </button>
              ))}
          </nav>
        ))}
        <p className="adm-side__foot">
          Edits are saved to <code>src/content/</code>. They go live on diacoviello.com when you deploy.
        </p>
      </aside>

      <main className="adm-main">
        <header className="adm-bar">
          <div className="adm-bar__title">
            <span className="adm-bar__group">{current?.group}</span>
            <h1>{current?.label}</h1>
          </div>
          <div className="adm-bar__actions">
            {current?.url && (
              <a className="adm-btn" href={current.url} target="_blank" rel="noreferrer">
                View page ↗
              </a>
            )}
            {isDirty && (
              <button
                type="button"
                className="adm-btn"
                onClick={() => {
                  if (window.confirm('Discard your unsaved changes on this page?')) {
                    setDrafts((d) => {
                      const n = { ...d }
                      delete n[currentId]
                      return n
                    })
                  }
                }}
              >
                Discard
              </button>
            )}
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={!dirty || saving}
              onClick={saveAll}
              title="Cmd/Ctrl + S"
            >
              {saving ? 'Saving…' : dirty ? `Save${dirtyIds.length > 1 ? ` ${dirtyIds.length} pages` : ''}` : 'Saved'}
            </button>
            <button type="button" className="adm-btn" onClick={() => setShowDeploy(true)}>
              Deploy…
            </button>
          </div>
        </header>

        {status && (
          <div className={`adm-msg adm-msg--${status.kind}`} role="status">
            {status.text}
            <button type="button" className="adm-msg__x" aria-label="Dismiss" onClick={() => setStatus(null)}>×</button>
          </div>
        )}

        <div className="adm-form">
          {data && (
            <FieldEditor
              key={currentId}
              pageId={currentId}
              value={data}
              onChange={(nv) => setDrafts((d) => ({ ...d, [currentId]: nv }))}
            />
          )}
        </div>
      </main>

      {showDeploy && <DeployDialog dirty={dirty} onClose={() => setShowDeploy(false)} />}
    </div>
  )
}

function DeployDialog({ dirty, onClose }) {
  const [commit, setCommit] = useState(true)
  const [message, setMessage] = useState('Update site content')
  const [log, setLog] = useState('')
  const [running, setRunning] = useState(false)
  const logRef = useRef(null)

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [log])

  const run = async () => {
    setRunning(true)
    setLog('')
    try {
      await adminStream('/__admin/deploy', { commit, message }, (t) => setLog((l) => l + t))
    } catch (e) {
      setLog((l) => `${l}\n✖ ${e.message}\n`)
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Deploy">
      <div className="adm-modal__inner">
        <h2>Deploy to diacoviello.com</h2>
        <p>
          Builds the site and uploads it to Cloudflare (<code>npm run deploy</code>), the same as running it
          in the terminal. It takes a minute or so.
        </p>
        {dirty && <div className="adm-msg adm-msg--error">You have unsaved changes. Save them first, or they won’t be included.</div>}
        <label className="adm-check">
          <input type="checkbox" checked={commit} onChange={(e) => setCommit(e.target.checked)} disabled={running} />
          Commit content changes to git first (only <code>src/content</code> and <code>public/images</code>)
        </label>
        {commit && (
          <label className="adm-field">
            <span className="adm-field__label">Commit message</span>
            <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} disabled={running} />
          </label>
        )}
        {log && (
          <pre className="adm-log" ref={logRef}>
            {log}
          </pre>
        )}
        <div className="adm-row adm-row--end">
          <button type="button" className="adm-btn" onClick={onClose} disabled={running}>
            Close
          </button>
          <button type="button" className="adm-btn adm-btn--primary" onClick={run} disabled={running || dirty}>
            {running ? 'Deploying…' : 'Deploy now'}
          </button>
        </div>
        {commit && (
          <p className="adm-help">The commit stays on your machine. Run <code>git push</code> when you want it on GitHub.</p>
        )}
      </div>
    </div>
  )
}
