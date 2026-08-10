import { getSession } from "@/lib/auth"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/models/User"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return Response.json({ error: "Tizimga kirilmagan." }, { status: 401 })
    }

    await connectToDatabase()
    const user = await User.findById(session.userId).select("-passwordHash")
    if (!user) {
      return Response.json({ error: "Foydalanuvchi topilmadi." }, { status: 404 })
    }

    return Response.json({
      user: {
        _id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    })
  } catch (err) {
    console.error("[me]", err)
    return Response.json({ error: "Foydalanuvchi ma'lumotlarini yuklashda xato." }, { status: 500 })
  }
}
