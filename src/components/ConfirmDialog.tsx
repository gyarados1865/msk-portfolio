import { useEffect, useRef } from 'react'

/** Asks before something permanent. Escape and the backdrop both cancel. */
export function ConfirmDialog({
  title,
  children,
  action,
  onConfirm,
  onCancel,
}: {
  title: string
  children: React.ReactNode
  action: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog
      className="confirm-dialog"
      ref={dialog}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onClose={onCancel}
      onClick={(event) => {
        if (event.target === dialog.current) onCancel()
      }}
    >
      <div>
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-text">{children}</p>
        <div className="button-row">
          <button
            className="button button-quiet"
            type="button"
            autoFocus
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="button button-danger"
            type="button"
            onClick={onConfirm}
          >
            {action}
          </button>
        </div>
      </div>
    </dialog>
  )
}
