'use client'

import { useTransition } from 'react'
import { ContractStatus } from '@prisma/client'
import { Select } from '@/components/ui/select'
import { STATUS_LABELS } from '@/components/ui/badge'
import { updateContractStatus } from '@/app/contracts/actions'

interface Props {
  contractId: string
  currentStatus: ContractStatus
}

export function StatusSelect({ contractId, currentStatus }: Props) {
  const [isPending, startTransition] = useTransition()

  return (
    <Select
      value={currentStatus}
      disabled={isPending}
      onChange={e =>
        startTransition(() =>
          updateContractStatus(contractId, e.target.value as ContractStatus),
        )
      }
    >
      {(Object.keys(STATUS_LABELS) as ContractStatus[]).map(status => (
        <option key={status} value={status}>
          {STATUS_LABELS[status]}
        </option>
      ))}
    </Select>
  )
}
