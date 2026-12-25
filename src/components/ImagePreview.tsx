import { useRef } from 'react'

export function ImagePreview({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        className="image-preview"
        type="button"
        aria-label={`Enlarge ${alt}`}
        onClick={() => dialog.current?.showModal()}
      >
        <img src={src} alt={alt} loading="lazy" decoding="async" />
      </button>
      <dialog
        className="image-dialog"
        ref={dialog}
        aria-label={alt}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close()
        }}
      >
        <button
          className="button button-primary"
          type="button"
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
        <img src={src} alt={alt} loading="lazy" />
      </dialog>
    </>
  )
}
