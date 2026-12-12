import type { SessionProjection } from '../api/types'
import { useI18n } from '../i18n'
import { HelpTooltip } from './HelpTooltip'

interface MetricsPanelProps {
  session: SessionProjection | null
}

export function MetricsPanel({ session }: MetricsPanelProps) {
  const { messages } = useI18n()
  const labels = messages.metrics

  const values = [
    {
      label: labels.reductions,
      value: session?.metrics_result.metrics.derived.semantic_reductions,
    },
    {
      label: labels.heapSlots,
      value: session?.execution.machine.heap_slots,
    },
    {
      label: labels.stackDepth,
      value: session?.execution.machine.stack_depth,
    },
  ]

  return (
    <section className="panel metrics-panel" aria-labelledby="metrics-title">
      <div className="panel-header">
        <div>
          <h2 id="metrics-title">{labels.title}</h2>
          <p>{labels.subtitle}</p>
        </div>
        <HelpTooltip helpKey="metrics" />
      </div>

      <div className="metric-grid">
        {values.map(item => (
          <div className="metric-card" key={item.label}>
            <span className="field-label">{item.label}</span>
            <strong>{item.value ?? '—'}</strong>
          </div>
        ))}
      </div>

      <div className="result-row">
        <span className="field-label">{labels.canonicalResult}</span>
        <span className="muted">
          {session?.metrics_result.result.available
            ? labels.available
            : labels.notAvailable}
        </span>
      </div>
    </section>
  )
}
