import type { Metadata } from "next"
import { Geist, Geist_Mono, Inter } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "PhysicsLab.uz — AI Texnologiyasiga Asoslangan Virtual Fizika Laboratoriyasi",
    template: "%s | PhysicsLab.uz",
  },
  description:
    "Brauzeringizda haqiqiy fizika tajribalarini quriliz. Sxemalarni sinab ko'ring, nima bo'layotganini tushuning va AIdan aqlli fikr-mulohazalar oling.",
  keywords: ["fizika", "virtual laboratoriya", "sxema simulyatori", "AI", "ta'lim"],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uz"
      className={cn(
        "h-full antialiased",
        geistSans.variable,
        geistMono.variable,
        inter.variable,
        "font-sans",
      )}
    >
      <body className="min-h-full flex flex-col bg-white">{children}</body>
    </html>
  )
}
