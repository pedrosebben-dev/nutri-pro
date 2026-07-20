import { prisma } from '~/server/utils/prisma'
import { sendEmail } from '~/server/utils/email'
import { escapeHtml } from '~/server/utils/html'

/**
 * Resumo semanal de planos vencendo, enviado ao profissional.
 *
 * O `validUntil` já existia e aparecia no dashboard, mas ninguém era avisado —
 * dependia do profissional lembrar de abrir a tela. É justamente o gancho de
 * retorno do paciente.
 *
 * Protegido por CRON_SECRET (header `Authorization: Bearer <secret>`), porque a
 * rota dispara envio de e-mail e fica fora do middleware de sessão.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const secret = config.cronSecret as string

  if (!secret) {
    throw createError({ statusCode: 503, statusMessage: 'CRON_SECRET não configurado.' })
  }

  const auth = getRequestHeader(event, 'authorization') || ''
  const provided = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (provided !== secret) {
    throw createError({ statusCode: 401, statusMessage: 'Não autorizado.' })
  }

  const now = new Date()
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  // Planos que vencem nos próximos 7 dias, de pacientes ativos.
  const [diets, workouts] = await Promise.all([
    prisma.diet.findMany({
      where: { validUntil: { gte: now, lte: in7Days }, patient: { deletedAt: null } },
      include: { patient: { select: { name: true, user: { select: { id: true, name: true, email: true } } } } },
    }),
    prisma.workout.findMany({
      where: { validUntil: { gte: now, lte: in7Days }, patient: { deletedAt: null } },
      include: { patient: { select: { name: true, user: { select: { id: true, name: true, email: true } } } } },
    }),
  ])

  // Agrupa por profissional para mandar um único e-mail a cada um.
  type Row = { tipo: string; paciente: string; titulo: string; validUntil: Date | null }
  const byUser = new Map<string, { name: string; email: string; rows: Row[] }>()

  const push = (u: { id: string; name: string; email: string }, row: Row) => {
    const entry = byUser.get(u.id) || { name: u.name, email: u.email, rows: [] }
    entry.rows.push(row)
    byUser.set(u.id, entry)
  }

  diets.forEach(d => push(d.patient.user, { tipo: 'Dieta', paciente: d.patient.name, titulo: d.title, validUntil: d.validUntil }))
  workouts.forEach(w => push(w.patient.user, { tipo: 'Treino', paciente: w.patient.name, titulo: w.title, validUntil: w.validUntil }))

  let sent = 0
  for (const [, entry] of byUser) {
    if (!entry.email) continue

    const rows = entry.rows
      .sort((a, b) => (a.validUntil?.getTime() || 0) - (b.validUntil?.getTime() || 0))
      .map(r => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;">${escapeHtml(r.paciente)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${escapeHtml(r.tipo)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${r.validUntil ? new Date(r.validUntil).toLocaleDateString('pt-BR') : '—'}</td>
        </tr>`)
      .join('')

    try {
      await sendEmail({
        to: entry.email,
        subject: `${entry.rows.length} plano(s) vencendo nos próximos 7 dias — NutriPro`,
        html: `
          <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
            <div style="background:#16a34a;padding:24px;border-radius:12px;margin-bottom:24px;">
              <h1 style="color:white;margin:0;font-size:20px;">NutriPro</h1>
              <p style="color:#bbf7d0;margin:4px 0 0;">Planos vencendo</p>
            </div>
            <p style="color:#1f2937;">Olá, <strong>${escapeHtml(entry.name)}</strong>! Estes planos vencem nos próximos 7 dias:</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;">
              <thead>
                <tr style="background:#f9fafb;">
                  <th style="text-align:left;padding:8px 12px;">Paciente</th>
                  <th style="text-align:left;padding:8px 12px;">Tipo</th>
                  <th style="text-align:left;padding:8px 12px;">Vence em</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
            <p style="color:#6b7280;font-size:13px;">Boa oportunidade para agendar o retorno desses pacientes.</p>
          </div>`,
      })
      sent++
    } catch (err) {
      console.error('[cron/expiring] falha ao enviar resumo:', err)
    }
  }

  return { ok: true, profissionaisNotificados: sent, planosVencendo: diets.length + workouts.length }
})
