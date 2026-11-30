import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  TITLE_KEYS,
  UPLOAD_DIRS,
  blankLike,
  hintFor,
  humanize,
  templateFor,
  youtubeId,
} from './schema.js'
import { adminFetch } from './api.js'

/**
 * Renders a form for any JSON value, picking the input from the value's
 * shape plus the hints in schema.js. `onChange` gets the whole new value.
 */
export default function FieldEditor({ pageId, path = [], value, onChange, label }) {
  const hint = hintFor(pageId, path)
  const key = path.at(-1)
  const title = label ?? hint.label ?? (typeof key === 'string' ? humanize(key) : '')

  if (Array.isArray(value)) {
    const allStrings = value.every((v) => typeof v === 'string')
    const template = templateFor(pageId, path)
    if (allStrings && typeof template !== 'object') {
      const isList = hint.kind === 'list' || (hint.kind !== 'tags' && value.some((v) => v.length > 60))
      return isList ? (
        <StringList pageId={pageId} path={path} value={value} onChange={onChange} label={title} help={hint.help} />
      ) : (
        <Tags value={value} onChange={onChange} label={title} help={hint.help} />
      )
    }
    return (
      <ObjectList
        pageId={pageId}
        path={path}
        value={value}
        onChange={onChange}
        label={title}
        help={hint.help}
        template={template}
      />
    )
  }

  if (value && typeof value === 'object') {
    const fields = Object.entries(value).map(([k, v]) => (
      <FieldEditor
        key={k}
        pageId={pageId}
        path={[...path, k]}
        value={v}
        onChange={(nv) => onChange({ ...value, [k]: nv })}
      />
    ))
    // The page itself and list cards don't need their own frame.
    if (path.length === 0 || typeof key === 'number') return <div className="adm-fields">{fields}</div>
    return (
      <fieldset className="adm-group">
        <legend>{title}</legend>
        {hint.help && <p className="adm-help">{hint.help}</p>}
        <div className="adm-fields">{fields}</div>
      </fieldset>
    )
  }

  if (typeof value === 'number') {
    return (
      <Field label={title} help={hint.help}>
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </Field>
    )
  }

  if (typeof value === 'boolean') {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {title}
      </label>
    )
  }

  const str = value ?? ''
  switch (hint.kind) {
    case 'image':
      return <ImageField pageId={pageId} value={str} onChange={onChange} label={title} help={hint.help} />
    case 'youtube':
      return <YoutubeField value={str} onChange={onChange} label={title} help={hint.help} />
    case 'select':
      return (
        <Field label={title} help={hint.help}>
          <select value={str} onChange={(e) => onChange(e.target.value)}>
            {!hint.options.includes(str) && <option value={str}>{str || '—'}</option>}
            {hint.options.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </Field>
      )
    default: {
      const multiline = hint.kind === 'textarea' || (hint.kind !== 'text' && (str.length > 90 || str.includes('\n')))
      return (
        <Field label={title} help={hint.help}>
          {multiline ? (
            <AutoTextarea value={str} onChange={onChange} />
          ) : (
            <input type="text" value={str} onChange={(e) => onChange(e.target.value)} />
          )}
        </Field>
      )
    }
  }
}

/* ---------- building blocks ---------- */

function Field({ label, help, children }) {
  return (
    <label className="adm-field">
      {label && <span className="adm-field__label">{label}</span>}
      {children}
      {help && <span className="adm-help">{help}</span>}
    </label>
  )
}

function AutoTextarea({ value, onChange, ...rest }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + 2}px`
  }, [value])
  return <textarea ref={ref} rows={2} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
}

const move = (arr, from, to) => {
  const next = [...arr]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function ListButtons({ index, length, onMove, onDuplicate, onRemove }) {
  return (
    <div className="adm-listbtns">
      <button type="button" title="Move up" disabled={index === 0} onClick={() => onMove(index, index - 1)}>↑</button>
      <button type="button" title="Move down" disabled={index === length - 1} onClick={() => onMove(index, index + 1)}>↓</button>
      {onDuplicate && (
        <button type="button" title="Duplicate" onClick={() => onDuplicate(index)}>⧉</button>
      )}
      <button type="button" title="Delete" className="adm-danger" onClick={() => onRemove(index)}>✕</button>
    </div>
  )
}

/* Short strings: chips you can add, remove, rename and drag. */
function Tags({ value, onChange, label, help }) {
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(null)
  const [dragFrom, setDragFrom] = useState(null)

  const add = () => {
    const parts = draft.split(',').map((s) => s.trim()).filter(Boolean)
    if (parts.length) onChange([...value, ...parts])
    setDraft('')
  }
  const rename = (i, text) => {
    const t = text.trim()
    onChange(t ? value.map((v, j) => (j === i ? t : v)) : value.filter((_, j) => j !== i))
    setEditing(null)
  }

  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-tags">
        {value.map((t, i) =>
          editing === i ? (
            <input
              key={i}
              className="adm-tag adm-tag--edit"
              autoFocus
              defaultValue={t}
              size={Math.max(t.length, 4)}
              onBlur={(e) => rename(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') rename(i, e.currentTarget.value)
                if (e.key === 'Escape') setEditing(null)
              }}
            />
          ) : (
            <span
              key={i}
              className={`adm-tag ${dragFrom === i ? 'is-dragging' : ''}`}
              draggable
              onDragStart={() => setDragFrom(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragFrom !== null && dragFrom !== i) onChange(move(value, dragFrom, i))
                setDragFrom(null)
              }}
              onDragEnd={() => setDragFrom(null)}
            >
              <button type="button" className="adm-tag__text" title="Click to edit, drag to reorder" onClick={() => setEditing(i)}>
                {t}
              </button>
              <button
                type="button"
                className="adm-tag__x"
                aria-label={`Remove ${t}`}
                onClick={() => onChange(value.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </span>
          ),
        )}
        <input
          className="adm-tags__input"
          placeholder="Add…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add()
            }
          }}
          onBlur={add}
        />
      </div>
      {help && <span className="adm-help">{help}</span>}
      <span className="adm-help">Press Enter to add. Click a chip to edit it, drag to reorder.</span>
    </div>
  )
}

/* Longer strings (e.g. paragraphs): one textarea per entry. */
function StringList({ pageId, path, value, onChange, label, help }) {
  const hint = hintFor(pageId, [...path, 0])
  const itemName = label.replace(/s$/, '')
  return (
    <fieldset className="adm-group">
      <legend>{label}</legend>
      {help && <p className="adm-help">{help}</p>}
      {value.map((v, i) => (
        <div className="adm-strrow" key={i}>
          <div className="adm-strrow__head">
            <span>{itemName} {i + 1}</span>
            <ListButtons
              index={i}
              length={value.length}
              onMove={(a, b) => onChange(move(value, a, b))}
              onRemove={(j) => {
                if (!value[j] || window.confirm(`Delete ${itemName.toLowerCase()} ${j + 1}?`)) {
                  onChange(value.filter((_, k) => k !== j))
                }
              }}
            />
          </div>
          {hint.kind === 'text' ? (
            <input type="text" value={v} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
          ) : (
            <AutoTextarea value={v} onChange={(nv) => onChange(value.map((x, k) => (k === i ? nv : x)))} />
          )}
        </div>
      ))}
      <button type="button" className="adm-add" onClick={() => onChange([...value, ''])}>
        + Add {itemName.toLowerCase()}
      </button>
    </fieldset>
  )
}

function cardTitle(item, i) {
  if (item && typeof item === 'object') {
    for (const k of TITLE_KEYS) {
      if (typeof item[k] === 'string' && item[k].trim()) return item[k]
    }
  }
  return `Entry ${i + 1}`
}

/* Lists of objects: collapsible cards. */
function ObjectList({ pageId, path, value, onChange, label, help, template }) {
  const [open, setOpen] = useState(() => new Set())
  const newItem = () => template ?? (value.length ? blankLike(value[0]) : undefined)
  const canAdd = newItem() !== undefined

  // Keep open/closed state attached to the right card when cards move.
  const remap = (fn) => setOpen((s) => new Set([...s].map(fn).filter((i) => i !== null)))

  const onMove = (a, b) => {
    onChange(move(value, a, b))
    remap((i) => (i === a ? b : i === b ? a : i))
  }
  const onDuplicate = (i) => {
    onChange([...value.slice(0, i + 1), structuredClone(value[i]), ...value.slice(i + 1)])
    remap((j) => (j > i ? j + 1 : j))
    setOpen((s) => new Set(s).add(i + 1))
  }
  const onRemove = (i) => {
    if (!window.confirm(`Delete “${cardTitle(value[i], i)}”?`)) return
    onChange(value.filter((_, j) => j !== i))
    remap((j) => (j === i ? null : j > i ? j - 1 : j))
  }
  const onAdd = () => {
    onChange([...value, newItem()])
    setOpen((s) => new Set(s).add(value.length))
  }
  const toggle = (i) =>
    setOpen((s) => {
      const n = new Set(s)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })

  const allOpen = value.length > 0 && value.every((_, i) => open.has(i))

  return (
    <fieldset className="adm-group">
      <legend>{label}</legend>
      {help && <p className="adm-help">{help}</p>}
      {value.length > 1 && (
        <button
          type="button"
          className="adm-linkbtn"
          onClick={() => setOpen(allOpen ? new Set() : new Set(value.map((_, i) => i)))}
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      )}
      {value.length === 0 && <p className="adm-empty">Nothing here yet.</p>}
      {value.map((item, i) => (
        <div className={`adm-card ${open.has(i) ? 'is-open' : ''}`} key={i}>
          <div className="adm-card__head">
            <button type="button" className="adm-card__toggle" onClick={() => toggle(i)} aria-expanded={open.has(i)}>
              <span className="adm-card__chev">{open.has(i) ? '▾' : '▸'}</span>
              <span className="adm-card__title">{cardTitle(item, i)}</span>
            </button>
            <ListButtons index={i} length={value.length} onMove={onMove} onDuplicate={onDuplicate} onRemove={onRemove} />
          </div>
          {open.has(i) && (
            <div className="adm-card__body">
              <FieldEditor
                pageId={pageId}
                path={[...path, i]}
                value={item}
                onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))}
              />
            </div>
          )}
        </div>
      ))}
      <button type="button" className="adm-add" disabled={!canAdd} onClick={onAdd}>
        + Add entry
      </button>
    </fieldset>
  )
}

/* ---------- images ---------- */

let imageCache = null
const loadImages = (refresh = false) => {
  if (!imageCache || refresh) imageCache = adminFetch('/__admin/images')
  return imageCache
}

function ImageField({ pageId, value, onChange, label, help }) {
  const [picking, setPicking] = useState(false)
  const [images, setImages] = useState([])
  const [status, setStatus] = useState('')
  const fileRef = useRef(null)

  useEffect(() => {
    if (picking) loadImages().then(setImages, (e) => setStatus(e.message))
  }, [picking])

  const uploadDir = value.startsWith('/images/')
    ? value.slice('/images/'.length).split('/').slice(0, -1).join('/')
    : UPLOAD_DIRS[pageId] ?? pageId.split('/')[0]

  const upload = async (file) => {
    if (!file) return
    setStatus(`Uploading ${file.name}…`)
    try {
      const qs = new URLSearchParams({ dir: uploadDir, name: file.name })
      const { path } = await adminFetch(`/__admin/upload?${qs}`, { method: 'POST', body: file })
      onChange(path)
      setStatus(`Uploaded to ${path}`)
      loadImages(true).then(setImages)
    } catch (e) {
      setStatus(e.message)
    }
  }

  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-image">
        <div className="adm-image__preview">
          {value ? <img src={value} alt="" /> : <span>No image</span>}
        </div>
        <div className="adm-image__controls">
          <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/…" />
          <div className="adm-row">
            <button type="button" className="adm-btn" onClick={() => setPicking((p) => !p)}>
              {picking ? 'Close' : 'Choose existing…'}
            </button>
            <button type="button" className="adm-btn" onClick={() => fileRef.current?.click()}>
              Upload new…
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                upload(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
          <span className="adm-help">New uploads go in public/images/{uploadDir}/</span>
          {status && <span className="adm-help">{status}</span>}
        </div>
      </div>
      {picking && (
        <div className="adm-picker">
          {images.map((src) => (
            <button
              type="button"
              key={src}
              className={`adm-picker__item ${src === value ? 'is-current' : ''}`}
              onClick={() => {
                onChange(src)
                setPicking(false)
              }}
              title={src}
            >
              <img src={src} alt="" loading="lazy" />
              <span>{src.split('/').pop()}</span>
            </button>
          ))}
        </div>
      )}
      {help && <span className="adm-help">{help}</span>}
    </div>
  )
}

/* ---------- YouTube ---------- */

function YoutubeField({ value, onChange, label, help }) {
  const id = youtubeId(value)
  const valid = /^[\w-]{11}$/.test(id)
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-image">
        <div className="adm-image__preview adm-image__preview--wide">
          {valid ? <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" /> : <span>No video</span>}
        </div>
        <div className="adm-image__controls">
          <input
            type="text"
            value={value}
            placeholder="https://www.youtube.com/watch?v=…"
            onChange={(e) => onChange(youtubeId(e.target.value))}
          />
          {valid && (
            <a className="adm-help" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer noopener">
              Open on YouTube ↗
            </a>
          )}
          {value && !valid && <span className="adm-help adm-warn">That doesn’t look like a YouTube link or ID.</span>}
        </div>
      </div>
      {help && <span className="adm-help">{help}</span>}
    </div>
  )
}
