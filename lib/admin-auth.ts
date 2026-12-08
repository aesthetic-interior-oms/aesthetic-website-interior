import crypto from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE_NAME = 'aesthetic_admin_session'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'aestheticinteriorstudio'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'aes1234'
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.CLERK_SECRET_KEY ||
  'aesthetic-interior-studio-admin-session-key-v1'

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 days

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase()
  const expectedEmail = ADMIN_EMAIL.trim().toLowerCase()
  return safeEqual(normalizedEmail, expectedEmail) && safeEqual(password, ADMIN_PASSWORD)
}

export function createAdminSessionToken(): string {
  const payload = JSON.stringify({
    sub: ADMIN_EMAIL,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  })
  const encoded = Buffer.from(payload, 'utf8').toString('base64url')
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url')
  return `${encoded}.${signature}`
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token || !token.includes('.')) return false
  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return false

  const expectedSignature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url')

  if (!safeEqual(signature, expectedSignature)) return false

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: string
      exp?: number
    }
    if (!parsed.exp || Date.now() > parsed.exp) return false
    return parsed.sub === ADMIN_EMAIL
  } catch {
    return false
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  return verifyAdminSessionToken(token)
}

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
}
