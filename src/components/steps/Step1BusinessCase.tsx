'use client'

import type { MarketData } from '@/lib/types'
import SectionGuide from '@/components/SectionGuide'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

const CATEGORIES = [
  'Confectionery',
  'Dairy',
  'Beverages',
  'Nutrition & Health',
  'Pet Care',
  'Frozen',
  'Ambient Food',
  'Other',
]

const BUSINESS_DRIVERS = [
  'Content completeness for retail channel syndication',
  'eCopy creation and approval',
  'Digital asset distribution',
  'Retailer feed / channel publishing',
  'Internal product content portal',
  'Migration from legacy Salsify instance',
]

const SKU_COUNTS = ['Under 100', '100–500', '500–2,000', '2,000–10,000', 'Over 10,000']

const inputClass =
  'w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'
const headingClass =
  'text-lg font-bold text-[#1B2A4A] border-b pb-2 mb-4'

export default function Step1BusinessCase({ marketData, setMarketData }: Props) {
  function toggleCategory(category: string) {
    const exists = marketData.categories.includes(category)
    const categories = exists
      ? marketData.categories.filter((c) => c !== category)
      : [...marketData.categories, category]
    setMarketData({ ...marketData, categories })
  }

  function toggleDriver(driver: string) {
    const exists = marketData.businessDrivers.includes(driver)
    const businessDrivers = exists
      ? marketData.businessDrivers.filter((d) => d !== driver)
      : [...marketData.businessDrivers, driver]
    setMarketData({ ...marketData, businessDrivers })
  }

  return (
    <div className="space-y-8">
      <SectionGuide
        topicId="market-profile"
        title="Why we start with your market profile"
        summary="The answers here shape everything that follows. Whether your market is a net-new deployment or a migration from an existing Salsify instance changes which questions you get asked, what the risks are, and how long configuration takes. Your category mix and product volume determine how the data model is applied for you."
        points={[
          'Net-new markets start with a clean instance and no legacy to decommission.',
          'Migration markets carry existing workflows and channels — some will not carry over, and those need documenting.',
          'The SPOC is the single accountable decision-maker for this market. Requirements, UAT and go-live all need their sign-off.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Market Details */}
      <div className="bg-white rounded-lg border p-8">
        <h2 className={headingClass}>Market Details</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Market Name</label>
            <input
              type="text"
              className={inputClass}
              placeholder="e.g. South Africa"
              value={marketData.marketName}
              onChange={(e) => setMarketData({ ...marketData, marketName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
            <select
              className={inputClass}
              value={marketData.zone}
              onChange={(e) =>
                setMarketData({ ...marketData, zone: e.target.value as MarketData['zone'] })
              }
            >
              <option value="">Select zone</option>
              <option value="AOA">AOA</option>
              <option value="EUR">EUR</option>
              <option value="AMS">AMS</option>
              <option value="NA">NA</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Go-Live Target Date
            </label>
            <input
              type="date"
              className={inputClass}
              value={marketData.goLiveTarget}
              onChange={(e) => setMarketData({ ...marketData, goLiveTarget: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Market Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMarketData({ ...marketData, marketType: 'net-new' })}
                className={`text-left rounded-lg border p-4 transition ${
                  marketData.marketType === 'net-new'
                    ? 'border-[#7B2D8B] border-2 bg-purple-50'
                    : 'border'
                }`}
              >
                <div className="font-semibold text-[#1B2A4A]">Net-New</div>
                <div className="text-sm text-gray-500 mt-1">
                  First-time Salsify deployment for this market
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMarketData({ ...marketData, marketType: 'migration' })}
                className={`text-left rounded-lg border p-4 transition ${
                  marketData.marketType === 'migration'
                    ? 'border-[#7B2D8B] border-2 bg-purple-50'
                    : 'border'
                }`}
              >
                <div className="font-semibold text-[#1B2A4A]">Migration</div>
                <div className="text-sm text-gray-500 mt-1">
                  Moving from an existing Salsify instance
                </div>
              </button>
            </div>
            {marketData.marketType === 'migration' && (
              <div className="mt-4 bg-amber-50 border border-amber-300 rounded-lg p-4 text-sm text-amber-800">
                <span className="font-semibold">Migration note:</span> Up to 30% of legacy
                workflows and internal channels may not migrate to the new instance. Flag any
                business-critical legacy configurations for BA review.
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SPOC Name</label>
            <input
              type="text"
              className={inputClass}
              value={marketData.spocName}
              onChange={(e) => setMarketData({ ...marketData, spocName: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SPOC Email</label>
            <input
              type="email"
              className={inputClass}
              value={marketData.spocEmail}
              onChange={(e) => setMarketData({ ...marketData, spocEmail: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* What does this market sell? */}
      <div className="bg-white rounded-lg border p-8">
        <h2 className={headingClass}>What does this market sell?</h2>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Categories
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((category) => (
                <label key={category} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={marketData.categories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="accent-[#7B2D8B]"
                  />
                  {category}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estimated Active SKU Count
            </label>
            <select
              className={inputClass}
              value={marketData.skuCount}
              onChange={(e) => setMarketData({ ...marketData, skuCount: e.target.value })}
            >
              <option value="">Select range</option>
              {SKU_COUNTS.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Business Driver
            </label>
            <div className="space-y-2">
              {BUSINESS_DRIVERS.map((driver) => (
                <label key={driver} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={marketData.businessDrivers.includes(driver)}
                    onChange={() => toggleDriver(driver)}
                    className="accent-[#7B2D8B]"
                  />
                  {driver}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
