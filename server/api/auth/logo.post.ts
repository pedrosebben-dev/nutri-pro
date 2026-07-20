import { prisma } from '~/server/utils/prisma'
import { validateImage } from '~/server/utils/upload'
import { uploadImage, deleteImage, contentTypeFor } from '~/server/utils/storage'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user

  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Nenhum arquivo enviado.' })
  }

  // Valida pelos bytes reais; nome e Content-Type do cliente são descartados.
  const { ext, data } = validateImage(formData[0])

  const existing = await prisma.user.findUnique({ where: { id: userId }, select: { logoUrl: true } })

  const logoUrl = await uploadImage('logos', ext, data, contentTypeFor(ext))
  await prisma.user.update({ where: { id: userId }, data: { logoUrl } })

  await deleteImage(existing?.logoUrl)

  return { logoUrl }
})
