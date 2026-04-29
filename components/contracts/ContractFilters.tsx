'use client'

import { useRouter } from 'next/navigation'
import { ContractStatus } from '@prisma/client'
import { Select } from '@/components/ui/select'
import { STATUS_LABELS } from '@/components/ui/badge'

interface Site {
  id: string
  name: string
  city: string | null
}

interface Props {
  sites: Site[]
  currentStatus: string
  currentSiteId: string
}

export function ContractFilters({ sites, currentStatus, currentSiteId }: Props) {
  const router = useRouter()

  const update = (key: 'status' | 'siteId', value: string) => {
    const params = new URLSearchParams()
    const newStatus = key === 'status' ? value : currentStatus
    const newSiteId = key === 'siteId' ? value : currentSiteId
    if (newStatus) params.set('status', newStatus)
    if (newSiteId) params.set('siteId', newSiteId)
    const qs = params.toString()
    router.push(`/contracts${qs ? `?${qs}` : ''}`)
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Select
        value={currentStatus}
        onChange={e => update('status', e.target.value)}
        aria-label="Фильтр по статусу"
      >
        <option value="">Все статусы</option>
        {(Object.entries(STATUS_LABELS) as [ContractStatus, string][]).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </Select>

      <Select
        value={currentSiteId}
        onChange={e => update('siteId', e.target.value)}
        aria-label="Фильтр по площадке"
        className="max-w-xs"
      >
        <option value="">Все площадки</option>
        {sites.map(site => (
          <option key={site.id} value={site.id}>
            {site.name}{site.city ? ` (${site.city})` : ''}
          </option>
        ))}
      </Select>
    </div>
  )
}
