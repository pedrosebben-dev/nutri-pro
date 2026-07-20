import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const patient = await prisma.patient.findFirst({ where: { id, userId, deletedAt: null } })
  if (!patient) throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })

  return prisma.measurement.findMany({
    where: { patientId: id },
    orderBy: { measuredAt: 'asc' },
  })
})
