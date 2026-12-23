import fs from 'node:fs'
import { marked } from 'marked'
import katex from 'katex'

const read = (file) => fs.readFileSync(file, 'utf8').replaceAll('\r', '')
const site = JSON.parse(read('site.json'))
const esc = (str) =>
  str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const unique = (list) => [...new Set(list.filter(Boolean))]
const notes = fs
  .readdirSync('notes')
  .filter((f) => f.endsWith('.md'))
  .map((file) => {
    const source = read('notes/' + file)
    const split = source.indexOf('\n\n')
    const data = Object.fromEntries(
      source
        .slice(0, split)
        .split('\n')
        .map((line) => {
          const i = line.indexOf(':')
          return [line.slice(0, i), line.slice(i + 1).trim()]
        }),
    )
    const body = source.slice(split + 2)
    const path = data.path || '/notes/' + file.slice(0, -3) + '/'
    if (
      !data.title ||
      !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
      split < 0 ||
      !/^\/(notes|\d{4})\/[\p{L}\p{N}_/-]+\/$/u.test(path)
    )
      throw Error('请检查标题、日期和路径 ' + file)
    const math = []
    const html = marked
      .parse(
        body.replace(/\$([^$\n]+)\$/g, (_, formula) => {
          math.push(katex.renderToString(formula, { output: 'mathml' }))
          return 'MATHPLACEHOLDER' + math.length + 'Z'
        }),
      )
      .replace(/MATHPLACEHOLDER(\d+)Z/g, (_, i) => math[i - 1])
    return {
      ...data,
      path,
      html,
      body,
      summary: data.summary || '',
      tags: unique((data.tags || '').split(/[,，]/).map((s) => s.trim())),
    }
  })
  .sort(
    (a, b) =>
      b.date.localeCompare(a.date) || b.path.localeCompare(a.path, 'zh'),
  )
if (unique(notes.map((n) => n.path)).length !== notes.length)
  throw Error('文章路径重复')
fs.rmSync('dist', { recursive: true, force: true })
fs.cpSync('assets', 'dist/assets', { recursive: true })
function write(path, content) {
  if (path.endsWith('.html') && process.argv.includes('--offline')) {
    const root = '../'.repeat(path.split('/').length - 2)
    content = content.replace(
      /(href|src)="\/([^"]*)"/g,
      (_, attr, target) =>
        attr +
        '="' +
        root +
        target +
        (target === '' || target.endsWith('/') ? 'index.html' : '') +
        '"',
    )
  }
  fs.writeFileSync('dist' + path, content)
}
const icons = {
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  moon: '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15"/>',
  pen: '<path d="M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM15 5l4 4M13 20h8"/>',
  chat: '<path d="M4 17a9 8 0 1 1 4 2l-5 2zM8 10h8m-8 4h5"/>',
  github:
    '<path fill="currentColor" stroke="none" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.22c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.95.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.64 1.59.24 2.76.12 3.05a4.46 4.46 0 0 1 1.18 3.1c0 4.42-2.69 5.4-5.25 5.69.42.36.78 1.06.78 2.14v3.22c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7"/>',
}
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
const nav = { '/': '首页', '/archives/': '归档', '/tags/': '标签' }
const urls = []
function page(path, title, content, desc = site.intro) {
  urls.push(site.url + encodeURI(path))
  fs.mkdirSync('dist' + path, { recursive: true })
  write(
    path + 'index.html',
    `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title ? esc(title) + ' · ' : ''}${esc(site.name)}</title>
<meta name="description" content="${esc(desc)}"><link rel="icon" href="/assets/logo.svg">
<link rel="alternate" type="application/atom+xml" href="/atom.xml">
<script>try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}</script>
<link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/app.js"></script></head>
<body><header><a class="brand" href="/"><img width="36" src="/assets/logo.svg" alt="">${esc(site.name)}</a>
<nav>${Object.entries(nav)
      .map(
        ([url, text]) =>
          `<a href="${url}" ${path === url || (url != '/' && path.startsWith(url)) ? 'aria-current="page"' : ''}>${text}</a>`,
      )
      .join('')}</nav>
<div class="tools"><a href="/search/" aria-label="搜索" title="搜索 ( / )">${icon('search')}</a>
<a href="${esc(site.github)}" aria-label="GitHub">${icon('github')}</a>
<button id="theme" aria-label="切换明暗主题">${icon('moon')}${icon('sun')}</button></div></header>
${content}<footer>© ${esc(site.name)} <a href="/atom.xml">RSS ↗</a></footer></body></html>`,
  )
}
const tags = unique(notes.flatMap((n) => n.tags))
const cats = unique(notes.map((n) => n.category))
const stamp = (n) => (n.tags.includes('数学') ? '∑' : icon(n.icon || 'book'))
const rows = (list) =>
  list
    .map(
      (
        n,
      ) => `<a class="row" href="${n.path}"><span class="stamp">${stamp(n)}</span><div>
<small><time>${n.date.replaceAll('-', '.')}</time>${n.tags.map((t) => '<span># ' + esc(t) + '</span>').join('')}</small>
<h2>${esc(n.title)}</h2><p>${esc(n.summary)}</p></div>${icon('arrow')}</a>`,
    )
    .join('')
const main = (title, body) => `<main><h1>${esc(title)}</h1>${body}</main>`
page(
  '/',
  '',
  `<section class="hero"><div><i>${esc(site.greeting)}</i><h1>${esc(site.name)}</h1><p>${esc(site.intro)}</p></div></section>
<main class="home"><div class="bar"><h2>最新笔记</h2><a href="/archives/">全部归档 ${icon('arrow')}</a></div>${rows(notes.slice(0, 8))}</main>`,
)
for (const n of notes) {
  page(
    n.path,
    n.title,
    `<main><a href="/">← 返回首页</a><article><h1>${esc(n.title)}</h1>
<small>${n.date} ${n.tags.map((t) => `<a href="/tags/${t}/"># ${esc(t)}</a>`).join(' ')}</small>
<div class="body">${n.html.replaceAll('<table>', '<div class="scroll"><table>').replaceAll('</table>', '</table></div>')}</div></article>
<a href="/archives/">查看全部笔记 →</a></main>`,
    n.summary,
  )
}
for (const period of [
  '',
  ...unique(notes.flatMap((n) => [n.date.slice(0, 4), n.date.slice(0, 7)])),
]) {
  const list = notes.filter((n) => n.date.startsWith(period))
  page(
    '/archives/' + (period ? period.replace('-', '/') + '/' : ''),
    '归档',
    main(
      '归档',
      unique(list.map((n) => n.date.slice(0, 4)))
        .map(
          (year) =>
            `<h2>${year}</h2>` +
            rows(list.filter((n) => n.date.startsWith(year))),
        )
        .join(''),
    ),
  )
}
for (const [key, label, values] of [
  ['tags', '标签', tags],
  ['categories', '分类', cats],
]) {
  const links = values
    .map((t) => {
      if (!/^[\p{L}\p{N}_ -]+$/u.test(t)) throw Error('请检查标签或分类 ' + t)
      const list = notes.filter((n) =>
        key === 'tags' ? n.tags.includes(t) : n.category === t,
      )
      const url = '/' + key + '/' + t + '/'
      page(url, t, main(t, rows(list)))
      return `<a class="chip" href="${url}">${esc(t)} · ${list.length}</a>`
    })
    .join('')
  page(
    '/' + key + '/',
    label,
    main(
      label,
      links +
        `<p><a href="/${key === 'tags' ? 'categories' : 'tags'}/">查看${key === 'tags' ? '分类' : '标签'} →</a></p>`,
    ),
  )
}
page(
  '/search/',
  '搜索',
  main(
    '搜索',
    '<input autofocus type="search" aria-label="搜索笔记" placeholder="搜索标题、标签或正文…"><p id="count" aria-live="polite"></p>' +
      rows(notes) +
      '<script type="application/json" id="index">' +
      JSON.stringify(notes.map((n) => n.body)).replaceAll('<', '\\u003c') +
      '</script>',
  ),
)
write('/sitemap.txt', urls.join('\n'))
write(
  '/sitemap.xml',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => '<url><loc>' + url + '</loc></url>').join('') +
    '</urlset>',
)
write(
  '/atom.xml',
  `<feed xmlns="http://www.w3.org/2005/Atom"><title>${esc(site.name)}</title><id>${site.url}/</id><link href="${site.url}/atom.xml" rel="self"/><link href="${site.url}/"/><author><name>${esc(site.name)}</name></author><updated>${notes[0].date}T00:00:00Z</updated>${notes
    .map((n) => {
      const url = site.url + encodeURI(n.path)
      return `<entry><title>${esc(n.title)}</title><id>${url}</id><link href="${url}"/><updated>${n.date}T00:00:00Z</updated><content type="html">${esc(n.html)}</content></entry>`
    })
    .join('')}</feed>`,
)
