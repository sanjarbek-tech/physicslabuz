import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/models/User"
import { RegisterSchema } from "@/lib/validation/schemas"
import { createSessionToken, buildSessionCookie } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = RegisterSchema.safeParse(body)

    if (!result.success) {
      return Response.json(
        { error: "Ma'lumotlar noto'g'ri", details: result.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { firstName, lastName, email, password } = result.data

    await connectToDatabase()

    const existing = await User.findOne({ email })
    if (existing) {
      return Response.json(
        { error: "Bu elektron pochta bilan hisob allaqachon mavjud." },
        { status: 409 },
      )
    }

    const passwordHash = await bcrypt.hash(password as string, 12)

    const user = await User.create({
      firstName,
      lastName,
      email,
      passwordHash,
      role: "user",
    })

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    })

    return Response.json(
      {
        message: "Account created successfully.",
        user: {
          _id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
      },
      {
        status: 201,
        headers: { "Set-Cookie": buildSessionCookie(token) },
      },
    )
  } catch (err) {
    console.error("[register]", err)
    return Response.json({ error: "Ro'yxatdan o'tish amalga oshmadi. Qayta urinib ko'ring." }, { status: 500 })
  }
}
