// Arama temeli denetimi: node --test test/   (bağımlılık yok)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

const BASE = 'https://fuatabii.github.io/'
const root = join(import.meta.dirname, '..')
const file = u => { const p = u.slice(BASE.length); return p === '' || p.endsWith('/') ? p + 'index.html' : p }
const read = p => readFileSync(join(root, p), 'utf8')
const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
const one = (s, re) => (s.match(re) ?? [])[1]
const lang = s => Object.fromEntries([...s.matchAll(/hreflang="([\w-]+)" href="(https[^"]+)"/g)].map(m => [m[1], m[2]]))

test('site haritası ve robots', () => {
  assert.ok(urls.length >= 8)
  assert.equal(new Set(urls).size, urls.length)
  assert.match(read('robots.txt'), /Sitemap: https:\/\/fuatabii\.github\.io\/sitemap\.xml/)
  assert.ok(existsSync(join(root, 'llms.txt')))
  assert.match(read('app-ads.txt'), /^google\.com, pub-\d+, DIRECT/)
})

for (const u of urls) test(u, () => {
  const s = read(file(u))
  assert.equal(one(s, /rel="canonical" href="([^"]+)"/), u, 'kendi canonical adresi')
  assert.ok(one(s, /<title>(.*?)<\/title>/).length <= 60, 'başlık boyu')
  const d = one(s, /name="description" content="([^"]*)"/)
  assert.ok(d.length >= 50 && d.length <= 160, `açıklama ${d.length}`)
  assert.equal(s.match(/<h1/g)?.length, 1, 'tek h1')
  assert.match(s, /property="og:image" content="https/)
  assert.doesNotMatch(s, /aggregateRating|"Review"/, 'uydurma puan şeması yok')
  for (const m of s.matchAll(/ld\+json">(.*?)<\/script>/gs)) JSON.parse(m[1])
  const h = lang(s)
  for (const [k, v] of Object.entries(h)) if (k !== 'x-default') assert.equal(lang(read(file(v)))[k], v, 'hreflang karşılıklı')
})

test('yerel bağlantı ve görseller var', () => {
  const pages = readdirSync(root, { recursive: true }).map(String).map(p => p.replaceAll('\\', '/'))
    .filter(p => p.endsWith('.html') && !p.startsWith('oathwire-test') && !p.startsWith('.git'))
  for (const p of pages) for (const m of read(p).matchAll(/(?:src|href)="([^"#?]+)[^"]*"/g)) {
    if (/^(https?:|mailto:|data:)/.test(m[1])) continue
    const t = join(root, dirname(p), m[1])
    assert.ok(existsSync(m[1].endsWith('/') ? join(t, 'index.html') : t), `${p} -> ${m[1]}`)
  }
})

test('eski Crowdingo adresleri güncel siteye gider', () => {
  for (const f of ['index', 'gizlilik', 'kosullar', 'destek'])
    assert.match(read(`crowdingo/${f}.html`), /rel="canonical" href="https:\/\/playcrowdingo\.com\//)
})
