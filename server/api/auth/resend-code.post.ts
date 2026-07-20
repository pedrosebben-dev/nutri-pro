import { prisma } from '~/server/utils/prisma'
import { sendVerificationEmail, sendPasswordResetEmail } from '~/server/utils/auth-email'
import { generateCode, codeExpiry } from '~/server/utils/verification'
import { rateLimit, clientIp } from '~/server/utils/rate-limit'

export default defineEventHandler(async (event) => {
  const { userId, type } = await readBody(event)

  if (!userId || (type !== 'verify_email' && type !== 'reset_password')) {
    throw createError({ statusCode: 400, statusMessage: 'Dados inválidos.' })
  }

  // Evita email bombing e sondagem de userId.
  rateLimit(`resend:ip:${clientIp(event)}`, 5, 15 * 60 * 1000)
  rateLimit(`resend:user:${userId}`, 3, 15 * 60 * 1000)

  const user = await prisma.user.findUnique({ where: { id: userId } })

  // Resposta uniforme: não confirma se o userId existe.
  if (user) {
    await prisma.verificationCode.updateMany({
      where: { userId, type, usedAt: null },
      data: { usedAt: new Date() },
    })

    const code = generateCode()
    await prisma.verificationCode.create({
      data: { userId, code, type, expiresAt: codeExpiry() },
    })

    const sendFn = type === 'verify_email' ? sendVerificationEmail : sendPasswordResetEmail
    try {
      await sendFn(user.email, user.name, code)
    } catch (err) {
      // Nunca expõe o código na resposta.
      console.error('[resend-code] Email send failed:', err)
    }
  }

  return { ok: true }
})
