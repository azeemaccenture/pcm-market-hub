'use client'

import { useEffect } from 'react'
import type { MarketData } from '@/lib/types'
import {
  getDefaultCatalogs,
  getDefaultChannels,
  getDefaultWorkflows,
} from '@/lib/defaults'
import SectionGuide from '@/components/SectionGuide'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

export default function StepScope({ marketData, setMarketData }: Props) {
  // Defensive seeding so the scope picker always has options to choose from.
  useEffect(() => {
    const patch: Partial<MarketData> = {}
    if (marketData.catalogs.length === 0) patch.catalogs = getDefaultCatalogs()
    if (marketData.channels.length === 0) patch.channels = getDefaultChannels()
    if (marketData.workflows.length === 0) patch.workflows = getDefaultWorkflows()
    if (Object.keys(patch).length > 0) {
      setMarketData({ ...marketData, ...patch })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleCatalog(id: string) {
    const catalogs = marketData.catalogs.map((c) =>
      c.id === id ? { ...c, selected: !c.selected } : c
    )
    setMarketData({ ...marketData, catalogs })
  }

  function toggleChannel(id: string) {
    const channels = marketData.channels.map((c) =>
      c.id === id ? { ...c, selected: !c.selected } : c
    )
    setMarketData({ ...marketData, channels })
  }

  function toggleWorkflow(id: string) {
    const workflows = marketData.workflows.map((w) =>
      w.id === id ? { ...w, selected: !w.selected } : w
    )
    setMarketData({ ...marketData, workflows })
  }

  const catalogCount = marketData.catalogs.filter((c) => c.selected).length
  const channelCount = marketData.channels.filter((c) => c.selected).length
  const workflowCount = marketData.workflows.filter((w) => w.selected).length

  return (
    <div className="space-y-6">
      <SectionGuide
        topicId="business-case"
        title="Your business case is a set of scenarios"
        summary="Rather than asking you to describe requirements in the abstract, this section asks which real situations apply to your market. Your selections here drive everything downstream: which attributes you need, what gets configured, and what gets tested. Select what is true today plus anything planned in the next six months."
        points={[
          'Selecting a scenario does not commit you to it — it means the programme team will scope it with you.',
          'Under-selecting is the bigger risk. An unselected scenario is not configured and not tested.',
          'You can come back and change these selections later. Answers you have already given elsewhere are preserved.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Info box */}
      <div className="bg-blue-50 border-l-4 border-blue-400 rounded p-4 text-sm text-blue-800">
        Choose which requirement families are in scope for this market. Select at least one
        catalog, channel, or workflow. You will configure the details of each in the next
        steps.
      </div>

      {/* Catalogs */}
      <SectionGuide
        topicId="catalogs-concept"
        title="What a Catalog is"
        summary="A Catalog gives people outside Salsify browser access to a curated set of product content through a shared link. They see only the products, content and digital assets you include, and any update you make in Salsify appears immediately. Catalogs can include downloadable product content spreadsheets and digital asset exports."
        points={[
          'Pull-based — people come to the catalog when they need something. Nothing is sent out.',
          'Recipients do not need a Salsify licence or login.',
          'Access can be restricted, so a catalog is not automatically public.',
          'Not every market needs one. If nobody outside Salsify needs to browse your content, skip it.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />
      <div className="bg-white rounded-lg border p-8">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h2 className="text-lg font-bold text-[#1B2A4A]">Catalogs</h2>
          <span className="text-sm text-gray-500">{catalogCount} selected</span>
        </div>
        <div className="space-y-2">
          {marketData.catalogs.map((c) => (
            <label key={c.id} className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={c.selected}
                onChange={() => toggleCatalog(c.id)}
                className="accent-[#7B2D8B]"
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      {/* Channels */}
      <SectionGuide
        topicId="channels-concept"
        title="What a Channel is"
        summary="A Channel validates your product content against an external requirement, transforms it to meet that requirement, and delivers it out. That destination might be a retailer, a data pool, or an internal system. Channels come in several forms: direct connections such as Amazon, custom readiness reports producing templated file exports, and internal readiness reports used purely to monitor completeness."
        points={[
          'Push-based — content leaves Salsify and goes somewhere.',
          'A channel validates before it delivers, so an incomplete product is held back rather than sent broken.',
          'Every channel needs its own attribute mappings. More channels means more configuration and more testing.',
          'An Internal Readiness Report delivers nothing externally — it exists to show you how complete your products are.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />
      <div className="bg-white rounded-lg border p-8">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h2 className="text-lg font-bold text-[#1B2A4A]">Channels</h2>
          <span className="text-sm text-gray-500">{channelCount} selected</span>
        </div>
        <div className="space-y-2">
          {marketData.channels.map((c) => (
            <label key={c.id} className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={c.selected}
                onChange={() => toggleChannel(c.id)}
                className="accent-[#7B2D8B]"
              />
              {c.channelType}
            </label>
          ))}
        </div>
      </div>

      {/* Workflows */}
      <SectionGuide
        topicId="workflows-concept"
        title="What a Workflow is"
        summary="A workflow is a sequence of tasks that moves a product through creation, review and approval. Tasks are assigned to Salsify roles rather than to named individuals, so the process keeps working when people change jobs. Workflows are what stop unapproved content reaching a retailer."
        points={[
          'Assigned to roles, not people. Your market needs to agree which role owns each task.',
          'The programme provides a standard set of workflow templates. Market-specific variations beyond the global template need a formal change request.',
          'Do not design a workflow from scratch here — pick the business scenario and the configuration team builds to it.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />
      <div className="bg-white rounded-lg border p-8">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h2 className="text-lg font-bold text-[#1B2A4A]">Workflows</h2>
          <span className="text-sm text-gray-500">{workflowCount} selected</span>
        </div>
        <div className="space-y-2">
          {marketData.workflows.map((w) => (
            <label key={w.id} className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={w.selected}
                onChange={() => toggleWorkflow(w.id)}
                className="accent-[#7B2D8B]"
              />
              {w.workflowName}
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
