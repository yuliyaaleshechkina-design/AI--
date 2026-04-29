import type { AIProvider, ExtractedTermsDTO, ContractSummaryInput, ComparisonResult } from '../types'

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()

export class MockProvider implements AIProvider {
  async extractTerms(_contractText: string): Promise<ExtractedTermsDTO> {
    await delay(900)
    return {
      costPerPatient: 48500,
      plannedPatients: 30,
      paymentTermsDays: 30,
      penaltyAmount: 150000,
      penaltyDescription:
        'Штраф за нарушение сроков включения пациентов — 5% от стоимости договора за каждый месяц просрочки',
      terminationNoticeDays: 60,
      expiryDate: daysFromNow(90),
      aiRisks:
        '⚠️ Срок уведомления о расторжении (60 дней) превышает стандарт (30 дней)\n⚠️ Стоимость за пациента на 8% выше среднего по портфелю\n⚠️ Отсутствует форс-мажорная оговорка',
    }
  }

  async compareContracts(contracts: ContractSummaryInput[]): Promise<ComparisonResult> {
    await delay(1200)

    const fmt = (n: number | null, suffix = '') =>
      n != null ? `${n.toLocaleString('ru-RU')}${suffix}` : 'не указано'

    const deviations = [
      {
        parameter: 'Стоимость за пациента',
        standard: '45 000 ₽',
        values: contracts.map(c => ({
          contractId: c.id,
          siteName: c.siteName,
          value: fmt(c.costPerPatient, ' ₽'),
        })),
        hasDeviation: contracts.some(c => c.costPerPatient != null && c.costPerPatient > 50000),
        deviationNote: 'У ряда площадок стоимость превышает стандарт более чем на 10%',
      },
      {
        parameter: 'Срок оплаты',
        standard: '30 дней',
        values: contracts.map(c => ({
          contractId: c.id,
          siteName: c.siteName,
          value: fmt(c.paymentTermsDays, ' дн.'),
        })),
        hasDeviation: contracts.some(c => c.paymentTermsDays != null && c.paymentTermsDays > 30),
        deviationNote: 'Одна или несколько площадок имеют нестандартный срок оплаты',
      },
      {
        parameter: 'Уведомление о расторжении',
        standard: '30 дней',
        values: contracts.map(c => ({
          contractId: c.id,
          siteName: c.siteName,
          value: fmt(c.terminationNoticeDays, ' дн.'),
        })),
        hasDeviation: contracts.some(
          c => c.terminationNoticeDays != null && c.terminationNoticeDays > 30,
        ),
        deviationNote: 'Обнаружены условия с расширенным периодом расторжения',
      },
      {
        parameter: 'Штраф',
        standard: '10% от суммы договора',
        values: contracts.map(c => ({
          contractId: c.id,
          siteName: c.siteName,
          value: fmt(c.penaltyAmount, ' ₽'),
        })),
        hasDeviation: contracts.some(c => c.penaltyAmount != null && c.penaltyAmount > 200000),
        deviationNote: 'Размер штрафа у отдельных площадок не соответствует стандартному шаблону',
      },
    ]

    const deviationCount = deviations.filter(d => d.hasDeviation).length

    const summary =
      `Анализ ${contracts.length} контрактов выявил отклонения в ${deviationCount} из ${deviations.length} ключевых параметров. ` +
      `Наиболее критичное — завышенная стоимость за пациента и нестандартные сроки оплаты. ` +
      `Рекомендуется провести переговоры по унификации условий до подписания оставшихся контрактов.`

    return { deviations, summary }
  }

  async generatePortfolioSummary(contracts: ContractSummaryInput[]): Promise<string> {
    await delay(1000)

    const total = contracts.length
    const signed = contracts.filter(c => c.status === 'SIGNED').length
    const draft = contracts.filter(c => c.status === 'DRAFT').length
    const negotiation = contracts.filter(c => c.status === 'NEGOTIATION').length
    const expiring = contracts.filter(c => {
      if (!c.expiryDate) return false
      const days = (new Date(c.expiryDate).getTime() - Date.now()) / 86400000
      return days > 0 && days <= 30
    }).length

    const today = new Date().toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

    return `Сводка портфеля контрактов по состоянию на ${today}

Всего контрактов: ${total}
  • Подписано и активно: ${signed}
  • На согласовании: ${negotiation}
  • Черновиков: ${draft}
  • Истекают в ближайшие 30 дней: ${expiring}

Ключевые риски:
  ⚠️ ${expiring} контрактов требуют немедленного решения по продлению или закрытию
  ⚠️ По ряду площадок выявлены нестандартные финансовые условия — рекомендуется аудит
  ⚠️ ${negotiation} контрактов на согласовании — необходимо ускорить процесс подписания

Рекомендации:
  • Приоритизировать подписание контрактов на согласовании до конца месяца
  • Провести сравнительный анализ финансовых условий перед продлением истекающих контрактов
  • Установить автоматические напоминания за 60 дней до истечения срока`
  }

  async identifyRisks(contract: ContractSummaryInput): Promise<string> {
    await delay(600)

    const risks: string[] = []

    if (contract.expiryDate) {
      const days = (new Date(contract.expiryDate).getTime() - Date.now()) / 86400000
      if (days <= 0) risks.push('Срок действия контракта истёк')
      else if (days <= 30) risks.push(`Контракт истекает через ${Math.round(days)} дней`)
    }
    if (contract.costPerPatient != null && contract.costPerPatient > 50000) {
      risks.push('Стоимость за пациента выше среднего по портфелю')
    }
    if (!contract.paymentTermsDays) {
      risks.push('Срок оплаты не указан')
    } else if (contract.paymentTermsDays > 30) {
      risks.push(`Срок оплаты (${contract.paymentTermsDays} дн.) превышает стандарт`)
    }
    if (contract.terminationNoticeDays != null && contract.terminationNoticeDays > 30) {
      risks.push(`Срок уведомления о расторжении (${contract.terminationNoticeDays} дн.) нестандартный`)
    }
    if (!contract.penaltyAmount) {
      risks.push('Штрафные санкции не определены')
    }

    return risks.length > 0
      ? risks.map(r => `⚠️ ${r}`).join('\n')
      : '✅ Явных рисков не обнаружено'
  }
}
