import { useState } from 'react'
import type {
  CreateSessionRequest,
  SessionProjection,
} from '../api/types'
import { useI18n } from '../i18n'
import { HelpTooltip } from './HelpTooltip'
import { SourceEditor, type SourceName } from './SourceEditor'
import { SessionSetup } from './SessionSetup'
import { CoreViewer } from './CoreViewer'

type CodeTab = 'source' | 'core'

interface CodePanelProps {
  source: string
  onSourceChange: (source: string) => void
  session: SessionProjection | null
  creating: boolean
  createError: {
    title: string
    status?: number
    detail?: string
  } | null
  onCreate: (
    options: Omit<CreateSessionRequest, 'source'>
  ) => Promise<void>
}

export function CodePanel({
  source,
  onSourceChange,
  session,
  creating,
  createError,
  onCreate,
}: CodePanelProps) {
  const [tab, setTab] = useState<CodeTab>('source')
  const { messages } = useI18n()
  const [sourceName, setSourceName] = useState<SourceName>({
    kind: 'untitled',
  })

  return (
    <section className="panel code-panel" aria-labelledby="code-title">
      <div className="panel-header">
        <div>
          <h2 id="code-title">{messages.code.title}</h2>
          <p>{messages.code.subtitle}</p>
        </div>
        <HelpTooltip helpKey="code" />
      </div>

      <div
        className="code-tabs"
        role="tablist"
        aria-label={messages.code.subtitle}
      >
        {(['source', 'core'] as const).map(value => (
          <button
            key={value}
            id={`${value}-tab`}
            type="button"
            role="tab"
            aria-selected={tab === value}
            aria-controls="code-content"
            className={tab === value ? 'tab tab--active' : 'tab'}
            onClick={() => setTab(value)}
          >
            {messages.code[value]}
          </button>
        ))}

        <button
          type="button"
          role="tab"
          className="tab"
          disabled
          title={messages.code.stgUnavailable}
        >
          {messages.code.stg}
        </button>
      </div>

      <div
        id="code-content"
        role="tabpanel"
        aria-labelledby={`${tab}-tab`}
        className="code-content"
        key={tab}
      >
        {tab === 'source' ? (
          <>
            <SourceEditor
              source={source}
              onSourceChange={onSourceChange}
              name={sourceName}
              onNameChange={setSourceName}
            />

            <SessionSetup
              source={source}
              busy={creating}
              onCreate={onCreate}
            />
            
            {createError && (
              <div role="alert" className="session-error">
                <strong>{createError.title}</strong>

                {(createError.detail || createError.status !== undefined) && (
                  <div className="session-error__technical">
                    <span>
                      {messages.errors.technicalDetails}
                      {createError.status !== undefined
                        ? ` · HTTP ${createError.status}`
                        : ''}
                    </span>

                    {createError.detail && (
                      <code>{createError.detail}</code>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <CoreViewer
            core={session?.source_core.core ?? null}
          />
        )}
      </div>
    </section>
  )
}
