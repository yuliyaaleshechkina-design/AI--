import { ExtractedTerms } from '@prisma/client'
import { CheckCircle2, AlertTriangle } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export function ExtractedTermsView({ terms }: { terms: ExtractedTerms }) {
  const rows: { label: string; value: string | null }[] = [
    {
      label: 'Стоимость за пациента',
      value: terms.costPerPatient ? formatCurrency(Number(terms.costPerPatient)) : null,
    },
    {
      label: 'Плановых пациентов',
      value: terms.plannedPatients != null ? `${terms.plannedPatients} чел.` : null,
    },
    {
      label: 'Срок оплаты',
      value: terms.paymentTermsDays != null ? `${terms.paymentTermsDays} дней` : null,
    },
    {
      label: 'Штраф',
      value: terms.penaltyAmount ? formatCurrency(Number(terms.penaltyAmount)) : null,
    },
    {
      label: 'Описание штрафа',
      value: terms.penaltyDescription,
    },
    {
      label: 'Срок уведомления о расторжении',
      value: terms.terminationNoticeDays != null ? `${terms.terminationNoticeDays} дней` : null,
    },
    {
      label: 'Дата окончания (из текста)',
      value: terms.expiryDate ? formatDate(terms.expiryDate) : null,
    },
  ]

  const filledRows = rows.filter(r => r.value !== null)
  const missingLabels = rows.filter(r => r.value === null).map(r => r.label)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-green-700">
          <CheckCircle2 className="h-4 w-4" />
          Условия извлечены
        </div>
        <span className="text-xs text-gray-400">{formatDate(terms.extractedAt)}</span>
      </div>

      {/* Extracted fields */}
      <div className="rounded-lg border border-gray-200 overflow-hidden mb-3">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-gray-100">
            {filledRows.map(row => (
              <tr key={row.label} className="bg-white">
                <td className="px-4 py-2.5 text-gray-500 w-[45%]">{row.label}</td>
                <td className="px-4 py-2.5 text-gray-900 font-medium">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Missing fields note */}
      {missingLabels.length > 0 && (
        <p className="text-xs text-gray-400 mb-3">
          Не найдено в тексте: {missingLabels.join(', ')}
        </p>
      )}

      {/* Risk flags */}
      {terms.aiRisks && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span className="text-xs font-medium text-amber-700">Риски и нестандартные условия</span>
          </div>
          <p className="text-xs text-amber-700 whitespace-pre-line leading-relaxed">
            {terms.aiRisks}
          </p>
        </div>
      )}
    </div>
  )
}
