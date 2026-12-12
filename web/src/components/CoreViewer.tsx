
import type { CoreNode, SessionProjection } from '../api/types'
import { useI18n } from '../i18n'
import './CoreViewer.css'

interface CoreViewerProps {
  core: SessionProjection['source_core']['core'] | null
}

function attributeSummary(node: CoreNode): string {
  return Object.entries(node.attributes)
    .map(([name, value]) => {
      if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        return `${name}: ${String(value)}`
      }

      if (Array.isArray(value)) {
        return `${name}: [${value.join(', ')}]`
      }

      return null
    })
    .filter((value): value is string => value !== null)
    .join(' · ')
}

export function CoreViewer({ core }: CoreViewerProps) {
  const { messages } = useI18n()
  const labels = messages.coreViewer
  
  if (!core) {
    return (
      <div className="empty-state">
        <strong>{labels.noCore}</strong>
        <p>
          {labels.noCoreDescription}
        </p>
      </div>
    )
  }

  return (
    <div className="core-viewer">
      <div className="core-viewer__header">
        <strong>{labels.compiled}</strong>
        <span>{core.nodes.length} {labels.nodes}</span>
      </div>

      <ol className="core-viewer__nodes">
        {core.nodes.map(node => {
          const depth = node.node_id.split('/').length - 1
          const summary = attributeSummary(node)

          return (
            <li
              key={node.node_id}
              className="core-viewer__node"
              style={{
                marginLeft: `${Math.min(depth, 12) * 14}px`,
              }}
              title={node.node_id}
            >
              <div className="core-viewer__node-header">
                <strong>{node.kind}</strong>
                <span>{node.origin}</span>
              </div>

              {summary && (
                <code className="core-viewer__attributes">
                  {summary}
                </code>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
