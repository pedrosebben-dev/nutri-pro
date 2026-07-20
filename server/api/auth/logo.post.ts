import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { prisma } from '~/server/utils/prisma'
import { validateImage, safeFilename } from '~/server/utils/upload'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user

  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Nenhum arquivo enviado.' })
  }

  // Valida pelos bytes reais; nome e Content-Type do cliente são descartados.
  const { ext, data } = validateImage(formData[0])

  const filename = safeFilename('logo', ext)
  const uploadDir = join(process.cwd(), 'public', 'uploads')
  await mkdir(uploadDir, { recursive: true })

  await writeFile(join(uploadDir, filename), data)

  const logoUrl = `/uploads/${filename}`

  await prisma.user.update({
    where: { id: userId },
    data: { logoUrl },
  })

  return { logoUrl }
})
