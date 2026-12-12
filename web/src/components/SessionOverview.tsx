
import type { SessionProjection } from '../api/types'
import { localizeExecutionStatus } from '../utils/executionStatus'
import { useI18n } from '../i18n'

interface SessionOverviewProps {
  session: SessionProjection | null
  sourceModified: boolean
}

export function SessionOverview({
  session,
  sourceModified,
}: SessionOverviewProps) {
  const { messages } = useI18n()
  const labels = messages.session

  if (!session) {
    return (
      <p className="muted">
        {labels.noSession}
      </p>
    )
  }

  const { execution, navigation, source_core } = session
  
  return (
    <section className="session-overview" aria-label={labels.sessionOverview}>
      <div>
        <strong>{labels.active}</strong>
        <code title={navigation.session_id}>
          {navigation.session_id.slice(0, 8)}
        </code>
      </div>

      <dl>
        <div>
          <dt>{labels.strategy}</dt>
          <dd>
            {execution.config.strategy === 'CBNEED'
              ? `${labels.cbNeed} (CBNEED)`
              : `${labels.cbValue} (CBV)`}
          </dd>
        </div>
        <div>
          <dt>{labels.status}</dt>
          <dd>
            {localizeExecutionStatus(
              execution.machine.status,
              messages.executionStatus,
            )}
          </dd>
        </div>
        <div>
          <dt>{labels.transition}</dt>
          <dd>{execution.transition_index}</dd>
        </div>
        <div>
          <dt>{labels.coreNodes}</dt>
          <dd>{source_core.core.nodes.length}</dd>
        </div>
      </dl>

      {sourceModified && (
        <p className="session-overview__notice">
          {labels.modified}
        </p>
      )}
    </section>
  )
}
