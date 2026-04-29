import { NextRequest, NextResponse } from 'next/server'
import { getAIProvider } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { contracts } = await req.json()
    if (!Array.isArray(contracts)) {
      return NextResponse.json({ error: 'Данные не переданы' }, { status: 400 })
    }
    const summary = await getAIProvider().generatePortfolioSummary(contracts)
    return NextResponse.json({ summary })
  } catch (err) {
    console.error('[ai/summary]', err)
    return NextResponse.json({ error: 'Ошибка генерации сводки' }, { status: 500 })
  }
}
