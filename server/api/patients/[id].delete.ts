import { prisma } from '~/server/utils/prisma'

/**
 * Exclusão reversível (lixeira).
 *
 * Antes, excluir um paciente apagava em cascata todas as dietas e treinos, sem
 * volta. Prontuário não deve sumir por um clique — e a retenção também importa
 * para LGPD/conselho profissional.
 *
 * `?permanent=1` faz a exclusão definitiva, permitida apenas para quem já está
 * na lixeira (atende ao direito de eliminação, LGPD Art. 18, VI).
 */
export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!
  const permanent = getQuery(event).permanent === '1'

  const existing = await prisma.patient.findFirst({ where: { id, userId } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })

  if (permanent) {
    if (!existing.deletedAt) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Mova o paciente para a lixeira antes de excluir definitivamente.',
      })
    }
    await prisma.patient.delete({ where: { id } })
    return { message: 'Paciente excluído definitivamente.', permanent: true }
  }

  if (existing.deletedAt) {
    return { message: 'Paciente já está na lixeira.', permanent: false }
  }

  await prisma.patient.update({ where: { id }, data: { deletedAt: new Date() } })
  return { message: 'Paciente movido para a lixeira.', permanent: false }
})
