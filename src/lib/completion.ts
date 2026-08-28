import type { MarketData } from './types'

export type StepCompletion = 'empty' | 'partial' | 'complete'

export const TOTAL_STEPS = 9

// 'complete' when all conditions met, 'empty' when none met, 'partial' otherwise.
function tri(conditions: boolean[]): StepCompletion {
  if (conditions.length === 0) return 'complete'
  const met = conditions.filter(Boolean).length
  if (met === conditions.length) return 'complete'
  if (met === 0) return 'empty'
  return 'partial'
}

export function getStepCompletion(step: number, md: MarketData): StepCompletion {
  switch (step) {
    // Step 01 — Business Case
    case 1:
      return tri([
        md.marketName.trim() !== '',
        md.zone !== '',
        md.marketType !== '',
        md.spocName.trim() !== '',
        md.categories.length > 0,
        md.skuCount !== '',
      ])

    // Step 02 — Contacts & Readiness
    case 2: {
      const requiredContacts = md.contacts.filter((c) => c.required)
      const applicableReadiness = md.dataReadiness.filter((d) => d.applicable)

      const contactsOk = requiredContacts.every((c) => c.personName.trim() !== '')
      const acksOk =
        md.acknowledgements.length > 0 && md.acknowledgements.every((a) => a.confirmed)
      const readinessOk = applicableReadiness.every((d) => d.status !== '')

      const allOk = contactsOk && acksOk && readinessOk
      if (allOk) return 'complete'

      const anyProgress =
        md.contacts.some((c) => c.personName.trim() !== '') ||
        md.acknowledgements.some((a) => a.confirmed) ||
        md.dataReadiness.some((d) => d.status !== '')
      return anyProgress ? 'partial' : 'empty'
    }

    // Step 03 — Requirements Scope (at least one requirement chosen)
    case 3: {
      const anySelected =
        md.catalogs.some((c) => c.selected) ||
        md.channels.some((c) => c.selected) ||
        md.workflows.some((w) => w.selected)
      return anySelected ? 'complete' : 'empty'
    }

    // Step 04 — Catalogs
    case 4: {
      const selected = md.catalogs.filter((c) => c.selected)
      if (selected.length === 0) return 'complete'
      return tri(
        selected.map((c) => c.name.trim() !== '' && c.propertyScope.trim() !== '')
      )
    }

    // Step 05 — Channels
    case 5: {
      const selected = md.channels.filter((c) => c.selected)
      if (selected.length === 0) return 'complete'
      return tri(
        selected.map((c) => c.endpointName.trim() !== '' && c.deliveryMethod !== '')
      )
    }

    // Step 06 — Workflows
    case 6: {
      const selected = md.workflows.filter((w) => w.selected)
      if (selected.length === 0) return 'complete'
      return tri(
        selected.map(
          (w) =>
            w.tasks.length > 0 &&
            w.tasks.every(
              (t) =>
                t.taskName.trim() !== '' &&
                t.ownerRole.trim() !== '' &&
                t.approverRole.trim() !== ''
            )
        )
      )
    }

    // Step 07 — Attributes
    case 7: {
      if (md.attributes.length === 0) return 'empty'
      return tri(
        md.attributes.map((a) => {
          if (a.existsInSalsify === null) return false
          if (a.existsInSalsify === false) {
            return a.currentLocation !== '' && a.dataOwner.trim() !== ''
          }
          return true
        })
      )
    }

    // Step 08 — Users & Accounts
    case 8: {
      if (md.users.length === 0) return 'empty'
      const hasAdmin = md.users.some((u) => u.salsifyRole === 'Regional Admin')
      const allNamed = md.users.every(
        (u) => u.name.trim() !== '' && u.email.trim() !== ''
      )
      return tri([md.users.length > 0, hasAdmin, allNamed])
    }

    // Step 09 — Export (an action, never a form to complete)
    case 9:
      return 'empty'

    default:
      return 'empty'
  }
}

export function getCompletedStepCount(marketData: MarketData): number {
  let count = 0
  for (let step = 1; step <= TOTAL_STEPS; step++) {
    if (getStepCompletion(step, marketData) === 'complete') count++
  }
  return count
}
