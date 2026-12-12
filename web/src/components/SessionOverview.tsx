
import type { SessionProjection } from '../api/types'

interface SessionOverviewProps {
  session: SessionProjection | null
  sourceModified: boolean
}

export function SessionOverview({
  session,
  sourceModified,
}: SessionOverviewProps) {
  if (!session) {
    return (
      <p className="muted">
        No active session. Create one to inspect the machine.
      </p>
    )
  }

  const { execution, navigation, source_core } = session

  return (
    <section className="session-overview" aria-label="Session overview">
      <div>
        <strong>Active session</strong>
        <code title={navigation.session_id}>
          {navigation.session_id.slice(0, 8)}
        </code>
      </div>

      <dl>
        <div>
          <dt>Strategy</dt>
          <dd>{execution.config.strategy}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{execution.machine.status}</dd>
        </div>
        <div>
          <dt>Transition</dt>
          <dd>{execution.transition_index}</dd>
        </div>
        <div>
          <dt>Core nodes</dt>
          <dd>{source_core.core.nodes.length}</dd>
        </div>
      </dl>

      {sourceModified && (
        <p className="session-overview__notice">
          Source modified. Create a new session to evaluate these changes.
        </p>
      )}
    </section>
  )
}
