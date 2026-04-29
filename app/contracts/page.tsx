import { prisma } from '@/lib/prisma'
import { ContractStatus } from '@prisma/client'
import Link from 'next/link'
import { AlertTriangle, ChevronRight, Download } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { formatCurrency, formatDate, daysUntil } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/badge'
import { ContractFilters } from '@/components/contracts/ContractFilters'

const VALID_STATUSES = new Set<string>(['DRAFT', 'NEGOTIATION', 'SIGNED', 'EXPIRED'])

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: { status?: string; siteId?: string }
}) {
  const statusParam = searchParams?.status
  const siteIdParam = searchParams?.siteId

  const statusFilter =
    statusParam && VALID_STATUSES.has(statusParam) ? (statusParam as ContractStatus) : undefined

  const [contracts, sites] = await Promise.all([
    prisma.contract.findMany({
      where: {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(siteIdParam ? { siteId: siteIdParam } : {}),
      },
      include: { site: true },
      orderBy: [
        { expiryDate: { sort: 'asc', nulls: 'last' } },
        { createdAt: 'desc' },
      ],
    }),
    prisma.site.findMany({ orderBy: { name: 'asc' } }),
  ])

  const expiringCount = contracts.filter(c => {
    const days = daysUntil(c.expiryDate)
    return c.status === 'SIGNED' && days !== null && days > 0 && days <= 30
  }).length

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Контракты</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Реестр договоров с исследовательскими площадками · {contracts.length} записей
          </p>
        </div>
        <a
          href="/api/export/contracts"
          className={buttonVariants({ variant: 'outline', size: 'default' })}
        >
          <Download className="h-4 w-4" />
          Экспорт CSV
        </a>
      </div>

      {/* Expiry alert */}
      {expiringCount > 0 && (
        <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            <strong>{expiringCount} контракт(ов)</strong> истекают в ближайшие 30 дней — требуют внимания
          </span>
        </div>
      )}

      {/* Filters */}
      <ContractFilters
        sites={sites.map(s => ({ id: s.id, name: s.name, city: s.city }))}
        currentStatus={searchParams?.status ?? ''}
        currentSiteId={searchParams?.siteId ?? ''}
      />

      {/* Table */}
      <div className="mt-4 rounded-lg border border-gray-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-left">
              <th className="px-4 py-3 font-medium text-gray-500">Площадка</th>
              <th className="px-4 py-3 font-medium text-gray-500">Договор</th>
              <th className="px-4 py-3 font-medium text-gray-500">Статус</th>
              <th className="px-4 py-3 font-medium text-gray-500 text-right">₽ / пациент</th>
              <th className="px-4 py-3 font-medium text-gray-500 text-right">Обязательства</th>
              <th className="px-4 py-3 font-medium text-gray-500">Срок действия</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {contracts.map(contract => {
              const days = daysUntil(contract.expiryDate)
              const isExpiring =
                contract.status === 'SIGNED' && days !== null && days > 0 && days <= 30
              const isExpired = days !== null && days <= 0
              const obligations =
                contract.costPerPatient && contract.plannedPatients
                  ? Number(contract.costPerPatient) * contract.plannedPatients
                  : null

              return (
                <tr
                  key={contract.id}
                  className={isExpiring ? 'bg-amber-50/60' : 'hover:bg-gray-50/70'}
                >
                  <td className="px-4 py-3 max-w-[200px]">
                    <div className="font-medium text-gray-900 text-xs leading-snug line-clamp-2">
                      {contract.site.name}
                    </div>
                    {contract.site.city && (
                      <div className="text-xs text-gray-400 mt-0.5">{contract.site.city}</div>
                    )}
                  </td>

                  <td className="px-4 py-3 max-w-[260px]">
                    <span className="text-gray-700 line-clamp-2">{contract.title}</span>
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge status={contract.status} />
                  </td>

                  <td className="px-4 py-3 text-right tabular-nums text-gray-700">
                    {formatCurrency(
                      contract.costPerPatient ? Number(contract.costPerPatient) : null,
                    )}
                  </td>

                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className={obligations ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                      {formatCurrency(obligations)}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {contract.expiryDate ? (
                      <div>
                        <div className={isExpiring ? 'text-amber-700 font-medium' : 'text-gray-700'}>
                          {formatDate(contract.expiryDate)}
                        </div>
                        {days !== null && !isExpired && (
                          <div
                            className={`text-xs mt-0.5 ${isExpiring ? 'text-amber-600 font-medium' : 'text-gray-400'}`}
                          >
                            {isExpiring && '⚠️ '}ещё {days} дн.
                          </div>
                        )}
                        {isExpired && (
                          <div className="text-xs text-red-500 mt-0.5">истёк</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <Link
                      href={`/contracts/${contract.id}`}
                      className="inline-flex items-center gap-0.5 text-blue-600 hover:text-blue-700 text-sm font-medium whitespace-nowrap"
                    >
                      Открыть <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              )
            })}

            {contracts.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400">
                  Контракты не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
