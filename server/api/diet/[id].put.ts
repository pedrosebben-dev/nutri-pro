import { prisma } from '~/server/utils/prisma'
import { normalizeDietContent } from '~/server/utils/diet'
import type { GeneratedDiet } from '~/server/utils/openai'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const { title, validUntil, content } = body as {
    title?: string
    validUntil?: string | null
    content?: GeneratedDiet
  }

  // Garante que a dieta pertence a um paciente do nutricionista logado
  const existing = await prisma.diet.findFirst({
    where: { id, patient: { userId } },
  })
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Dieta não encontrada.' })
  }

  if (!content || !Array.isArray(content.meals) || content.meals.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Adicione pelo menos uma refeição.' })
  }

  const normalized = normalizeDietContent(content, title || existing.title)

  const diet = await prisma.diet.update({
    where: { id },
    data: {
      title: title || existing.title,
      content: normalized as object,
      kcalTarget: normalized.totalCalories || null,
      validUntil: validUntil ? new Date(validUntil) : null,
    },
  })

  return { diet, content: normalized }
})
