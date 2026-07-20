import { prisma } from '~/server/utils/prisma'
import { validateImage } from '~/server/utils/upload'
import { uploadImage, deleteImage, contentTypeFor } from '~/server/utils/storage'

export default defineEventHandler(async (event) => {
  const { userId } = event.context.user
  const id = getRouterParam(event, 'id')!

  const existing = await prisma.patient.findFirst({ where: { id, userId, deletedAt: null } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Paciente não encontrado.' })

  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Nenhum arquivo enviado.' })
  }

  // Valida pelos bytes reais; nome e Content-Type do cliente são descartados.
  const { ext, data } = validateImage(formData[0])

  const photoUrl = await uploadImage('patients', ext, data, contentTypeFor(ext))
  await prisma.patient.update({ where: { id }, data: { photoUrl } })

  // Remove a imagem anterior para não acumular lixo no bucket.
  await deleteImage(existing.photoUrl)

  return { photoUrl }
})
