/**
 * API smoke test — run: node scripts/smoke-test.mjs [baseUrl]
 * Default base: http://localhost:3001
 */
import { PrismaClient } from '@prisma/client'

const base = process.argv[2] ?? 'http://localhost:3001'
const prisma = new PrismaClient()

const results = []

function pass(name) {
  results.push({ name, ok: true })
  console.log(`✓ ${name}`)
}

function fail(name, detail) {
  results.push({ name, ok: false, detail })
  console.error(`✗ ${name}: ${detail}`)
}

async function request(path, options = {}) {
  const res = await fetch(`${base}${path}`, options)
  const text = await res.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    /* not json */
  }
  return { res, json, text }
}

try {
  // Ensure test user exists
  let user = await prisma.user.findFirst()
  if (!user) {
    user = await prisma.user.create({
      data: { email: 'test@example.com', name: 'Test User' },
    })
  }
  const userId = user.id

  const home = await fetch(base)
  if (home.ok) pass(`GET ${base} → ${home.status}`)
  else fail('Home page', String(home.status))

  const getEmpty = await request(`/api/links?userId=${userId}&limit=500`)
  if (getEmpty.res.ok && Array.isArray(getEmpty.json?.data)) {
    pass(`GET /api/links → ${getEmpty.json.data.length} links`)
  } else {
    fail('GET /api/links', getEmpty.text)
  }

  const post = await request('/api/links', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: 'https://example.com',
      userId,
      category: 'dev',
      name: 'Smoke Test Link',
      description: 'automated smoke test',
    }),
  })
  if (post.res.status === 201 && post.json?.id) {
    pass(`POST /api/links → id ${post.json.id}`)
  } else {
    fail('POST /api/links', post.text)
  }

  const linkId = post.json?.id
  if (linkId) {
    const getAfter = await request(`/api/links?userId=${userId}&limit=500`)
    const found = getAfter.json?.data?.some((l) => l.id === linkId)
    if (found) pass('GET after POST contains new link')
    else fail('GET after POST', 'link not in list')

    const del = await request(`/api/links?id=${linkId}`, { method: 'DELETE' })
    if (del.res.ok) pass('DELETE /api/links')
    else fail('DELETE /api/links', del.text)

    const getFinal = await request(`/api/links?userId=${userId}&limit=500`)
    const gone = !getFinal.json?.data?.some((l) => l.id === linkId)
    if (gone) pass('GET after DELETE — link removed')
    else fail('GET after DELETE', 'link still present')
  }

  const noUser = await request('/api/links')
  if (noUser.res.status === 400) pass('GET without userId → 400')
  else fail('GET without userId', `expected 400, got ${noUser.res.status}`)
} catch (e) {
  fail('Unexpected error', e.message)
} finally {
  await prisma.$disconnect()
  const failed = results.filter((r) => !r.ok)
  console.log('\n---')
  console.log(`${results.length - failed.length}/${results.length} passed`)
  process.exit(failed.length > 0 ? 1 : 0)
}
