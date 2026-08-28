'use client'

import { useState } from 'react'
import type { MarketData } from '@/lib/types'
import { createEmptyMarketData } from '@/lib/defaults'
import Step1BusinessCase from '@/components/steps/Step1BusinessCase'
import Step2Users from '@/components/steps/Step2Users'
import Step3Attributes from '@/components/steps/Step3Attributes'
import Step4Catalogs from '@/components/steps/Step4Catalogs'
import Step5Channels from '@/components/steps/Step5Channels'
import Step6Workflows from '@/components/steps/Step6Workflows'
import Step7Export from '@/components/steps/Step7Export'

const steps = [
  { number: 1, label: 'Business Case' },
  { number: 2, label: 'Users & Accounts' },
  { number: 3, label: 'Attributes' },
  { number: 4, label: 'Catalogs' },
  { number: 5, label: 'Channels' },
  { number: 6, label: 'Workflows' },
  { number: 7, label: 'Export' },
]

export default function WizardShell() {
  const [currentStep, setCurrentStep] = useState(1)
  const [highestStepReached, setHighestStepReached] = useState(1)
  const [marketData, setMarketData] = useState<MarketData>(createEmptyMarketData())
  const [validationError, setValidationError] = useState('')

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
    if (currentStep === 2) {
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
    const nextStep = currentStep + 1
    setHighestStepReached(Math.max(highestStepReached, nextStep))
    setCurrentStep(nextStep)
  }

  function handleReset() {
    setMarketData(createEmptyMarketData())
    setCurrentStep(1)
    setHighestStepReached(1)
    setValidationError('')
  }

  function handlePillClick(stepNumber: number) {
    if (stepNumber > highestStepReached) return
    setValidationError('')
    setCurrentStep(stepNumber)
  }

  function renderStep() {
    switch (currentStep) {
      case 1:
        return <Step1BusinessCase marketData={marketData} setMarketData={setMarketData} />
      case 2:
        return <Step2Users marketData={marketData} setMarketData={setMarketData} />
      case 3:
        return <Step3Attributes marketData={marketData} setMarketData={setMarketData} />
      case 4:
        return <Step4Catalogs marketData={marketData} setMarketData={setMarketData} />
      case 5:
        return <Step5Channels marketData={marketData} setMarketData={setMarketData} />
      case 6:
        return <Step6Workflows marketData={marketData} setMarketData={setMarketData} />
      case 7:
        return <Step7Export marketData={marketData} onReset={handleReset} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* TOP NAV BAR */}
      <div className="bg-[#1B2A4A] py-4 px-6 flex flex-row items-center justify-between">
        <span className="text-white font-bold text-lg">PCM Market Onboarding Hub</span>
        <span className="text-white text-sm opacity-80">
          {marketData.marketName ? marketData.marketName : 'New Market'}
        </span>
      </div>

      {/* STEP PROGRESS BAR */}
      <div className="bg-white border-b py-3 px-6 flex flex-row gap-2 overflow-x-auto">
        {steps.map((step) => {
          let pillClass = 'bg-gray-200 text-gray-500'
          if (step.number === currentStep) {
            pillClass = 'bg-[#1B2A4A] text-white font-semibold'
          } else if (step.number < currentStep) {
            pillClass = 'bg-[#7B2D8B] text-white'
          }
          const reachable = step.number <= highestStepReached
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => handlePillClick(step.number)}
              disabled={!reachable}
              className={`rounded px-4 py-2 text-sm whitespace-nowrap ${pillClass} ${
                reachable ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              {step.number + '. ' + step.label}
            </button>
          )
        })}
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="max-w-6xl mx-auto px-6 py-8">{renderStep()}</div>

      {/* VALIDATION ERROR */}
      {validationError && (
        <div className="max-w-6xl mx-auto px-6 text-red-600 text-sm font-medium">
          {validationError}
        </div>
      )}

      {/* BOTTOM ACTION BAR — hidden on step 7 (Export handles its own actions) */}
      {currentStep < 7 && (
        <div className="bg-white border-t sticky bottom-0">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between">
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
              className="bg-[#1B2A4A] text-white px-6 py-2 rounded"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
