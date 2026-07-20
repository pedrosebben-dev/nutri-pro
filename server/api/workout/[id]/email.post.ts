import { prisma } from '~/server/utils/prisma'
import { generateWorkoutPdf } from '~/server/utils/workout-pdf'
import { sendEmail } from '~/server/utils/email'
import { escapeHtml } from '~/server/utils/html'
import type { GeneratedWorkout } from '~/server/utils/workout'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!
  const { email, message } = await readBody(event)

  if (!email) throw createError({ statusCode: 400, statusMessage: 'E-mail do destinatário é obrigatório.' })

  const config = useRuntimeConfig()
  if (!config.gmailUser) {
    throw createError({ statusCode: 503, statusMessage: 'Serviço de e-mail não configurado. Adicione GMAIL_USER e GMAIL_PASS no .env.' })
  }

  const workout = await prisma.workout.findFirst({
    where: { id, patient: { userId } },
    include: { patient: true },
  })
  if (!workout) throw createError({ statusCode: 404, statusMessage: 'Treino não encontrado.' })

  const nutritionist = await prisma.user.findUnique({ where: { id: userId } })
  if (!nutritionist) throw createError({ statusCode: 404, statusMessage: 'Nutricionista não encontrado.' })

  let pdfBuffer: Buffer
  try {
    pdfBuffer = await generateWorkoutPdf({
      workout: workout.content as unknown as GeneratedWorkout,
      patient: workout.patient,
      nutritionist,
      workoutTitle: workout.title,
      validUntil: workout.validUntil?.toISOString() || null,
    })
  } catch (err: any) {
    console.error('[workout/email] PDF generation failed:', err)
    throw createError({ statusCode: 500, statusMessage: `Erro ao gerar PDF: ${err?.message || 'erro desconhecido'}` })
  }

  try {
    await sendEmail({
      to: email,
      subject: `Seu Plano de Treino — ${workout.title}`,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
          <div style="background: #16a34a; padding: 24px; border-radius: 12px; margin-bottom: 24px;">
            <h1 style="color: white; margin: 0; font-size: 20px;">💪 NutriPro</h1>
            <p style="color: #bbf7d0; margin: 4px 0 0;">Plano de Treino Personalizado</p>
          </div>
          <p style="font-size: 16px; color: #1f2937;">Olá, <strong>${escapeHtml(workout.patient.name)}</strong>!</p>
          <p style="color: #4b5563;">Segue em anexo seu plano de treino personalizado: <strong>${escapeHtml(workout.title)}</strong>.</p>
          ${message ? `<p style="color: #4b5563; background: #f9fafb; padding: 12px; border-radius: 8px; border-left: 3px solid #16a34a;">${escapeHtml(message)}</p>` : ''}
          <p style="color: #4b5563;">Qualquer dúvida, entre em contato com seu profissional.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          <p style="color: #9ca3af; font-size: 13px;">Atenciosamente,<br><strong>${escapeHtml(nutritionist.name)}</strong>${nutritionist.crn ? ` • CRN: ${escapeHtml(nutritionist.crn)}` : ''}</p>
        </div>
      `,
      attachments: [{
        filename: `treino-${workout.patient.name.toLowerCase().replace(/\s+/g, '-')}.pdf`,
        content: pdfBuffer,
      }],
    })
  } catch (err: any) {
    console.error('[workout/email] Email send failed:', err)
    throw createError({ statusCode: 500, statusMessage: `Erro ao enviar e-mail: ${err?.message || 'erro desconhecido'}` })
  }

  // Registra o envio para consulta posterior ("enviei sim, no dia X").
  const updated = await prisma.workout.update({
    where: { id },
    data: { lastSentAt: new Date(), lastSentTo: email, sentCount: { increment: 1 } },
    select: { lastSentAt: true, lastSentTo: true, sentCount: true },
  })

  return { success: true, message: `Treino enviado para ${email}`, ...updated }
})
