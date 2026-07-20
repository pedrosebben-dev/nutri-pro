import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const patient = await prisma.patient.findFirst({ where: { id, userId, deletedAt: null } })
  if (!patient) throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })

  const weight = Number(body.weight)
  if (!weight || weight <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Informe o peso.' })
  }

  const optional = (v: unknown) => (v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v))

  const measurement = await prisma.measurement.create({
    data: {
      patientId: id,
      measuredAt: body.measuredAt ? new Date(body.measuredAt) : new Date(),
      weight,
      bodyFat: optional(body.bodyFat),
      waist: optional(body.waist),
      hip: optional(body.hip),
      arm: optional(body.arm),
      notes: body.notes?.trim() || null,
    },
  })

  // O peso do paciente reflete sempre a medição mais recente, para que dietas e
  // treinos gerados depois usem o valor atual.
  const latest = await prisma.measurement.findFirst({
    where: { patientId: id },
    orderBy: { measuredAt: 'desc' },
  })
  if (latest && latest.id === measurement.id) {
    await prisma.patient.update({ where: { id }, data: { weight } })
  }

  return measurement
})
