export function EmptyState({
  title = 'Content is being verified',
  children,
}: {
  title?: string
  children?: React.ReactNode
}) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-mark" aria-hidden="true">
        +
      </span>
      <div>
        <h2>{title}</h2>
        <p>
          {children ??
            'This section will appear when the owner confirms the details.'}
        </p>
      </div>
    </div>
  )
}
