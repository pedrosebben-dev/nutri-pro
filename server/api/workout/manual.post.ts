import { prisma } from '~/server/utils/prisma'
import type { GeneratedWorkout } from '~/server/utils/workout'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const body = await readBody(event)

  const { patientId, title, validUntil, content } = body as {
    patientId?: string
    title?: string
    validUntil?: string
    content?: GeneratedWorkout
  }

  if (!patientId) {
    throw createError({ statusCode: 400, statusMessage: 'ID do paciente é obrigatório.' })
  }
  if (!content || !Array.isArray(content.days) || content.days.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Adicione pelo menos um dia de treino.' })
  }

  // Verifica que o paciente pertence ao nutricionista
  const patient = await prisma.patient.findFirst({ where: { id: patientId, userId } })
  if (!patient) {
    throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })
  }

  const daysPerWeek = Number(content.daysPerWeek) || content.days.length

  const workout = await prisma.workout.create({
    data: {
      title: title || `Plano de Treino — ${patient.name}`,
      patientId,
      content: { ...content, daysPerWeek } as object,
      daysPerWeek,
      validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  return { workout, content }
})
