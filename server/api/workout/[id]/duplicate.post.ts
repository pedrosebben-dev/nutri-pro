import { prisma } from '~/server/utils/prisma'

/** Duplica um plano de treino existente (ver diet/[id]/duplicate). */
export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const original = await prisma.workout.findFirst({
    where: { id, patient: { userId, deletedAt: null } },
  })
  if (!original) throw createError({ statusCode: 404, statusMessage: 'Treino não encontrado.' })

  const copy = await prisma.workout.create({
    data: {
      title: `${original.title} (cópia)`,
      patientId: original.patientId,
      content: original.content as object,
      daysPerWeek: original.daysPerWeek,
      notes: original.notes,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  return { workout: copy }
})
