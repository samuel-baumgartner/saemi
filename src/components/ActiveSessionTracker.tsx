'use client'

import { useState, useEffect, useMemo } from 'react'
import { TimeSession } from '@/types/task'
import { Play, Square, Clock, Coffee } from 'lucide-react'
import {
  buildStudyBlocks,
  formatShortDuration,
  SHORT_BREAK_MS,
} from '@/lib/studyBlocks'
import { StudyBlockStrip } from './StudyBlockStrip'
import { SubjectAutocomplete } from './SubjectAutocomplete'

/** How long after stopping a session can be continued from here. */
const CONTINUE_WITHIN_MS = 12 * 60 * 60 * 1000
const RECENT_MS = 48 * 60 * 60 * 1000

interface ActiveSessionTrackerProps {
  sessions: TimeSession[]
  activeSession: TimeSession | null
  onStart: (activity: string, description?: string) => void
  onStop: () => void | Promise<void>
  onContinue: (session: TimeSession) => void | Promise<void>
  subjectSuggestions?: string[]
}

export function ActiveSessionTracker({
  sessions,
  activeSession,
  onStart,
  onStop,
  onContinue,
  subjectSuggestions = [],
}: ActiveSessionTrackerProps) {
  const [activity, setActivity] = useState('')
  const [description, setDescription] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setNow(new Date())
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [activeSession])

  const recentSessions = useMemo(
    () =>
      sessions.filter(
        (s) =>
          s.id === activeSession?.id ||
          (s.endTime && Date.now() - s.endTime.getTime() < RECENT_MS)
      ),
    [sessions, activeSession]
  )
  const blocks = buildStudyBlocks(recentSessions, now)
  const runningBlock = activeSession
    ? blocks.find((b) => b.segments.some((s) => s.id === activeSession.id))
    : undefined

  const lastBlock = blocks
    .filter((b) => !b.isRunning && b.segments[0].source !== 'manual')
    .reduce<(typeof blocks)[number] | undefined>(
      (latest, b) => (!latest || b.end > latest.end ? b : latest),
      undefined
    )
  const stoppedForMs = lastBlock
    ? Math.max(0, now.getTime() - lastBlock.end.getTime())
    : Infinity

  const run = async (action: () => void | Promise<void>, failure: string) => {
    if (isBusy) return
    setIsBusy(true)
    setError(null)
    try {
      await action()
    } catch {
      setError(failure)
    } finally {
      setIsBusy(false)
    }
  }

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    const h = hours.toString().padStart(2, '0')
    const m = (minutes % 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')

    return `${h}:${m}:${s}`
  }

  const handleStart = () => {
    if (!activity.trim()) return
    onStart(activity, description)
    setActivity('')
    setDescription('')
  }

  const handleStop = () =>
    run(onStop, 'Could not stop the timer. Please try again.')

  const errorNote = error ? (
    <p role="alert" className="mt-3 text-sm text-red-300">
      {error}
    </p>
  ) : null

  if (activeSession) {
    const workedMs =
      runningBlock?.workedMs ??
      Math.max(0, now.getTime() - activeSession.startTime.getTime())
    const wasContinued = runningBlock && runningBlock.segments.length > 1
    return (
      <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-2 border-green-500/50 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-400 font-semibold">Currently Tracking</span>
        </div>

        <h3 className="text-2xl font-bold text-white mb-2">
          {activeSession.activity}
        </h3>
        {activeSession.description && (
          <p className="text-white/60 mb-4">{activeSession.description}</p>
        )}

        {wasContinued ? (
          <div className="mb-4 space-y-2">
            <StudyBlockStrip block={runningBlock} />
            <p className="text-sm text-white/50">
              Continued after a break · {formatShortDuration(
                now.getTime() - runningBlock.start.getTime() - workedMs
              )}{' '}
              of breaks not counted
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="text-white/60" size={24} />
            <span className="text-3xl font-mono font-bold text-white tabular-nums">
              {formatTime(workedMs)}
            </span>
          </div>

          <button
            onClick={handleStop}
            disabled={isBusy}
            className="disabled:opacity-60 flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            <Square size={20} />
            Stop Tracking
          </button>
        </div>
        {errorNote}
      </div>
    )
  }

  const isShortBreak = stoppedForMs <= SHORT_BREAK_MS

  return (
    <div className="space-y-4">
      {lastBlock && stoppedForMs <= CONTINUE_WITHIN_MS ? (
        <div
          className={`rounded-xl border p-5 ${
            isShortBreak
              ? 'border-amber-400/40 bg-gradient-to-r from-amber-500/15 to-emerald-500/10'
              : 'border-white/10 bg-black/40'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p
                className={`flex items-center gap-2 text-sm font-medium tabular-nums ${
                  isShortBreak ? 'text-amber-200' : 'text-white/50'
                }`}
              >
                <Coffee size={16} />
                {isShortBreak
                  ? `On a break · ${formatTime(stoppedForMs)}`
                  : `Stopped ${formatShortDuration(stoppedForMs)} ago`}
              </p>
              <h3 className="mt-1 truncate text-xl font-bold text-white">
                {lastBlock.activity}
              </h3>
              <p className="mt-0.5 text-sm text-white/50">
                {isShortBreak
                  ? `Picks up at ${formatShortDuration(lastBlock.workedMs)}`
                  : `${formatShortDuration(lastBlock.workedMs)} done · continues as a new block`}
              </p>
            </div>
            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                run(
                  () => onContinue(lastBlock.segments[lastBlock.segments.length - 1]),
                  'Could not continue the session. Please try again.'
                )
              }
              className="flex items-center gap-2 rounded-lg bg-green-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-600 disabled:opacity-60"
            >
              <Play size={20} />
              Continue
            </button>
          </div>
          {isShortBreak ? (
            <div className="mt-4">
              <StudyBlockStrip block={lastBlock} until={now} />
            </div>
          ) : null}
          {errorNote}
        </div>
      ) : null}
      <div className="bg-black/40 border border-white/10 rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">Start Tracking</h3>

        <div className="space-y-4">
          <div>
            <SubjectAutocomplete
              value={activity}
              onChange={setActivity}
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
              placeholder="What are you working on?"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/40 outline-none focus:border-white/30 transition-colors text-lg"
              suggestions={subjectSuggestions}
              autoFocus
            />
          </div>

          <div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
              placeholder="Additional notes (optional)"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder:text-white/40 outline-none focus:border-white/30 transition-colors"
            />
          </div>

          <button
            onClick={handleStart}
            disabled={!activity.trim()}
            className="w-full flex items-center justify-center gap-3 bg-green-500 hover:bg-green-600 disabled:bg-white/10 disabled:text-white/40 text-white font-semibold px-6 py-3 rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            <Play size={20} />
            Start Tracking
          </button>
        </div>
      </div>
    </div>
  )
}
