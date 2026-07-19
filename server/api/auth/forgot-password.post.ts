import { prisma } from '~/server/utils/prisma'
import { sendPasswordResetEmail } from '~/server/utils/auth-email'
import { generateCode, codeExpiry } from '~/server/utils/verification'
import { rateLimit, clientIp } from '~/server/utils/rate-limit'

export default defineEventHandler(async (event) => {
  const { email } = await readBody(event)

  if (!email || typeof email !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'E-mail é obrigatório.' })
  }

  const normalized = email.toLowerCase().trim()

  // Trava pedidos em massa (enumeração / email bombing), por IP e por e-mail.
  rateLimit(`forgot:ip:${clientIp(event)}`, 10, 15 * 60 * 1000)
  rateLimit(`forgot:email:${normalized}`, 3, 15 * 60 * 1000)

  const user = await prisma.user.findUnique({ where: { email: normalized } })

  // IMPORTANTE: a resposta é idêntica exista ou não a conta, e nunca inclui o
  // userId nem o código. Devolver qualquer um dos dois permitiria enumerar
  // contas e alimentar diretamente o /reset-password.
  if (user) {
    await prisma.verificationCode.updateMany({
      where: { userId: user.id, type: 'reset_password', usedAt: null },
      data: { usedAt: new Date() },
    })

    const code = generateCode()
    await prisma.verificationCode.create({
      data: {
        userId: user.id,
        code,
        type: 'reset_password',
        expiresAt: codeExpiry(),
      },
    })

    try {
      await sendPasswordResetEmail(user.email, user.name, code)
    } catch (err) {
      // Falha de envio nunca pode expor o código na resposta.
      console.error('[forgot-password] Email send failed:', err)
    }
  }

  return { ok: true }
})
