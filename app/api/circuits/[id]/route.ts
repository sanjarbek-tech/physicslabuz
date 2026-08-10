import { NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import { connectToDatabase } from "@/lib/mongodb"
import { Circuit } from "@/models/Circuit"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession()
    if (!session) {
      return Response.json({ error: "Tizimga kirilmagan." }, { status: 401 })
    }

    const { id } = await params
    await connectToDatabase()

    const circuit = await Circuit.findOne({ _id: id, userId: session.userId })
    if (!circuit) {
      return Response.json({ error: "Sxema topilmadi." }, { status: 404 })
    }

    return Response.json({ circuit })
  } catch (err) {
    console.error("[circuits:get]", err)
    return Response.json({ error: "Sxemani yuklashda xato." }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession()
    if (!session) {
      return Response.json({ error: "Tizimga kirilmagan." }, { status: 401 })
    }

    const { id } = await params
    await connectToDatabase()

    const circuit = await Circuit.findOneAndDelete({
      _id: id,
      userId: session.userId,
    })

    if (!circuit) {
      return Response.json({ error: "Sxema topilmadi." }, { status: 404 })
    }

    return Response.json({ message: "Sxema o'chirildi." })
  } catch (err) {
    console.error("[circuits:delete]", err)
    return Response.json({ error: "Sxemani o'chirishda xato." }, { status: 500 })
  }
}
