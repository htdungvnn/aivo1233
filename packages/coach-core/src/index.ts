import type { CoachRuntimeState, SessionStatus, TrackingMode, TrackingStatus } from '@aivo/coach-common'

export interface TimerState {
  elapsedActiveMs: number
  lastTickMs: number | null
  paused: boolean
}

export function createTimer(): TimerState {
  return { elapsedActiveMs: 0, lastTickMs: null, paused: true }
}

export function startTimer(t: TimerState, nowMs: number): TimerState {
  return { ...t, paused: false, lastTickMs: nowMs }
}

export function pauseTimer(t: TimerState, nowMs: number): TimerState {
  if (t.paused || t.lastTickMs === null) return { ...t, paused: true, lastTickMs: null }
  return { ...t, paused: true, elapsedActiveMs: t.elapsedActiveMs + (nowMs - t.lastTickMs), lastTickMs: null }
}

export function tickTimer(t: TimerState, nowMs: number): TimerState {
  if (t.paused || t.lastTickMs === null) return t
  return { ...t, elapsedActiveMs: t.elapsedActiveMs + (nowMs - t.lastTickMs), lastTickMs: nowMs }
}

export function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  if (h > 0) return `${String(h).padStart(2, '0')}:${mm}:${ss}`
  return `${mm}:${ss}`
}

// Rep state machine (generic phase)
export type RepPhase = 'not_ready' | 'start_position' | 'eccentric' | 'end_range' | 'concentric'

export interface RepMachineState {
  phase: RepPhase
  repCount: number
  targetReps: number
  status: SessionStatus
  mode: TrackingMode
  tracking: TrackingStatus
  lastTransitionMs: number | null
}

export function createRepMachine(targetReps: number): RepMachineState {
  return { phase: 'not_ready', repCount: 0, targetReps, status: 'idle', mode: 'manual', tracking: 'initializing', lastTransitionMs: null }
}

export function canCount(state: RepMachineState): boolean {
  return state.status === 'active' && (state.mode === 'manual' || state.tracking === 'tracking')
}

export function setTracking(state: RepMachineState, tracking: TrackingStatus): RepMachineState {
  return { ...state, tracking }
}

export function setStatus(state: RepMachineState, status: SessionStatus): RepMachineState {
  return { ...state, status }
}

export function setMode(state: RepMachineState, mode: TrackingMode): RepMachineState {
  return { ...state, mode }
}

// Advance phase; returns new state and whether a rep completed
export function advancePhase(state: RepMachineState, next: RepPhase, nowMs: number, minCycleMs = 500): RepMachineState & { repCompleted: boolean } {
  if (!canCount(state)) return { ...state, repCompleted: false }
  if (state.repCount >= state.targetReps) return { ...state, repCompleted: false }
  // emit rep only on transition concentric -> start_position
  const completes = state.phase === 'concentric' && next === 'start_position'
  // min cycle guard
  const ok = completes && (state.lastTransitionMs === null || nowMs - state.lastTransitionMs >= minCycleMs)
  const newCount = ok ? state.repCount + 1 : state.repCount
  return {
    ...state,
    phase: next,
    repCount: newCount,
    lastTransitionMs: nowMs,
    repCompleted: ok,
  }
}

export function manualIncrement(state: RepMachineState): RepMachineState & { accepted: boolean } {
  if (!canCount(state)) return { ...state, accepted: false }
  if (state.repCount >= state.targetReps) return { ...state, accepted: false }
  return { ...state, repCount: state.repCount + 1, accepted: true }
}

export function toRuntimeState(state: RepMachineState, sessionId: string, exerciseId: string, exerciseIndex: number, setIndex: number, setCount: number, cameraFacing: 'user' | 'environment', voiceEnabled: boolean, elapsedActiveMs: number): CoachRuntimeState {
  return {
    sessionId,
    status: state.status,
    mode: state.mode,
    trackingStatus: state.tracking,
    exerciseId,
    exerciseIndex,
    setIndex,
    setCount,
    repCount: state.repCount,
    targetReps: state.targetReps,
    cameraFacing,
    voiceEnabled,
    elapsedActiveMs,
  }
}