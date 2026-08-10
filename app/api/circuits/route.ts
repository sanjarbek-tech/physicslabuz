import { NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import { connectToDatabase } from "@/lib/mongodb"
import { Circuit } from "@/models/Circuit"
import { SaveCircuitSchema } from "@/lib/validation/schemas"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return Response.json({ error: "Tizimga kirilmagan." }, { status: 401 })
    }

    await connectToDatabase()
    const circuits = await Circuit.find({ userId: session.userId })
      .sort({ updatedAt: -1 })
      .limit(50)
      .select("-data")

    return Response.json({ circuits })
  } catch (err) {
    console.error("[circuits:list]", err)
    return Response.json({ error: "Sxemalarni yuklashda xato." }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return Response.json({ error: "Tizimga kirilmagan." }, { status: 401 })
    }

    const body = await request.json()
    const result = SaveCircuitSchema.safeParse(body)

    if (!result.success) {
      return Response.json(
        { error: "Sxema ma'lumotlari noto'g'ri.", details: result.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    await connectToDatabase()

    const circuit = await Circuit.create({
      userId: session.userId,
      name: result.data.name,
      description: result.data.description,
      data: result.data.data,
    })

    return Response.json(
      {
        message: "Sxema saqlandi.",
        circuit: {
          _id: circuit._id.toString(),
          name: circuit.name,
          description: circuit.description,
          createdAt: circuit.createdAt,
          updatedAt: circuit.updatedAt,
        },
      },
      { status: 201 },
    )
  } catch (err) {
    console.error("[circuits:save]", err)
    return Response.json({ error: "Sxemani saqlashda xato." }, { status: 500 })
  }
}
