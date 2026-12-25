/** Text whose words rise into place one after another. */
export function Words({ text }: { text: string }) {
  return text.split(' ').map((word, index) => (
    <span key={index}>
      {index > 0 && ' '}
      <span className="word">
        <span style={{ '--word': index } as React.CSSProperties}>{word}</span>
      </span>
    </span>
  ))
}
