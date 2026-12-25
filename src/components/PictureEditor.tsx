import { useEffect, useRef } from 'react'
import { mountPictureEditor } from '../lib/picture-editor'

export type PictureEdit = {
  picture: ImageBitmap
  title: string
  /** Receives the edited picture, or nothing if it was skipped. */
  finish: (canvas?: HTMLCanvasElement) => void
}

export function PictureEditor({ picture, title, finish }: PictureEdit) {
  const dialog = useRef<HTMLDialogElement>(null)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    return mountPictureEditor(root.current!, picture, {
      title,
      onDone: finish,
      onCancel: () => finish(),
    })
  }, [picture, title, finish])
  return (
    <dialog
      className="picture-dialog"
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        finish()
      }}
    >
      <div ref={root} />
    </dialog>
  )
}
