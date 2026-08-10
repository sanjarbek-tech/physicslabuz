import { buildClearSessionCookie } from "@/lib/auth"

export async function POST() {
  return Response.json(
    { message: "Logged out successfully." },
    { headers: { "Set-Cookie": buildClearSessionCookie() } },
  )
}
