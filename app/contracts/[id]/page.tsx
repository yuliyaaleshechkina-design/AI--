import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, AlertTriangle, Calendar, DollarSign, Users, Clock } from 'lucide-react'
import { formatCurrency, formatDate, daysUntil } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/badge'
import { StatusSelect } from '@/components/contracts/StatusSelect'
import { ExtractBlock } from '@/components/contracts/ExtractBlock'
import { ExtractedTermsView } from '@/components/contracts/ExtractedTermsView'

export default async function ContractDetailPage({ params }: { params: { id: string } }) {
  const contract = await prisma.contract.findUnique({
    where: { id: params.id },
    include: { site: true, extractedTerms: true },
  })

  if (!contract) notFound()

  const days = daysUntil(contract.expiryDate)
  const isExpiring = contract.status === 'SIGNED' && days !== null && days > 0 && days <= 30
  const isExpired = contract.expiryDate && days !== null && days <= 0
  const obligations =
    contract.costPerPatient && contract.plannedPatients
      ? Number(contract.costPerPatient) * contract.plannedPatients
      : null

  return (
    <div className="p-6 max-w-4xl">
      {/* Back */}
      <Link
        href="/contracts"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-5"
      >
        <ChevronLeft className="h-4 w-4" />
        Все контракты
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-6 mb-5">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-gray-900 leading-snug">{contract.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {contract.site.name}
            {contract.site.city ? ` · ${contract.site.city}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <StatusBadge status={contract.status} />
          <StatusSelect contractId={contract.id} currentStatus={contract.status} />
        </div>
      </div>

      {/* Alerts */}
      {isExpiring && (
        <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Срок действия контракта истекает через{' '}
          <strong className="mx-1">{days} дней</strong> — необходимо принять решение
        </div>
      )}
      {isExpired && (
        <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Срок действия контракта истёк
        </div>
      )}

      {/* Key terms grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <FieldCard
          icon={<DollarSign className="h-4 w-4" />}
          label="Стоимость за пациента"
          value={formatCurrency(contract.costPerPatient ? Number(contract.costPerPatient) : null)}
        />
        <FieldCard
          icon={<Users className="h-4 w-4" />}
          label="Плановых пациентов"
          value={contract.plannedPatients ? `${contract.plannedPatients} чел.` : '—'}
        />
        <FieldCard
          icon={<DollarSign className="h-4 w-4" />}
          label="Суммарные обязательства"
          value={formatCurrency(obligations)}
          highlight={!!obligations}
          hint={!obligations && !contract.plannedPatients ? 'Не указано число пациентов' : undefined}
        />
        <FieldCard
          icon={<Clock className="h-4 w-4" />}
          label="Срок оплаты"
          value={contract.paymentTermsDays ? `${contract.paymentTermsDays} дней` : '—'}
          warning={!!contract.paymentTermsDays && contract.paymentTermsDays > 30}
          hint={
            contract.paymentTermsDays && contract.paymentTermsDays > 30
              ? 'Нестандартный срок (стандарт: 30 дней)'
              : undefined
          }
        />
        <FieldCard
          icon={<Calendar className="h-4 w-4" />}
          label="Дата начала"
          value={formatDate(contract.startDate)}
        />
        <FieldCard
          icon={<Calendar className="h-4 w-4" />}
          label="Дата окончания"
          value={formatDate(contract.expiryDate)}
          warning={isExpiring}
          hint={
            isExpiring && days !== null
              ? `Осталось ${days} дней`
              : isExpired
                ? 'Срок истёк'
                : undefined
          }
        />
      </div>

      {/* Text conditions */}
      {contract.terminationConditions && (
        <TextField label="Условия расторжения" value={contract.terminationConditions} />
      )}
      {contract.penalties && (
        <TextField label="Штрафные санкции" value={contract.penalties} />
      )}

      {/* AI section */}
      <div className="mt-5 rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">AI-извлечение условий</h2>

        {contract.extractedTerms && (
          <>
            <ExtractedTermsView terms={contract.extractedTerms} />
            <div className="my-4 border-t border-gray-100" />
          </>
        )}

        <ExtractBlock
          contractId={contract.id}
          hasExistingTerms={!!contract.extractedTerms}
        />
      </div>
    </div>
  )
}

function FieldCard({
  icon,
  label,
  value,
  highlight,
  warning,
  hint,
}: {
  icon?: React.ReactNode
  label: string
  value: string
  highlight?: boolean
  warning?: boolean
  hint?: string
}) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        warning
          ? 'border-amber-200 bg-amber-50'
          : highlight
            ? 'border-blue-100 bg-blue-50'
            : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon && (
          <span className={`${warning ? 'text-amber-500' : highlight ? 'text-blue-500' : 'text-gray-400'}`}>
            {icon}
          </span>
        )}
        <p className="text-xs text-gray-500">{label}</p>
      </div>
      <p
        className={`text-base font-semibold tabular-nums ${
          highlight ? 'text-blue-700' : warning ? 'text-amber-700' : 'text-gray-900'
        }`}
      >
        {value}
      </p>
      {hint && (
        <p className={`text-xs mt-1 ${warning ? 'text-amber-600' : 'text-gray-400'}`}>{hint}</p>
      )}
    </div>
  )
}

function TextField({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-xs font-medium text-gray-500 mb-2">{label}</p>
      <p className="text-sm text-gray-700 leading-relaxed">{value}</p>
    </div>
  )
}
