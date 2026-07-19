import jwt from 'jsonwebtoken'
import { prisma } from '~/server/utils/prisma'
import { MAX_CODE_ATTEMPTS } from '~/server/utils/verification'
import { rateLimit, clientIp } from '~/server/utils/rate-limit'

const INVALID = 'Código inválido ou expirado. Solicite um novo.'

export default defineEventHandler(async (event) => {
  const { userId, code } = await readBody(event)

  if (!userId || !code) {
    throw createError({ statusCode: 400, statusMessage: 'Dados inválidos.' })
  }

  // Força bruta em código de 6 dígitos.
  rateLimit(`verify:ip:${clientIp(event)}`, 10, 15 * 60 * 1000)
  rateLimit(`verify:user:${userId}`, 10, 15 * 60 * 1000)

  const verification = await prisma.verificationCode.findFirst({
    where: { userId, type: 'verify_email', usedAt: null },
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

  await prisma.verificationCode.update({
    where: { id: verification.id },
    data: { usedAt: new Date() },
  })

  const user = await prisma.user.update({
    where: { id: userId },
    data: { emailVerified: true },
  })

  const config = useRuntimeConfig()
  const token = jwt.sign({ userId: user.id, email: user.email }, config.jwtSecret, { expiresIn: '7d' })

  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return {
    token,
    user: { id: user.id, email: user.email, name: user.name, crn: user.crn, logoUrl: user.logoUrl },
  }
})
