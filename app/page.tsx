import dynamic from 'next/dynamic'
import Link from 'next/link'
import { AlertTriangle, FileText, CheckCircle2, Clock, Banknote, ArrowRight } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { daysUntil, formatDate, formatMillions } from '@/lib/utils'
import { AiSummaryBlock } from '@/components/dashboard/AiSummaryBlock'

const StatusChart = dynamic(() => import('@/components/dashboard/StatusChart'), {
  ssr: false,
  loading: () => <div className="h-[180px] rounded-lg bg-gray-100 animate-pulse" />,
})

export default async function DashboardPage() {
  const [contracts, statusGroups] = await Promise.all([
    prisma.contract.findMany({
      include: { site: true },
      orderBy: { expiryDate: { sort: 'asc', nulls: 'last' } },
    }),
    prisma.contract.groupBy({ by: ['status'], _count: { _all: true } }),
  ])

  const byStatus = Object.fromEntries(statusGroups.map(g => [g.status, g._count._all]))

  const expiring = contracts.filter(c => {
    const days = daysUntil(c.expiryDate)
    return c.status === 'SIGNED' && days !== null && days > 0 && days <= 30
  })

  const obligations = contracts
    .filter(c => c.status === 'SIGNED' && c.costPerPatient && c.plannedPatients)
    .reduce((sum, c) => sum + Number(c.costPerPatient) * c.plannedPatients!, 0)

  const chartData = [
    { name: 'Черновик',   value: byStatus.DRAFT ?? 0,       color: '#9CA3AF' },
    { name: 'На согл.',   value: byStatus.NEGOTIATION ?? 0, color: '#F59E0B' },
    { name: 'Подписан',   value: byStatus.SIGNED ?? 0,      color: '#22C55E' },
    { name: 'Истёк',      value: byStatus.EXPIRED ?? 0,     color: '#EF4444' },
  ]

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Дашборд</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Портфель контрактов · {contracts.length} записей
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-5 gap-4">
        <KpiCard
          icon={<FileText className="h-5 w-5" />}
          label="Всего контрактов"
          value={contracts.length}
        />
        <KpiCard
          icon={<CheckCircle2 className="h-5 w-5" />}
          label="Подписано"
          value={byStatus.SIGNED ?? 0}
          accent="green"
        />
        <KpiCard
          icon={<Clock className="h-5 w-5" />}
          label="На согласовании"
          value={byStatus.NEGOTIATION ?? 0}
          accent="amber"
        />
        <KpiCard
          icon={<AlertTriangle className="h-5 w-5" />}
          label="Истекают ≤30 дней"
          value={expiring.length}
          accent={expiring.length > 0 ? 'red' : 'gray'}
        />
        <KpiCard
          icon={<Banknote className="h-5 w-5" />}
          label="Обязательства (подписаны)"
          value={formatMillions(obligations)}
          accent="blue"
        />
      </div>

      {/* Chart + Alerts */}
      <div className="grid grid-cols-5 gap-4">
        {/* Status distribution */}
        <div className="col-span-2 rounded-lg border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Распределение по статусам</h2>
          <StatusChart data={chartData} />
        </div>

        {/* Expiry alerts */}
        <div className="col-span-3 rounded-lg border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-gray-900">
              Истекают в ближайшие 30 дней
            </h2>
            {expiring.length > 0 && (
              <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                {expiring.length}
              </span>
            )}
          </div>

          {expiring.length === 0 ? (
            <p className="text-sm text-gray-400">Срочных контрактов нет</p>
          ) : (
            <div className="space-y-2">
              {expiring.map(c => {
                const days = daysUntil(c.expiryDate)!
                return (
                  <Link
                    key={c.id}
                    href={`/contracts/${c.id}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 border border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {c.site.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{c.title}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      <div className="text-right">
                        <p className="text-xs text-gray-500">{formatDate(c.expiryDate)}</p>
                        <p
                          className={`text-xs font-semibold mt-0.5 ${
                            days <= 10 ? 'text-red-600' : 'text-amber-600'
                          }`}
                        >
                          {days} дн.
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-gray-500 transition-colors" />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* AI Summary */}
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">AI-сводка портфеля</h2>
        <AiSummaryBlock />
      </div>
    </div>
  )
}

// ─── KPI Card ────────────────────────────────────────────────────────────────

type Accent = 'green' | 'amber' | 'red' | 'blue' | 'gray'

const ACCENT: Record<Accent, { icon: string; value: string }> = {
  green: { icon: 'text-green-500', value: 'text-green-700' },
  amber: { icon: 'text-amber-500', value: 'text-amber-700' },
  red:   { icon: 'text-red-500',   value: 'text-red-700' },
  blue:  { icon: 'text-blue-500',  value: 'text-blue-700' },
  gray:  { icon: 'text-gray-400',  value: 'text-gray-900' },
}

function KpiCard({
  icon,
  label,
  value,
  accent = 'gray',
}: {
  icon: React.ReactNode
  label: string
  value: number | string
  accent?: Accent
}) {
  const styles = ACCENT[accent]
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className={`mb-2 ${styles.icon}`}>{icon}</div>
      <p className="text-xs text-gray-500 leading-tight">{label}</p>
      <p className={`text-2xl font-bold mt-1 tabular-nums leading-none ${styles.value}`}>
        {value}
      </p>
    </div>
  )
}
