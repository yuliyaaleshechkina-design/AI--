import { prisma } from '@/lib/prisma'

const STATUS_LABELS: Record<string, string> = {
  DRAFT:       'Черновик',
  NEGOTIATION: 'На согласовании',
  SIGNED:      'Подписан',
  EXPIRED:     'Истёк',
}

function fmtDate(date: Date | null | undefined): string {
  if (!date) return ''
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

function cell(value: string | number | null | undefined): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

const HEADERS = [
  'Площадка',
  'Город',
  'Статус',
  'Договор',
  'Стоимость за пациента (руб.)',
  'Плановых пациентов',
  'Суммарные обязательства (руб.)',
  'Срок оплаты (дней)',
  'Штрафные санкции',
  'Дата начала',
  'Дата окончания',
  'Условия расторжения',
  'AI-риски и нестандартные условия',
]

export async function GET() {
  const contracts = await prisma.contract.findMany({
    include: { site: true, extractedTerms: true },
    orderBy: [
      { status: 'asc' },
      { site: { name: 'asc' } },
    ],
  })

  const rows = contracts.map(c => {
    const cost      = c.costPerPatient ? Number(c.costPerPatient) : null
    const patients  = c.plannedPatients ?? null
    const oblig     = cost && patients ? cost * patients : null

    return [
      cell(c.site.name),
      cell(c.site.city),
      cell(STATUS_LABELS[c.status] ?? c.status),
      cell(c.title),
      cell(cost),
      cell(patients),
      cell(oblig),
      cell(c.paymentTermsDays),
      cell(c.penalties),
      cell(fmtDate(c.startDate ?? undefined)),
      cell(fmtDate(c.expiryDate ?? undefined)),
      cell(c.terminationConditions),
      cell(c.extractedTerms?.aiRisks),
    ].join(',')
  })

  // UTF-8 BOM — required for correct Cyrillic display in Excel
  const csv = '﻿' + [HEADERS.map(cell).join(','), ...rows].join('\r\n')

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="contracts-export.csv"',
    },
  })
}
