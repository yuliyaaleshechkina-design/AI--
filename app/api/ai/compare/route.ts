import { NextRequest, NextResponse } from 'next/server'
import { getAIProvider } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { contracts } = await req.json()
    if (!Array.isArray(contracts) || contracts.length < 2) {
      return NextResponse.json({ error: 'Выберите минимум 2 контракта для сравнения' }, { status: 400 })
    }
    const result = await getAIProvider().compareContracts(contracts)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[ai/compare]', err)
    return NextResponse.json({ error: 'Ошибка сравнения контрактов' }, { status: 500 })
  }
}
