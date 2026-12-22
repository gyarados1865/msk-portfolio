import { useState } from 'react'

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button className="text-button" type="button" onClick={copy}>
      {copied ? 'Copied' : 'Copy code'}
    </button>
  )
}
