import { prisma } from '@/lib/prisma'
import { CompareClient } from '@/components/compare/CompareClient'

const STATUS_PRIORITY: Record<string, number> = {
  SIGNED: 0, NEGOTIATION: 1, DRAFT: 2, EXPIRED: 3,
}

export default async function ComparePage() {
  const contracts = await prisma.contract.findMany({
    include: { site: true },
  })

  const items = contracts
    .map(c => ({
      id: c.id,
      title: c.title,
      siteName: c.site.name,
      siteCity: c.site.city,
      status: c.status as 'DRAFT' | 'NEGOTIATION' | 'SIGNED' | 'EXPIRED',
    }))
    .sort((a, b) => {
      const pa = STATUS_PRIORITY[a.status] ?? 3
      const pb = STATUS_PRIORITY[b.status] ?? 3
      if (pa !== pb) return pa - pb
      return a.siteName.localeCompare(b.siteName, 'ru')
    })

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Сравнение условий</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Выберите 2–3 контракта для AI-анализа отклонений
        </p>
      </div>
      <CompareClient contracts={items} />
    </div>
  )
}
