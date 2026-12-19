const BOLD_PATTERN = /\*\*([^*]+)\*\*/g
const BULLET_PATTERN = /^[-*]\s+/
const ORDERED_PATTERN = /^\d+\.\s+/

function renderInlineMarkdown(text) {
  const parts = []
  let lastIndex = 0
  let match

  BOLD_PATTERN.lastIndex = 0
  while ((match = BOLD_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    parts.push(
      <strong key={match.index} className="font-bold text-foreground">
        {match[1]}
      </strong>,
    )
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length > 0 ? parts : text
}

function AssistantText({ content }) {
  const blocks = String(content).split(/\n\n+/)

  return (
    <div className="space-y-2 text-[15.5px] leading-[25px] text-foreground">
      {blocks.map((block, blockIndex) => {
        const lines = block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)

        if (lines.length === 0) return null

        const isBulletList = lines.every((line) => BULLET_PATTERN.test(line))
        if (isBulletList) {
          return (
            <ul key={blockIndex} className="list-disc space-y-1 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInlineMarkdown(line.replace(BULLET_PATTERN, ''))}
                </li>
              ))}
            </ul>
          )
        }

        const isOrderedList = lines.every((line) => ORDERED_PATTERN.test(line))
        if (isOrderedList) {
          return (
            <ol key={blockIndex} className="list-decimal space-y-1 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInlineMarkdown(line.replace(ORDERED_PATTERN, ''))}
                </li>
              ))}
            </ol>
          )
        }

        return (
          <p key={blockIndex} className="whitespace-pre-wrap">
            {renderInlineMarkdown(block)}
          </p>
        )
      })}
    </div>
  )
}

export default AssistantText
