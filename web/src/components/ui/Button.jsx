import Spinner from './Spinner.jsx'
import { cx } from './cx.js'

const VARIANTS = {
  primary:
    'relative overflow-hidden bg-brand-gradient text-white shadow-glow ring-1 ring-inset ring-white/15 hover:-translate-y-0.5 hover:shadow-glow-lg hover:brightness-110',
  secondary:
    'bg-surface text-ink shadow-card ring-1 ring-inset ring-line hover:-translate-y-0.5 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200 hover:shadow-lift',
  danger: 'bg-danger-600 text-white shadow-[0_8px_20px_-8px_rgb(220_59_59/0.6)] hover:-translate-y-0.5 hover:bg-danger-700',
  light: 'bg-white text-brand-900 shadow-lift hover:-translate-y-0.5 hover:bg-brand-50',
  glass: 'bg-white/10 text-white ring-1 ring-inset ring-white/25 backdrop-blur-md hover:-translate-y-0.5 hover:bg-white/20',
  ghost: 'text-ink-soft hover:bg-first-100 hover:text-ink',
}

const SIZES = {
  md: 'min-h-11 px-4 text-[15px] gap-2',
  lg: 'min-h-13 px-6 text-base gap-2.5',
}

// <Button variant="primary|secondary|danger|ghost|light|glass" size="md|lg" loading icon={Icon}>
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
        'transition-[background-color,box-shadow,color,transform,filter] duration-200 ease-out active:translate-y-0 active:scale-[0.98]',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {/* Only the main call to action shines; on every button it would distract. */}
      {variant === 'primary' && size === 'lg' && !loading && !disabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}
      {loading ? <Spinner className="-ml-0.5" label="İşleniyor" /> : Icon && <Icon className="-ml-0.5 size-[1.15em] shrink-0" aria-hidden="true" />}
      {children}
    </Component>
  )
}
