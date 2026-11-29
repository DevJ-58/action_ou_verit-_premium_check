import logoDark from '@/assets/brand/logo-dark.webp'
import logoLight from '@/assets/brand/logo-light.webp'
import { useSettings } from '@/features/settings/settingsStore'
import { cn } from '@/lib/cn'

export interface LogoMarkProps {
  size?: number
  /** Accessible name; decorative when absent. */
  label?: string
  className?: string
}

/** The game's logo: the players around the table and the wax bottle (light on light themes). */
export function LogoMark({ size = 40, label, className }: LogoMarkProps) {
  const light = useSettings((s) => s.theme === 'ivoire')
  return (
    <img
      src={light ? logoLight : logoDark}
      alt={label ?? ''}
      width={size}
      height={size}
      draggable={false}
      className={cn('shrink-0 rounded-[24%] object-cover', className)}
      style={{ width: size, height: size }}
    />
  )
}
