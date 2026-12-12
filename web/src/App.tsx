
import { useEffect, useState, type ReactNode } from 'react'
import { SourceEditor } from './components/SourceEditor'
import { sessionApi, ApiError } from './api/client'
import type {
  CreateSessionRequest,
  SessionProjection,
} from './api/types'
import { SessionSetup } from './components/SessionSetup'
import { SessionOverview } from './components/SessionOverview'
import { CoreViewer } from './components/CoreViewer'
import { HelpTooltip } from './components/HelpTooltip'
import { MemoryGraphPanel } from './components/MemoryGraphPanel'
import type { GraphMode } from './components/MemoryGraphPanel'
import './App.css'

type Theme = 'light' | 'dark'
type CodeTab = 'source' | 'core'
const THEME_KEY = 'lazy-lab-theme'

function initialTheme(): Theme {
  const saved = window.localStorage.getItem(THEME_KEY)

  if (saved === 'light' || saved === 'dark') {
    return saved
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function Help({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <details className="panel-help">
      <summary
        aria-label={`Help: ${label}`}
        title={`Help: ${label}`}
      >
        ?
      </summary>
      <div className="panel-help__content">
        {children}
      </div>
    </details>
  )
}

function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [sourceDraft, setSourceDraft] = useState('main = 42')
  const [codeTab, setCodeTab] = useState<CodeTab>('source')
  const [graphMode, setGraphMode] = useState<GraphMode>('closed')
  const [activeSession, setActiveSession] =
  useState<SessionProjection | null>(null)

const [creating, setCreating] = useState(false)
const [createError, setCreateError] = useState<string | null>(null)

const sourceModified =
  activeSession !== null &&
  sourceDraft !== activeSession.source_core.source

async function handleCreateSession(
  options: Omit<CreateSessionRequest, 'source'>,
): Promise<void> {
  if (creating) return

  setCreating(true)
  setCreateError(null)

  try {
    const projection = await sessionApi.createSession({
      source: sourceDraft,
      ...options,
    })

    setActiveSession(projection)
  } catch (error) {
    if (error instanceof ApiError) {
      setCreateError(`HTTP ${error.status}: ${error.message}`)
    } else {
      setCreateError(
        error instanceof Error
          ? error.message
          : 'Could not create the session.',
      )
    }
  } finally {
    setCreating(false)
  }
}

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <div className="brand-mark" aria-hidden="true">λ</div>
          <div>
            <h1>Lazy Evaluation Lab</h1>
            <p>Interactive evaluation visualizer</p>
          </div>
        </div>

        <button
          type="button"
          className="theme-toggle"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          onClick={() =>
            setTheme(current => current === 'light' ? 'dark' : 'light')
          }
        >
          <span aria-hidden="true">
            {theme === 'light' ? '☾' : '☀'}
          </span>
          {theme === 'light' ? 'Dark' : 'Light'}
        </button>
      </header>

      <div className="status-strip" role="status">
        <div className="status-label">
          <span className="status-dot" aria-hidden="true" />
          {activeSession
            ? `Session ${activeSession.navigation.session_id.slice(0, 8)} · ${activeSession.execution.machine.status}`
            : 'No active session'}
        </div>
        <span className="status-note">
          Execution controls will be added in B08.9
        </span>
      </div>

      {activeSession && (
        <SessionOverview
          session={activeSession}
          sourceModified={sourceModified}
        />
      )}

      <main className="app-main">
        <div
          className={`workspace ${
            graphMode === 'full' ? 'workspace--hidden' : ''
          }`}
        >
          <section className="panel code-panel" aria-labelledby="code-title">
            <div className="panel-header">
              <div>
                <h2 id="code-title">Code</h2>
                <p>Program representations</p>
              </div>
              <Help label="Code">
                <p>
                  Source is the original mini-language program.
                  Core is its desugared intermediate representation.
                </p>
                <p>
                  Highlighting will identify expressions associated
                  with the selected machine state.
                </p>
              </Help>
            </div>

            <div
              className="code-tabs"
              role="tablist"
              aria-label="Program representation"
            >
              <button
                type="button"
                id="source-tab"
                role="tab"
                aria-selected={codeTab === 'source'}
                aria-controls="code-content"
                className={codeTab === 'source' ? 'tab tab--active' : 'tab'}
                onClick={() => setCodeTab('source')}
              >
                Source
              </button>
              <button
                type="button"
                id="core-tab"
                role="tab"
                aria-selected={codeTab === 'core'}
                aria-controls="code-content"
                className={codeTab === 'core' ? 'tab tab--active' : 'tab'}
                onClick={() => setCodeTab('core')}
              >
                Core
              </button>
              <button
                type="button"
                role="tab"
                className="tab"
                disabled
                title="STG support is planned for a future milestone"
              >
                STG
              </button>
            </div>

            <div
              id="code-content"
              role="tabpanel"
              aria-labelledby={`${codeTab}-tab`}
              className="code-content"
              key={codeTab}
            >
              {codeTab === 'source' ? (
                <>
                  <SourceEditor
                    source={sourceDraft}
                    onSourceChange={setSourceDraft}
                  />

                  <SessionSetup
                    source={sourceDraft}
                    busy={creating}
                    onCreate={handleCreateSession}
                  />

                  {createError && (
                    <p role="alert" className="session-error">
                      {createError}
                    </p>
                  )}
                </>
              ) : (
                <CoreViewer
                  core={activeSession?.source_core.core ?? null}
                />
              )}
            </div>

            <p className="panel-footnote">
              STG will become available when backend support is implemented.
            </p>
          </section>

          <div className="side-panels">
            <section className="panel machine-panel" aria-labelledby="machine-title">
              <div className="panel-header">
                <div>
                  <h2 id="machine-title">Machine</h2>
                  <p>Current control and continuations</p>
                </div>
                <HelpTooltip helpKey="machine" />
              </div>

              <div className="machine-section">
                <span className="field-label">Control</span>
                <span className="field-value">
                  {activeSession?.control_stack.control.kind ?? 'No active session'}
                </span>
              </div>

              <div className="machine-section">
                <span className="field-label">Stack</span>
                <p className="muted">
                  {activeSession
                    ? `${activeSession.control_stack.stack.depth} continuation frames`
                    : 'No continuation frames to display.'}
                </p>
              </div>
            </section>

            <section className="panel metrics-panel" aria-labelledby="metrics-title">
              <div className="panel-header">
                <div>
                  <h2 id="metrics-title">Metrics &amp; Result</h2>
                  <p>Accumulated execution information</p>
                </div>
                <Help label="Metrics and result">
                  <p>
                    Metrics are recorded by the evaluator and result
                    consumer, including reductions and memory usage.
                  </p>
                  <p>
                    The canonical result depends on the selected result
                    observation policy. These values will reflect the
                    inspected transition.
                  </p>
                </Help>
              </div>

              <div className="metric-grid">
                <div className="metric-card">
                  <span className="field-label">Reductions</span>
                  <strong>{activeSession?.metrics_result.metrics.derived.semantic_reductions ?? '—'}</strong>
                </div>
                <div className="metric-card">
                  <span className="field-label">Heap slots</span>
                  <strong>{activeSession?.execution.machine.heap_slots ?? '—'}</strong>
                </div>
                <div className="metric-card">
                  <span className="field-label">Stack depth</span>
                  <strong>{activeSession?.execution.machine.stack_depth ?? '—'}</strong>
                </div>
              </div>

              <div className="result-row">
                <span className="field-label">Canonical result</span>
                <span className="muted">Not available</span>
              </div>
            </section>
          </div>
        </div>

        <MemoryGraphPanel
          mode={graphMode}
          onModeChange={setGraphMode}
        />
      </main>
    </div>
  )
}

export default App
