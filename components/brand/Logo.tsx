import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface LogoProps {
  variant?: "full" | "icon" | "compact"
  size?: "sm" | "md" | "lg"
  href?: string
  className?: string
}

const sizeMap = {
  sm: { height: 24, textSize: "text-sm" },
  md: { height: 32, textSize: "text-base" },
  lg: { height: 40, textSize: "text-lg" },
}

function LogoMark({ height }: { height: number }) {
  const logoSrc = "/logo/logo2.png"
  return (
    <Image
      src={logoSrc}
      alt="PhysicsLab"
      width={height * 1.5}
      height={height}
      priority
      className="object-contain"
      style={{ width: "auto", height }}
    />
  )
}

export function Logo({
  variant = "full",
  size = "md",
  href = "/",
  className,
}: LogoProps) {
  const { height } = sizeMap[size]

  const content = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {variant === "icon" ? (
        <LogoMark height={height} />
      ) : variant === "compact" ? (
        <>
          <LogoMark height={height - 8} />
        </>
      ) : (
        <>
          <LogoMark height={height} />
        </>
      )}
    </span>
  )

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm">
        {content}
      </Link>
    )
  }

  return content
}
