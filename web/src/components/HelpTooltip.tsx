
import { useId } from 'react'
import { useI18n, type HelpKey } from '../i18n'

interface HelpTooltipProps {
  helpKey: HelpKey
}

export function HelpTooltip({ helpKey }: HelpTooltipProps) {
  const { messages } = useI18n()
  const content = messages.help[helpKey]
  const contentId = useId()

  return (
    <details className="panel-help">
      <summary
        aria-label={`${messages.help.button}: ${content.title}`}
        aria-controls={contentId}
        title={content.title}
      >
        ?
      </summary>

      <div id={contentId} className="panel-help__content">
        <strong>{content.title}</strong>
        <p>{content.description}</p>
      </div>
    </details>
  )
}
