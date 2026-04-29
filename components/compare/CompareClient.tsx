'use client'

import { useState, useTransition } from 'react'
import { Sparkles, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/badge'
import { runComparison } from '@/app/contracts/actions'
import type { ComparisonResult } from '@/lib/ai'

type ContractStatus = 'DRAFT' | 'NEGOTIATION' | 'SIGNED' | 'EXPIRED'

interface ContractItem {
  id: string
  title: string
  siteName: string
  siteCity: string | null
  status: ContractStatus
}

const MAX_SELECT = 3

export function CompareClient({ contracts }: { contracts: ContractItem[] }) {
  const [selected, setSelected] = useState<string[]>([])
  const [result, setResult] = useState<ComparisonResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const toggle = (id: string) => {
    setResult(null)
    setError(null)
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : prev.length < MAX_SELECT
          ? [...prev, id]
          : prev,
    )
  }

  const handleCompare = () => {
    setError(null)
    setResult(null)
    startTransition(async () => {
      try {
        const data = await runComparison(selected)
        setResult(data)
      } catch {
        setError('Ошибка сравнения. Попробуйте ещё раз.')
      }
    })
  }

  const columnHeaders = result?.deviations[0]?.values ?? []
  const hasDeviations = result && result.deviations.length > 0

  return (
    <div className="grid grid-cols-3 gap-5">
      {/* ── Selection panel ───────────────────────────────────────── */}
      <div className="col-span-1">
        <div className="rounded-lg border border-gray-200 bg-white flex flex-col">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900">Выберите контракты</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Выбрано: {selected.length} из {MAX_SELECT}
            </p>
          </div>

          <div className="overflow-y-auto max-h-[460px] divide-y divide-gray-50">
            {contracts.map(c => {
              const isSelected = selected.includes(c.id)
              const isDisabled = !isSelected && selected.length >= MAX_SELECT

              return (
                <label
                  key={c.id}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3 transition-colors',
                    isSelected && 'bg-blue-50',
                    isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={isDisabled}
                    onChange={() => toggle(c.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-900 leading-snug line-clamp-2">
                      {c.siteName}
                    </p>
                    {c.siteCity && (
                      <p className="text-xs text-gray-400 mt-0.5">{c.siteCity}</p>
                    )}
                    <div className="mt-1.5">
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                </label>
              )
            })}
          </div>

          <div className="px-4 py-3 border-t border-gray-100 space-y-2">
            <Button
              onClick={handleCompare}
              disabled={selected.length < 2 || isPending}
              className="w-full"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Анализ…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Сравнить условия
                </>
              )}
            </Button>
            {selected.length < 2 && (
              <p className="text-xs text-gray-400 text-center">
                Выберите минимум 2 контракта
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Results panel ─────────────────────────────────────────── */}
      <div className="col-span-2 space-y-4">

        {/* Empty state */}
        {!result && !error && !isPending && (
          <div className="rounded-lg border border-dashed border-gray-200 px-6 py-14 text-center">
            <p className="text-sm font-medium text-gray-500">
              Выберите контракты и нажмите «Сравнить условия»
            </p>
            <p className="text-xs text-gray-400 mt-1">
              AI проанализирует отклонения от стандартных условий
            </p>
          </div>
        )}

        {/* Loading */}
        {isPending && (
          <div className="rounded-lg border border-gray-200 bg-white px-6 py-14 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Анализируем условия контрактов…</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Deviation table */}
        {result && !isPending && (
          <>
            <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-900">Сравнение условий</p>
                <span className="text-xs text-gray-400">
                  {result.deviations.filter(d => d.hasDeviation).length} отклонений из{' '}
                  {result.deviations.length} параметров
                </span>
              </div>

              {!hasDeviations ? (
                <div className="px-4 py-6 text-center text-sm text-gray-400">
                  Данные для сравнения недоступны
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-white">
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 min-w-[160px]">
                          Параметр
                        </th>
                        <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 min-w-[110px]">
                          Стандарт
                        </th>
                        {columnHeaders.map(v => (
                          <th
                            key={v.contractId}
                            className="px-4 py-2.5 text-left text-xs font-medium text-gray-700 max-w-[160px]"
                          >
                            <span className="block truncate" title={v.siteName}>
                              {v.siteName}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {result.deviations.map(row => (
                        <tr
                          key={row.parameter}
                          className={row.hasDeviation ? 'bg-amber-50/60' : 'bg-white'}
                        >
                          {/* Parameter name */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {row.hasDeviation ? (
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 text-gray-300 shrink-0" />
                              )}
                              <span className="text-xs text-gray-700 font-medium">
                                {row.parameter}
                              </span>
                            </div>
                            {row.deviationNote && (
                              <p className="text-xs text-amber-600 mt-1 pl-5 leading-tight">
                                {row.deviationNote}
                              </p>
                            )}
                          </td>

                          {/* Standard */}
                          <td className="px-4 py-3 text-xs text-gray-400">
                            {row.standard ?? '—'}
                          </td>

                          {/* Values per contract */}
                          {row.values.map(v => (
                            <td key={v.contractId} className="px-4 py-3">
                              <span
                                className={cn(
                                  'text-xs font-semibold',
                                  row.hasDeviation ? 'text-amber-700' : 'text-gray-700',
                                )}
                              >
                                {v.value}
                              </span>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* AI summary */}
            {result.summary && (
              <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  <span className="text-xs font-semibold text-blue-700">AI-вывод</span>
                </div>
                <p className="text-sm text-blue-800 leading-relaxed">{result.summary}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
