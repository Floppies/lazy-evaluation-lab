
import { useEffect, useId, useRef } from 'react'
import { useI18n, type HelpKey } from '../i18n'

interface HelpTooltipProps {
  helpKey: HelpKey
}

export function HelpTooltip({ helpKey }: HelpTooltipProps) {
  const { messages } = useI18n()
  const content = messages.help[helpKey]

  const contentId = useId()
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const details = detailsRef.current

      if (
        details?.open &&
        event.target instanceof Node &&
        !details.contains(event.target)
      ) {
        details.open = false
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && detailsRef.current) {
        detailsRef.current.open = false
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <details ref={detailsRef} className="panel-help">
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
