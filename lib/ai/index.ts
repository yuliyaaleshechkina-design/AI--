import { AIProvider } from './types'
import { MockProvider } from './providers/mock'
import { OpenAICompatibleProvider } from './providers/openai-compatible'

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER ?? 'mock'

  switch (provider) {
    case 'openai-compatible':
      return new OpenAICompatibleProvider()
    case 'mock':
    default:
      return new MockProvider()
  }
}

export type { AIProvider, ExtractedTermsDTO, ContractSummaryInput, ComparisonResult, ComparisonDeviation } from './types'
