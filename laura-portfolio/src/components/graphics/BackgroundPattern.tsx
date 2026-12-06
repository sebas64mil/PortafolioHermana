interface BackgroundPatternProps {
  className?: string
}

export function BackgroundPattern({ className = '' }: BackgroundPatternProps) {
  return (
    <div
      className={`background-pattern ${className}`.trim()}
      aria-hidden="true"
    />
  )
}
