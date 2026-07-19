import { prisma } from '~/server/utils/prisma'
import { normalizeDietContent } from '~/server/utils/diet'
import type { GeneratedDiet } from '~/server/utils/openai'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const body = await readBody(event)

  const { patientId, title, validUntil, content } = body as {
    patientId?: string
    title?: string
    validUntil?: string
    content?: GeneratedDiet
  }

  if (!patientId) {
    throw createError({ statusCode: 400, statusMessage: 'ID do paciente é obrigatório.' })
  }
  if (!content || !Array.isArray(content.meals) || content.meals.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Adicione pelo menos uma refeição.' })
  }

  // Verifica que o paciente pertence ao nutricionista
  const patient = await prisma.patient.findFirst({ where: { id: patientId, userId } })
  if (!patient) {
    throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })
  }

  // Garante os campos derivados/obrigatórios do content (kcal somadas no servidor)
  const normalized = normalizeDietContent(content, title || 'Plano Alimentar')

  const diet = await prisma.diet.create({
    data: {
      title: title || `Plano Alimentar — ${patient.name}`,
      patientId,
      content: normalized as object,
      kcalTarget: normalized.totalCalories || null,
      validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  return { diet, content: normalized }
})
