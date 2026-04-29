import { NextRequest, NextResponse } from 'next/server'
import { getAIProvider } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { contractText } = await req.json()
    if (!contractText?.trim()) {
      return NextResponse.json({ error: 'Текст контракта не передан' }, { status: 400 })
    }
    const result = await getAIProvider().extractTerms(contractText)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[ai/extract]', err)
    return NextResponse.json({ error: 'Ошибка извлечения условий' }, { status: 500 })
  }
}
