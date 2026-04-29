import { PrismaClient, ContractStatus } from '@prisma/client'

const prisma = new PrismaClient()

const d = (days: number) => new Date(Date.now() + days * 86400000)

async function main() {
  await prisma.extractedTerms.deleteMany()
  await prisma.contract.deleteMany()
  await prisma.site.deleteMany()

  const sitesData = [
    { name: 'ФГБУ «НМИЦ онкологии им. Н.Н. Блохина»', city: 'Москва' },
    { name: 'ФГБУ «НМИЦ кардиологии им. акад. Е.И. Чазова»', city: 'Москва' },
    { name: 'ГБУЗ «ГКБ им. С.П. Боткина»', city: 'Москва' },
    { name: 'ФГБОУ ВО «Первый МГМУ им. И.М. Сеченова»', city: 'Москва' },
    { name: 'ФГБОУ ВО «РНИМУ им. Н.И. Пирогова»', city: 'Москва' },
    { name: 'ФГБУ «НМИЦ им. В.А. Алмазова»', city: 'Санкт-Петербург' },
    { name: 'ГБУЗ «Городская клиническая больница № 31»', city: 'Санкт-Петербург' },
    { name: 'ФГБУ «НМХЦ им. Н.И. Пирогова»', city: 'Санкт-Петербург' },
    { name: 'ГБУЗ «Областная клиническая больница»', city: 'Новосибирск' },
    { name: 'ФГБУ «ННИИТО им. Я.Л. Цивьяна»', city: 'Новосибирск' },
    { name: 'ГАУЗ «РКБ МЗ Республики Татарстан»', city: 'Казань' },
    { name: 'ФГБОУ ВО «Казанский государственный медицинский университет»', city: 'Казань' },
    { name: 'КГБУЗ «Краевая клиническая больница»', city: 'Красноярск' },
    { name: 'ГБУЗ «Свердловская областная клиническая больница № 1»', city: 'Екатеринбург' },
    { name: 'ФГБУ «Уральский НМИЦ радиологии»', city: 'Екатеринбург' },
    { name: 'ГБУЗ «Нижегородская областная клиническая больница»', city: 'Нижний Новгород' },
    { name: 'ГБУЗ «Самарская областная клиническая больница»', city: 'Самара' },
    { name: 'ГБУЗ «Пермская краевая клиническая больница»', city: 'Пермь' },
    { name: 'ГБУЗ «Волгоградская областная клиническая больница № 1»', city: 'Волгоград' },
    { name: 'ФГБОУ ВО «Сибирский государственный медицинский университет»', city: 'Томск' },
    { name: 'ГБУЗ «Хабаровская краевая клиническая больница»', city: 'Хабаровск' },
    { name: 'ГБУЗ «Республиканская клиническая больница»', city: 'Уфа' },
  ]

  const sites = []
  for (const data of sitesData) {
    const site = await prisma.site.create({ data })
    sites.push(site)
  }

  const [
    blokhin, chazov, botkin, sechenov, pirogov_msk,
    almazov, spb31, pirogov_spb,
    nsk_okb, tsivyan,
    rkb_kazan, kgmu_kazan,
    krasnoyarsk, ekb_sokb, ekb_ural,
    nn_okb, samara, perm, volgograd, sibgmu,
    khabarovsk, ufa,
  ] = sites

  const contracts = [
    // ── SIGNED, истекают в ближайшие 30 дней (алерты) ─────────────────────
    {
      siteId: blokhin.id,
      title: 'Договор № КИ-2023-041 на проведение клинического исследования',
      status: ContractStatus.SIGNED,
      startDate: d(-365),
      expiryDate: d(12),
      costPerPatient: 52000,
      plannedPatients: 45,
      paymentTermsDays: 30,
      terminationConditions: 'Расторжение по соглашению сторон. Срок уведомления — 60 дней. Компенсация фактически понесённых расходов.',
      penalties: 'Штраф 10% от стоимости договора за каждый месяц нарушения сроков включения пациентов.',
      currency: 'RUB',
    },
    {
      siteId: almazov.id,
      title: 'Договор № КИ-2023-017 о сотрудничестве в рамках КИ фазы III',
      status: ContractStatus.SIGNED,
      startDate: d(-300),
      expiryDate: d(8),
      costPerPatient: 48000,
      plannedPatients: 30,
      paymentTermsDays: 45, // нестандартный
      terminationConditions: 'Расторжение возможно при условии письменного уведомления за 90 дней. Форс-мажорная оговорка отсутствует.', // нестандартный
      penalties: 'Штраф 15% суммы договора плюс возмещение прямых убытков исследовательского центра.', // нестандартный
      currency: 'RUB',
    },
    {
      siteId: chazov.id,
      title: 'Договор № КИ-2024-003 на участие в многоцентровом КИ',
      status: ContractStatus.SIGNED,
      startDate: d(-400),
      expiryDate: d(22),
      costPerPatient: 45000,
      plannedPatients: 40,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия расторжения. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% от суммы контракта при нарушении сроков.',
      currency: 'RUB',
    },
    {
      siteId: sibgmu.id,
      title: 'Договор № КИ-2023-088 на проведение КИ в ФГБОУ ВО СибГМУ',
      status: ContractStatus.SIGNED,
      startDate: d(-350),
      expiryDate: d(27),
      costPerPatient: 39000,
      plannedPatients: 25,
      paymentTermsDays: 30,
      terminationConditions: 'Расторжение по инициативе спонсора. Срок уведомления — 30 дней.',
      penalties: 'Штраф не предусмотрен при расторжении по инициативе спонсора.',
      currency: 'RUB',
    },
    // ── SIGNED, активные ──────────────────────────────────────────────────
    {
      siteId: botkin.id,
      title: 'Договор № КИ-2024-021 — КИ фазы III, ГКБ им. Боткина',
      status: ContractStatus.SIGNED,
      startDate: d(-180),
      expiryDate: d(185),
      costPerPatient: 47500,
      plannedPatients: 50,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: sechenov.id,
      title: 'Договор № КИ-2024-035 — КИ фазы II, Первый МГМУ',
      status: ContractStatus.SIGNED,
      startDate: d(-90),
      expiryDate: d(275),
      costPerPatient: 62000, // нестандартный — значительно выше среднего
      plannedPatients: 35,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: pirogov_msk.id,
      title: 'Договор № КИ-2024-042 — КИ фазы III, РНИМУ им. Пирогова',
      status: ContractStatus.SIGNED,
      startDate: d(-120),
      expiryDate: d(245),
      costPerPatient: 45000,
      plannedPatients: 40,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: rkb_kazan.id,
      title: 'Договор № КИ-2024-056 — многоцентровое КИ, РКБ Казань',
      status: ContractStatus.SIGNED,
      startDate: d(-60),
      expiryDate: d(305),
      costPerPatient: 44000,
      plannedPatients: 30,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: ekb_sokb.id,
      title: 'Договор № КИ-2024-061 — КИ фазы III, СОКБ № 1 Екатеринбург',
      status: ContractStatus.SIGNED,
      startDate: d(-45),
      expiryDate: d(320),
      costPerPatient: 46500,
      plannedPatients: null, // не заполнено — обязательства не считаются
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: nn_okb.id,
      title: 'Договор № КИ-2024-071 — многоцентровое КИ, НОКБ Нижний Новгород',
      status: ContractStatus.SIGNED,
      startDate: d(-30),
      expiryDate: d(335),
      costPerPatient: 43000,
      plannedPatients: 20,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: samara.id,
      title: 'Договор № КИ-2024-082 — КИ фазы II, СОКБ Самара',
      status: ContractStatus.SIGNED,
      startDate: d(-15),
      expiryDate: d(350),
      costPerPatient: 55000, // выше среднего
      plannedPatients: 28,
      paymentTermsDays: 60, // нестандартный
      terminationConditions: 'Расторжение при уведомлении за 45 дней. Без компенсации незавершённых процедур.',
      penalties: 'Штраф 12% суммы договора.',
      currency: 'RUB',
    },
    // ── NEGOTIATION ───────────────────────────────────────────────────────
    {
      siteId: spb31.id,
      title: 'Договор № КИ-2024-091 — КИ фазы III, ГКБ № 31 СПб',
      status: ContractStatus.NEGOTIATION,
      startDate: null,
      expiryDate: null,
      costPerPatient: 48000,
      plannedPatients: 35,
      paymentTermsDays: 30,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: pirogov_spb.id,
      title: 'Договор № КИ-2024-092 — КИ фазы III, НМХЦ им. Пирогова СПб',
      status: ContractStatus.NEGOTIATION,
      startDate: null,
      expiryDate: null,
      costPerPatient: 51000,
      plannedPatients: 30,
      paymentTermsDays: 30,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: tsivyan.id,
      title: 'Договор № КИ-2024-093 — КИ фазы II, ННИИТО им. Цивьяна',
      status: ContractStatus.NEGOTIATION,
      startDate: null,
      expiryDate: null,
      costPerPatient: 49000,
      plannedPatients: null,
      paymentTermsDays: 30,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: kgmu_kazan.id,
      title: 'Договор № КИ-2024-094 — КИ фазы III, КГМУ Казань',
      status: ContractStatus.NEGOTIATION,
      startDate: null,
      expiryDate: null,
      costPerPatient: 47000,
      plannedPatients: 25,
      paymentTermsDays: 45, // нестандартный
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: perm.id,
      title: 'Договор № КИ-2024-095 — многоцентровое КИ, ПККБ Пермь',
      status: ContractStatus.NEGOTIATION,
      startDate: null,
      expiryDate: null,
      costPerPatient: 44500,
      plannedPatients: 30,
      paymentTermsDays: 30,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    // ── DRAFT ─────────────────────────────────────────────────────────────
    {
      siteId: volgograd.id,
      title: 'Договор № КИ-2024-101 — КИ фазы III, ВОБ № 1 Волгоград',
      status: ContractStatus.DRAFT,
      startDate: null,
      expiryDate: null,
      costPerPatient: null,
      plannedPatients: null,
      paymentTermsDays: null,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: ekb_ural.id,
      title: 'Договор № КИ-2024-102 — КИ фазы II, Уральский НМИЦ',
      status: ContractStatus.DRAFT,
      startDate: null,
      expiryDate: null,
      costPerPatient: 50000,
      plannedPatients: 20,
      paymentTermsDays: null,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: khabarovsk.id,
      title: 'Договор № КИ-2024-103 — многоцентровое КИ, ХККБ',
      status: ContractStatus.DRAFT,
      startDate: null,
      expiryDate: null,
      costPerPatient: null,
      plannedPatients: null,
      paymentTermsDays: null,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    {
      siteId: ufa.id,
      title: 'Договор № КИ-2024-104 — КИ фазы III, РКБ Уфа',
      status: ContractStatus.DRAFT,
      startDate: null,
      expiryDate: null,
      costPerPatient: 46000,
      plannedPatients: 25,
      paymentTermsDays: null,
      terminationConditions: null,
      penalties: null,
      currency: 'RUB',
    },
    // ── EXPIRED ───────────────────────────────────────────────────────────
    {
      siteId: krasnoyarsk.id,
      title: 'Договор № КИ-2022-015 — КИ фазы II, ККБ Красноярск',
      status: ContractStatus.EXPIRED,
      startDate: d(-730),
      expiryDate: d(-30),
      costPerPatient: 38000,
      plannedPatients: 40,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: nsk_okb.id,
      title: 'Договор № КИ-2022-031 — КИ фазы III, ОКБ Новосибирск',
      status: ContractStatus.EXPIRED,
      startDate: d(-800),
      expiryDate: d(-60),
      costPerPatient: 40000,
      plannedPatients: 35,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
    {
      siteId: volgograd.id,
      title: 'Договор № КИ-2023-008 — КИ фазы II, ВОБ № 1 Волгоград (предыдущий)',
      status: ContractStatus.EXPIRED,
      startDate: d(-500),
      expiryDate: d(-5),
      costPerPatient: 41000,
      plannedPatients: 30,
      paymentTermsDays: 30,
      terminationConditions: 'Стандартные условия. Срок уведомления — 30 дней.',
      penalties: 'Штраф 10% суммы договора.',
      currency: 'RUB',
    },
  ]

  for (const data of contracts) {
    await prisma.contract.create({ data })
  }

  console.log(`✅ Seed завершён: ${sites.length} площадок, ${contracts.length} контрактов`)
  console.log(`   📋 SIGNED: ${contracts.filter(c => c.status === ContractStatus.SIGNED).length}`)
  console.log(`   🔄 NEGOTIATION: ${contracts.filter(c => c.status === ContractStatus.NEGOTIATION).length}`)
  console.log(`   📝 DRAFT: ${contracts.filter(c => c.status === ContractStatus.DRAFT).length}`)
  console.log(`   ❌ EXPIRED: ${contracts.filter(c => c.status === ContractStatus.EXPIRED).length}`)
  console.log(`   ⚠️  Истекают в 30 дней: ${contracts.filter(c => {
    if (!c.expiryDate || c.status !== ContractStatus.SIGNED) return false
    const days = (c.expiryDate.getTime() - Date.now()) / 86400000
    return days > 0 && days <= 30
  }).length}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
