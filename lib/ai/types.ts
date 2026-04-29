export interface ExtractedTermsDTO {
  costPerPatient: number | null
  plannedPatients: number | null
  paymentTermsDays: number | null
  penaltyAmount: number | null
  penaltyDescription: string | null
  terminationNoticeDays: number | null
  expiryDate: string | null  // ISO date string
  aiRisks: string | null
}

export interface ContractSummaryInput {
  id: string
  title: string
  siteName: string
  status: string
  costPerPatient: number | null
  plannedPatients: number | null
  paymentTermsDays: number | null
  penaltyAmount: number | null
  terminationNoticeDays: number | null
  expiryDate: string | null
}

export interface ComparisonDeviation {
  parameter: string
  standard: string | null
  values: { contractId: string; siteName: string; value: string }[]
  hasDeviation: boolean
  deviationNote: string | null
}

export interface ComparisonResult {
  deviations: ComparisonDeviation[]
  summary: string
}

export interface AIProvider {
  extractTerms(contractText: string): Promise<ExtractedTermsDTO>
  compareContracts(contracts: ContractSummaryInput[]): Promise<ComparisonResult>
  generatePortfolioSummary(contracts: ContractSummaryInput[]): Promise<string>
  identifyRisks(contract: ContractSummaryInput): Promise<string>
}
