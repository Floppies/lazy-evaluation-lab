import { useEffect, useState } from 'react'
import { ApiError, sessionApi } from './api/client'
import type { CreateSessionRequest, SessionProjection } from './api/types'
import { CodePanel } from './components/CodePanel'
import { MachinePanel } from './components/MachinePanel'
import { MemoryGraphPanel, type GraphMode } from './components/MemoryGraphPanel'
import { MetricsPanel } from './components/MetricsPanel'
import { SessionOverview } from './components/SessionOverview'
import { useI18n, type Language } from './i18n'
import { localizeExecutionStatus } from './utils/executionStatus'
import './App.css'

type Theme = 'light' | 'dark'

type CreateErrorKind =
  | 'validation'
  | 'conflict'
  | 'server'
  | 'network'
  | 'unknown'

interface CreateErrorState {
  kind: CreateErrorKind
  status?: number
  detail?: string
}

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

function App() {
  const { language, setLanguage, messages } = useI18n()

  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [sourceDraft, setSourceDraft] = useState('main = 42')
  const [graphMode, setGraphMode] = useState<GraphMode>('closed')
  const [activeSession, setActiveSession] =
    useState<SessionProjection | null>(null)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] =
  useState<CreateErrorState | null>(null)

  const sourceModified =
    activeSession !== null &&
    sourceDraft !== activeSession.source_core.source

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_KEY, theme)
  }, [theme])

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
        let kind: CreateErrorKind = 'unknown'

        if (error.status === 422) {
          kind = 'validation'
        } else if (error.status === 409) {
          kind = 'conflict'
        } else if (error.status >= 500) {
          kind = 'server'
        }

        setCreateError({
          kind,
          status: error.status,
          detail: error.message,
        })
      } else if (error instanceof TypeError) {
        setCreateError({
          kind: 'network',
          detail: error.message,
        })
      } else {
        setCreateError({
          kind: 'unknown',
          detail: error instanceof Error
            ? error.message
            : undefined,
        })
      }
    } finally {
      setCreating(false)
    }
  }

  const nextTheme = theme === 'light' ? 'dark' : 'light'

  const createErrorDisplay = createError
    ? {
        title: messages.errors[createError.kind],
        status: createError.status,
        detail: createError.detail,
      }
    : null


  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <div className="brand-mark" aria-hidden="true">λ</div>
          <div>
            <h1>Lazy Evaluation Lab</h1>
            <p>{messages.app.subtitle}</p>
          </div>
        </div>

        <div className="header-actions">
          <label className="language-selector">
            <span>{messages.app.language}</span>
            <select
              value={language}
              onChange={event =>
                setLanguage(event.target.value as Language)
              }
            >
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </label>

          <button
            type="button"
            className="theme-toggle"
            aria-label={
              nextTheme === 'dark'
                ? messages.app.switchToDark
                : messages.app.switchToLight
            }
            onClick={() => setTheme(nextTheme)}
          >
            <span aria-hidden="true">
              {theme === 'light' ? '☾' : '☀'}
            </span>
            {nextTheme === 'dark'
              ? messages.app.dark
              : messages.app.light}
          </button>
        </div>
      </header>

      <div className="status-strip" role="status">
        <div className="status-label">
          <span className="status-dot" aria-hidden="true" />
          {activeSession
            ? `${messages.app.session} ${activeSession.navigation.session_id.slice(0, 8)} · ${localizeExecutionStatus(
                activeSession.execution.machine.status,
                messages.executionStatus,
              )}`
            : messages.app.noSession}
        </div>
        <span className="status-note">{messages.app.controlsLater}</span>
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
          <CodePanel
            source={sourceDraft}
            onSourceChange={setSourceDraft}
            session={activeSession}
            creating={creating}
            createError={createErrorDisplay}
            onCreate={handleCreateSession}
          />

          <div className="side-panels">
            <MachinePanel session={activeSession} />
            <MetricsPanel session={activeSession} />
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