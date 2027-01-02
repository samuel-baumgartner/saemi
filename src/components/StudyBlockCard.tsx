'use client'

import { useState, type ReactNode } from 'react'
import { ChevronDown, Clock } from 'lucide-react'
import { formatShortDuration, type StudyBlock } from '@/lib/studyBlocks'
import { StudyBlockStrip } from './StudyBlockStrip'

const formatTime = (d: Date) =>
  d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

/** One study session that was stopped and continued; opens to show its parts. */
export function StudyBlockCard({
  block,
  children,
}: {
  block: StudyBlock
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const breakMs = block.end.getTime() - block.start.getTime() - block.workedMs

  return (
    <div
      className={`rounded-lg transition-colors ${
        block.isRunning
          ? 'bg-green-500/20 border-2 border-green-500/50'
          : 'bg-black/40 border border-white/10 hover:border-white/20'
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full p-4 text-left"
      >
        <div className="flex items-center justify-between gap-3">
          <h4 className="font-semibold text-white text-lg truncate">{block.activity}</h4>
          <ChevronDown
            size={18}
            className={`shrink-0 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </div>
        <div className="my-3">
          <StudyBlockStrip block={block} />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-white/60">
            {formatTime(block.start)} - {block.isRunning ? 'now' : formatTime(block.end)}
          </span>
          <span className="flex items-center gap-1 text-white/80 font-medium">
            <Clock size={14} />
            {formatShortDuration(block.workedMs)}
          </span>
          <span className="text-white/40">{formatShortDuration(breakMs)} break</span>
        </div>
      </button>
      {open ? <div className="space-y-2 px-3 pb-3">{children}</div> : null}
    </div>
  )
}
