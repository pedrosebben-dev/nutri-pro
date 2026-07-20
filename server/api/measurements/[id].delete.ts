import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const measurement = await prisma.measurement.findFirst({
    where: { id, patient: { userId, deletedAt: null } },
  })
  if (!measurement) throw createError({ statusCode: 404, statusMessage: 'Medição não encontrada.' })

  await prisma.measurement.delete({ where: { id } })

  return { message: 'Medição removida.' }
})
