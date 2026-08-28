'use client'

import { useEffect } from 'react'
import type { MarketData, CatalogRequirement } from '@/lib/types'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

const DEFAULT_CATALOGS: CatalogRequirement[] = [
  {
    id: 'c1',
    name: 'Internal Sales Catalog',
    audience: 'Internal sales, distributors, buyers',
    useCase:
      'Your sales team needs to share product content with distributors or retail buyers without giving them Salsify access. Products are browsable by category with downloadable spec sheets.',
    secure: false,
    includeAssets: false,
    propertyScope: '',
    selected: false,
  },
  {
    id: 'c2',
    name: 'Agency / Partner Asset Portal',
    audience: 'Agencies, creative partners',
    useCase:
      'An external agency or creative partner needs access to approved product assets and pack specifications for campaign or packaging work. Assets can be downloaded directly from the catalog.',
    secure: false,
    includeAssets: false,
    propertyScope: '',
    selected: false,
  },
  {
    id: 'c3',
    name: 'Regional Content Portal',
    audience: 'Regional marketing, product teams',
    useCase:
      'Your regional team needs a single destination to view market-approved product content across all categories, updated automatically as data changes in Salsify.',
    secure: false,
    includeAssets: false,
    propertyScope: '',
    selected: false,
  },
  {
    id: 'c4',
    name: 'Custom / Other',
    audience: 'User-defined',
    useCase: 'Describe your specific catalog requirement below.',
    secure: false,
    includeAssets: false,
    propertyScope: '',
    selected: false,
  },
]

const inputClass =
  'w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
        checked ? 'bg-[#7B2D8B]' : 'bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

export default function Step4Catalogs({ marketData, setMarketData }: Props) {
  useEffect(() => {
    if (marketData.catalogs.length === 0) {
      setMarketData({ ...marketData, catalogs: DEFAULT_CATALOGS })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateCatalog(id: string, patch: Partial<CatalogRequirement>) {
    const catalogs = marketData.catalogs.map((c) => (c.id === id ? { ...c, ...patch } : c))
    setMarketData({ ...marketData, catalogs })
  }

  return (
    <div className="space-y-6">
      {/* Info box */}
      <div className="bg-blue-50 border-l-4 border-blue-400 rounded p-4 text-sm text-blue-800">
        A Salsify Catalog gives non-Salsify users browser access to a curated set of product
        content via a shared URL. It updates in real time and is pull-based — users access it on
        demand. Not all markets need a catalog. Select only what applies.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {marketData.catalogs.map((catalog) => (
          <div
            key={catalog.id}
            className={`bg-white rounded-lg border p-6 ${
              catalog.selected ? 'border-2 border-[#7B2D8B] bg-purple-50' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-bold text-[#1B2A4A]">{catalog.name}</h3>
              <button
                type="button"
                onClick={() => updateCatalog(catalog.id, { selected: !catalog.selected })}
                className={`shrink-0 rounded px-4 py-2 text-sm font-medium ${
                  catalog.selected
                    ? 'bg-[#7B2D8B] text-white'
                    : 'border text-gray-600'
                }`}
              >
                {catalog.selected ? 'Selected ✓' : 'Select'}
              </button>
            </div>

            <p className="text-sm text-gray-600 mt-2">{catalog.useCase}</p>

            <span className="inline-block mt-3 rounded bg-gray-100 text-gray-500 text-xs px-2 py-1">
              {catalog.audience}
            </span>

            {catalog.selected && (
              <div className="mt-4 space-y-4 border-t pt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Catalog Name
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={catalog.name}
                    onChange={(e) => updateCatalog(catalog.id, { name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Audience details
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={catalog.audience}
                    onChange={(e) => updateCatalog(catalog.id, { audience: e.target.value })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Secure access? (Password-protected URL)
                  </span>
                  <Toggle
                    checked={catalog.secure}
                    onChange={() => updateCatalog(catalog.id, { secure: !catalog.secure })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Include downloadable assets?
                  </span>
                  <Toggle
                    checked={catalog.includeAssets}
                    onChange={() =>
                      updateCatalog(catalog.id, { includeAssets: !catalog.includeAssets })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Property scope
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Which product data should be visible? e.g. Brand, GTIN, Pack Copy, Images"
                    value={catalog.propertyScope}
                    onChange={(e) =>
                      updateCatalog(catalog.id, { propertyScope: e.target.value })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="text-sm text-gray-400 italic">
        If no catalog is required for this market, leave all unselected and click Next.
      </p>
    </div>
  )
}
