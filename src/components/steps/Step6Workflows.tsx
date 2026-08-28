'use client'

import { useEffect } from 'react'
import type {
  MarketData,
  WorkflowRequirement,
  WorkflowTask,
  SalsifyRole,
} from '@/lib/types'
import { getDefaultWorkflows } from '@/lib/defaults'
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

const inputClass =
  'w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B2D8B]'

export default function Step6Workflows({ marketData, setMarketData }: Props) {
  useEffect(() => {
    if (marketData.workflows.length === 0) {
      setMarketData({ ...marketData, workflows: getDefaultWorkflows() })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateWorkflow(id: string, patch: Partial<WorkflowRequirement>) {
    const workflows = marketData.workflows.map((w) => (w.id === id ? { ...w, ...patch } : w))
    setMarketData({ ...marketData, workflows })
  }

  function updateTask(workflowId: string, index: number, patch: Partial<WorkflowTask>) {
    const workflows = marketData.workflows.map((w) => {
      if (w.id !== workflowId) return w
      const tasks = w.tasks.map((t, i) => (i === index ? { ...t, ...patch } : t))
      return { ...w, tasks }
    })
    setMarketData({ ...marketData, workflows })
  }

  function addTask(workflowId: string) {
    const workflows = marketData.workflows.map((w) => {
      if (w.id !== workflowId) return w
      const newTask: WorkflowTask = {
        taskName: '',
        ownerRole: 'Internal Content Creator',
        approverRole: 'Product Information Lead',
        slaDays: 1,
      }
      return { ...w, tasks: [...w.tasks, newTask] }
    })
    setMarketData({ ...marketData, workflows })
  }

  return (
    <div className="space-y-6">
      <SectionGuide
        topicId="workflows-config"
        title="Assigning workflow task ownership"
        summary="For each workflow you selected, decide which Salsify role owns each task, which role approves it, and how many days that step should take. These SLAs are not contractual — they set expectations and let the programme team spot a workflow that will stall in practice."
        points={[
          'Owner and approver should not usually be the same role — that removes the review.',
          'Be realistic on SLAs. A two-day legal approval that actually takes ten will look like a system fault.',
          'You can add tasks if your market has a step the template does not cover.',
        ]}
        marketData={marketData}
        setMarketData={setMarketData}
      />

      {/* Info box */}
      <div className="bg-blue-50 border-l-4 border-blue-400 rounded p-4 text-sm text-blue-800">
        Do not design workflows from scratch — select the business scenarios that apply to your
        market. Your Accenture configuration team will build the workflow to match. If you are
        unsure, select all that might apply and your BA will confirm scope.
      </div>

      <div className="space-y-4">
        {marketData.workflows.map((workflow) => (
          <div
            key={workflow.id}
            className={`bg-white rounded-lg border p-6 ${
              workflow.selected ? 'border-2 border-[#7B2D8B] bg-purple-50' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-bold text-[#1B2A4A]">{workflow.workflowName}</h3>
              <button
                type="button"
                onClick={() => updateWorkflow(workflow.id, { selected: !workflow.selected })}
                className={`shrink-0 rounded px-4 py-2 text-sm font-medium ${
                  workflow.selected
                    ? 'bg-[#7B2D8B] text-white'
                    : 'border text-gray-600'
                }`}
              >
                {workflow.selected ? 'Selected ✓' : 'Select'}
              </button>
            </div>

            <p className="text-sm text-gray-600 mt-2">{workflow.description}</p>

            {workflow.selected && (
              <div className="mt-4 border-t pt-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="text-left border-b">
                        <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Task Name</th>
                        <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Owner Role</th>
                        <th className="py-2 pr-3 font-semibold text-[#1B2A4A]">Approver Role</th>
                        <th className="py-2 font-semibold text-[#1B2A4A]">SLA (Days)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workflow.tasks.map((task, index) => (
                        <tr key={index} className="border-b align-middle">
                          <td className="py-2 pr-3">
                            <input
                              type="text"
                              className={inputClass}
                              value={task.taskName}
                              onChange={(e) =>
                                updateTask(workflow.id, index, { taskName: e.target.value })
                              }
                            />
                          </td>
                          <td className="py-2 pr-3">
                            <select
                              className={inputClass}
                              value={task.ownerRole}
                              onChange={(e) =>
                                updateTask(workflow.id, index, { ownerRole: e.target.value })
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
                            <select
                              className={inputClass}
                              value={task.approverRole}
                              onChange={(e) =>
                                updateTask(workflow.id, index, { approverRole: e.target.value })
                              }
                            >
                              {SALSIFY_ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2">
                            <input
                              type="number"
                              min={1}
                              className={inputClass}
                              value={task.slaDays ?? ''}
                              onChange={(e) =>
                                updateTask(workflow.id, index, {
                                  slaDays: e.target.value === '' ? null : Number(e.target.value),
                                })
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  onClick={() => addTask(workflow.id)}
                  className="mt-3 text-sm font-medium text-[#7B2D8B]"
                >
                  + Add task
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
