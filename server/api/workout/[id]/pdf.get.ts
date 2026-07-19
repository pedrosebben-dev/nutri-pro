import { prisma } from '~/server/utils/prisma'
import { generateWorkoutPdf } from '~/server/utils/workout-pdf'
import type { GeneratedWorkout } from '~/server/utils/workout'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const workout = await prisma.workout.findFirst({
    where: { id, patient: { userId } },
    include: {
      patient: true,
    },
  })

  if (!workout) {
    throw createError({ statusCode: 404, statusMessage: 'Treino não encontrado.' })
  }

  const nutritionist = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!nutritionist) {
    throw createError({ statusCode: 404, statusMessage: 'Nutricionista não encontrado.' })
  }

  try {
    const pdfBuffer = await generateWorkoutPdf({
      workout: workout.content as unknown as GeneratedWorkout,
      patient: workout.patient,
      nutritionist,
      workoutTitle: workout.title,
      validUntil: workout.validUntil?.toISOString() || null,
    })

    const filename = `treino-${workout.patient.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`

    setHeader(event, 'Content-Type', 'application/pdf')
    setHeader(event, 'Content-Disposition', `attachment; filename="${filename}"`)
    setHeader(event, 'Content-Length', pdfBuffer.length)

    return pdfBuffer
  } catch (err) {
    console.error('Erro ao gerar PDF do treino:', err)
    throw createError({ statusCode: 500, statusMessage: 'Erro ao gerar o PDF. Tente novamente.' })
  }
})
