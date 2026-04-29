'use server'

import { revalidatePath } from 'next/cache'
import { ContractStatus } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getAIProvider, type ContractSummaryInput, type ComparisonResult } from '@/lib/ai'

export async function updateContractStatus(contractId: string, status: ContractStatus) {
  await prisma.contract.update({
    where: { id: contractId },
    data: { status },
  })
  revalidatePath('/contracts')
  revalidatePath(`/contracts/${contractId}`)
}

export async function extractAndSaveTerms(contractId: string, contractText: string) {
  const terms = await getAIProvider().extractTerms(contractText)

  const data = {
    costPerPatient:        terms.costPerPatient,
    plannedPatients:       terms.plannedPatients,
    paymentTermsDays:      terms.paymentTermsDays,
    penaltyAmount:         terms.penaltyAmount,
    penaltyDescription:    terms.penaltyDescription,
    terminationNoticeDays: terms.terminationNoticeDays,
    expiryDate:            terms.expiryDate ? new Date(terms.expiryDate) : null,
    aiRisks:               terms.aiRisks,
    rawJson:               JSON.parse(JSON.stringify(terms)),
    extractedAt:           new Date(),
  }

  await prisma.extractedTerms.upsert({
    where:  { contractId },
    update: data,
    create: { contractId, ...data },
  })

  revalidatePath(`/contracts/${contractId}`)
}

export async function getAiPortfolioSummary(): Promise<string> {
  const contracts = await prisma.contract.findMany({
    include: { site: true, extractedTerms: true },
  })

  const input: ContractSummaryInput[] = contracts.map(c => ({
    id: c.id,
    title: c.title,
    siteName: c.site.name,
    status: c.status,
    costPerPatient: c.costPerPatient ? Number(c.costPerPatient) : null,
    plannedPatients: c.plannedPatients ?? c.extractedTerms?.plannedPatients ?? null,
    paymentTermsDays: c.paymentTermsDays ?? null,
    penaltyAmount: c.extractedTerms?.penaltyAmount
      ? Number(c.extractedTerms.penaltyAmount)
      : null,
    terminationNoticeDays: c.extractedTerms?.terminationNoticeDays ?? null,
    expiryDate: c.expiryDate ? c.expiryDate.toISOString() : null,
  }))

  return getAIProvider().generatePortfolioSummary(input)
}

export async function runComparison(contractIds: string[]): Promise<ComparisonResult> {
  if (contractIds.length < 2) throw new Error('Необходимо выбрать минимум 2 контракта')

  const contracts = await prisma.contract.findMany({
    where: { id: { in: contractIds } },
    include: { site: true, extractedTerms: true },
  })

  const input: ContractSummaryInput[] = contracts.map(c => ({
    id: c.id,
    title: c.title,
    siteName: c.site.name,
    status: c.status,
    costPerPatient: c.costPerPatient ? Number(c.costPerPatient) : null,
    plannedPatients: c.plannedPatients ?? c.extractedTerms?.plannedPatients ?? null,
    paymentTermsDays: c.paymentTermsDays ?? null,
    penaltyAmount: c.extractedTerms?.penaltyAmount
      ? Number(c.extractedTerms.penaltyAmount)
      : null,
    terminationNoticeDays: c.extractedTerms?.terminationNoticeDays ?? null,
    expiryDate: c.expiryDate ? c.expiryDate.toISOString() : null,
  }))

  return getAIProvider().compareContracts(input)
}
