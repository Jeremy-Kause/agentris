import { readFileSync } from 'node:fs'

const SPEC_PATH = process.env.OPENAPI_BUNDLE || 'openapi.bundled.json'
const BASE_URL = (process.env.API_BASE_URL || 'http://localhost:3000/api').replace(/\/$/, '')
const OWNER_EMAIL = process.env.SEED_OWNER_EMAIL
const OWNER_PASSWORD = process.env.SEED_OWNER_PASSWORD
const INTERNAL_API_KEY = process.env.AI_INTERNAL_API_KEY

if (!OWNER_EMAIL || !OWNER_PASSWORD) {
  console.error('SEED_OWNER_EMAIL dan SEED_OWNER_PASSWORD wajib diisi.')
  process.exit(1)
}

const spec = JSON.parse(readFileSync(SPEC_PATH, 'utf8'))

function resolveRef(node) {
  let cur = node
  const seen = new Set()
  while (cur && typeof cur === 'object' && cur.$ref) {
    if (seen.has(cur.$ref)) throw new Error(`Circular $ref: ${cur.$ref}`)
    seen.add(cur.$ref)
    const parts = cur.$ref.replace(/^#\//, '').split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'))
    let target = spec
    for (const part of parts) target = target?.[part]
    if (!target) throw new Error(`Unresolved $ref: ${cur.$ref}`)
    cur = target
  }
  return cur
}

function matchesType(value, type) {
  if (type === 'null') return value === null
  if (type === 'array') return Array.isArray(value)
  if (type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value)
  if (type === 'integer') return typeof value === 'number' && Number.isInteger(value)
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value)
  if (type === 'string') return typeof value === 'string'
  if (type === 'boolean') return typeof value === 'boolean'
  return true
}

function validate(value, rawSchema, path = '$') {
  const schema = resolveRef(rawSchema)
  if (!schema || typeof schema !== 'object') return []
  const errors = []

  if (schema.allOf) {
    for (const sub of schema.allOf) errors.push(...validate(value, sub, path))
    return errors
  }
  if (schema.anyOf) {
    if (!schema.anyOf.some((sub) => validate(value, sub, path).length === 0)) {
      errors.push(`${path}: tidak cocok dengan anyOf`)
    }
    return errors
  }
  if (schema.oneOf) {
    const matches = schema.oneOf.filter((sub) => validate(value, sub, path).length === 0).length
    if (matches !== 1) errors.push(`${path}: harus cocok tepat 1 skema oneOf (ditemukan ${matches})`)
    return errors
  }

  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type]
    if (!types.some((t) => matchesType(value, t))) {
      return [`${path}: tipe harus ${types.join('|')}, dapat ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`]
    }
  }
  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${path}: nilai ${JSON.stringify(value)} tidak ada di enum ${JSON.stringify(schema.enum)}`)
  }
  if (schema.const !== undefined && value !== schema.const) {
    errors.push(`${path}: nilai harus ${JSON.stringify(schema.const)}`)
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: ${value} < ${schema.minimum}`)
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: ${value} > ${schema.maximum}`)
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path}: panjang < ${schema.minLength}`)
    if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${path}: panjang > ${schema.maxLength}`)
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${path}: "${value}" tidak cocok pola ${schema.pattern}`)
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: item < ${schema.minItems}`)
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: item > ${schema.maxItems}`)
    if (schema.items) {
      value.forEach((item, i) => errors.push(...validate(item, schema.items, `${path}[${i}]`)))
    }
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (schema.required) {
      for (const req of schema.required) {
        if (!(req in value)) errors.push(`${path}.${req}: field wajib tidak ada`)
      }
    }
    if (schema.properties) {
      for (const [k, propSchema] of Object.entries(schema.properties)) {
        if (k in value) errors.push(...validate(value[k], propSchema, `${path}.${k}`))
      }
    }
    if (schema.additionalProperties === false && schema.properties) {
      for (const k of Object.keys(value)) {
        if (!(k in schema.properties)) errors.push(`${path}.${k}: field tidak diizinkan`)
      }
    }
  }
  return errors
}

function getResponseSchema(openapiPath, method, status) {
  const op = spec.paths?.[openapiPath]?.[method.toLowerCase()]
  const resp = op?.responses?.[String(status)]
  if (!resp) return { error: `Status ${status} tidak terdaftar di kontrak ${method.toUpperCase()} ${openapiPath}` }
  const resolved = resolveRef(resp)
  const content = resolved.content?.['application/json']
  if (!content?.schema) return { error: null, schema: null }
  return { error: null, schema: content.schema }
}

const cookieJar = new Map()
function saveCookies(res) {
  const list = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : [])
  for (const raw of list) {
    const [pair] = raw.split(';')
    const eq = pair.indexOf('=')
    if (eq > 0) cookieJar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim())
  }
}
function cookieHeader() {
  return [...cookieJar.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
}

let passed = 0
let failed = 0

async function check({ name, openapiPath, method = 'GET', urlPath = openapiPath, expectedStatus, body, headers = {}, useCookies = true }) {
  const reqHeaders = { ...headers }
  if (body !== undefined) reqHeaders['content-type'] = 'application/json'
  if (useCookies && cookieJar.size > 0) reqHeaders.cookie = cookieHeader()

  const res = await fetch(`${BASE_URL}${urlPath}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  saveCookies(res)

  const text = await res.text()
  let json = null
  try { json = text ? JSON.parse(text) : null } catch { /* handled below */ }

  const problems = []
  if (res.status !== expectedStatus) {
    problems.push(`status ${res.status} != ekspektasi ${expectedStatus}`)
  }
  const { error: specErr, schema } = getResponseSchema(openapiPath, method, res.status)
  if (specErr) {
    problems.push(specErr)
  } else if (schema) {
    if (json === null) problems.push('body bukan JSON valid')
    else problems.push(...validate(json, schema))
  }

  if (problems.length > 0) {
    failed += 1
    console.error(`FAIL ${name} (${method} ${urlPath} -> ${res.status}):`)
    for (const p of problems.slice(0, 10)) console.error(`  - ${p}`)
  } else {
    passed += 1
    console.log(`PASS ${name} (${method} ${urlPath} -> ${res.status})`)
  }
  return { res, json }
}

await check({ name: 'auth/me tanpa login', openapiPath: '/auth/me', expectedStatus: 401, useCookies: false })
await check({ name: 'chat/tools tanpa API key', openapiPath: '/chat/tools', expectedStatus: 401, useCookies: false })

await check({
  name: 'login owner',
  openapiPath: '/auth/login',
  method: 'POST',
  expectedStatus: 200,
  body: { email: OWNER_EMAIL, password: OWNER_PASSWORD },
  useCookies: false,
})

await check({ name: 'auth/me', openapiPath: '/auth/me', expectedStatus: 200 })
await check({ name: 'users list', openapiPath: '/users', expectedStatus: 200 })

const menus = await check({ name: 'menus list', openapiPath: '/menus', expectedStatus: 200 })
const firstMenu = menus.json?.data?.[0]
if (firstMenu) {
  await check({ name: 'menus by id', openapiPath: '/menus/{id}', urlPath: `/menus/${encodeURIComponent(firstMenu.id)}`, expectedStatus: 200 })
  await check({ name: 'menus by name', openapiPath: '/menus/name/{name}', urlPath: `/menus/name/${encodeURIComponent(firstMenu.name.split(' ')[0])}`, expectedStatus: 200 })
}
await check({ name: 'menus not found', openapiPath: '/menus/{id}', urlPath: '/menus/M99999', expectedStatus: 404 })
await check({ name: 'menus invalid body', openapiPath: '/menus', method: 'POST', expectedStatus: 400, body: { name: '', price: 0 } })

const created = await check({
  name: 'menus create',
  openapiPath: '/menus',
  method: 'POST',
  expectedStatus: 201,
  body: { name: 'CI Contract Test Menu', kategori: 'Lainnya', price: 12000, aktif: true },
})
if (created.json?.data?.id) {
  const id = encodeURIComponent(created.json.data.id)
  await check({ name: 'menus update', openapiPath: '/menus/{id}', method: 'PUT', urlPath: `/menus/${id}`, expectedStatus: 200, body: { price: 15000 } })
  await check({ name: 'menus delete', openapiPath: '/menus/{id}', method: 'DELETE', urlPath: `/menus/${id}`, expectedStatus: 200 })
}

await check({ name: 'catatan list', openapiPath: '/catatan', expectedStatus: 200 })
await check({ name: 'penjualan list', openapiPath: '/penjualan', expectedStatus: 200 })
await check({ name: 'pengeluaran list', openapiPath: '/pengeluaran', expectedStatus: 200 })
await check({ name: 'dashboard default', openapiPath: '/dashboard', expectedStatus: 200 })
await check({ name: 'dashboard invalid custom', openapiPath: '/dashboard', urlPath: '/dashboard?period=custom', expectedStatus: 400 })
await check({ name: 'ulasan list', openapiPath: '/ulasan', expectedStatus: 200 })
await check({ name: 'chat history', openapiPath: '/chat/history', expectedStatus: 200 })

if (INTERNAL_API_KEY) {
  await check({ name: 'chat tools manifest', openapiPath: '/chat/tools', expectedStatus: 200, headers: { 'X-API-Key': INTERNAL_API_KEY }, useCookies: false })
  await check({
    name: 'chat tools execute get_menus',
    openapiPath: '/chat/tools/execute',
    method: 'POST',
    expectedStatus: 200,
    headers: { 'X-API-Key': INTERNAL_API_KEY },
    body: { tool: 'get_menus', arguments: {}, userRole: 'owner' },
    useCookies: false,
  })
}

await check({ name: 'logout', openapiPath: '/auth/logout', method: 'POST', expectedStatus: 200 })

console.log(`\nContract check selesai: ${passed} PASS, ${failed} FAIL`)
if (failed > 0) process.exit(1)
