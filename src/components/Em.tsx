/** Wrap a word in *asterisks* to set it in the serif italic, lit by the lamp (see .h-card .serif in main.css). */
export function Em({ text }: { text: string }) {
  return <>{text.split('*').map((chunk, index) => (index % 2 ? <span key={index} className="serif">{chunk}</span> : chunk))}</>
}
