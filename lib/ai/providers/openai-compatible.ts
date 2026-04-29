import type { AIProvider, ExtractedTermsDTO, ContractSummaryInput, ComparisonResult } from '../types'

const BASE_URL = process.env.OPENAI_COMPATIBLE_BASE_URL ?? 'http://localhost:11434/v1'
const API_KEY = process.env.OPENAI_COMPATIBLE_API_KEY ?? 'local'
const MODEL = process.env.OPENAI_COMPATIBLE_MODEL ?? 'llama3.2'

async function chat(system: string, user: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature: 0.1,
    }),
    signal: AbortSignal.timeout(30000),
  })

  if (!res.ok) throw new Error(`AI provider error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.choices[0].message.content as string
}

function parseJSON<T>(raw: string): T {
  const cleaned = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
  return JSON.parse(cleaned)
}

export class OpenAICompatibleProvider implements AIProvider {
  async extractTerms(contractText: string): Promise<ExtractedTermsDTO> {
    const system = `Ты извлекаешь ключевые условия из текста клинического контракта.
Отвечай ТОЛЬКО валидным JSON без markdown-блоков и пояснений.
Схема ответа:
{
  "costPerPatient": number | null,
  "plannedPatients": number | null,
  "paymentTermsDays": number | null,
  "penaltyAmount": number | null,
  "penaltyDescription": string | null,
  "terminationNoticeDays": number | null,
  "expiryDate": "ISO-date-string" | null,
  "aiRisks": "строка с рисками через \\n" | null
}`

    const raw = await chat(system, contractText)
    return parseJSON<ExtractedTermsDTO>(raw)
  }

  async compareContracts(contracts: ContractSummaryInput[]): Promise<ComparisonResult> {
    const system = `Ты сравниваешь условия клинических контрактов и выявляешь отклонения от стандарта.
Отвечай ТОЛЬКО валидным JSON без markdown-блоков.
Схема ответа:
{
  "deviations": [
    {
      "parameter": "название параметра",
      "standard": "стандартное значение или null",
      "values": [{ "contractId": "id", "siteName": "название", "value": "значение" }],
      "hasDeviation": true | false,
      "deviationNote": "пояснение или null"
    }
  ],
  "summary": "краткий текстовый вывод на русском"
}`

    const raw = await chat(system, JSON.stringify(contracts, null, 2))
    return parseJSON<ComparisonResult>(raw)
  }

  async generatePortfolioSummary(contracts: ContractSummaryInput[]): Promise<string> {
    const system = `Ты старший менеджер проекта клинических исследований.
Составь краткую деловую сводку портфеля контрактов на русском языке.
Включи: общую статистику, ключевые риски, рекомендации.
Формат: простой текст с отступами, без markdown-заголовков.`

    return chat(system, JSON.stringify(contracts, null, 2))
  }

  async identifyRisks(contract: ContractSummaryInput): Promise<string> {
    const system = `Выяви риски в контракте клинического исследования.
Отвечай на русском языке. Каждый риск — отдельная строка, начиная с ⚠️.
Если рисков нет — напиши: ✅ Явных рисков не обнаружено`

    return chat(system, JSON.stringify(contract, null, 2))
  }
}
