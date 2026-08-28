'use client'

import { useState } from 'react'
import type { MarketData } from '@/lib/types'
import { generateMarketExcel } from '@/lib/excelExport'
import { exportProgressFile } from '@/lib/persistence'
import { TRAINING_CONTACT } from '@/lib/constants'

interface Props {
  marketData: MarketData
  currentStep: number
  onReset: () => void
}

const TAB_CONTENTS: { name: string; desc: string }[] = [
  { name: 'Summary', desc: 'Market overview and requirement counts' },
  {
    name: 'User Provisioning',
    desc: 'Ready to send to IT MSE for Salsify account setup',
  },
  {
    name: 'Attribute Gap Analysis',
    desc: 'Every attribute with status and action required',
  },
  { name: 'Catalog Config', desc: 'Configuration spec for each selected catalog' },
  { name: 'Channel Config', desc: 'Configuration spec for each selected channel' },
  { name: 'Workflow Config', desc: 'Task ownership and SLAs per workflow' },
  { name: 'UAT Test Outline', desc: 'Phase 1 and Phase 2 scenarios, pre-populated' },
  {
    name: 'Go-Live Checklist',
    desc: 'Standard checklist with market-specific items added',
  },
]

export default function Step7Export({ marketData, currentStep, onReset }: Props) {
  const blockers = marketData.attributes.filter((a) => a.status === 'blocker')
  const readyCount = marketData.attributes.filter((a) => a.status === 'ready').length
  const reviewCount = marketData.attributes.filter((a) => a.status === 'review').length
  const unansweredCount = marketData.attributes.filter(
    (a) => a.status === 'unanswered'
  ).length
  const selectedCatalogs = marketData.catalogs.filter((c) => c.selected)
  const selectedChannels = marketData.channels.filter((c) => c.selected)
  const selectedWorkflows = marketData.workflows.filter((w) => w.selected)
  const today = new Date().toISOString().split('T')[0]
  const safeName = (marketData.marketName || 'Market').replace(/[^a-zA-Z0-9]+/g, '-')
  const trainingRequests = marketData.trainingRequests
  const [copied, setCopied] = useState(false)

  function handleCopySummary() {
    const lines = [
      `Training requests — ${marketData.marketName} (${marketData.zone})`,
      `Raised via PCM Market Onboarding Hub, ${today}`,
      '',
      ...trainingRequests.map((r) => '- ' + r.topicTitle + (r.note ? ' — ' + r.note : '')),
    ]
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const stats = [
    { value: marketData.users.length, label: 'Users added' },
    { value: marketData.attributes.length, label: 'Attributes reviewed' },
    { value: selectedCatalogs.length, label: 'Catalogs required' },
    { value: selectedChannels.length, label: 'Channels required' },
    { value: selectedWorkflows.length, label: 'Workflows required' },
  ]

  return (
    <div className="space-y-8">
      {/* SECTION 1 — Requirements Summary */}
      <div className="bg-white rounded-lg border p-8">
        <h2 className="text-xl font-bold text-[#1B2A4A] border-b pb-2 mb-4">
          Requirements Summary — {marketData.marketName || 'New Market'}
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white border rounded-lg p-4 text-center">
              <div className="text-3xl font-bold text-[#1B2A4A]">{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Attribute status strip */}
        <div className="flex flex-wrap gap-2 mt-6">
          <span className="inline-block rounded px-3 py-1 text-sm font-medium bg-green-100 text-green-700">
            {readyCount} Ready
          </span>
          <span className="inline-block rounded px-3 py-1 text-sm font-medium bg-red-100 text-red-700">
            {blockers.length} Blockers
          </span>
          <span className="inline-block rounded px-3 py-1 text-sm font-medium bg-amber-100 text-amber-700">
            {reviewCount} Under Review
          </span>
          <span className="inline-block rounded px-3 py-1 text-sm font-medium bg-gray-100 text-gray-500">
            {unansweredCount} Unanswered
          </span>
        </div>
      </div>

      {/* SECTION 2 — Blockers */}
      {blockers.length > 0 ? (
        <div className="bg-red-50 border-l-4 border-red-500 rounded p-6">
          <h3 className="font-semibold text-red-800 mb-3">
            Open Blockers — Must resolve before go-live
          </h3>
          <ul className="space-y-1 text-sm text-red-700">
            {blockers.map((b) => (
              <li key={b.id}>
                • {b.attributeName || 'Unnamed attribute'} — Current location:{' '}
                {b.currentLocation || 'Not specified'} — Owner:{' '}
                {b.dataOwner || 'Not assigned'}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="bg-green-50 border-l-4 border-green-500 rounded p-6 text-sm text-green-800 font-medium">
          ✓ No blockers. All mandatory attributes are accounted for.
        </div>
      )}

      {/* SECTION 3 — What's in your export */}
      <div className="bg-white rounded-lg border p-8">
        <h3 className="text-lg font-bold text-[#1B2A4A] border-b pb-2 mb-4">
          Your Excel workbook contains 8 tabs
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
          {TAB_CONTENTS.map((tab) => (
            <li key={tab.name}>
              <span className="font-semibold text-[#1B2A4A]">{tab.name}</span> — {tab.desc}
            </li>
          ))}
        </ol>
      </div>

      {/* Training requests — only rendered when there are any */}
      {trainingRequests.length > 0 && (
        <div className="bg-white rounded-lg border p-8">
          <h3
            style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600 }}
            className="text-[#1B2A4A]"
          >
            Training requests
          </h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }} className="mt-1">
            Your market has requested training on {trainingRequests.length} topic(s). These are
            included in your export for {TRAINING_CONTACT}.
          </p>

          <ul className="mt-4 divide-y">
            {trainingRequests.map((r) => (
              <li key={r.topicId} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <div style={{ fontSize: 14, color: 'var(--text)' }}>{r.topicTitle}</div>
                  {r.note && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }} className="mt-1">
                      {r.note}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                  }}
                  className="shrink-0"
                >
                  {r.requestedAt.split('T')[0]}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded px-4 py-2 text-sm"
              style={{ border: '1px solid var(--line)', color: 'var(--text)' }}
            >
              Copy request summary
            </button>
            {copied && (
              <span style={{ color: 'var(--ready)', fontSize: 13 }}>Copied</span>
            )}
          </div>
        </div>
      )}

      {/* SECTION 4 — Save your progress + Download */}
      <div className="bg-white rounded-lg border p-8">
        <h3 className="text-lg font-bold text-[#1B2A4A] border-b pb-2 mb-4">
          Save your progress
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Your work saves automatically in this browser. Download a progress file if you need
          to continue on another machine, or hand this over to a colleague.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => exportProgressFile(marketData, currentStep)}
            className="w-full border text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50"
          >
            Download progress file (.json)
          </button>
          <button
            type="button"
            onClick={() => generateMarketExcel(marketData)}
            className="w-full bg-[#1B2A4A] text-white py-3 rounded-lg font-semibold hover:opacity-90"
          >
            Download Excel workbook
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          The progress file reopens in this tool. The Excel workbook is the deliverable for the
          programme team.
        </p>
        <p className="text-sm text-gray-500 mt-4 text-center">
          File: {safeName}-PCM-Requirements-{today}.xlsx
        </p>
      </div>

      {/* SECTION 5 — Reset */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onReset}
          className="border text-gray-600 px-4 py-2 rounded text-sm"
        >
          Start a new market →
        </button>
      </div>
    </div>
  )
}
