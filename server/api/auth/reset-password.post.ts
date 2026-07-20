import bcrypt from 'bcryptjs'
import { prisma } from '~/server/utils/prisma'
import { MAX_CODE_ATTEMPTS } from '~/server/utils/verification'
import { rateLimit, clientIp } from '~/server/utils/rate-limit'

const INVALID = 'Código inválido ou expirado. Solicite um novo.'

export default defineEventHandler(async (event) => {
  const { email, code, newPassword } = await readBody(event)

  if (!email || !code || !newPassword) {
    throw createError({ statusCode: 400, statusMessage: 'Dados inválidos.' })
  }
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'A senha deve ter pelo menos 6 caracteres.' })
  }

  const normalized = String(email).toLowerCase().trim()

  // Força bruta em código de 6 dígitos: trava por IP e por e-mail.
  rateLimit(`reset:ip:${clientIp(event)}`, 10, 15 * 60 * 1000)
  rateLimit(`reset:email:${normalized}`, 10, 15 * 60 * 1000)

  const user = await prisma.user.findUnique({ where: { email: normalized } })
  // Mensagem genérica: não revela se a conta existe.
  if (!user) throw createError({ statusCode: 400, statusMessage: INVALID })

  const verification = await prisma.verificationCode.findFirst({
    where: { userId: user.id, type: 'reset_password', usedAt: null },
    orderBy: { createdAt: 'desc' },
  })

  if (!verification || verification.expiresAt < new Date()) {
    throw createError({ statusCode: 400, statusMessage: INVALID })
  }

  if (verification.attempts >= MAX_CODE_ATTEMPTS) {
    await prisma.verificationCode.update({
      where: { id: verification.id },
      data: { usedAt: new Date() },
    })
    throw createError({ statusCode: 429, statusMessage: 'Muitas tentativas. Solicite um novo código.' })
  }

  if (verification.code !== String(code).trim()) {
    await prisma.verificationCode.update({
      where: { id: verification.id },
      data: { attempts: { increment: 1 } },
    })
    throw createError({ statusCode: 400, statusMessage: INVALID })
  }

  // Consome o código antes de trocar a senha (uso único).
  await prisma.verificationCode.update({
    where: { id: verification.id },
    data: { usedAt: new Date() },
  })

  const hashed = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed },
  })

  return { success: true }
})
