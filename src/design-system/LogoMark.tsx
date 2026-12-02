import { LOGO_A_BAR, LOGO_A_LEGS, LOGO_V } from './logoPaths'

export interface LogoMarkProps {
  size?: number
  /** Accessible name; decorative when absent. */
  label?: string
  className?: string
}

/** The game's logo: the A of Action (orange) on the V of Vérité (blue), in the theme's tones. */
export function LogoMark({ size = 40, label, className }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      <path fill="var(--logo-a)" d={LOGO_A_LEGS} />
      <path fill="var(--logo-a)" d={LOGO_A_BAR} />
      <path fill="var(--logo-v)" d={LOGO_V} />
    </svg>
  )
}
