'use client'

import type { MarketData, TrainingRequest } from '@/lib/types'

interface Props {
  topicId: string
  title: string
  summary: string
  points?: string[]
  marketData: MarketData
  setMarketData: (d: MarketData) => void
}

export default function SectionGuide({
  topicId,
  title,
  summary,
  points,
  marketData,
  setMarketData,
}: Props) {
  const existing = marketData.trainingRequests.find((r) => r.topicId === topicId)
  const requested = Boolean(existing)

  function toggleRequest() {
    if (requested) {
      setMarketData({
        ...marketData,
        trainingRequests: marketData.trainingRequests.filter((r) => r.topicId !== topicId),
      })
    } else {
      const request: TrainingRequest = {
        topicId,
        topicTitle: title,
        requestedAt: new Date().toISOString(),
        note: '',
      }
      setMarketData({
        ...marketData,
        trainingRequests: [...marketData.trainingRequests, request],
      })
    }
  }

  function updateNote(note: string) {
    setMarketData({
      ...marketData,
      trainingRequests: marketData.trainingRequests.map((r) =>
        r.topicId === topicId ? { ...r, note } : r
      ),
    })
  }

  return (
    <div
      className="rounded-lg"
      style={{
        background: 'var(--panel)',
        border: '1px solid var(--line)',
        padding: '20px 22px',
        marginBottom: 24,
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 10,
          letterSpacing: '0.12em',
          color: 'var(--text-muted)',
        }}
      >
        GUIDE
      </div>

      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 16,
          fontWeight: 600,
          color: 'var(--text)',
          marginTop: 6,
        }}
      >
        {title}
      </div>

      <p
        className="leading-relaxed"
        style={{
          fontSize: 14,
          color: 'var(--text-muted)',
          marginTop: 10,
          maxWidth: '68ch',
        }}
      >
        {summary}
      </p>

      {points && points.length > 0 && (
        <ul style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {points.map((point, i) => (
            <li key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--text)' }}>
              <span
                aria-hidden="true"
                style={{
                  flexShrink: 0,
                  width: 5,
                  height: 5,
                  marginTop: 6,
                  background: 'var(--accent)',
                }}
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      )}

      <div style={{ height: 1, background: 'var(--line)', margin: '18px 0 14px' }} />

      <div className="flex items-center justify-between gap-4">
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Not confident on this? Ask for a session before you fill it in.
        </span>

        <button
          type="button"
          onClick={toggleRequest}
          aria-pressed={requested}
          title={requested ? 'Click to withdraw this request' : undefined}
          className="rounded-md hover:bg-[var(--accent-soft)] shrink-0 inline-flex items-center gap-1"
          style={{
            border: '1px solid var(--accent)',
            color: 'var(--accent)',
            background: requested ? 'var(--accent-soft)' : 'transparent',
            fontSize: 13,
            fontWeight: 500,
            padding: '7px 14px',
          }}
        >
          {requested && (
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M5 10l3 3 7-7"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {requested ? 'Training requested' : 'Request training'}
        </button>
      </div>

      {requested && (
        <input
          type="text"
          value={existing?.note ?? ''}
          onChange={(e) => updateNote(e.target.value)}
          placeholder="What specifically would help? (optional)"
          className="w-full rounded mt-3 focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]"
          style={{
            border: '1px solid var(--line)',
            padding: '8px 10px',
            fontSize: 13,
            fontFamily: 'var(--font-body)',
          }}
        />
      )}
    </div>
  )
}
