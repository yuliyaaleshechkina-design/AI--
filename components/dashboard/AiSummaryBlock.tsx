'use client'

import { useState, useTransition } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getAiPortfolioSummary } from '@/app/contracts/actions'

export function AiSummaryBlock() {
  const [summary, setSummary] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleGenerate = () => {
    setError(null)
    startTransition(async () => {
      try {
        const result = await getAiPortfolioSummary()
        setSummary(result)
      } catch {
        setError('Ошибка генерации сводки. Попробуйте ещё раз.')
      }
    })
  }

  return (
    <div>
      <Button variant="outline" onClick={handleGenerate} disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Генерация сводки…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            {summary ? 'Обновить сводку' : 'Сгенерировать сводку'}
          </>
        )}
      </Button>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {summary && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4">
          <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{summary}</p>
        </div>
      )}
    </div>
  )
}
