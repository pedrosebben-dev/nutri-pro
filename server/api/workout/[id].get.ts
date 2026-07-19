import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const workout = await prisma.workout.findFirst({
    where: {
      id,
      patient: { userId },
    },
    include: {
      patient: {
        select: {
          id: true, name: true, email: true, gender: true, weight: true,
          height: true, birthDate: true, activityLevel: true,
          goal: true, restrictions: true, pathologies: true, notes: true,
        },
      },
    },
  })

  if (!workout) {
    throw createError({ statusCode: 404, statusMessage: 'Treino não encontrado.' })
  }

  return workout
})
