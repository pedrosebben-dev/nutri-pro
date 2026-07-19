import { prisma } from '~/server/utils/prisma'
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

  // Garante os campos derivados/obrigatórios do content
  const normalized: GeneratedDiet = {
    title: content.title || title || 'Plano Alimentar',
    objective: content.objective || '',
    totalCalories: Number(content.totalCalories) || 0,
    macros: {
      protein: Number(content.macros?.protein) || 0,
      carbs: Number(content.macros?.carbs) || 0,
      fat: Number(content.macros?.fat) || 0,
    },
    meals: content.meals,
    substitutions: Array.isArray(content.substitutions) ? content.substitutions : [],
    hydration: content.hydration || '',
    generalNotes: content.generalNotes || '',
    supplements: Array.isArray(content.supplements) ? content.supplements : [],
  }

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
