import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { MarketData } from './types'
import { TRAINING_CONTACT } from './constants'

type Row = (string | number)[]

const WIDE_COLUMNS = new Set([
  'Use Case',
  'Test Scenario',
  'Expected Result',
  'Checklist Item',
])

function makeCols(headers: string[]): XLSX.ColInfo[] {
  return headers.map((h) => ({ wch: WIDE_COLUMNS.has(h) ? 55 : 28 }))
}

function addSheet(
  wb: XLSX.WorkBook,
  name: string,
  rows: Row[],
  cols: XLSX.ColInfo[]
): void {
  const ws = XLSX.utils.aoa_to_sheet(rows)
  ws['!cols'] = cols
  XLSX.utils.book_append_sheet(wb, ws, name)
}

export function generateMarketExcel(marketData: MarketData): void {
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
  const hasAmazon = selectedChannels.some(
    (c) => c.channelType === 'Amazon Direct Connection'
  )

  const wb = XLSX.utils.book_new()

  // ===================================================================
  // SHEET 1 — Summary
  // ===================================================================
  const summaryRows: Row[] = [
    ['PCM Market Onboarding Hub — Requirements Summary', ''],
    ['Generated', today],
    ['', ''],
    ['MARKET DETAILS', ''],
    ['Market Name', marketData.marketName || 'Not provided'],
    ['Zone', marketData.zone || 'Not provided'],
    ['Go-Live Target', marketData.goLiveTarget || 'Not provided'],
    ['Market Type', marketData.marketType || 'Not provided'],
    ['SPOC Name', marketData.spocName || 'Not provided'],
    ['SPOC Email', marketData.spocEmail || 'Not provided'],
    ['Product Categories', marketData.categories.join(', ') || 'None selected'],
    ['Estimated Active SKUs', marketData.skuCount || 'Not provided'],
    ['Business Drivers', marketData.businessDrivers.join(', ') || 'None selected'],
    ['', ''],
    ['REQUIREMENTS COUNTS', ''],
    ['Total Users', marketData.users.length],
    ['Total Attributes', marketData.attributes.length],
    ['Attributes Ready', readyCount],
    ['Attributes BLOCKED', blockers.length],
    ['Attributes Under Review', reviewCount],
    ['Attributes Unanswered', unansweredCount],
    ['Catalogs Required', selectedCatalogs.length],
    ['Channels Required', selectedChannels.length],
    ['Workflows Required', selectedWorkflows.length],
    ['Training Requests', marketData.trainingRequests.length],
  ]
  addSheet(wb, 'Summary', summaryRows, makeCols(['Field', 'Value']))

  // ===================================================================
  // SHEET 2 — User Provisioning
  // ===================================================================
  const userRows: Row[] = [
    [
      'Share this list with IT MSE for Salsify account provisioning. Confirm SSO configuration before sending invites.',
    ],
    [''],
    ['Full Name', 'Email Address', 'Business Role', 'Salsify Role', 'SSO Enabled'],
  ]
  if (marketData.users.length === 0) {
    userRows.push(['No users added.', '', '', '', ''])
  } else {
    marketData.users.forEach((u) => {
      userRows.push([
        u.name,
        u.email,
        u.businessRole,
        u.salsifyRole,
        u.ssoEnabled ? 'Yes' : 'No',
      ])
    })
  }
  addSheet(
    wb,
    'User Provisioning',
    userRows,
    makeCols(['Full Name', 'Email Address', 'Business Role', 'Salsify Role', 'SSO Enabled'])
  )

  // ===================================================================
  // SHEET 3 — Attribute Gap Analysis
  // ===================================================================
  const attrRows: Row[] = [
    [
      'RED = Go-live BLOCKER. Must be resolved before configuration begins. AMBER = Review required. GREEN = Ready.',
    ],
    [''],
    [
      'Attribute Name',
      'PDH-Controlled',
      'Mandatory',
      'Exists in Salsify',
      'Current Location',
      'Data Owner',
      'Status',
      'Action Required',
    ],
  ]
  marketData.attributes.forEach((a) => {
    let exists: string
    if (a.pdhControlled) exists = 'PDH Sourced (auto)'
    else if (a.existsInSalsify === true) exists = 'Yes'
    else if (a.existsInSalsify === false) exists = 'No'
    else exists = 'Unanswered'

    let action = ''
    if (a.status === 'blocker') action = 'RESOLVE BEFORE CONFIGURATION'
    else if (a.status === 'review') action = 'Confirm with market'
    else if (a.status === 'unanswered') action = 'Answer required'

    attrRows.push([
      a.attributeName,
      a.pdhControlled ? 'Yes' : 'No',
      a.mandatory ? 'Yes' : 'No',
      exists,
      a.currentLocation || '—',
      a.dataOwner || '—',
      a.status.toUpperCase(),
      action,
    ])
  })
  addSheet(
    wb,
    'Attribute Gap Analysis',
    attrRows,
    makeCols([
      'Attribute Name',
      'PDH-Controlled',
      'Mandatory',
      'Exists in Salsify',
      'Current Location',
      'Data Owner',
      'Status',
      'Action Required',
    ])
  )

  // ===================================================================
  // SHEET 4 — Catalog Config
  // ===================================================================
  let catalogRows: Row[]
  let catalogCols: XLSX.ColInfo[]
  if (selectedCatalogs.length === 0) {
    catalogRows = [['No catalogs required for this market.']]
    catalogCols = [{ wch: 55 }]
  } else {
    catalogRows = [
      [
        'Configure each catalog in Salsify under Catalogs. Catalog Sites are pull-based and update in real time.',
      ],
      [''],
      [
        'Catalog Name',
        'Use Case',
        'Audience',
        'Secure Access',
        'Include Assets',
        'Property Scope',
      ],
    ]
    selectedCatalogs.forEach((c) => {
      catalogRows.push([
        c.name,
        c.useCase,
        c.audience,
        c.secure ? 'Yes — password protected' : 'No — public URL',
        c.includeAssets ? 'Yes' : 'No',
        c.propertyScope || 'Not specified',
      ])
    })
    catalogCols = makeCols([
      'Catalog Name',
      'Use Case',
      'Audience',
      'Secure Access',
      'Include Assets',
      'Property Scope',
    ])
  }
  addSheet(wb, 'Catalog Config', catalogRows, catalogCols)

  // ===================================================================
  // SHEET 5 — Channel Config
  // ===================================================================
  let channelRows: Row[]
  let channelCols: XLSX.ColInfo[]
  if (selectedChannels.length === 0) {
    channelRows = [['No channels selected for this market.']]
    channelCols = [{ wch: 55 }]
  } else {
    channelRows = [['Configure each channel in Salsify under the Channels menu.']]
    if (hasAmazon) {
      channelRows.push([
        'Amazon Direct Connection requires market authentication to Vendor Central before go-live — tracked dependency.',
      ])
    }
    channelRows.push([''])
    channelRows.push([
      'Channel Type',
      'Endpoint / Name',
      'Delivery Method',
      'File Format',
      'Frequency',
      'Additional Config',
      'Notes',
    ])
    selectedChannels.forEach((c) => {
      let channelNote = ''
      if (c.channelType === 'Amazon Direct Connection') {
        channelNote = 'Market authentication required — tracked go-live dependency'
      } else if (c.channelType === 'Internal Readiness Report') {
        channelNote = 'No external delivery — internal completeness monitoring only'
      } else if (c.channelType === 'eCopy / CMS Integration') {
        channelNote = 'Triggered on workflow completion — confirm eCopy approval gate'
      }
      channelRows.push([
        c.channelType,
        c.endpointName || 'Not specified',
        c.deliveryMethod || 'Not specified',
        c.fileFormat || '—',
        c.frequency || '—',
        c.notes || '—',
        channelNote,
      ])
    })
    channelCols = makeCols([
      'Channel Type',
      'Endpoint / Name',
      'Delivery Method',
      'File Format',
      'Frequency',
      'Additional Config',
      'Notes',
    ])
  }
  addSheet(wb, 'Channel Config', channelRows, channelCols)

  // ===================================================================
  // SHEET 6 — Workflow Config
  // ===================================================================
  let workflowRows: Row[]
  let workflowCols: XLSX.ColInfo[]
  if (selectedWorkflows.length === 0) {
    workflowRows = [['No workflows selected for this market.']]
    workflowCols = [{ wch: 55 }]
  } else {
    workflowRows = [
      ['Workflow configuration spec. Build each workflow in Salsify under Workflows.'],
      [''],
    ]
    selectedWorkflows.forEach((w) => {
      workflowRows.push([w.workflowName.toUpperCase()])
      workflowRows.push(['Task Name', 'Owner Role', 'Approver Role', 'SLA (Days)'])
      w.tasks.forEach((t) => {
        workflowRows.push([t.taskName, t.ownerRole, t.approverRole, t.slaDays ?? ''])
      })
      workflowRows.push([''])
    })
    workflowCols = makeCols(['Task Name', 'Owner Role', 'Approver Role', 'SLA (Days)'])
  }
  addSheet(wb, 'Workflow Config', workflowRows, workflowCols)

  // ===================================================================
  // SHEET 7 — UAT Test Outline
  // ===================================================================
  // Each entry: [phase, testArea, scenario, expectedResult]
  const tests: [string, string, string, string][] = []

  tests.push([
    'Phase 1',
    'Users',
    'All users can log in and access Salsify with their assigned role',
    'Each user reaches the correct features and permissions per their Salsify role',
  ])
  tests.push([
    'Phase 1',
    'Attributes',
    'All mandatory attributes are present in the instance and editable where expected',
    'Mandatory non-PDH attributes are visible and editable; PDH-controlled attributes are read-only',
  ])

  blockers.forEach((a) => {
    tests.push([
      'Phase 1',
      'Attributes — BLOCKER',
      a.attributeName + ' — data loaded from ' + (a.currentLocation || 'source TBC'),
      'Attribute populated and visible for all pilot products',
    ])
  })

  selectedChannels.forEach((c) => {
    tests.push([
      'Phase 1',
      'Channels',
      c.channelType +
        ' (' +
        (c.endpointName || 'endpoint TBC') +
        ') — publish a single product and verify output',
      'Content exports in the expected format with correct mappings',
    ])
  })

  selectedWorkflows.forEach((w) => {
    tests.push([
      'Phase 1',
      'Workflows',
      w.workflowName + ' — route a single product end-to-end through all tasks',
      'Tasks route to the correct roles, approvals function, product status updates correctly',
    ])
  })

  selectedCatalogs.forEach((c) => {
    tests.push([
      'Phase 1',
      'Catalogs',
      'Catalog site loads and displays the correct product scope: ' + c.name,
      'Products visible to intended audience; assets downloadable if enabled',
    ])
  })

  selectedChannels.forEach((c) => {
    tests.push([
      'Phase 2',
      'Channels — Batch',
      c.channelType + ' — publish a full batch of products',
      'All products export correctly with no errors or timeouts',
    ])
  })

  selectedWorkflows.forEach((w) => {
    tests.push([
      'Phase 2',
      'Workflows — Batch',
      w.workflowName + ' — process multiple products simultaneously',
      'All products route correctly with no workflow conflicts',
    ])
  })

  tests.push([
    'Phase 2',
    'Go-Live Readiness',
    'All blockers resolved, all Phase 1 and Phase 2 tests passed, UAT signed off by market SPOC',
    'Go/No-Go approval obtained',
  ])

  const uatRows: Row[] = [
    [
      'High-level UAT scenarios auto-generated from this market requirements set. Phase 1 = single product end-to-end. Phase 2 = batch/mass testing — Phase 1 must pass first.',
    ],
    [''],
    [
      'Test ID',
      'Phase',
      'Test Area',
      'Test Scenario',
      'Expected Result',
      'Pass / Fail',
      'Tester',
      'Date',
      'Notes',
    ],
  ]
  tests.forEach((t, i) => {
    const testId = 'T' + String(i + 1).padStart(2, '0')
    uatRows.push([testId, t[0], t[1], t[2], t[3], '', '', '', ''])
  })
  addSheet(
    wb,
    'UAT Test Outline',
    uatRows,
    makeCols([
      'Test ID',
      'Phase',
      'Test Area',
      'Test Scenario',
      'Expected Result',
      'Pass / Fail',
      'Tester',
      'Date',
      'Notes',
    ])
  )

  // ===================================================================
  // SHEET 8 — Go-Live Checklist
  // ===================================================================
  // Each entry: [checklistItem, owner]
  const checklist: [string, string][] = [
    ['All users provisioned in Salsify and SSO configured', 'IT MSE'],
    [
      'All BLOCKER attributes resolved with named data owner and source confirmed',
      'Market BA',
    ],
    ['All mandatory attributes populated for pilot product set', 'Market team'],
    ['Channel configuration complete and mappings validated', 'Accenture BA'],
    ['Workflows built and tested end-to-end', 'Accenture BA'],
    ['UAT Phase 1 (single product) executed and passed', 'Market testers'],
    ['UAT Phase 2 (batch) executed and passed', 'Market testers'],
    ['UAT signed off by market SPOC', 'Market SPOC'],
  ]
  if (hasAmazon) {
    checklist.push([
      'Amazon Vendor Central authentication completed and connection verified',
      'Nestlé market team',
    ])
  }
  if (selectedCatalogs.length > 0) {
    checklist.push(['Catalog site reviewed and approved by market', 'Market SPOC'])
  }
  if (marketData.marketType === 'migration') {
    checklist.push([
      'Legacy instance data migration validated; non-migrating workflows documented and agreed',
      'Accenture BA',
    ])
  }
  checklist.push(['Go/No-Go decision obtained', 'Programme PM'])
  checklist.push(['Hypercare support plan communicated to market team', 'Accenture Lead'])

  const checklistRows: Row[] = [
    [
      'Go-live checklist for ' +
        (marketData.marketName || 'this market') +
        '. Target: ' +
        (marketData.goLiveTarget || 'TBC'),
    ],
    [''],
    ['#', 'Checklist Item', 'Owner', 'Status', 'Notes'],
  ]
  checklist.forEach((item, i) => {
    checklistRows.push([i + 1, item[0], item[1], '', ''])
  })
  addSheet(
    wb,
    'Go-Live Checklist',
    checklistRows,
    makeCols(['#', 'Checklist Item', 'Owner', 'Status', 'Notes'])
  )

  // ===================================================================
  // SHEET 9 — Training Requests (final tab)
  // ===================================================================
  const trainingRows: Row[] = [
    [
      'Training requests raised by ' +
        (marketData.marketName || 'this market') +
        '. Route to ' +
        TRAINING_CONTACT +
        '.',
    ],
    [''],
    ['Topic', 'Specific Request', 'Date Raised'],
  ]
  if (marketData.trainingRequests.length === 0) {
    trainingRows.push(['No training requests raised by this market.'])
  } else {
    marketData.trainingRequests.forEach((r) => {
      trainingRows.push([r.topicTitle, r.note, r.requestedAt.split('T')[0]])
    })
  }
  addSheet(wb, 'Training Requests', trainingRows, [
    { wch: 34 },
    { wch: 55 },
    { wch: 16 },
  ])

  // ===================================================================
  // Generate and download
  // ===================================================================
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  const safeName = (marketData.marketName || 'Market').replace(/[^a-zA-Z0-9]+/g, '-')
  const fileName = safeName + '-PCM-Requirements-' + today + '.xlsx'
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), fileName)
}
