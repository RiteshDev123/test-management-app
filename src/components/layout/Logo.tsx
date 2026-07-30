import logoImg from '@/assets/logoimg.png'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? 'brand--compact' : ''}`} aria-label="PrepRoute">
      <img
        src={logoImg}
        alt="PrepRoute"
        className="brand__logo"
        width={compact ? 132 : 172}
        height={compact ? 32 : 42}
      />
    </div>
  )
}
