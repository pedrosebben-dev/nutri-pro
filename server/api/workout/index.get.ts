import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user

  const workouts = await prisma.workout.findMany({
    where: { patient: { userId, deletedAt: null } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      daysPerWeek: true,
      createdAt: true,
      validUntil: true,
      patient: { select: { id: true, name: true } },
    },
  })

  return workouts
})
