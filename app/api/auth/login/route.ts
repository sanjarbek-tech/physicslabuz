import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/models/User"
import { LoginSchema } from "@/lib/validation/schemas"
import { createSessionToken, buildSessionCookie } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = LoginSchema.safeParse(body)

    if (!result.success) {
      return Response.json(
        { error: "Elektron pochta yoki parol noto'g'ri." },
        { status: 400 },
      )
    }

    const { email, password } = result.data

    await connectToDatabase()

    const user = await User.findOne({ email })
    if (!user) {
      return Response.json(
        { error: "Elektron pochta yoki parol noto'g'ri." },
        { status: 401 },
      )
    }

    const valid = await bcrypt.compare(password as string, user.passwordHash)
    if (!valid) {
      return Response.json(
        { error: "Elektron pochta yoki parol noto'g'ri." },
        { status: 401 },
      )
    }

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    })

    return Response.json(
      {
        message: "Logged in successfully.",
        user: {
          _id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
      },
      {
        headers: { "Set-Cookie": buildSessionCookie(token) },
      },
    )
  } catch (err) {
    console.error("[login]", err)
    return Response.json({ error: "Kirish amalga oshmadi. Qayta urinib ko'ring." }, { status: 500 })
  }
}
