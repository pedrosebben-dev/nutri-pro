import { prisma } from '~/server/utils/prisma'

/**
 * Exporta todos os dados do paciente em JSON.
 *
 * LGPD Art. 18, V (portabilidade) e II (acesso aos dados): o titular pode pedir
 * uma cópia do que é armazenado sobre ele. Dado de saúde é sensível (Art. 5º, II),
 * então o profissional precisa conseguir entregar isso sem depender do suporte.
 */
export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const patient = await prisma.patient.findFirst({
    where: { id, userId },
    include: {
      measurements: { orderBy: { measuredAt: 'asc' } },
      diets: { orderBy: { createdAt: 'asc' } },
      workouts: { orderBy: { createdAt: 'asc' } },
      user: { select: { name: true, crn: true, email: true } },
    },
  })

  if (!patient) throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })

  const { user: professional, userId: _omit, ...patientData } = patient

  const payload = {
    exportadoEm: new Date().toISOString(),
    aviso: 'Documento gerado a pedido do titular dos dados (LGPD Art. 18).',
    profissionalResponsavel: professional,
    paciente: patientData,
  }

  const filename = `dados-${patient.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`
  setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="${filename}"`)

  return payload
})
