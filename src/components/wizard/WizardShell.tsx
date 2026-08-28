'use client'

import { useEffect, useState } from 'react'
import type { MarketData } from '@/lib/types'
import { createEmptyMarketData } from '@/lib/defaults'
import { saveProgress, clearProgress, formatRelativeTime } from '@/lib/persistence'
import {
  getStepCompletion,
  getCompletedStepCount,
  TOTAL_STEPS,
  type StepCompletion,
} from '@/lib/completion'
import Step1BusinessCase from '@/components/steps/Step1BusinessCase'
import StepContactsReadiness from '@/components/steps/StepContactsReadiness'
import StepScope from '@/components/steps/StepScope'
import Step4Catalogs from '@/components/steps/Step4Catalogs'
import Step5Channels from '@/components/steps/Step5Channels'
import Step6Workflows from '@/components/steps/Step6Workflows'
import Step3Attributes from '@/components/steps/Step3Attributes'
import Step2Users from '@/components/steps/Step2Users'
import Step7Export from '@/components/steps/Step7Export'

const steps = [
  { number: 1, label: 'Business Case' },
  { number: 2, label: 'Contacts & Readiness' },
  { number: 3, label: 'Requirements Scope' },
  { number: 4, label: 'Catalogs' },
  { number: 5, label: 'Channels' },
  { number: 6, label: 'Workflows' },
  { number: 7, label: 'Attributes' },
  { number: 8, label: 'Users & Accounts' },
  { number: 9, label: 'Export' },
]

interface Props {
  initialMarketData?: MarketData
  initialStep?: number
}

function CompletionMarker({ state }: { state: StepCompletion }) {
  if (state === 'complete') {
    return (
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" style={{ opacity: 0.9 }}>
        <path
          d="M5 10l3 3 7-7"
          stroke="var(--ready)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  const ring = state === 'partial' ? 'var(--review)' : 'rgba(255,255,255,0.2)'
  return (
    <span
      style={{
        display: 'inline-block',
        width: 8,
        height: 8,
        borderRadius: 9999,
        border: `1.5px solid ${ring}`,
        background: 'transparent',
      }}
    />
  )
}

export default function WizardShell({ initialMarketData, initialStep }: Props) {
  const [currentStep, setCurrentStep] = useState(initialStep ?? 1)
  const [marketData, setMarketData] = useState<MarketData>(
    initialMarketData ?? createEmptyMarketData()
  )
  const [validationError, setValidationError] = useState('')
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  // Bumped every 30s to refresh the relative "saved" time.
  const [, setTick] = useState(0)

  // Debounced auto-save: one write per burst of edits, not one per keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => {
      const ok = saveProgress(marketData, currentStep)
      if (ok) {
        setLastSavedAt(new Date().toISOString())
        setSaveFailed(false)
      } else {
        setSaveFailed(true)
      }
    }, 800)
    return () => clearTimeout(timeout)
  }, [marketData, currentStep])

  // Keep the relative timestamp fresh.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000)
    return () => clearInterval(id)
  }, [])

  function handleBack() {
    setValidationError('')
    setCurrentStep(currentStep - 1)
  }

  function handleNext() {
    if (currentStep === 1) {
      if (!marketData.marketName.trim() || !marketData.zone) {
        setValidationError('Please enter a market name and select a zone before continuing.')
        return
      }
    }
    if (currentStep === 8) {
      if (marketData.users.length === 0) {
        setValidationError('Please add at least one user before continuing.')
        return
      }
      if (!marketData.users.some((u) => u.salsifyRole === 'Regional Admin')) {
        setValidationError('At least one user must be assigned the Regional Admin role.')
        return
      }
    }
    setValidationError('')
    setCurrentStep(currentStep + 1)
  }

  function handleReset() {
    clearProgress()
    setMarketData(createEmptyMarketData())
    setCurrentStep(1)
    setValidationError('')
  }

  function handlePillClick(stepNumber: number) {
    setValidationError('')
    setCurrentStep(stepNumber)
  }

  function renderStep() {
    switch (currentStep) {
      case 1:
        return <Step1BusinessCase marketData={marketData} setMarketData={setMarketData} />
      case 2:
        return <StepContactsReadiness marketData={marketData} setMarketData={setMarketData} />
      case 3:
        return <StepScope marketData={marketData} setMarketData={setMarketData} />
      case 4:
        return <Step4Catalogs marketData={marketData} setMarketData={setMarketData} />
      case 5:
        return <Step5Channels marketData={marketData} setMarketData={setMarketData} />
      case 6:
        return <Step6Workflows marketData={marketData} setMarketData={setMarketData} />
      case 7:
        return <Step3Attributes marketData={marketData} setMarketData={setMarketData} />
      case 8:
        return <Step2Users marketData={marketData} setMarketData={setMarketData} />
      case 9:
        return (
          <Step7Export
            marketData={marketData}
            currentStep={currentStep}
            onReset={handleReset}
          />
        )
      default:
        return null
    }
  }

  const completedCount = getCompletedStepCount(marketData)
  const readyCount = marketData.attributes.filter((a) => a.status === 'ready').length
  const blockerCount = marketData.attributes.filter((a) => a.status === 'blocker').length
  const reviewCount = marketData.attributes.filter((a) => a.status === 'review').length
  const unansweredCount = marketData.attributes.filter((a) => a.status === 'unanswered').length

  const savedLabel = saveFailed
    ? 'Not saving — browser storage unavailable'
    : lastSavedAt
      ? formatRelativeTime(lastSavedAt)
      : 'Saving…'

  return (
    <div className="min-h-screen" style={{ background: 'var(--canvas)' }}>
      {/* TOP NAV BAR */}
      <div
        className="py-4 px-6 flex flex-row items-center justify-between"
        style={{ background: 'var(--ink)' }}
      >
        <span className="text-white font-bold text-lg">PCM Market Onboarding Hub</span>
        <span className="text-white text-sm opacity-80">
          {marketData.marketName ? marketData.marketName : 'New Market'}
        </span>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* SIDEBAR */}
        <aside
          className="md:w-72 md:shrink-0 px-4 py-6"
          style={{ background: 'var(--ink)', color: 'rgba(255,255,255,0.85)' }}
        >
          {/* Step rows */}
          <nav className="space-y-1">
            {steps.map((step) => {
              const state = getStepCompletion(step.number, marketData)
              const isCurrent = step.number === currentStep
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => handlePillClick(step.number)}
                  className="w-full flex items-center justify-between text-left rounded pr-3 py-2 text-sm"
                  style={{
                    paddingLeft: 12,
                    borderLeft: isCurrent
                      ? '3px solid var(--accent)'
                      : '3px solid transparent',
                    background: isCurrent ? 'rgba(255,255,255,0.08)' : 'transparent',
                    color: isCurrent ? '#ffffff' : 'rgba(255,255,255,0.75)',
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  <span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        opacity: 0.6,
                        marginRight: 8,
                      }}
                    >
                      {String(step.number).padStart(2, '0')}
                    </span>
                    {step.label}
                  </span>
                  <CompletionMarker state={state} />
                </button>
              )
            })}
          </nav>

          {/* Hairline */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '16px 0' }} />

          {/* SAVED block */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.12em',
                opacity: 0.5,
              }}
            >
              SAVED
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                marginTop: 4,
                opacity: saveFailed ? 1 : 0.6,
                color: saveFailed ? 'var(--review)' : undefined,
              }}
            >
              {savedLabel}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                opacity: 0.4,
                marginTop: 8,
              }}
            >
              Data stored locally on this device only
            </div>
          </div>

          {/* Hairline */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '16px 0' }} />

          {/* READINESS rail */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.12em',
                opacity: 0.5,
              }}
            >
              READINESS
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                marginTop: 4,
                opacity: 0.7,
              }}
            >
              {completedCount}/{TOTAL_STEPS} sections complete
            </div>

            <div className="mt-3 space-y-1" style={{ fontSize: 12 }}>
              <ReadinessCount color="var(--ready)" label="Ready" count={readyCount} />
              <ReadinessCount color="var(--blocker)" label="Blockers" count={blockerCount} />
              <ReadinessCount color="var(--review)" label="Under review" count={reviewCount} />
              <ReadinessCount
                color="rgba(255,255,255,0.4)"
                label="Unanswered"
                count={unansweredCount}
              />
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="flex-1 min-w-0">
          <div className="max-w-5xl mx-auto px-6 py-8">{renderStep()}</div>

          {/* VALIDATION ERROR */}
          {validationError && (
            <div
              className="max-w-5xl mx-auto px-6 text-sm font-medium"
              style={{ color: 'var(--blocker)' }}
            >
              {validationError}
            </div>
          )}

          {/* BOTTOM ACTION BAR — hidden on the Export step */}
          {currentStep < 9 && (
            <div
              className="border-t sticky bottom-0"
              style={{ background: 'var(--panel)', borderColor: 'var(--line)' }}
            >
              <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between">
                <button
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className={`bg-gray-200 text-gray-700 px-6 py-2 rounded ${
                    currentStep === 1 ? 'opacity-40 cursor-not-allowed' : ''
                  }`}
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  className="text-white px-6 py-2 rounded"
                  style={{ background: 'var(--ink)' }}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function ReadinessCount({
  color,
  label,
  count,
}: {
  color: string
  label: string
  count: number
}) {
  return (
    <div className="flex items-center justify-between" style={{ opacity: 0.85 }}>
      <span className="flex items-center gap-2">
        <span
          style={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: 9999,
            background: color,
          }}
        />
        {label}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)' }}>{count}</span>
    </div>
  )
}
