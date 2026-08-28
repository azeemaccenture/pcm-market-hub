'use client'

import { useEffect } from 'react'
import type { MarketData, Attribute } from '@/lib/types'
import { getDefaultAttributes } from '@/lib/defaults'
import SectionGuide from '@/components/SectionGuide'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

const LOCATIONS: Attribute['currentLocation'][] = ['SAP', 'Excel', 'Manual', 'Agency', 'Unknown']

const inputClass =
  'w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'

function StatusBadge({ status }: { status: Attribute['status'] }) {
  if (status === 'ready') {
    return (
      <span className="inline-block rounded px-2 py-1 text-xs font-medium bg-green-100 text-green-700">
        Ready
      </span>
    )
  }
  if (status === 'blocker') {
    return (
      <span className="inline-block rounded px-2 py-1 text-xs font-medium bg-red-100 text-red-700">
        BLOCKER
      </span>
    )
  }
  if (status === 'review') {
    return (
      <span className="inline-block rounded px-2 py-1 text-xs font-medium bg-amber-100 text-amber-700">
        Review
      </span>
    )
  }
  return (
    <span className="inline-block rounded px-2 py-1 text-xs font-medium bg-gray-100 text-gray-500">
      Unanswered
    </span>
  )
}

export default function Step3Attributes({ marketData, setMarketData }: Props) {
  useEffect(() => {
    if (marketData.attributes.length === 0) {
      setMarketData({ ...marketData, attributes: getDefaultAttributes() })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateAttribute(id: string, patch: Partial<Attribute>) {
    const attributes = marketData.attributes.map((a) =>
      a.id === id ? { ...a, ...patch } : a
    )
    setMarketData({ ...marketData, attributes })
  }

  function setExists(attr: Attribute, exists: boolean) {
    if (exists) {
      updateAttribute(attr.id, { existsInSalsify: true, status: 'ready' })
    } else {
      updateAttribute(attr.id, {
        existsInSalsify: false,
        status: attr.mandatory ? 'blocker' : 'review',
      })
    }
  }

  function addCustomAttribute() {
    const newAttr: Attribute = {
      id: 'custom-' + Date.now(),
      attributeName: '',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: false,
      pdhControlled: false,
      status: 'unanswered',
    }
    setMarketData({ ...marketData, attributes: [...marketData.attributes, newAttr] })
  }

  const isCustom = (attr: Attribute) => attr.id.startsWith('custom-')

  const readyCount = marketData.attributes.filter((a) => a.status === 'ready').length
  const blockerCount = marketData.attributes.filter((a) => a.status === 'blocker').length
  const reviewCount = marketData.attributes.filter((a) => a.status === 'review').length
  const unansweredCount = marketData.attributes.filter((a) => a.status === 'unanswered').length
  const blockers = marketData.attributes.filter((a) => a.status === 'blocker')

  return (
    <div className="space-y-6">
      <SectionGuide
        topicId="attributes-concept"
        title="Why attributes are the go-live gate"
        summary="An attribute is a piece of product information. Some come from PDH and are the global source of truth — those are read-only in Salsify and cannot be edited locally. The rest your market is responsible for. If a mandatory attribute does not exist in the instance, or exists but nobody owns populating it, your market cannot go live. That is what a blocker means here."
        points={[
          'The list below is generated from your Step 03 selections. Choosing Amazon or an eCopy workflow adds the attributes those require.',
          'PDH-controlled attributes are read-only by design. A wrong value must be corrected upstream in PDH, not in Salsify.',
          'For anything that does not exist yet, we need to know where the data currently sits and who will populate it.',
          'Some attributes are only required conditionally — mandatory for one category and optional for another.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Alert */}
      <div className="bg-red-50 border-l-4 border-red-400 rounded p-4 text-sm text-red-800">
        <span className="font-semibold">Attributes are the go-live gate.</span> Any mandatory
        attribute that does not exist in this Salsify instance is a BLOCKER. All blockers must be
        resolved — with a named data owner and source location — before configuration can begin.
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border p-6 overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Attribute Name</th>
              <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">PDH-Controlled</th>
              <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Mandatory</th>
              <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Exists in Instance?</th>
              <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">If No — Where?</th>
              <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Data Owner</th>
              <th className="py-2 font-semibold text-[#1B2A4A]">Status</th>
            </tr>
          </thead>
          <tbody>
            {marketData.attributes.map((attr) => (
              <tr key={attr.id} className="border-b align-middle">
                {/* Attribute Name */}
                <td className="py-2 pr-3">
                  {isCustom(attr) ? (
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="Attribute name"
                      value={attr.attributeName}
                      onChange={(e) =>
                        updateAttribute(attr.id, { attributeName: e.target.value })
                      }
                    />
                  ) : (
                    <span className="font-medium">{attr.attributeName}</span>
                  )}
                </td>

                {/* PDH-Controlled */}
                <td className="py-2 pr-3">{attr.pdhControlled ? 'Yes' : 'No'}</td>

                {/* Mandatory */}
                <td className="py-2 pr-3">
                  {isCustom(attr) ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateAttribute(attr.id, { mandatory: !attr.mandatory })
                      }
                      className={`rounded px-3 py-1 text-xs font-medium ${
                        attr.mandatory
                          ? 'bg-[#1B2A4A] text-white'
                          : 'border text-gray-600'
                      }`}
                    >
                      {attr.mandatory ? 'Yes' : 'No'}
                    </button>
                  ) : attr.mandatory ? (
                    'Yes'
                  ) : (
                    'No'
                  )}
                </td>

                {/* Exists in Instance? */}
                <td className="py-2 pr-3">
                  {attr.pdhControlled ? (
                    <span className="inline-block rounded px-2 py-1 text-xs font-medium bg-gray-100 text-gray-500">
                      PDH Sourced — Read Only
                    </span>
                  ) : (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setExists(attr, true)}
                        className={`rounded px-3 py-1 text-xs font-medium ${
                          attr.existsInSalsify === true
                            ? 'bg-[#1B2A4A] text-white'
                            : 'border text-gray-600'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setExists(attr, false)}
                        className={`rounded px-3 py-1 text-xs font-medium ${
                          attr.existsInSalsify === false
                            ? 'bg-red-600 text-white'
                            : 'border text-gray-600'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  )}
                </td>

                {/* If No — Where? */}
                <td className="py-2 pr-3">
                  {attr.pdhControlled ? (
                    '—'
                  ) : attr.existsInSalsify === false ? (
                    <select
                      className={inputClass}
                      value={attr.currentLocation}
                      onChange={(e) =>
                        updateAttribute(attr.id, {
                          currentLocation: e.target.value as Attribute['currentLocation'],
                        })
                      }
                    >
                      <option value="">Select</option>
                      {LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  ) : (
                    '—'
                  )}
                </td>

                {/* Data Owner */}
                <td className="py-2 pr-3">
                  {attr.pdhControlled ? (
                    'PDH (auto-sourced)'
                  ) : attr.existsInSalsify === false ? (
                    <input
                      type="text"
                      className={inputClass}
                      value={attr.dataOwner}
                      onChange={(e) => updateAttribute(attr.id, { dataOwner: e.target.value })}
                    />
                  ) : (
                    '—'
                  )}
                </td>

                {/* Status */}
                <td className="py-2">
                  {attr.pdhControlled ? (
                    <span className="inline-block rounded px-2 py-1 text-xs font-medium bg-green-100 text-green-700">
                      PDH Sourced
                    </span>
                  ) : (
                    <StatusBadge status={attr.status} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4">
          <button
            type="button"
            onClick={addCustomAttribute}
            className="bg-[#1B2A4A] text-white px-4 py-2 rounded text-sm"
          >
            Add Custom Attribute
          </button>
        </div>
      </div>

      {/* Summary bar */}
      <div className="bg-white rounded-lg border p-4 text-sm font-medium text-gray-700">
        {readyCount} Ready | {blockerCount} Blockers | {reviewCount} Under Review |{' '}
        {unansweredCount} Unanswered
      </div>

      {/* Blockers box */}
      {blockers.length > 0 && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4">
          <h3 className="font-semibold text-red-800 mb-2">
            Open Blockers — Must resolve before go-live
          </h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
            {blockers.map((b) => (
              <li key={b.id}>
                {b.attributeName || 'Unnamed attribute'} — Current location:{' '}
                {b.currentLocation || 'Not specified'} — Owner: {b.dataOwner || 'Not assigned'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
