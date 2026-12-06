import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from 'react'

interface ButtonSharedProps {
  children?: ReactNode
  className?: string
  variant?: 'primary' | 'secondary'
}

export type ButtonLinkProps = ButtonSharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'className'> & {
    href: string
  }

export type ButtonActionProps = ButtonSharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & {
    href?: never
  }

export type ButtonProps = ButtonLinkProps | ButtonActionProps

export function Button(props: ButtonProps) {
  if ('href' in props && typeof props.href === 'string') {
    const {
      href,
      className = '',
      variant = 'primary',
      children,
      ...anchorProps
    } = props

    return (
      <a
        className={`button button--${variant} ${className}`.trim()}
        href={href}
        {...anchorProps}
      >
        {children}
      </a>
    )
  }

  const {
    className = '',
    variant = 'primary',
    children,
    ...buttonProps
  } = props

  return (
    <button
      className={`button button--${variant} ${className}`.trim()}
      {...buttonProps}
      type={buttonProps.type ?? 'button'}
    >
      {children}
    </button>
  )
}
