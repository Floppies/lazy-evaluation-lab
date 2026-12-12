
import { useState, type FormEvent } from 'react'
import type {
  CreateSessionRequest,
  ResultPolicy,
  Strategy,
  TraceMode,
} from '../api/types'

type SessionOptions = Omit<CreateSessionRequest, 'source'>

interface SessionSetupProps {
  source: string
  busy: boolean
  onCreate: (options: SessionOptions) => Promise<void>
}

export function SessionSetup({
  source,
  busy,
  onCreate,
}: SessionSetupProps) {
  const [strategy, setStrategy] = useState<Strategy>('CBNEED')
  const [resultPolicy, setResultPolicy] =
    useState<ResultPolicy>('WHNF_ONLY')
  const [traceMode, setTraceMode] = useState<TraceMode>('FULL')
  const [entry, setEntry] = useState('main')
  const [executionStepLimit, setExecutionStepLimit] = useState(500)
  const [resultNodeLimit, setResultNodeLimit] = useState(100)

  const valid =
    source.trim().length > 0 &&
    entry.trim().length > 0 &&
    Number.isInteger(executionStepLimit) &&
    executionStepLimit > 0 &&
    Number.isInteger(resultNodeLimit) &&
    resultNodeLimit > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (busy || !valid) return

    void onCreate({
      strategy,
      result_policy: resultPolicy,
      trace_mode: traceMode,
      entry: entry.trim(),
      execution_step_limit: executionStepLimit,
      result_node_limit: resultNodeLimit,
    })
  }

  return (
    <form className="session-setup" onSubmit={handleSubmit}>
      <div className="session-setup__fields">
        <label>
          Strategy
          <select
            value={strategy}
            onChange={event =>
              setStrategy(event.target.value as Strategy)
            }
          >
            <option value="CBNEED">Call by Need</option>
            <option value="CBV">Call by Value</option>
          </select>
        </label>

        <label>
          Result policy
          <select
            value={resultPolicy}
            onChange={event =>
              setResultPolicy(event.target.value as ResultPolicy)
            }
          >
            <option value="WHNF_ONLY">WHNF only</option>
            <option value="MATERIALIZE_COMPLETE_VALUE">
              Materialize complete value
            </option>
            <option value="ASK_AT_WHNF">Ask at WHNF</option>
          </select>
        </label>

        <label>
          Trace mode
          <select
            value={traceMode}
            onChange={event =>
              setTraceMode(event.target.value as TraceMode)
            }
          >
            <option value="FULL">Full history</option>
            <option value="EVENTS">Events</option>
            <option value="METRICS_ONLY">Metrics only</option>
          </select>
        </label>
      </div>

      <details className="session-setup__advanced">
        <summary>Advanced settings</summary>

        <div className="session-setup__fields">
          <label>
            Entry binding
            <input
              type="text"
              value={entry}
              onChange={event => setEntry(event.target.value)}
              required
            />
          </label>

          <label>
            Execution step limit
            <input
              type="number"
              min="1"
              step="1"
              value={executionStepLimit}
              onChange={event =>
                setExecutionStepLimit(event.target.valueAsNumber)
              }
              required
            />
          </label>

          <label>
            Result node limit
            <input
              type="number"
              min="1"
              step="1"
              value={resultNodeLimit}
              onChange={event =>
                setResultNodeLimit(event.target.valueAsNumber)
              }
              required
            />
          </label>
        </div>
      </details>

      <button
        type="submit"
        className="session-setup__submit"
        disabled={busy || !valid}
      >
        {busy ? 'Creating session…' : 'Create Session'}
      </button>
    </form>
  )
}
