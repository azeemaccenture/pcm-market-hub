'use client'

import { useEffect } from 'react'
import type { MarketData, ChannelRequirement } from '@/lib/types'
import { getDefaultChannels } from '@/lib/defaults'
import SectionGuide from '@/components/SectionGuide'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

const ACCENTS: Record<string, string> = {
  ch1: '#1B2A4A',
  ch2: '#FF9900',
  ch3: '#6B7280',
  ch4: '#059669',
  ch5: '#7B2D8B',
}

const USE_CASES: Record<string, string> = {
  ch1: 'You send product data to a local retailer, distributor, or internal team as an Excel or CSV file. The report validates content completeness before export. This is the standard channel type for most markets.',
  ch2: 'You sell through Amazon Vendor Central and push product content directly via the Selling Partner API. Requires Amazon authentication to be completed by the Nestlé market team before go-live.',
  ch3: 'You deliver product content to a retailer or third-party system via automated file transfer. Common for NIQ, data pools, or legacy retailer integrations.',
  ch4: 'You need to monitor content completeness internally before publishing externally. This validates products against your own mandatory properties and shows a readiness score per product.',
  ch5: 'Your approved eCopy content — marketing text, pack copy, ingredients narrative — needs to be published to a CMS such as Drupal after workflow approval. Salsify pushes content on workflow completion.',
}

const inputClass =
  'w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'

export default function Step5Channels({ marketData, setMarketData }: Props) {
  useEffect(() => {
    if (marketData.channels.length === 0) {
      setMarketData({ ...marketData, channels: getDefaultChannels() })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateChannel(id: string, patch: Partial<ChannelRequirement>) {
    const channels = marketData.channels.map((c) => (c.id === id ? { ...c, ...patch } : c))
    setMarketData({ ...marketData, channels })
  }

  function toggleChannel(channel: ChannelRequirement) {
    const nextSelected = !channel.selected
    const patch: Partial<ChannelRequirement> = { selected: nextSelected }
    if (nextSelected) {
      // Auto-set delivery method on selection where the spec requires it.
      if (channel.id === 'ch2') patch.deliveryMethod = 'API'
      if (channel.id === 'ch3') patch.deliveryMethod = 'Scheduled'
      if (channel.id === 'ch4') patch.deliveryMethod = 'Manual'
    }
    updateChannel(channel.id, patch)
  }

  function renderConfig(channel: ChannelRequirement) {
    switch (channel.id) {
      case 'ch1':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Retailer / Endpoint Name
              </label>
              <input
                type="text"
                className={inputClass}
                value={channel.endpointName}
                onChange={(e) => updateChannel(channel.id, { endpointName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">File Format</label>
              <select
                className={inputClass}
                value={channel.fileFormat}
                onChange={(e) => updateChannel(channel.id, { fileFormat: e.target.value })}
              >
                <option value="">Select</option>
                <option value="XLSX">XLSX</option>
                <option value="CSV">CSV</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Method
              </label>
              <select
                className={inputClass}
                value={channel.deliveryMethod}
                onChange={(e) =>
                  updateChannel(channel.id, {
                    deliveryMethod: e.target.value as ChannelRequirement['deliveryMethod'],
                  })
                }
              >
                <option value="">Select</option>
                <option value="Manual">Manual</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </div>
            {channel.deliveryMethod === 'Scheduled' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                <select
                  className={inputClass}
                  value={channel.frequency}
                  onChange={(e) => updateChannel(channel.id, { frequency: e.target.value })}
                >
                  <option value="">Select</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
            )}
          </div>
        )

      case 'ch2':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amazon Marketplace
              </label>
              <input
                type="text"
                className={inputClass}
                placeholder="e.g. amazon.de, amazon.co.za"
                value={channel.endpointName}
                onChange={(e) => updateChannel(channel.id, { endpointName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
              <select
                className={inputClass}
                value={channel.fileFormat}
                onChange={(e) => updateChannel(channel.id, { fileFormat: e.target.value })}
              >
                <option value="">Select</option>
                <option value="Vendor Central">Vendor Central</option>
                <option value="Seller Central">Seller Central</option>
              </select>
            </div>
            <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 text-sm text-amber-800">
              Amazon authentication must be completed by the Nestlé market team. This is a tracked
              go-live dependency — flag for BA.
            </div>
          </div>
        )

      case 'ch3':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Endpoint Name</label>
              <input
                type="text"
                className={inputClass}
                value={channel.endpointName}
                onChange={(e) => updateChannel(channel.id, { endpointName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Transfer Protocol
              </label>
              <select
                className={inputClass}
                value={channel.notes}
                onChange={(e) => updateChannel(channel.id, { notes: e.target.value })}
              >
                <option value="">Select</option>
                <option value="FTP">FTP</option>
                <option value="SFTP">SFTP</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">File Format</label>
              <select
                className={inputClass}
                value={channel.fileFormat}
                onChange={(e) => updateChannel(channel.id, { fileFormat: e.target.value })}
              >
                <option value="">Select</option>
                <option value="XLSX">XLSX</option>
                <option value="CSV">CSV</option>
                <option value="XML">XML</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
              <select
                className={inputClass}
                value={channel.frequency}
                onChange={(e) => updateChannel(channel.id, { frequency: e.target.value })}
              >
                <option value="">Select</option>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>
        )

      case 'ch4':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Report Name</label>
              <input
                type="text"
                className={inputClass}
                value={channel.endpointName}
                onChange={(e) => updateChannel(channel.id, { endpointName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Properties to validate
              </label>
              <input
                type="text"
                className={inputClass}
                placeholder="List key properties, e.g. Brand, GTIN, Hero Image, Pack Copy"
                value={channel.notes}
                onChange={(e) => updateChannel(channel.id, { notes: e.target.value })}
              />
            </div>
          </div>
        )

      case 'ch5':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CMS Platform</label>
              <select
                className={inputClass}
                value={
                  channel.endpointName === 'Drupal' || channel.endpointName === ''
                    ? channel.endpointName
                    : 'Other'
                }
                onChange={(e) => {
                  const val = e.target.value
                  updateChannel(channel.id, {
                    endpointName: val === 'Other' ? ' ' : val,
                  })
                }}
              >
                <option value="">Select</option>
                <option value="Drupal">Drupal</option>
                <option value="Other">Other</option>
              </select>
              {channel.endpointName !== 'Drupal' && channel.endpointName !== '' && (
                <input
                  type="text"
                  className={`${inputClass} mt-2`}
                  placeholder="Specify CMS platform"
                  value={channel.endpointName.trim()}
                  onChange={(e) =>
                    updateChannel(channel.id, { endpointName: e.target.value || ' ' })
                  }
                />
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Method
              </label>
              <select
                className={inputClass}
                value={channel.deliveryMethod === 'Scheduled' ? 'FTP' : channel.deliveryMethod}
                onChange={(e) => {
                  const val = e.target.value
                  updateChannel(channel.id, {
                    deliveryMethod: val === 'FTP' ? 'Scheduled' : 'API',
                  })
                }}
              >
                <option value="">Select</option>
                <option value="FTP">FTP</option>
                <option value="API">API</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trigger</label>
              <select
                className={inputClass}
                value={channel.notes}
                onChange={(e) => updateChannel(channel.id, { notes: e.target.value })}
              >
                <option value="">Select</option>
                <option value="Manual publish">Manual publish</option>
                <option value="Workflow completion">Workflow completion</option>
              </select>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <SectionGuide
        topicId="channels-config"
        title="Configuring the channels you selected"
        summary="Each channel needs an endpoint, a delivery method and a format. Where a retailer is involved, their documented requirements drive the mapping — we cannot configure a channel from an assumption about what a retailer wants."
        points={[
          'Standard file-based syndication connectors are in programme scope. Custom integrations require a change request.',
          'Amazon Direct Connection cannot go live until your market completes Vendor Central authentication.',
          'Scheduled delivery needs a frequency your team can actually support content for.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Info box */}
      <div className="bg-blue-50 border-l-4 border-blue-400 rounded p-4 text-sm text-blue-800">
        Channels push product content from Salsify to external systems. Select every channel type
        this market requires. Configuration details are needed for each.
      </div>

      <div className="space-y-4">
        {marketData.channels.map((channel) => (
          <div
            key={channel.id}
            className={`bg-white rounded-lg border overflow-hidden flex ${
              channel.selected ? 'border-2 border-[#7B2D8B] bg-purple-50' : ''
            }`}
          >
            <div
              className="w-1 shrink-0"
              style={{ backgroundColor: ACCENTS[channel.id] }}
            />
            <div className="flex-1 p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-bold text-[#1B2A4A]">{channel.channelType}</h3>
                <button
                  type="button"
                  onClick={() => toggleChannel(channel)}
                  className={`shrink-0 rounded px-4 py-2 text-sm font-medium ${
                    channel.selected
                      ? 'bg-[#7B2D8B] text-white'
                      : 'border text-gray-600'
                  }`}
                >
                  {channel.selected ? 'Selected ✓' : 'Select'}
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-2">{USE_CASES[channel.id]}</p>
              {channel.selected && (
                <div className="mt-4 border-t pt-4">{renderConfig(channel)}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
