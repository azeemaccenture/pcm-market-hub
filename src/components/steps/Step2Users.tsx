'use client'

import { useState } from 'react'
import type { MarketData, User, SalsifyRole } from '@/lib/types'
import SectionGuide from '@/components/SectionGuide'

interface Props {
  marketData: MarketData
  setMarketData: (data: MarketData) => void
}

const SALSIFY_ROLES: SalsifyRole[] = [
  'Internal Content Creator',
  'Publication Specialist',
  'Channel Specialist',
  'Product Information Lead',
  'Project Configurator',
  'Regional Admin',
  'Viewer',
]

const ROLE_GUIDE: { role: string; can: string; user: string }[] = [
  {
    role: 'Internal Content Creator',
    can: 'Add and edit product content and digital assets',
    user: 'Local market content editor',
  },
  {
    role: 'Publication Specialist',
    can: 'Manage channel publishing and syndication',
    user: 'Channel manager',
  },
  {
    role: 'Channel Specialist',
    can: 'Configure and manage channel settings',
    user: 'Technical channel owner',
  },
  {
    role: 'Product Information Lead',
    can: 'Oversee data quality and approve content',
    user: 'Category or brand manager',
  },
  {
    role: 'Project Configurator',
    can: 'Build workflows, properties, and configuration',
    user: 'Accenture BA / power user',
  },
  {
    role: 'Regional Admin',
    can: 'Full admin access for the regional instance',
    user: 'IT MSE / programme lead',
  },
  {
    role: 'Viewer',
    can: 'Read-only access to product records and content',
    user: 'Sales, distributors, external stakeholders',
  },
]

const inputClass =
  'w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'

export default function Step2Users({ marketData, setMarketData }: Props) {
  const [showGuide, setShowGuide] = useState(false)

  function addUser() {
    const newUser: User = {
      id: Date.now().toString(),
      name: '',
      email: '',
      businessRole: '',
      salsifyRole: 'Internal Content Creator',
      ssoEnabled: true,
    }
    setMarketData({ ...marketData, users: [...marketData.users, newUser] })
  }

  function updateUser(id: string, patch: Partial<User>) {
    const users = marketData.users.map((u) => (u.id === id ? { ...u, ...patch } : u))
    setMarketData({ ...marketData, users })
  }

  function removeUser(id: string) {
    setMarketData({ ...marketData, users: marketData.users.filter((u) => u.id !== id) })
  }

  const hasRegionalAdmin = marketData.users.some((u) => u.salsifyRole === 'Regional Admin')

  return (
    <div className="space-y-8">
      <SectionGuide
        topicId="users-roles"
        title="How Salsify access works"
        summary="Access is granted through a fixed set of Salsify roles. Each role determines what a person can see and do, and roles cannot be partially customised for an individual market. Map each person to the role that matches what they actually need to do — not the most senior role available."
        points={[
          'Every market needs at least one Regional Admin for instance setup.',
          'Viewer access is read-only and is the right choice for stakeholders who only need visibility.',
          'Single sign-on means users are invited on your market domain rather than given separate credentials.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Role guide */}
      <div className="bg-white rounded-lg border p-6">
        <button
          type="button"
          onClick={() => setShowGuide(!showGuide)}
          className="text-sm font-semibold text-[#1B2A4A]"
        >
          {showGuide ? '▼ Hide Role Guide' : '▶ View Salsify Role Guide'}
        </button>
        {showGuide && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-4 font-semibold text-[#1B2A4A]">Role</th>
                  <th className="py-2 pr-4 font-semibold text-[#1B2A4A]">What they can do</th>
                  <th className="py-2 font-semibold text-[#1B2A4A]">Typical user</th>
                </tr>
              </thead>
              <tbody>
                {ROLE_GUIDE.map((row) => (
                  <tr key={row.role} className="border-b">
                    <td className="py-2 pr-4 font-medium">{row.role}</td>
                    <td className="py-2 pr-4 text-gray-600">{row.can}</td>
                    <td className="py-2 text-gray-600">{row.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Users */}
      <div className="bg-white rounded-lg border p-8">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h2 className="text-lg font-bold text-[#1B2A4A]">Users</h2>
          <button
            type="button"
            onClick={addUser}
            className="bg-[#1B2A4A] text-white px-4 py-2 rounded text-sm"
          >
            Add User
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Full Name</th>
                <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Email Address</th>
                <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Business Role</th>
                <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Salsify Role</th>
                <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">SSO</th>
                <th className="py-2 font-semibold text-[#1B2A4A]">Remove</th>
              </tr>
            </thead>
            <tbody>
              {marketData.users.map((user) => (
                <tr key={user.id} className="border-b align-middle">
                  <td className="py-2 pr-3">
                    <input
                      type="text"
                      className={inputClass}
                      value={user.name}
                      onChange={(e) => updateUser(user.id, { name: e.target.value })}
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="email"
                      className={inputClass}
                      value={user.email}
                      onChange={(e) => updateUser(user.id, { email: e.target.value })}
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="e.g. Brand Manager"
                      value={user.businessRole}
                      onChange={(e) => updateUser(user.id, { businessRole: e.target.value })}
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <select
                      className={inputClass}
                      value={user.salsifyRole}
                      onChange={(e) =>
                        updateUser(user.id, { salsifyRole: e.target.value as SalsifyRole })
                      }
                    >
                      {SALSIFY_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pr-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={user.ssoEnabled}
                      onClick={() => updateUser(user.id, { ssoEnabled: !user.ssoEnabled })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                        user.ssoEnabled ? 'bg-[#7B2D8B]' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          user.ssoEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => removeUser(user.id)}
                      className="text-red-600 text-lg font-bold px-2"
                      aria-label="Remove user"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-3">
          <p className="text-sm text-gray-600">{marketData.users.length} user(s) added</p>
          {hasRegionalAdmin ? (
            <p className="text-sm text-green-600 font-medium">✓ Regional Admin assigned</p>
          ) : (
            <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 text-sm text-amber-800">
              At least one Regional Admin is required for instance setup.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
