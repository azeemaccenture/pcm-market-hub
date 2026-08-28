import {
  MarketData,
  Attribute,
  WorkflowRequirement,
  Contact,
  Acknowledgement,
  DataReadinessItem,
  CatalogRequirement,
  ChannelRequirement,
  ChannelType,
} from './types'

export function createEmptyMarketData(): MarketData {
  return {
    marketName: '',
    zone: '',
    goLiveTarget: '',
    marketType: '',
    spocName: '',
    spocEmail: '',
    skuCount: '',
    categories: [],
    businessDrivers: [],
    // Checklist-style sections are seeded up-front so completion tracking and
    // jump-anywhere navigation work correctly even before a step is visited.
    contacts: getDefaultContacts(),
    acknowledgements: getDefaultAcknowledgements(),
    dataReadiness: getDefaultDataReadiness(),
    trainingRequests: [],
    attributes: getDefaultAttributes(),
    catalogs: getDefaultCatalogs(),
    channels: getDefaultChannels(),
    workflows: getDefaultWorkflows(),
    users: [],
  }
}

export function getDefaultCatalogs(): CatalogRequirement[] {
  return [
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
}

export function getDefaultChannels(): ChannelRequirement[] {
  const channelTypes: ChannelType[] = [
    'Custom Readiness Report',
    'Amazon Direct Connection',
    'FTP/SFTP Feed',
    'Internal Readiness Report',
    'eCopy / CMS Integration',
  ]
  return channelTypes.map((channelType, i) => ({
    id: 'ch' + (i + 1),
    channelType,
    endpointName: '',
    deliveryMethod: '',
    fileFormat: '',
    frequency: '',
    notes: '',
    selected: false,
  }))
}

export function getDefaultContacts(): Contact[] {
  return [
    { id: 'ct1', role: 'Market SPOC', personName: '', email: '', required: true },
    {
      id: 'ct2',
      role: 'IT MSE / Regional Admin',
      personName: '',
      email: '',
      required: true,
    },
    {
      id: 'ct3',
      role: 'PDH / Data Owner liaison',
      personName: '',
      email: '',
      required: true,
    },
    { id: 'ct4', role: 'Brand / RSA lead', personName: '', email: '', required: false },
    { id: 'ct5', role: 'Legal approver', personName: '', email: '', required: false },
    {
      id: 'ct6',
      role: 'Accenture BA',
      personName: '',
      email: '',
      required: false,
    },
  ]
}

export function getDefaultAcknowledgements(): Acknowledgement[] {
  return [
    {
      id: 'ack1',
      label:
        'Mandatory attributes with unresolved blockers will prevent go-live until they are resolved.',
      confirmed: false,
    },
    {
      id: 'ack2',
      label:
        'PDH-controlled attributes are read-only and auto-sourced; they cannot be edited in Salsify.',
      confirmed: false,
    },
    {
      id: 'ack3',
      label:
        'For migrations, up to 30% of legacy workflows and internal channels may not carry over to the new instance.',
      confirmed: false,
    },
    {
      id: 'ack4',
      label: 'A Regional Admin must be assigned before instance setup can begin.',
      confirmed: false,
    },
    {
      id: 'ack5',
      label:
        'SSO configuration must be confirmed with IT MSE before user invitations are sent.',
      confirmed: false,
    },
    {
      id: 'ack6',
      label:
        'eCopy content requires Brand, RSA, and Legal approval before it can be published.',
      confirmed: false,
    },
    {
      id: 'ack7',
      label:
        'Amazon Direct Connection requires market authentication to Vendor Central as a tracked go-live dependency.',
      confirmed: false,
    },
    {
      id: 'ack8',
      label: 'The market SPOC will review and sign off UAT before go-live.',
      confirmed: false,
    },
  ]
}

export function getDefaultDataReadiness(): DataReadinessItem[] {
  return [
    {
      id: 'dr1',
      label: 'Product hierarchy and category structure defined',
      applicable: true,
      status: '',
    },
    {
      id: 'dr2',
      label: 'GTIN and pack / measurement data source confirmed',
      applicable: true,
      status: '',
    },
    {
      id: 'dr3',
      label: 'Hero and additional image assets location identified',
      applicable: true,
      status: '',
    },
    {
      id: 'dr4',
      label: 'Pack copy / eCopy source identified',
      applicable: true,
      status: '',
    },
    {
      id: 'dr5',
      label: 'Nutritional and ingredient data source identified',
      applicable: true,
      status: '',
    },
    {
      id: 'dr6',
      label: 'Legacy Salsify instance export available (migration only)',
      applicable: true,
      status: '',
    },
    {
      id: 'dr7',
      label: 'Retailer / channel mapping requirements documented',
      applicable: true,
      status: '',
    },
  ]
}

export function getDefaultAttributes(): Attribute[] {
  return [
    {
      id: 'a1',
      attributeName: 'Brand Name',
      existsInSalsify: true,
      currentLocation: 'PDH',
      dataOwner: 'PDH (auto-sourced)',
      mandatory: true,
      pdhControlled: true,
      status: 'ready',
    },
    {
      id: 'a2',
      attributeName: 'GTIN',
      existsInSalsify: true,
      currentLocation: 'PDH',
      dataOwner: 'PDH (auto-sourced)',
      mandatory: true,
      pdhControlled: true,
      status: 'ready',
    },
    {
      id: 'a3',
      attributeName: 'Product Name',
      existsInSalsify: true,
      currentLocation: 'PDH',
      dataOwner: 'PDH (auto-sourced)',
      mandatory: true,
      pdhControlled: true,
      status: 'ready',
    },
    {
      id: 'a4',
      attributeName: 'Category',
      existsInSalsify: true,
      currentLocation: 'PDH',
      dataOwner: 'PDH (auto-sourced)',
      mandatory: true,
      pdhControlled: true,
      status: 'ready',
    },
    {
      id: 'a5',
      attributeName: 'Net Content / Pack Size',
      existsInSalsify: true,
      currentLocation: 'PDH',
      dataOwner: 'PDH (auto-sourced)',
      mandatory: true,
      pdhControlled: true,
      status: 'ready',
    },
    {
      id: 'a6',
      attributeName: 'Country of Origin',
      existsInSalsify: true,
      currentLocation: 'PDH',
      dataOwner: 'PDH (auto-sourced)',
      mandatory: true,
      pdhControlled: true,
      status: 'ready',
    },
    {
      id: 'a7',
      attributeName: 'Pack Copy (eCopy)',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: true,
      pdhControlled: false,
      status: 'unanswered',
    },
    {
      id: 'a8',
      attributeName: 'Marketing Description',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: true,
      pdhControlled: false,
      status: 'unanswered',
    },
    {
      id: 'a9',
      attributeName: 'Hero Image URL',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: true,
      pdhControlled: false,
      status: 'unanswered',
    },
    {
      id: 'a10',
      attributeName: 'Additional Image URLs',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: false,
      pdhControlled: false,
      status: 'unanswered',
    },
    {
      id: 'a11',
      attributeName: 'Nutritional Information',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: false,
      pdhControlled: false,
      status: 'unanswered',
    },
    {
      id: 'a12',
      attributeName: 'Ingredients',
      existsInSalsify: null,
      currentLocation: '',
      dataOwner: '',
      mandatory: false,
      pdhControlled: false,
      status: 'unanswered',
    },
  ]
}

export function getDefaultWorkflows(): WorkflowRequirement[] {
  return [
    {
      id: 'w1',
      workflowName: 'New Product Introduction',
      description:
        'A new ZPCK enters the system from PDH. Before it can be published to any channel, content must be enriched by the local market team — images uploaded, marketing copy added, and mandatory attributes completed. This workflow routes the product to the right people in sequence and blocks publication until all gates pass. Typical users: Internal Content Creator, Product Information Lead.',
      selected: false,
      tasks: [
        {
          taskName: 'Enrich product content',
          ownerRole: 'Internal Content Creator',
          approverRole: 'Product Information Lead',
          slaDays: 3,
        },
        {
          taskName: 'Review completeness',
          ownerRole: 'Product Information Lead',
          approverRole: 'Product Information Lead',
          slaDays: 2,
        },
        {
          taskName: 'Approve for publication',
          ownerRole: 'Product Information Lead',
          approverRole: 'Regional Admin',
          slaDays: 1,
        },
      ],
    },
    {
      id: 'w2',
      workflowName: 'Content Enrichment',
      description:
        'An existing product needs updated content — a new hero image, revised marketing copy, or corrected nutritional data. This workflow assigns the enrichment task to a content owner, tracks progress, and notifies the approver when ready for review. Typical users: Internal Content Creator, Product Information Lead.',
      selected: false,
      tasks: [
        {
          taskName: 'Update content',
          ownerRole: 'Internal Content Creator',
          approverRole: 'Product Information Lead',
          slaDays: 3,
        },
        {
          taskName: 'Quality check',
          ownerRole: 'Product Information Lead',
          approverRole: 'Product Information Lead',
          slaDays: 1,
        },
        {
          taskName: 'Approve update',
          ownerRole: 'Product Information Lead',
          approverRole: 'Regional Admin',
          slaDays: 1,
        },
      ],
    },
    {
      id: 'w3',
      workflowName: 'eCopy Creation and Approval',
      description:
        'Pack copy and marketing claims text must be created, reviewed by Brand and RSA, and legally approved before it can be published to retail channels or a CMS. This workflow manages the full creation-to-approval cycle with version tracking and revision rounds. Typical users: Internal Content Creator, Brand, RSA, Legal.',
      selected: false,
      tasks: [
        {
          taskName: 'Create eCopy draft',
          ownerRole: 'Internal Content Creator',
          approverRole: 'Internal Content Creator',
          slaDays: 5,
        },
        {
          taskName: 'Brand and RSA review',
          ownerRole: 'Publication Specialist',
          approverRole: 'Publication Specialist',
          slaDays: 3,
        },
        {
          taskName: 'Legal approval',
          ownerRole: 'Product Information Lead',
          approverRole: 'Regional Admin',
          slaDays: 2,
        },
      ],
    },
    {
      id: 'w4',
      workflowName: 'On-Hold / Content Review',
      description:
        'A product is flagged for review due to a regulatory issue, a content dispute, or an incomplete mandatory attribute. The product is placed on hold — blocking publication — until the issue is resolved and an approver signs off. Typical users: Product Information Lead, Regional Admin.',
      selected: false,
      tasks: [
        {
          taskName: 'Flag for review',
          ownerRole: 'Product Information Lead',
          approverRole: 'Product Information Lead',
          slaDays: 1,
        },
        {
          taskName: 'Investigate and resolve issue',
          ownerRole: 'Internal Content Creator',
          approverRole: 'Product Information Lead',
          slaDays: 5,
        },
        {
          taskName: 'Approve resolution',
          ownerRole: 'Regional Admin',
          approverRole: 'Regional Admin',
          slaDays: 1,
        },
      ],
    },
    {
      id: 'w5',
      workflowName: 'Record Lifecycle (Status Management)',
      description:
        'When a product First Ship Date is confirmed, a set of content gates are automatically checked. If all mandatory content is present and approved, the product status moves to Active and becomes eligible for publication. If any gate fails, the product is routed back to the responsible team. Typical users: system-triggered, Product Information Lead.',
      selected: false,
      tasks: [
        {
          taskName: 'Check First Ship Date trigger',
          ownerRole: 'Project Configurator',
          approverRole: 'Project Configurator',
          slaDays: 1,
        },
        {
          taskName: 'Validate content gates',
          ownerRole: 'Product Information Lead',
          approverRole: 'Product Information Lead',
          slaDays: 2,
        },
        {
          taskName: 'Set status to Active',
          ownerRole: 'Project Configurator',
          approverRole: 'Regional Admin',
          slaDays: 1,
        },
      ],
    },
  ]
}
