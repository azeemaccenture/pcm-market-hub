export type SalsifyRole =
  | 'Internal Content Creator'
  | 'Publication Specialist'
  | 'Channel Specialist'
  | 'Product Information Lead'
  | 'Project Configurator'
  | 'Regional Admin'
  | 'Viewer'

export type ChannelType =
  | 'Custom Readiness Report'
  | 'Amazon Direct Connection'
  | 'FTP/SFTP Feed'
  | 'Internal Readiness Report'
  | 'eCopy / CMS Integration'

export interface User {
  id: string
  name: string
  email: string
  businessRole: string
  salsifyRole: SalsifyRole
  ssoEnabled: boolean
}

export interface Attribute {
  id: string
  attributeName: string
  existsInSalsify: boolean | null
  currentLocation: 'PDH' | 'SAP' | 'Excel' | 'Manual' | 'Agency' | 'Unknown' | ''
  dataOwner: string
  mandatory: boolean
  pdhControlled: boolean
  status: 'ready' | 'blocker' | 'review' | 'unanswered'
}

export interface CatalogRequirement {
  id: string
  name: string
  useCase: string
  audience: string
  secure: boolean
  includeAssets: boolean
  propertyScope: string
  selected: boolean
}

export interface ChannelRequirement {
  id: string
  channelType: ChannelType
  endpointName: string
  deliveryMethod: 'Manual' | 'Scheduled' | 'API' | ''
  fileFormat: string
  frequency: string
  notes: string
  selected: boolean
}

export interface WorkflowTask {
  taskName: string
  ownerRole: string
  approverRole: string
  slaDays: number | null
}

export interface WorkflowRequirement {
  id: string
  workflowName: string
  description: string
  selected: boolean
  tasks: WorkflowTask[]
}

export interface Contact {
  id: string
  role: string
  personName: string
  email: string
  required: boolean
}

export interface Acknowledgement {
  id: string
  label: string
  confirmed: boolean
}

export type ReadinessStatus = '' | 'ready' | 'partial' | 'gap'

export interface DataReadinessItem {
  id: string
  label: string
  applicable: boolean
  status: ReadinessStatus
}

export interface TrainingRequest {
  topicId: string
  topicTitle: string
  requestedAt: string // ISO timestamp
  note: string
}

export interface MarketData {
  marketName: string
  zone: 'AOA' | 'EUR' | 'AMS' | 'NA' | ''
  goLiveTarget: string
  marketType: 'net-new' | 'migration' | ''
  spocName: string
  spocEmail: string
  categories: string[]
  skuCount: string
  businessDrivers: string[]
  contacts: Contact[]
  acknowledgements: Acknowledgement[]
  dataReadiness: DataReadinessItem[]
  trainingRequests: TrainingRequest[]
  users: User[]
  attributes: Attribute[]
  catalogs: CatalogRequirement[]
  channels: ChannelRequirement[]
  workflows: WorkflowRequirement[]
}
