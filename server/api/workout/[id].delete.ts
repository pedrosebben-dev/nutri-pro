import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const workout = await prisma.workout.findFirst({
    where: { id, patient: { userId } },
  })

  if (!workout) throw createError({ statusCode: 404, statusMessage: 'Treino não encontrado.' })

  await prisma.workout.delete({ where: { id } })

  return { message: 'Treino removido com sucesso.' }
})
