'use client'

import { useState, useTransition } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { extractAndSaveTerms } from '@/app/contracts/actions'

interface Props {
  contractId: string
  hasExistingTerms: boolean
}

export function ExtractBlock({ contractId, hasExistingTerms }: Props) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleExtract = () => {
    if (!text.trim()) return
    setError(null)
    startTransition(async () => {
      try {
        await extractAndSaveTerms(contractId, text)
        setText('')
      } catch {
        setError('Ошибка извлечения условий. Попробуйте ещё раз.')
      }
    })
  }

  return (
    <div className="space-y-3">
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        rows={6}
        disabled={isPending}
        placeholder="Вставьте текст контракта для автоматического извлечения ключевых условий…"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button onClick={handleExtract} disabled={!text.trim() || isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Извлечение условий…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            {hasExistingTerms ? 'Переизвлечь условия' : 'Извлечь условия AI'}
          </>
        )}
      </Button>
    </div>
  )
}
