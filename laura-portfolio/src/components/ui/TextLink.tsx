import type { AnchorHTMLAttributes, ReactNode } from 'react'

interface TextLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary'
}

export function TextLink({
  children,
  className = '',
  variant = 'primary',
  ...props
}: TextLinkProps) {
  return (
    <a
      className={`text-link text-link--${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </a>
  )
}
