
export type Strategy = 'CBV' | 'CBNEED'

export type TraceMode = 'FULL' | 'EVENTS' | 'METRICS_ONLY'

export type ResultPolicy =
  | 'WHNF_ONLY'
  | 'MATERIALIZE_COMPLETE_VALUE'
  | 'ASK_AT_WHNF'

export type ResultMode = Exclude<ResultPolicy, 'ASK_AT_WHNF'>

export type CaptureCategory =
  | 'thunks'
  | 'materialization'
  | 'heap'
  | 'stack'
  | 'reductions'

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

export interface SourceSpan {
  start_line: number
  start_column: number
  end_line: number
  end_column: number
}

export interface CreateSessionRequest {
  source: string
  strategy?: Strategy
  result_policy?: ResultPolicy
  trace_mode?: TraceMode
  execution_step_limit?: number
  result_node_limit?: number
  entry?: string
  capture_categories?: CaptureCategory[]
}

export interface NavigationProjection {
  session_id: string
  read_cursor_index: number
  live_transition_index: number
  following_live_head: boolean
  available_indices: number[]
  auto_run_requested: boolean
  trace_mode: TraceMode
  capture_categories: CaptureCategory[]
}

export interface ExecutionProjection {
  session_id: string
  state_id: number
  transition_index: number
  config: {
    machine_kind: 'CORE'
    strategy: Strategy
    result_policy: ResultPolicy
    execution_step_limit: number
    result_node_limit: number
    trace_mode: TraceMode
  }
  machine: {
    status: string
    phase: string
    control_kind: string
    evaluator_transition_count: number
    stack_depth: number
    heap_slots: number
    heap_objects: number
  }
  result: {
    selected_mode: ResultMode | null
    canonical_result_available: boolean
  }
}

export interface MachineRecord {
  kind: string
  fields: Record<string, JsonValue>
}

export interface CoreNode {
  node_id: string
  kind: string
  origin: string
  span: SourceSpan | null
  attributes: Record<string, JsonValue>
  children: Array<{ role: string; node_id: string }>
}

export interface SessionProjection {
  navigation: NavigationProjection
  execution: ExecutionProjection

  control_stack: {
    control: MachineRecord
    stack: {
      depth: number
      frames: Array<
        MachineRecord & {
          position: number
          is_top: boolean
        }
      >
    }
  }

  metrics_result: {
    metrics: {
      counters: Record<string, number>
      derived: {
        semantic_reductions: number
        current_frames: number
        thunks_never_forced: number
        additional_peak_over_baseline: number | null
      }
      baseline_slots: number | null
    }
    result: {
      available: boolean
      canonical: JsonValue
    }
  }

  source_core: {
    source: string
    core: {
      root_id: string
      nodes: CoreNode[]
    }
  }

  source_highlighting: {
    active: Record<string, JsonValue>
    provenance: {
      origin: string
      span: SourceSpan | null
    } | null
    highlight: {
      mode: 'direct' | 'context' | 'none'
      span: SourceSpan | null
      reason: string | null
    }
  }

  memory: {
    heap_table: {
      transition_index: number
      object_count: number
      current_slots: number
      next_object_id: number
      cells: Array<{
        object_id: number
        kind: string
        allocated_slots: number
        required_slots: number
        details: Record<string, JsonValue>
      }>
    }

    heap_graph: {
      transition_index: number
      nodes: Array<{
        object_id: number
        kind: string
        allocated_slots: number
        required_slots: number
      }>
      edges: Array<{
        source_object_id: number
        target_object_id: number
        role: string
      }>
    }

    roots: {
      transition_index: number
      root_count: number
      roots: Array<{
        root_id: string
        source: string
        role: string
        target_object_id: number
      }>
    }

    diff: {
      available: boolean
      reason: string | null
      comparison: JsonValue
    }
  }
}

export type CommandKind =
  | 'step'
  | 'run'
  | 'pause'
  | 'reset'
  | 'result-mode'
  | 'history-select'
  | 'history-live'
  | 'capture-filters'

export interface CommandResponse {
  command: {
    kind: CommandKind
    transitions_executed?: number
    stop_reason?: string
    rule_id?: string
    previous_session_id?: string
    selected_transition_index?: number
    selected_categories?: CaptureCategory[]
  }
  projection: SessionProjection
}
