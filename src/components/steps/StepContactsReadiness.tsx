'use client'

import { useEffect } from 'react'
import type { MarketData, Contact, ReadinessStatus } from '@/lib/types'
import {
  getDefaultContacts,
  getDefaultAcknowledgements,
  getDefaultDataReadiness,
} from '@/lib/defaults'
import SectionGuide from '@/components/SectionGuide'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

const inputClass =
  'w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'
const headingClass = 'text-lg font-bold text-[#1B2A4A] border-b pb-2 mb-4'

const READINESS_OPTIONS: { value: Exclude<ReadinessStatus, ''>; label: string; cls: string }[] = [
  { value: 'ready', label: 'Ready', cls: 'bg-green-600 text-white' },
  { value: 'partial', label: 'Partial', cls: 'bg-amber-500 text-white' },
  { value: 'gap', label: 'Gap', cls: 'bg-red-600 text-white' },
]

export default function StepContactsReadiness({ marketData, setMarketData }: Props) {
  // Defensive seeding for older saved states that may carry empty arrays.
  useEffect(() => {
    const patch: Partial<MarketData> = {}
    if (marketData.contacts.length === 0) patch.contacts = getDefaultContacts()
    if (marketData.acknowledgements.length === 0)
      patch.acknowledgements = getDefaultAcknowledgements()
    if (marketData.dataReadiness.length === 0)
      patch.dataReadiness = getDefaultDataReadiness()
    if (Object.keys(patch).length > 0) {
      setMarketData({ ...marketData, ...patch })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateContact(id: string, patch: Partial<Contact>) {
    const contacts = marketData.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c))
    setMarketData({ ...marketData, contacts })
  }

  function addContact() {
    const newContact: Contact = {
      id: 'contact-' + Date.now(),
      role: '',
      personName: '',
      email: '',
      required: false,
    }
    setMarketData({ ...marketData, contacts: [...marketData.contacts, newContact] })
  }

  function removeContact(id: string) {
    setMarketData({
      ...marketData,
      contacts: marketData.contacts.filter((c) => c.id !== id),
    })
  }

  function toggleAck(id: string) {
    const acknowledgements = marketData.acknowledgements.map((a) =>
      a.id === id ? { ...a, confirmed: !a.confirmed } : a
    )
    setMarketData({ ...marketData, acknowledgements })
  }

  function setReadinessStatus(id: string, status: ReadinessStatus) {
    const dataReadiness = marketData.dataReadiness.map((d) =>
      d.id === id ? { ...d, status } : d
    )
    setMarketData({ ...marketData, dataReadiness })
  }

  function toggleApplicable(id: string) {
    const dataReadiness = marketData.dataReadiness.map((d) =>
      d.id === id
        ? { ...d, applicable: !d.applicable, status: !d.applicable ? d.status : ('' as ReadinessStatus) }
        : d
    )
    setMarketData({ ...marketData, dataReadiness })
  }

  const confirmedAcks = marketData.acknowledgements.filter((a) => a.confirmed).length
  const isCustom = (c: Contact) => c.id.startsWith('contact-')

  return (
    <div className="space-y-8">
      <SectionGuide
        topicId="readiness-contacts"
        title="Why we need named people, not team names"
        summary="Every stage of onboarding depends on a specific person being available at a specific time. Naming them now is the difference between a UAT window that runs and one that slips. A team name cannot test a workflow or sign off a go-live."
        points={[
          'Two testers minimum — one person cannot validate that role-based permissions actually restrict what they should.',
          'The attribute data owner is the single most important name on this list. Missing attribute data is the most common cause of go-live delay.',
          'If a role genuinely does not apply to your market, mark it not applicable rather than leaving it blank.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Contacts */}
      <div className="bg-white rounded-lg border p-8">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h2 className="text-lg font-bold text-[#1B2A4A]">Programme Contacts</h2>
          <button
            type="button"
            onClick={addContact}
            className="bg-[#1B2A4A] text-white px-4 py-2 rounded text-sm"
          >
            Add Contact
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Required roles must be named before this section is complete.
        </p>
        <div className="space-y-3">
          {marketData.contacts.map((contact) => (
            <div
              key={contact.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
            >
              <div className="md:col-span-3">
                {isCustom(contact) ? (
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Role"
                    value={contact.role}
                    onChange={(e) => updateContact(contact.id, { role: e.target.value })}
                  />
                ) : (
                  <div className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    {contact.role}
                    {contact.required && (
                      <span className="inline-block rounded bg-red-100 text-red-700 text-xs px-2 py-0.5">
                        Required
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Person name"
                  value={contact.personName}
                  onChange={(e) => updateContact(contact.id, { personName: e.target.value })}
                />
              </div>
              <div className="md:col-span-5">
                <input
                  type="email"
                  className={inputClass}
                  placeholder="Email address"
                  value={contact.email}
                  onChange={(e) => updateContact(contact.id, { email: e.target.value })}
                />
              </div>
              <div className="md:col-span-1 flex justify-end">
                {isCustom(contact) && (
                  <button
                    type="button"
                    onClick={() => removeContact(contact.id)}
                    className="text-red-600 text-lg font-bold px-2"
                    aria-label="Remove contact"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Acknowledgements */}
      <SectionGuide
        topicId="foundational-concepts"
        title="The concepts your team will work with daily"
        summary="Salsify has a small number of core concepts that determine what is and is not possible. Most requirements problems trace back to one of them being misunderstood — a market asking for a catalog when they need a channel, or expecting to edit an attribute that is controlled upstream. Read each one, then confirm."
        points={[
          'Each item expands to a short explanation. The confirm control unlocks once you have read it.',
          'Confirming means your market team understands the concept, not just that you personally have read it.',
          'If any of these are unclear, request training here rather than confirming.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />
      <div className="bg-white rounded-lg border p-8">
        <h2 className={headingClass}>Programme Acknowledgements</h2>
        <p className="text-sm text-gray-500 mb-4">
          {confirmedAcks} of {marketData.acknowledgements.length} confirmed. All must be
          confirmed to complete this section.
        </p>
        <div className="space-y-3">
          {marketData.acknowledgements.map((ack) => (
            <label key={ack.id} className="flex items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={ack.confirmed}
                onChange={() => toggleAck(ack.id)}
                className="mt-1 accent-[#7B2D8B]"
              />
              <span>{ack.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Data Readiness */}
      <SectionGuide
        topicId="data-readiness"
        title="Where your market stands today"
        summary="This section is about honesty, not performance. A gap identified now costs a conversation. The same gap found during UAT costs a delayed go-live. Nothing here blocks you from continuing — every item you cannot confirm becomes a tracked readiness gap with an owner and a date."
        points={[
          'Data quality remediation in upstream systems sits outside programme scope. Product data is assumed cleansed before load.',
          'Missing or unresolvable image URLs are one of the most common channel readiness failures at go-live.',
          'Tester availability across both UAT phases matters — Phase 2 cannot be compressed if Phase 1 finds defects.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />
      <div className="bg-white rounded-lg border p-8">
        <h2 className={headingClass}>Data Readiness</h2>
        <p className="text-sm text-gray-500 mb-4">
          Mark each item. Set anything that does not apply to this market as N/A.
        </p>
        <div className="space-y-3">
          {marketData.dataReadiness.map((item) => (
            <div
              key={item.id}
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b pb-3"
            >
              <span
                className={`text-sm ${
                  item.applicable ? 'text-gray-700' : 'text-gray-400 line-through'
                }`}
              >
                {item.label}
              </span>
              <div className="flex items-center gap-1">
                {READINESS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={!item.applicable}
                    onClick={() => setReadinessStatus(item.id, opt.value)}
                    className={`rounded px-3 py-1 text-xs font-medium ${
                      item.applicable && item.status === opt.value
                        ? opt.cls
                        : 'border text-gray-600'
                    } ${!item.applicable ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    {opt.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => toggleApplicable(item.id)}
                  className={`rounded px-3 py-1 text-xs font-medium ${
                    !item.applicable ? 'bg-gray-500 text-white' : 'border text-gray-600'
                  }`}
                >
                  N/A
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
