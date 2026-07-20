import { prisma } from '~/server/utils/prisma'

/** Restaura um paciente que está na lixeira. */
export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const existing = await prisma.patient.findFirst({ where: { id, userId } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })

  if (!existing.deletedAt) {
    return { message: 'Paciente já está ativo.' }
  }

  await prisma.patient.update({ where: { id }, data: { deletedAt: null } })
  return { message: 'Paciente restaurado.' }
})
