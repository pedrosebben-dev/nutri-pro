import { prisma } from '~/server/utils/prisma'
import { generateWorkoutWithAI } from '~/server/utils/workout'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const body = await readBody(event)

  const { patientId, title, validUntil, daysPerWeek } = body

  if (!patientId) {
    throw createError({ statusCode: 400, statusMessage: 'ID do paciente é obrigatório.' })
  }

  // Verifica que o paciente pertence ao nutricionista
  const patient = await prisma.patient.findFirst({ where: { id: patientId, userId } })
  if (!patient) {
    throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })
  }

  const days = Math.min(Math.max(Number(daysPerWeek) || 3, 1), 7)

  // Calcula a idade
  const age = patient.birthDate
    ? Math.floor((Date.now() - new Date(patient.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : 30

  // Gera o treino com IA
  const workoutContent = await generateWorkoutWithAI({
    name: patient.name,
    gender: patient.gender,
    age,
    weight: patient.weight,
    height: patient.height,
    activityLevel: patient.activityLevel,
    goal: patient.goal,
    restrictions: patient.restrictions,
    pathologies: patient.pathologies,
    daysPerWeek: days,
    notes: patient.notes || undefined,
  })

  // Salva no banco
  const workout = await prisma.workout.create({
    data: {
      title: title || `Plano de Treino — ${patient.name}`,
      patientId,
      content: workoutContent as object,
      daysPerWeek: workoutContent.daysPerWeek || days,
      validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  return { workout, content: workoutContent }
})
