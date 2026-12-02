import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const headers = readFileSync(new URL('../dist/_headers', import.meta.url), 'utf8')
const entries = new Map(
  [...headers.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9-]*):\s*(.+)$/gm)]
    .map(([, name, value]) => [name, value.trim()]),
)

const requiredHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Frame-Options': 'DENY',
}

for (const [name, expected] of Object.entries(requiredHeaders)) {
  assert.equal(entries.get(name), expected, `Missing or incorrect ${name} in dist/_headers`)
}

const csp = entries.get('Content-Security-Policy')
assert.ok(csp, 'Missing Content-Security-Policy in dist/_headers')
const directives = new Set(csp.split(';').map((directive) => directive.trim()))
for (const directive of [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
]) {
  assert.ok(directives.has(directive), `Missing CSP directive: ${directive}`)
}

console.log('Cloudflare Pages security headers are present in dist/_headers and allow the existing Google Fonts import.')
