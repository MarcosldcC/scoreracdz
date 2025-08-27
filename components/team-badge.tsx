import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface TeamBadgeProps {
  name: string
  primaryColor: string
  secondaryColor?: string
  iconName?: string
  size?: "sm" | "md" | "lg"
  className?: string
}

const iconMap = {
  robot: "🤖",
  gear: "⚙️",
  lightning: "⚡",
  rocket: "🚀",
  star: "⭐",
  fire: "🔥",
  diamond: "💎",
  crown: "👑",
  shield: "🛡️",
  sword: "⚔️",
  hammer: "🔨",
  wrench: "🔧",
  bolt: "🔩",
  circuit: "🔌",
  chip: "💾",
  satellite: "🛰️",
  atom: "⚛️",
  dna: "🧬",
  microscope: "🔬",
  telescope: "🔭",
}

export function TeamBadge({
  name,
  primaryColor,
  secondaryColor,
  iconName = "robot",
  size = "md",
  className,
}: TeamBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-1 gap-1",
    md: "text-sm px-3 py-1.5 gap-2",
    lg: "text-base px-4 py-2 gap-2",
  }

  const iconSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  }

  return (
    <Badge
      className={cn(
        "inline-flex items-center font-medium border-2 transition-all hover:scale-105",
        sizeClasses[size],
        className,
      )}
      style={{
        backgroundColor: primaryColor,
        borderColor: secondaryColor || primaryColor,
        color: getContrastColor(primaryColor),
      }}
    >
      <span className={iconSizes[size]}>{iconMap[iconName as keyof typeof iconMap] || iconMap.robot}</span>
      <span className="font-semibold">{name}</span>
    </Badge>
  )
}

// Helper function to determine if text should be light or dark based on background
function getContrastColor(hexColor: string): string {
  // Remove # if present
  const hex = hexColor.replace("#", "")

  // Convert to RGB
  const r = Number.parseInt(hex.substr(0, 2), 16)
  const g = Number.parseInt(hex.substr(2, 2), 16)
  const b = Number.parseInt(hex.substr(4, 2), 16)

  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255

  // Return black for light backgrounds, white for dark backgrounds
  return luminance > 0.5 ? "#000000" : "#FFFFFF"
}
