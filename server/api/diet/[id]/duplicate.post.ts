import { prisma } from '~/server/utils/prisma'

/**
 * Duplica um plano alimentar existente.
 *
 * Consulta de retorno raramente começa do zero: o profissional reaproveita o
 * plano anterior e ajusta. Sem isso, a alternativa é regerar na IA (perdendo os
 * ajustes manuais) ou redigitar tudo.
 */
export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const original = await prisma.diet.findFirst({
    where: { id, patient: { userId, deletedAt: null } },
  })
  if (!original) throw createError({ statusCode: 404, statusMessage: 'Dieta não encontrada.' })

  const copy = await prisma.diet.create({
    data: {
      title: `${original.title} (cópia)`,
      patientId: original.patientId,
      content: original.content as object,
      kcalTarget: original.kcalTarget,
      notes: original.notes,
      // Nova validade a partir de hoje; o envio anterior não é herdado.
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  return { diet: copy }
})
