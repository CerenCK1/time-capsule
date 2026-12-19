import Spinner from './Spinner.jsx'
import { cx } from './cx.js'

const VARIANTS = {
  primary:
    'bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15)] hover:bg-brand-700 active:bg-brand-900',
  secondary:
    'bg-surface text-ink ring-1 ring-inset ring-line-strong hover:bg-paper hover:ring-ink-faint active:bg-first-100',
  danger: 'bg-danger-600 text-white hover:bg-danger-700',
  ghost: 'text-ink-soft hover:bg-first-100 hover:text-ink',
}

const SIZES = {
  md: 'min-h-11 px-4 text-[15px] gap-2',
  lg: 'min-h-13 px-6 text-base gap-2.5',
}

// <Button variant="primary|secondary|danger|ghost" size="md|lg" loading icon={Icon}>
// Any other prop (type, onClick, form, aria-*) goes to the <button>. Pass `as={Link}` to render a link.
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  as: Component = 'button',
  className,
  children,
  ...props
}) {
  const isButton = Component === 'button'
  return (
    <Component
      type={isButton ? (props.type ?? 'button') : undefined}
      disabled={isButton ? disabled || loading : undefined}
      aria-disabled={!isButton && (disabled || loading) ? true : undefined}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex select-none items-center justify-center rounded-control font-semibold whitespace-nowrap',
        'transition-[background-color,box-shadow,color,transform] duration-150 active:scale-[0.98]',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner className="-ml-0.5" label="İşleniyor" /> : Icon && <Icon className="-ml-0.5 size-[1.15em]" aria-hidden="true" />}
      {children}
    </Component>
  )
}
