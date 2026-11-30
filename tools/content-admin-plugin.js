/* ============================================================
   Content admin — dev-server API behind /admin (local only).

   Registered in vite.config.js with `apply: 'serve'`, so it exists only
   while `npm run dev` is running and is never part of a build.

     GET  /__admin/content            every src/content/** JSON file
     PUT  /__admin/content/<side>/<page>  save one file
     GET  /__admin/images             images under public/images/
     POST /__admin/upload?dir=&name=  save an image into public/images/<dir>/
     POST /__admin/deploy             (optional git commit) + `npm run deploy`,
                                      output streamed back as plain text

   Every write needs the X-Content-Admin header, and when the browser sends
   an Origin it must be this dev server's. That stops other websites open
   in the same browser from writing files or deploying through it.
   ============================================================ */

import { Buffer } from 'node:buffer'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const MAX_JSON_BYTES = 2 * 1024 * 1024
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif'])
const ID_RE = /^[a-z0-9-]+\/[a-z0-9-]+$/
const DIR_RE = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i

export default function contentAdmin() {
  let root
  let deploying = false

  return {
    name: 'content-admin',
    apply: 'serve',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      const contentDir = path.join(root, 'src/content')
      const imagesDir = path.join(root, 'public/images')

      server.middlewares.use('/__admin', async (req, res) => {
        try {
          const url = new URL(req.url, 'http://localhost')
          const route = url.pathname.replace(/\/+$/, '')

          if (req.method !== 'GET' && !isTrusted(req)) {
            return send(res, 403, { error: 'Request blocked: not from the admin page.' })
          }

          if (req.method === 'GET' && route === '/content') {
            return send(res, 200, await listContent(contentDir))
          }

          if (req.method === 'PUT' && route.startsWith('/content/')) {
            const id = route.slice('/content/'.length)
            if (!ID_RE.test(id)) return send(res, 400, { error: 'Bad page id.' })
            const file = path.join(contentDir, `${id}.json`)
            if (!isInside(contentDir, file)) return send(res, 400, { error: 'Bad page id.' })

            let current
            try {
              current = await fs.readFile(file, 'utf8')
            } catch {
              return send(res, 404, { error: `No content file for "${id}".` })
            }

            const body = JSON.parse((await readBody(req, MAX_JSON_BYTES)).toString('utf8'))
            if (!body || typeof body.data !== 'object' || body.data === null) {
              return send(res, 400, { error: 'Expected { data, version }.' })
            }
            // Refuse to overwrite a file that changed on disk (e.g. edited in
            // VS Code) since the admin page loaded it.
            if (body.version !== hash(current)) {
              return send(res, 409, {
                error: `${id}.json changed on disk since you opened it. Reload the admin page to get the latest version (your unsaved edits on this page will be lost).`,
              })
            }

            const text = JSON.stringify(body.data, null, 2) + '\n'
            await fs.writeFile(file, text)
            return send(res, 200, { ok: true, version: hash(text) })
          }

          if (req.method === 'GET' && route === '/images') {
            const files = await walk(imagesDir)
            const images = files
              .filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))
              .map((f) => '/images/' + toPosix(path.relative(imagesDir, f)))
              .sort()
            return send(res, 200, images)
          }

          if (req.method === 'POST' && route === '/upload') {
            const dir = url.searchParams.get('dir') || ''
            const rawName = url.searchParams.get('name') || ''
            if (dir && !DIR_RE.test(dir)) return send(res, 400, { error: 'Bad folder name.' })

            const ext = path.extname(rawName).toLowerCase()
            if (!IMAGE_EXT.has(ext)) {
              return send(res, 400, { error: `Only image files can be uploaded (${[...IMAGE_EXT].join(', ')}).` })
            }
            const base = path
              .basename(rawName, path.extname(rawName))
              .replace(/[^a-zA-Z0-9_-]+/g, '-')
              .replace(/^-+|-+$/g, '') || 'image'

            const targetDir = path.join(imagesDir, dir)
            if (!isInside(imagesDir, targetDir, true)) return send(res, 400, { error: 'Bad folder name.' })
            await fs.mkdir(targetDir, { recursive: true })

            // Never overwrite an existing image: add -1, -2, ... instead.
            let name = base + ext
            for (let n = 1; await exists(path.join(targetDir, name)); n++) name = `${base}-${n}${ext}`

            const bytes = await readBody(req, MAX_UPLOAD_BYTES)
            await fs.writeFile(path.join(targetDir, name), bytes)
            return send(res, 200, { path: '/images/' + (dir ? `${dir}/` : '') + name })
          }

          if (req.method === 'POST' && route === '/deploy') {
            if (deploying) return send(res, 409, { error: 'A deploy is already running.' })
            const body = JSON.parse((await readBody(req, 10_000)).toString('utf8') || '{}')
            deploying = true
            try {
              await runDeploy(root, res, body)
            } finally {
              deploying = false
            }
            return
          }

          send(res, 404, { error: 'Unknown admin route.' })
        } catch (err) {
          if (res.headersSent) {
            res.end(`\n✖ ${err.message}\n`)
          } else {
            send(res, err.status || 500, { error: err.message })
          }
        }
      })
    },
  }
}

/* ---------- deploy ---------- */

async function runDeploy(root, res, { commit = false, message = '' }) {
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  })
  const log = (line) => res.write(line + '\n')
  const run = (cmd, args) => runStreaming(cmd, args, root, res)

  if (commit) {
    log('$ git add src/content public/images')
    if ((await run('git', ['add', '--', 'src/content', 'public/images'])) !== 0) {
      return res.end('\n✖ git add failed. Nothing was deployed.\n')
    }
    // Commit only what's staged under the content folders, so unrelated
    // work in progress elsewhere in the repo stays out of this commit.
    const staged = await capture('git', ['diff', '--cached', '--name-only', '--', 'src/content', 'public/images'], root)
    if (staged.trim()) {
      const msg = String(message).trim() || 'Update site content'
      log(`$ git commit -m ${JSON.stringify(msg)}`)
      if ((await run('git', ['commit', '-m', msg, '--', 'src/content', 'public/images'])) !== 0) {
        return res.end('\n✖ git commit failed. Nothing was deployed.\n')
      }
    } else {
      log('No content changes to commit.')
    }
    log('')
  }

  log('$ npm run deploy')
  const code = await run('npm', ['run', 'deploy'])
  res.end(code === 0 ? '\n✔ Deployed.\n' : `\n✖ Deploy failed (exit code ${code}).\n`)
}

function runStreaming(cmd, args, cwd, res) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, env: { ...process.env, FORCE_COLOR: '0' } })
    child.stdout.on('data', (d) => res.write(d))
    child.stderr.on('data', (d) => res.write(d))
    child.on('error', (err) => {
      res.write(`${err.message}\n`)
      resolve(1)
    })
    child.on('close', (code) => resolve(code ?? 1))
  })
}

function capture(cmd, args, cwd) {
  return new Promise((resolve) => {
    let out = ''
    const child = spawn(cmd, args, { cwd })
    child.stdout.on('data', (d) => (out += d))
    child.on('error', () => resolve(''))
    child.on('close', () => resolve(out))
  })
}

/* ---------- helpers ---------- */

async function listContent(contentDir) {
  const files = (await walk(contentDir)).filter((f) => f.endsWith('.json')).sort()
  return Promise.all(
    files.map(async (file) => {
      const text = await fs.readFile(file, 'utf8')
      const id = toPosix(path.relative(contentDir, file)).replace(/\.json$/, '')
      return { id, version: hash(text), data: JSON.parse(text) }
    }),
  )
}

async function walk(dir) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const out = []
  for (const e of entries) {
    if (e.name.startsWith('.')) continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...(await walk(full)))
    else out.push(full)
  }
  return out
}

function isTrusted(req) {
  if (req.headers['x-content-admin'] !== '1') return false
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

function isInside(parent, child, allowEqual = false) {
  const rel = path.relative(parent, child)
  if (rel === '') return allowEqual
  return !rel.startsWith('..') && !path.isAbsolute(rel)
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(Object.assign(new Error('Request is too large.'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

async function exists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

const hash = (text) => createHash('sha1').update(text).digest('hex')
const toPosix = (p) => p.split(path.sep).join('/')

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}
