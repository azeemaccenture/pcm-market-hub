'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { MarketData } from '@/lib/types'
import {
  loadProgress,
  clearProgress,
  importProgressFile,
  formatRelativeTime,
  type SavedState,
} from '@/lib/persistence'
import { getCompletedStepCount, TOTAL_STEPS } from '@/lib/completion'
import WizardShell from '@/components/wizard/WizardShell'

type Status = 'checking' | 'prompt' | 'enter-fresh' | 'enter-resumed'

interface Props {
  children: ReactNode
}

export default function ResumeGate({ children }: Props) {
  const [status, setStatus] = useState<Status>('checking')
  const [saved, setSaved] = useState<SavedState | null>(null)
  const [hydrate, setHydrate] = useState<{ md: MarketData; step: number } | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [importError, setImportError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const s = loadProgress()
    if (!s) {
      setStatus('enter-fresh')
    } else {
      setSaved(s)
      setStatus('prompt')
    }
  }, [])

  function handleContinue() {
    if (!saved) return
    setHydrate({ md: saved.marketData, step: saved.currentStep })
    setStatus('enter-resumed')
  }

  function handleStartNew() {
    clearProgress()
    setStatus('enter-fresh')
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError('')
    try {
      const imported = await importProgressFile(file)
      setHydrate({ md: imported.marketData, step: imported.currentStep })
      setStatus('enter-resumed')
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'This file is not a valid progress file')
    } finally {
      // Allow re-selecting the same file after an error.
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  if (status === 'checking') {
    return <div style={{ minHeight: '100vh', background: 'var(--canvas)' }} />
  }

  if (status === 'enter-fresh') {
    return <>{children}</>
  }

  if (status === 'enter-resumed' && hydrate) {
    return <WizardShell initialMarketData={hydrate.md} initialStep={hydrate.step} />
  }

  // status === 'prompt'
  const md = saved!.marketData
  const marketName = md.marketName.trim() || 'Unnamed market'
  const completed = getCompletedStepCount(md)
  const blockerCount = md.attributes.filter((a) => a.status === 'blocker').length
  const reviewCount = md.attributes.filter((a) => a.status === 'review').length

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--canvas)' }}
    >
      <div
        className="w-full rounded-lg"
        style={{
          maxWidth: 520,
          background: 'var(--panel)',
          border: '1px solid var(--line)',
          padding: 36,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
          }}
        >
          PCM
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 24,
            fontWeight: 600,
            color: 'var(--text)',
            marginTop: 4,
          }}
        >
          Welcome back
        </h1>

        <div style={{ height: 1, background: 'var(--line)', margin: '20px 0' }} />

        {/* Summary block */}
        <div style={{ fontSize: 14 }}>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--text)',
            }}
          >
            {marketName}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
            Last saved {formatRelativeTime(saved!.savedAt)}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: 'var(--text-muted)',
              marginTop: 10,
            }}
          >
            {completed} of {TOTAL_STEPS} steps complete
          </div>
          {(reviewCount > 0 || blockerCount > 0) && (
            <div style={{ fontSize: 13, marginTop: 8 }}>
              {reviewCount > 0 && (
                <span style={{ color: 'var(--review)' }}>{reviewCount} under review</span>
              )}
              {reviewCount > 0 && blockerCount > 0 && (
                <span style={{ color: 'var(--text-muted)' }}> · </span>
              )}
              {blockerCount > 0 && (
                <span style={{ color: 'var(--blocker)' }}>{blockerCount} blockers</span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ marginTop: 28 }}>
          {!confirmingReset ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                type="button"
                onClick={handleContinue}
                className="w-full rounded font-semibold"
                style={{ background: 'var(--ink)', color: '#ffffff', padding: '12px 16px' }}
              >
                Continue where you left off
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="w-full rounded"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--line)',
                  color: 'var(--text)',
                  padding: '12px 16px',
                }}
              >
                Start a new market
              </button>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: 13, color: 'var(--text)' }}>
                This will delete the saved progress for {marketName}. This cannot be undone.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="w-full rounded font-semibold"
                  style={{ background: 'var(--blocker)', color: '#ffffff', padding: '12px 16px' }}
                >
                  Delete and start fresh
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="w-full rounded"
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--line)',
                    color: 'var(--text)',
                    padding: '12px 16px',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Import a progress file */}
        {!confirmingReset && (
          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => setShowImport((v) => !v)}
              style={{
                fontSize: 13,
                color: 'var(--text-muted)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Load a progress file instead
            </button>
            {showImport && (
              <div style={{ marginTop: 12 }}>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFile}
                  style={{ fontSize: 13, color: 'var(--text-muted)' }}
                />
                {importError && (
                  <p style={{ color: 'var(--blocker)', fontSize: 13, marginTop: 8 }}>
                    {importError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
