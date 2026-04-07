interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
}

export default function Logo({ size = 'md', className = '' }: LogoProps) {
  return (
    <span
      className={[
        'font-syne font-bold tracking-tight',
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      <span className="text-amber">V</span>
      <span className="text-text-primary">oltio</span>
    </span>
  )
}
