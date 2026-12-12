import { useI18n } from '../i18n'
import { HelpTooltip } from './HelpTooltip'

export type GraphMode = 'closed' | 'contextual' | 'full'

interface MemoryGraphPanelProps {
  mode: GraphMode
  onModeChange: (mode: GraphMode) => void
}

export function MemoryGraphPanel({
  mode,
  onModeChange,
}: MemoryGraphPanelProps) {
  const { messages } = useI18n()
  const labels = messages.memory

  return (
    <section
      className={`panel memory-panel memory-panel--${mode}`}
      aria-labelledby="memory-title"
    >
      <div className="panel-header memory-header">
        <div className="memory-heading">
          <div>
            <h2 id="memory-title">{labels.title}</h2>
            <p>{labels.subtitle}</p>
          </div>
          <HelpTooltip helpKey="memory" />
        </div>

        <div className="graph-actions">
          {mode === 'closed' ? (
            <button
              type="button"
              className="action-button"
              onClick={() => onModeChange('contextual')}
              aria-expanded={false}
              aria-controls="graph-content"
            >
              {labels.open}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="action-button"
                onClick={() => onModeChange(
                  mode === 'full' ? 'contextual' : 'full'
                )}
              >
                {mode === 'full' ? labels.contextualView : labels.expand}
              </button>
              <button
                type="button"
                className="action-button action-button--subtle"
                onClick={() => onModeChange('closed')}
                aria-expanded={true}
                aria-controls="graph-content"
              >
                {labels.close}
              </button>
            </>
          )}
        </div>
      </div>

      <div
        id="graph-content"
        className="graph-reveal"
        aria-hidden={mode === 'closed'}
      >
        <div className="graph-reveal__inner">
          <div className="graph-placeholder" key={mode}>
            <div className="graph-placeholder__icon" aria-hidden="true">
              ◎
            </div>
            <h3>
              {mode === 'full' ? labels.fullTitle : labels.contextualTitle}
            </h3>
            <p>
              {mode === 'full'
                ? labels.fullDescription
                : labels.contextualDescription}
            </p>
            <span className="placeholder-label">
              {labels.comingSoon}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
