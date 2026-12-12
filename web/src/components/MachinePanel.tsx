import type { SessionProjection } from '../api/types'
import { useI18n } from '../i18n'
import { HelpTooltip } from './HelpTooltip'

interface MachinePanelProps {
  session: SessionProjection | null
}

export function MachinePanel({ session }: MachinePanelProps) {
  const { messages } = useI18n()
  const machine = messages.machine

  return (
    <section className="panel machine-panel" aria-labelledby="machine-title">
      <div className="panel-header">
        <div>
          <h2 id="machine-title">{machine.title}</h2>
          <p>{machine.subtitle}</p>
        </div>
        <HelpTooltip helpKey="machine" />
      </div>

      <div className="machine-section">
        <span className="field-label">{machine.control}</span>
        <span className="field-value">
          {session?.control_stack.control.kind ?? machine.noSession}
        </span>
      </div>

      <div className="machine-section">
        <span className="field-label">{machine.stack}</span>
        <p className="muted">
          {session
            ? `${session.control_stack.stack.depth} ${machine.frames}`
            : machine.noFrames}
        </p>
      </div>
    </section>
  )
}
