import bcrypt from 'bcryptjs'
import { prisma } from '~/server/utils/prisma'
import { sendVerificationEmail } from '~/server/utils/auth-email'
import { generateCode, codeExpiry } from '~/server/utils/verification'
import { rateLimit, clientIp } from '~/server/utils/rate-limit'

export default defineEventHandler(async (event) => {
  const { name, email, password, crn } = await readBody(event)

  if (!name || !email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Nome, e-mail e senha são obrigatórios.' })
  }

  // Evita criação em massa de contas / envio de e-mails em massa.
  rateLimit(`register:ip:${clientIp(event)}`, 5, 60 * 60 * 1000)
  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'A senha deve ter pelo menos 6 caracteres.' })
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'Este e-mail já está cadastrado.' })
  }

  const hashed = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashed,
      crn: crn?.trim() || null,
      emailVerified: false,
    },
  })

  const code = generateCode()
  await prisma.verificationCode.create({
    data: {
      userId: user.id,
      code,
      type: 'verify_email',
      expiresAt: codeExpiry(),
    },
  })

  // O código NUNCA volta na resposta, mesmo se o envio falhar.
  let emailSent = false
  try {
    const result = await sendVerificationEmail(user.email, user.name, code)
    emailSent = result.sent
  } catch (err) {
    console.error('[register] Email send failed:', err)
  }

  return { userId: user.id, email: user.email, emailSent }
})
