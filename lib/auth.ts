import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import type { AuthSession } from "@/types/auth"

const SESSION_COOKIE = "physicslab_session"
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7 // 7 days

function getSecret(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET ||
    "physicslab-default-dev-secret-change-in-production-2026"
  return new TextEncoder().encode(secret)
}

export async function createSessionToken(payload: AuthSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecret())
}

export async function verifySessionToken(
  token: string,
): Promise<AuthSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as "user" | "admin",
    }
  } catch {
    return null
  }
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export function buildSessionCookie(token: string): string {
  const isProduction = process.env.NODE_ENV === "production"
  const expires = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000)
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    `Expires=${expires.toUTCString()}`,
  ]
  if (isProduction) parts.push("Secure")
  return parts.join("; ")
}

export function buildClearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE
