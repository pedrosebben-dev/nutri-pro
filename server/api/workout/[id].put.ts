import { prisma } from '~/server/utils/prisma'
import type { GeneratedWorkout } from '~/server/utils/workout'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const { title, validUntil, content } = body as {
    title?: string
    validUntil?: string | null
    content?: GeneratedWorkout
  }

  // Garante que o treino pertence a um paciente do nutricionista logado
  const existing = await prisma.workout.findFirst({
    where: { id, patient: { userId } },
  })
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Treino não encontrado.' })
  }

  if (!content || !Array.isArray(content.days) || content.days.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Adicione pelo menos um dia de treino.' })
  }

  const daysPerWeek = Number(content.daysPerWeek) || content.days.length

  const workout = await prisma.workout.update({
    where: { id },
    data: {
      title: title || existing.title,
      content: { ...content, daysPerWeek } as object,
      daysPerWeek,
      validUntil: validUntil ? new Date(validUntil) : null,
    },
  })

  return { workout, content }
})
