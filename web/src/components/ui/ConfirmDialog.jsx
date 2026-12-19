import { useEffect, useRef } from 'react'
import Button from './Button.jsx'

// <ConfirmDialog open title="Yanıtı gönder?" confirmLabel="Gönder" onConfirm onCancel>Açıklama</ConfirmDialog>
// Uses the native <dialog>, so focus stays inside and Esc cancels.
export default function ConfirmDialog({
  open,
  title,
  confirmLabel = 'Onayla',
  cancelLabel = 'Vazgeç',
  tone = 'primary',
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        if (!loading) onCancel?.()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !loading) onCancel?.()
      }}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card bg-surface p-0 text-ink shadow-dialog backdrop:bg-brand-900/40 backdrop:backdrop-blur-[2px] open:animate-pop"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="text-xl font-bold">
          {title}
        </h2>
        {children && <div className="mt-2 text-ink-soft">{children}</div>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading} autoFocus>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
