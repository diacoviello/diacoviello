/* ============================================================
   Admin hints: what the JSON shape alone can't tell the editor.

   The form is built from each content file's shape (FieldEditor.jsx), so
   a new field added to a JSON file shows up in the admin page without
   changes here. Use this file only to give a field a nicer label, a help
   line, a special input (image / YouTube / dropdown), or a template for
   "Add item" on lists that may be empty.

   Field paths are keys joined by dots, with "*" for any list position,
   e.g. "drill.items.*.youtube". A hint keyed by a bare field name
   ("youtube") applies on every page; "page:path" applies on one page.
   ============================================================ */

/** Pages in the sidebar, in order. `url` is where "View page" opens. */
export const PAGES = [
  { group: 'La Música', id: 'musica/home', label: 'Home', url: '/lamusica' },
  { group: 'La Música', id: 'musica/about', label: 'About', url: '/lamusica/about' },
  { group: 'La Música', id: 'musica/education', label: 'Education', url: '/lamusica/education' },
  { group: 'La Música', id: 'musica/background', label: 'Background', url: '/lamusica/background' },
  { group: 'La Música', id: 'musica/experience', label: 'Experience', url: '/lamusica/experience' },
  { group: 'La Música', id: 'musica/resources', label: 'Resources', url: '/lamusica/resources' },
  { group: 'La Música', id: 'musica/contact', label: 'Contact', url: '/lamusica/contact' },
  { group: 'La Música', id: 'musica/site', label: 'Footer', url: '/lamusica' },
  { group: 'Techné', id: 'techne/profile', label: 'Profile & social', url: '/techne' },
  { group: 'Techné', id: 'techne/home', label: 'Home', url: '/techne' },
  { group: 'Techné', id: 'techne/about', label: 'About', url: '/techne/about' },
  { group: 'Techné', id: 'techne/education', label: 'Education', url: '/techne/education' },
  { group: 'Techné', id: 'techne/experience', label: 'Experience', url: '/techne/experience' },
  { group: 'Techné', id: 'techne/projects', label: 'Projects', url: '/techne/projects' },
  { group: 'Techné', id: 'techne/contact', label: 'Contact', url: '/techne/contact' },
]

const RICH = 'Supports **bold**, *italic* and [link text](/lamusica/contact or https://…).'

/**
 * kind: 'text' | 'textarea' | 'image' | 'youtube' | 'select' | 'tags' | 'list'
 * label, help, options (for select), placeholder
 */
export const HINTS = {
  // ---- everywhere ----
  header: { label: 'Page header' },
  eyebrow: { label: 'Small label above the title' },
  quote: { kind: 'textarea', help: 'Include the quotation marks you want shown. Leave empty to hide the quote.' },
  quoteAuthor: { label: 'Quote author', help: 'Drawn as a handwritten signature under the quote.' },
  lead: { kind: 'textarea', label: 'Intro text', help: RICH },
  body: { kind: 'textarea', help: RICH },
  detail: { kind: 'textarea', help: RICH },
  paragraphs: { kind: 'list', label: 'Paragraphs', help: RICH },
  'paragraphs.*': { kind: 'textarea' },
  kicker: { label: 'Small label above the heading' },
  title: { label: 'Title' },
  org: { label: 'Organization' },
  date: { label: 'Dates' },
  meta: { label: 'Subtitle (ensemble · year)' },
  tag: { label: 'Badge on the video' },
  youtube: { kind: 'youtube', label: 'YouTube video', help: 'Paste the video link or its ID.' },
  image: { kind: 'image' },
  items: { label: 'Entries' },
  topics: { kind: 'tags', label: 'Contact form topics', help: 'Shown in the form’s topic dropdown. On La Música, all but the last also appear as pills beside the form.' },
  skills: { kind: 'tags' },
  instruments: { kind: 'tags' },
  marquee: { kind: 'tags', label: 'Scrolling words', help: 'The banner that scrolls under the hero.' },
  roles: { kind: 'tags', label: 'Typewriter roles', help: 'Typed out one after another after “I’m”.' },
  tags: { kind: 'tags' },
  icon: { label: 'Icon (emoji or symbol)' },
  aside: { label: 'Text beside the form' },
  cross: { label: '“Cross to the other side” box' },
  button: { label: 'Button text' },
  primaryButton: { label: 'Main button text' },
  secondaryButton: { label: 'Second button text' },
  note: { kind: 'textarea', label: 'Note at the bottom', help: RICH },

  // ---- per page ----
  'musica/home:hero': { label: 'Hero (top of the page)' },
  'musica/home:highlights': { label: '“What I do” cards' },
  'musica/about:portraitTag': { label: 'Name on the portrait frame' },
  'musica/about:instrumentsLabel': { label: 'Heading for instruments' },
  'musica/about:skillsLabel': { label: 'Heading for skills' },
  'musica/about:stats': { label: 'Stats row' },
  'musica/background:chapters': { label: 'Chapters' },
  'musica/background:chapters.*.year': { label: 'Label (e.g. “The Beginning”)' },
  'musica/background:closingQuote': { kind: 'textarea', label: 'Closing quote' },
  'musica/experience:subsections': { label: 'Sections' },
  'musica/experience:subsections.*.id': {
    label: 'Anchor ID',
    help: 'The Experience menu links to #this-id. Change it only together with the menu in MusicaNav.jsx.',
  },
  'musica/experience:subsections.*.num': { label: 'Number shown' },
  'musica/experience:subsections.*.lead': { label: 'Section intro' },
  'musica/experience:subsections.*.items.*.role': { label: 'Role / title' },
  'musica/resources:drill': { label: 'Drill design videos' },
  'musica/resources:performances': {
    label: 'Performance videos',
    help: 'This section appears on the page as soon as it has at least one entry.',
  },
  'musica/resources:drill.lead': { kind: 'text', label: 'Section intro' },
  'musica/resources:performances.lead': { kind: 'text', label: 'Section intro' },
  'musica/site:footerName': { label: 'Name in the footer' },
  'musica/site:footerTagline': { label: 'Tagline in the footer' },

  'techne/profile:tagline': { kind: 'textarea', label: 'Tagline under the name' },
  'techne/profile:resumeUrl': { label: 'Resume link', help: 'Used by the Resume buttons on Home and in the footer.' },
  'techne/profile:footerTagline': { label: 'Tagline in the footer' },
  'techne/profile:social': { label: 'Social links' },
  'techne/profile:social.*.network': {
    kind: 'select',
    label: 'Icon',
    options: ['linkedin', 'github', 'email'],
  },
  'techne/profile:social.*.href': { label: 'Link', help: 'For email, use mailto:you@example.com' },
  'techne/home:hero': { label: 'Hero (top of the page)' },
  'techne/home:hero.typePrefix': { label: 'Text before the typewriter' },
  'techne/home:hero.resumeButton': { label: 'Resume button text' },
  'techne/home:work': { label: '“Selected work” (first 3 projects)' },
  'techne/home:work.moreButton': { label: '“See all” button text' },
  'techne/about:image': { label: 'Portrait' },
  'techne/about:imageAlt': { label: 'Portrait description (for screen readers)' },
  'techne/about:skillsLabel': { label: 'Heading for skills' },
  'techne/education:items.*.icon': { kind: 'image', label: 'School logo' },
  'techne/experience:items.*.type': { label: 'Badge (Full-time, Part-time…)' },
  'techne/projects:projects': { label: 'Projects', help: 'The first three also appear on the Techné home page.' },
  'techne/projects:projects.*.image': { label: 'Screenshot' },
  'techne/projects:projects.*.links': { label: 'Buttons' },
  'techne/projects:projects.*.links.*.text': { label: 'Button text' },
  'techne/projects:projects.*.links.*.href': { label: 'Link', help: 'Leave empty to show a greyed-out button.' },
}

/** Blank entries for "Add" on lists (used when the list is empty, or instead of copying the first entry's shape). */
export const TEMPLATES = {
  'musica/resources:performances.items': { title: '', meta: '', body: '', tag: 'Performance video', youtube: '' },
  'musica/resources:drill.items': { title: '', meta: '', body: '', tag: 'Full Show video', youtube: '' },
  'musica/experience:subsections': { id: 'new-section', num: '', title: '', lead: '', items: [] },
  'musica/experience:subsections.*.items': { role: '', org: '', date: '', body: '' },
  'musica/education:degrees.items': { date: '', title: '', org: '', body: '' },
  'musica/education:certifications.items': { icon: '🎓', title: '', body: '' },
  'techne/projects:projects': { title: '', image: '', body: '', tags: [], links: [{ text: 'GitHub', href: '' }] },
  'techne/projects:projects.*.links': { text: '', href: '' },
}

/** Where "Upload" puts new images, by page. */
export const UPLOAD_DIRS = {
  'techne/projects': 'techne/projects',
  'techne/education': 'techne/education',
  'techne/about': 'techne/about',
}

/** Which field gives a list card its title when collapsed. */
export const TITLE_KEYS = ['title', 'role', 'label', 'text', 'year', 'network', 'value']

export const pathKey = (path) => path.map((p) => (typeof p === 'number' ? '*' : p)).join('.')

export function hintFor(pageId, path) {
  const key = pathKey(path)
  const last = path.filter((p) => typeof p !== 'number').at(-1)
  const lastWithStar = typeof path.at(-1) === 'number' ? `${last}.*` : null
  return {
    ...(last ? HINTS[last] : null),
    ...(lastWithStar ? HINTS[lastWithStar] : null),
    ...HINTS[`${pageId}:${key}`],
  }
}

export function templateFor(pageId, path) {
  const t = TEMPLATES[`${pageId}:${pathKey(path)}`]
  return t === undefined ? undefined : structuredClone(t)
}

/** "quoteAuthor" → "Quote author" */
export function humanize(key) {
  const s = String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Same shape as `sample`, with every string emptied and lists cleared. */
export function blankLike(sample) {
  if (Array.isArray(sample)) return []
  if (sample && typeof sample === 'object') {
    return Object.fromEntries(Object.entries(sample).map(([k, v]) => [k, blankLike(v)]))
  }
  if (typeof sample === 'number') return 0
  if (typeof sample === 'boolean') return false
  return ''
}

/** Pull the 11-character ID out of any YouTube URL (or return the input). */
export function youtubeId(input) {
  const s = String(input).trim()
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/)
  return m ? m[1] : s
}
