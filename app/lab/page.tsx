import { Suspense } from "react"
import { getSession } from "@/lib/auth"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/models/User"
import { LabShell } from "@/components/lab/LabShell"
import type { User as UserType } from "@/types/auth"

export default async function LabPage() {
  let user: UserType | null = null

  try {
    const session = await getSession()
    if (session) {
      await connectToDatabase()
      const dbUser = await User.findById(session.userId).select("-passwordHash").lean()
      if (dbUser) {
        user = {
          _id: (dbUser._id as { toString(): string }).toString(),
          firstName: dbUser.firstName,
          lastName: dbUser.lastName,
          email: dbUser.email,
          role: dbUser.role as "user" | "admin",
          avatar: dbUser.avatar,
          createdAt: dbUser.createdAt as Date,
          updatedAt: dbUser.updatedAt as Date,
        }
      }
    }
  } catch {
    // Not logged in — allow unauthenticated access to lab
  }

  return (
    <Suspense
      fallback={
        <div className="h-screen flex items-center justify-center bg-white">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-[#64748B]">Laboratoriya yuklanmoqda…</span>
          </div>
        </div>
      }
    >
      <LabShell user={user} />
    </Suspense>
  )
}
